import * as webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST")
    return json({ ok: false, error: "POST required" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const publicKey = Deno.env.get("VAPID_PUBLIC_KEY")!;
  const privateKey = Deno.env.get("VAPID_PRIVATE_KEY")!;
  const cronSecret = Deno.env.get("PUSH_CRON_SECRET")!;
  const subject = Deno.env.get("VAPID_SUBJECT") || "mailto:admin@example.com";
  const admin = createClient(supabaseUrl, serviceKey);

  try {
    const body = await req.json();
    if (body.action === "register") {
      const wishId = String(body.wish_id || "");
      const subscription = body.subscription;
      const ownerToken = String(body.owner_token || "");
      if (
        !wishId ||
        ownerToken.length < 32 ||
        !subscription?.endpoint ||
        !subscription?.keys?.p256dh ||
        !subscription?.keys?.auth
      ) {
        return json(
          { ok: false, error: "Invalid wish or push subscription." },
          400,
        );
      }
      const tokenBytes = new TextEncoder().encode(ownerToken);
      const digest = await crypto.subtle.digest("SHA-256", tokenBytes);
      const tokenHash = Array.from(new Uint8Array(digest), (b) =>
        b.toString(16).padStart(2, "0"),
      ).join("");
      const { data: wish, error: wishError } = await admin
        .from("guest_wishes")
        .select("id, owner_token_hash")
        .eq("id", wishId)
        .maybeSingle();
      if (wishError) {
        console.error("Wish lookup failed:", wishError.message);
        return json({ ok: false, error: "Database lookup failed." }, 500);
      }

      if (!wish) {
        return json({ ok: false, error: "Wish not found." }, 404);
      }
      if (!wish.owner_token_hash || wish.owner_token_hash !== tokenHash)
        return json(
          {
            ok: false,
            error: "This device cannot be registered as the wish owner.",
          },
          403,
        );
      const { error } = await admin.from("wish_push_subscriptions").upsert(
        {
          wish_id: wishId,
          endpoint: subscription.endpoint,
          subscription,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "wish_id,endpoint" },
      );
      if (error) throw error;
      return json({ ok: true });
    }

    if (body.action === "process") {
      const providedSecret = req.headers.get("x-push-cron-secret");

      if (!cronSecret || providedSecret !== cronSecret) {
        return json({ ok: false, error: "Unauthorized." }, 401);
      }
      if (!publicKey || !privateKey)
        throw new Error("VAPID keys are not configured in Supabase secrets.");
      webpush.setVapidDetails(subject, publicKey, privateKey);
      const wishId = body.wish_id ? String(body.wish_id) : null;
      const { data: events, error: claimError } = await admin.rpc(
        "claim_wish_push_events",
        { p_wish_id: wishId },
      );
      if (claimError) throw claimError;
      let sent = 0;
      for (const event of events || []) {
        const { data: subscriptions, error: subError } = await admin
          .from("wish_push_subscriptions")
          .select("id, subscription, endpoint")
          .eq("wish_id", event.wish_id);
        if (subError) throw subError;
        const payload = JSON.stringify({
          title: "❤️ Someone liked your wish!",
          body: "Your wish is getting love. Tap here to revisit your wish and see the latest activity.",
          wishId: event.wish_id,
          url: `/?wish=${encodeURIComponent(event.wish_id)}#wishes`,
          tag: `wish-like-${event.wish_id}-${event.event_id}`,
        });
        for (const item of subscriptions || []) {
          try {
            await webpush.sendNotification(item.subscription, payload);
            sent++;
          } catch (pushError) {
            const status = (pushError as { statusCode?: number }).statusCode;
            if (status === 404 || status === 410) {
              await admin
                .from("wish_push_subscriptions")
                .delete()
                .eq("id", item.id);
            } else {
              console.error("Push delivery failed:", pushError);
            }
          }
        }
        await admin.rpc("finish_wish_push_event", {
          p_event_id: event.event_id,
        });
      }
      return json({ ok: true, sent });
    }
    return json({ ok: false, error: "Unknown action." }, 400);
  } catch (error) {
    console.error(error);
    return json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Push request failed.",
      },
      500,
    );
  }
});
