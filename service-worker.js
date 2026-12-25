self.addEventListener("push", (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch (_) {}
  const title = payload.title || "Someone liked your Dua!";
  const options = {
    body:
      payload.body ||
      "Your wish is getting love. Tap to revisit your wish and see the latest activity.",
    icon: "./assets/logo.png",
    badge: "./assets/logo.png",
    tag: payload.tag || "wish-like-" + (payload.wishId || "activity"),
    renotify: false,
    data: { url: payload.url || "./#wishes" },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const target = new URL(
    event.notification.data?.url || "./",
    self.location.origin,
  ).href;

  event.waitUntil(
    self.clients.openWindow(target).catch((error) => {
      console.error("Could not open invitation:", error);
    }),
  );
});
