/* =========================================================
   NIKKAH INVITATION — EDIT YOUR DETAILS IN THIS CONFIG ONLY
   Date format: YYYY-MM-DD | Time format: HH:MM (24-hour)
   ========================================================= */
const CONFIG = {
  brideName: "Jabeera",
  groomName: "Mubeen ",

  date: "2027-01-26",
  time: "11:00",
  timeLabel: "11:00 AM",
  islamicDate: "18 Sha'ban 1448 AH",

  venueName: "Qatar Auditorium",
  venueAddress:
    "Tirur - Kuttippuram Rd, near to Hotel, Karathur, Malaibari, Thirunavaya, Keralam 676108",
  mapsUrl: "https://share.google/dq3jXEmAKlfprZR0f",

  groomParents: "Mujeeb Rahiman & Shahana P",
  groomAddress: "Pattani House, Pallissery",

  brideParents: "Abdulla MP & Jubairiya ",
  brideAddress: "Mankadavath Puthan Veettil House, Thirunnavaya",

  familyMessage:
    "With the blessings of Allah, we are delighted to announce the Nikah of our beloved daughter.",

  familySignature: "Mubeen , Jabeera",

  rsvpPhone: "971569551818",
  rsvpMessage:
    "Assalamu Alaikum! I would like to confirm my presence at the Nikah ceremony of Mubeen  & Jabeera on Tuesday, 26 January 2027 at 11:00 AM.",

  calendarDurationHours: 2,
};
// Supabase connection
// Set this to the VAPID PUBLIC key generated for your Supabase Edge Function.
// It is safe to publish; never put the VAPID private key in this file.
const PUSH_VAPID_PUBLIC_KEY =
  "BB1qFi-zbQtSYrlex4yvwm2ZmSIVbm_i8l3YgnELrWj7J7PWJxn0M7lsPlnAQgHLsBuJ3xN5wk6bKC9q2DzOd0c";
const PUSH_FUNCTION_NAME = "wish-push";

const supabaseClient = window.supabase.createClient(
  "https://zmwqzjayxrqmhboetjeg.supabase.co",
  "sb_publishable_dKpwlVNM8QXXjzyP2WdNvQ_8vhtdI70",
);
// =======================================
// SUPABASE CONNECTION
// =======================================

const $ = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, "0");

function formatDate(
  dateString,
  options = { weekday: "long", day: "numeric", month: "long", year: "numeric" },
) {
  const d = new Date(`${dateString}T12:00:00`);
  return Number.isNaN(d.getTime())
    ? "Your Nikkah Date"
    : new Intl.DateTimeFormat("en", options).format(d);
}
function eventStart() {
  const [y, m, d] = CONFIG.date.split("-").map(Number);
  const [h, min] = CONFIG.time.split(":").map(Number);
  return new Date(y, m - 1, d, h, min, 0);
}
function setText(id, value) {
  const el = $(id);
  if (el) el.textContent = value;
}

function populateInvitation() {
  const fullDate = formatDate(CONFIG.date);
  const dateShort = formatDate(CONFIG.date, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  ["bride-name", "footer-bride"].forEach((id) => setText(id, CONFIG.brideName));
  ["groom-name", "footer-groom"].forEach((id) => setText(id, CONFIG.groomName));
  setText("hero-date", dateShort);
  setText("hero-time", CONFIG.timeLabel);
  setText(
    "detail-month",
    formatDate(CONFIG.date, { month: "long" }).toUpperCase(),
  );
  setText("detail-year", formatDate(CONFIG.date, { year: "numeric" }));
  setText("detail-number", formatDate(CONFIG.date, { day: "numeric" }));
  setText("detail-day", formatDate(CONFIG.date, { weekday: "long" }));
  setText("detail-time", CONFIG.timeLabel);
  setText("islamic-date", CONFIG.islamicDate);
  setText("groom-family-name", CONFIG.groomName);
  setText("bride-family-name", CONFIG.brideName);
  setText("groom-parents", CONFIG.groomParents);
  setText("groom-address", CONFIG.groomAddress);
  setText("bride-parents", CONFIG.brideParents);
  setText("bride-address", CONFIG.brideAddress);
  setText("venue-name", CONFIG.venueName);
  const venueAddress = $("venue-address");

  if (venueAddress) {
    venueAddress.innerHTML =
      "Tirur - Kuttippuram Rd, near to Hotel, Karathur, Malappuram,<br>" +
      "Thirunnavaya, Kerala 676108";
  }
  setText("family-message", CONFIG.familyMessage);
  setText("family-signature", CONFIG.familySignature);
  const map = $("maps-link");
  const directions = $("directions-link");

  if (map) {
    if (CONFIG.mapsUrl.trim()) {
      map.href = CONFIG.mapsUrl;
      map.hidden = false;
    } else {
      map.hidden = true;
    }
  }

  if (directions) {
    if (CONFIG.mapsUrl.trim()) {
      directions.href = CONFIG.mapsUrl;
      directions.hidden = false;
    } else {
      directions.hidden = true;
    }
  }

  const start = eventStart();
  const end = new Date(
    start.getTime() + CONFIG.calendarDurationHours * 3600000,
  );

  const stamp = (d) =>
    d
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");

  const phone = CONFIG.rsvpPhone.replace(/\D/g, "");
  const rsvp = $("rsvp-link");

  if (rsvp) {
    rsvp.href = phone
      ? `https://wa.me/${phone}?text=${encodeURIComponent(CONFIG.rsvpMessage)}`
      : `https://wa.me/?text=${encodeURIComponent(CONFIG.rsvpMessage)}`;
  }

  const shareButton = $("share-button");
  if (shareButton) {
    shareButton.addEventListener("click", shareInvitation);
  }
} // End of populateInvitation()

let invitationHasOpened = false;

function fadeAudioIn(audio, targetVolume = 0.35, duration = 4000) {
  if (!audio) return;

  audio.volume = 0;

  const startTime = performance.now();

  function fadeFrame(currentTime) {
    const progress = Math.min((currentTime - startTime) / duration, 1);

    // Smooth ease-in-out volume progression
    const easedProgress = progress * progress * (3 - 2 * progress);

    audio.volume = targetVolume * easedProgress;

    if (progress < 1) {
      requestAnimationFrame(fadeFrame);
    } else {
      audio.volume = targetVolume;
    }
  }

  requestAnimationFrame(fadeFrame);
}

function fadeYouTubeMusicIn() {
  if (!youtubePlayerReady || !invitationMusicPlayer) return;

  const targetVolume = 5;
  const duration = 4000;
  const startTime = performance.now();

  invitationMusicPlayer.setVolume(0);
  invitationMusicPlayer.playVideo();

  function fadeFrame(currentTime) {
    const progress = Math.min((currentTime - startTime) / duration, 1);

    const easedProgress = progress * progress * (3 - 2 * progress);

    invitationMusicPlayer.setVolume(Math.round(targetVolume * easedProgress));

    if (progress < 1) {
      requestAnimationFrame(fadeFrame);
    } else {
      invitationMusicPlayer.setVolume(targetVolume);
    }
  }

  requestAnimationFrame(fadeFrame);
}

function openInvitation() {
  // Prevent repeated clicks from restarting music or the fade.
  if (invitationHasOpened) return;
  invitationHasOpened = true;

  document.body.classList.add("invitation-open");

  const backgroundMusic = document.getElementById("bg-music");

  if (backgroundMusic) {
    fadeAudioIn(backgroundMusic, 0.05, 4000);
    backgroundMusic.play().catch((error) => {
      console.error("Music playback failed:", error);
    });
  }

  // Start the existing YouTube music with its own smooth fade.
  fadeYouTubeMusicIn();

  $("landing").classList.add("landing-closing");
  $("invitation-content").hidden = false;
  $("landing").style.display = "none";

  window.scrollTo({ top: 0, behavior: "smooth" });

  observeReveals();
  startCountdown();
  initCountdownSound();
}
let countdownAudioContext;

function playCountdownTick() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return;

    if (!countdownAudioContext) {
      countdownAudioContext = new AudioContextClass();
    }

    if (countdownAudioContext.state === "suspended") {
      countdownAudioContext.resume();
    }

    const duration = 0.035;
    const sampleRate = countdownAudioContext.sampleRate;
    const buffer = countdownAudioContext.createBuffer(
      1,
      Math.floor(sampleRate * duration),
      sampleRate,
    );

    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      const envelope = Math.exp(-i / (sampleRate * 0.004));
      data[i] = (Math.random() * 2 - 1) * envelope;
    }

    const source = countdownAudioContext.createBufferSource();
    const filter = countdownAudioContext.createBiquadFilter();
    const gain = countdownAudioContext.createGain();

    source.buffer = buffer;

    filter.type = "bandpass";
    filter.frequency.value = 2200;
    filter.Q.value = 0.8;

    gain.gain.setValueAtTime(0.12, countdownAudioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      countdownAudioContext.currentTime + duration,
    );

    source.connect(filter);
    filter.connect(gain);
    gain.connect(countdownAudioContext.destination);

    source.start();
  } catch (error) {
    console.warn("Countdown sound unavailable:", error);
  }
}
let countdownInterval;

let countdownObserver = null;
let countdownSoundActive = false;

function initCountdownSound() {
  const countdownSection = document.querySelector(".countdown-section");

  if (!countdownSection) return;

  if (countdownObserver) {
    countdownObserver.disconnect();
  }

  countdownObserver = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];

      if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
        if (!countdownSoundActive) {
          countdownSoundActive = true;
          playCountdownTick();
        }
      } else {
        countdownSoundActive = false;
      }
    },
    {
      threshold: [0, 0.35],
    },
  );

  countdownObserver.observe(countdownSection);
}
function updateFlipDigits(element, value) {
  if (!element) return;

  const digits = String(value).padStart(2, "0");
  const currentDigits = Array.from(element.querySelectorAll(".flip-digit"));

  // Add or remove digit cards when the number of days changes.
  if (currentDigits.length !== digits.length) {
    element.innerHTML = "";

    for (const digit of digits) {
      const card = document.createElement("span");
      card.className = "flip-digit";
      card.textContent = digit;
      element.appendChild(card);
    }

    return;
  }

  digits.split("").forEach((newDigit, index) => {
    const card = currentDigits[index];
    const oldDigit = card.textContent;

    if (oldDigit === newDigit) return;

    // Restart the animation independently for this digit.
    card.classList.remove("is-flipping");
    void card.offsetWidth;

    card.textContent = newDigit;
    card.classList.add("is-flipping");

    card.addEventListener(
      "animationend",
      () => card.classList.remove("is-flipping"),
      { once: true },
    );
  });
}

function startCountdown() {
  const target = eventStart();

  function tick() {
    let diff = target.getTime() - Date.now();

    if (diff <= 0) {
      updateFlipDigits($("days"), "00");
      updateFlipDigits($("hours"), "00");
      updateFlipDigits($("minutes"), "00");
      updateFlipDigits($("seconds"), "00");

      setText("countdown-note", "Alhamdulillah — today is the blessed day!");

      clearInterval(countdownInterval);
      return;
    }

    const days = Math.floor(diff / 86400000);
    diff %= 86400000;

    const hours = Math.floor(diff / 3600000);
    diff %= 3600000;

    const minutes = Math.floor(diff / 60000);
    diff %= 60000;

    const seconds = Math.floor(diff / 1000);
    if (countdownSoundActive) {
      playCountdownTick();
    }
    updateFlipDigits($("days"), days);
    updateFlipDigits($("hours"), hours);
    updateFlipDigits($("minutes"), minutes);
    updateFlipDigits($("seconds"), seconds);
  }

  clearInterval(countdownInterval);
  tick();

  countdownInterval = setInterval(tick, 1000);
}

function observeReveals() {
  const items = document.querySelectorAll(
    "#invitation-content .reveal:not(.visible)",
  );
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("visible"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      }),
    { threshold: 0.12, rootMargin: "0px 0px -35px 0px" },
  );
  items.forEach((el) => observer.observe(el));
}

function createAmbient() {
  const layer = $("ambient-layer");
  if (!layer) return;
  layer.replaceChildren();
  const kinds = ["heart", "petal", "star", "note"];
  const count = window.innerWidth < 640 ? 10 : 18;

  for (let i = 0; i < count; i++) {
    const item = document.createElement("span");
    const kind = kinds[Math.floor(Math.random() * kinds.length)];
    item.className = `ambient-item ambient-item--${kind}`;
    const left = Math.random() * 100;
    const duration = 14 + Math.random() * 14;
    const delay = Math.random() * -duration;
    const drift = (Math.random() - 0.5) * 160;
    item.style.left = `${left}vw`;
    item.style.setProperty("--drift", `${drift}px`);
    item.style.animationDuration = `${duration}s`;
    item.style.animationDelay = `${delay}s`;
    layer.appendChild(item);
  }
}

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

async function shareInvitation() {
  const shareData = {
    title: "Nikkah Invitation",
    text: `You are invited to the Nikkah of ${CONFIG.brideName} & ${CONFIG.groomName}.`,
    url: location.href,
  };
  try {
    if (navigator.share) await navigator.share(shareData);
    else if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
      showToast("Invitation link copied!");
    } else showToast("Copy the page link from your browser to share.");
  } catch (error) {
    if (error.name !== "AbortError") showToast("Unable to share right now.");
  }
}

function initMusic() {
  const audio = $("bg-music");
  const button = $("music-toggle");

  function updateMusicIcon() {
    const isPlaying = !audio.paused && !audio.ended;

    button.classList.toggle("playing", isPlaying);
    button.setAttribute("aria-pressed", String(isPlaying));
    button.setAttribute(
      "aria-label",
      isPlaying ? "Pause background music" : "Play background music",
    );
  }

  audio.addEventListener("play", updateMusicIcon);
  audio.addEventListener("pause", updateMusicIcon);
  audio.addEventListener("ended", updateMusicIcon);

  button.addEventListener("click", async () => {
    if (audio.paused) {
      try {
        await audio.play();
      } catch {
        showToast("Add your MP3 to assets/music/nikkah.mp3 first.");
      }
    } else {
      audio.pause();
    }
  });

  updateMusicIcon();
}

function initFloatingParticles() {
  const container = document.querySelector(".floating-particles");
  if (!container || container.dataset.initialized) return;

  container.dataset.initialized = "true";

  const particleCount = window.innerWidth < 600 ? 14 : 24;

  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement("span");
    particle.className = "floating-particle";

    particle.style.left = `${Math.random() * 100}%`;
    particle.style.animationDuration = `${12 + Math.random() * 15}s`;
    particle.style.animationDelay = `${Math.random() * 15}s`;

    const size = 2 + Math.random() * 3;
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;

    container.appendChild(particle);
  }
}

function init() {
  initFloatingParticles();
  populateInvitation();
  createAmbient();
  initMusic();
  testSupabaseConnection();
  const mjContainer = $("landing");

  if (mjContainer) {
    mjContainer.addEventListener("click", openInvitation);
  }
  $("back-to-top").addEventListener("click", () => {
    $("invitation-content").hidden = true;
    $("landing").style.display = "grid";
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// =======================================
// PUBLIC GUEST WISHES
// =======================================
function initWishesToggle() {
  const toggle = document.getElementById("wishes-toggle");
  const panel = document.getElementById("previous-wishes-panel");

  // Keep wishes loading even if the toggle is absent in a customized HTML file.
  if (!toggle || !panel) {
    console.warn("Previous-wishes toggle elements were not found.");
    return;
  }

  const label = toggle.querySelector(".wishes-toggle-label");

  toggle.addEventListener("click", () => {
    const isOpening = toggle.getAttribute("aria-expanded") !== "true";

    toggle.setAttribute("aria-expanded", String(isOpening));
    panel.classList.toggle("is-open", isOpening);
    panel.setAttribute("aria-hidden", String(!isOpening));
    panel.inert = !isOpening;

    if (label) {
      label.textContent = isOpening
        ? "Hide Previous Wishes"
        : "View Previous Wishes";
    }
  });
}
// Each browser keeps a stable anonymous guest ID so likes remain associated
// with that guest after refreshes and future visits on the same device.
const WISH_LIKE_GUEST_KEY = "mubeen-jabeera-wish-like-guest";

function getWishLikeGuestId() {
  let guestId = localStorage.getItem(WISH_LIKE_GUEST_KEY);

  if (!guestId) {
    guestId =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
            const r = (Math.random() * 16) | 0;
            return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
          });

    localStorage.setItem(WISH_LIKE_GUEST_KEY, guestId);
  }

  return guestId;
}

const wishLikeGuestId = getWishLikeGuestId();
let wishesRealtimeChannel = null;
let wishesReloadTimer = null;

async function loadWishes() {
  const list = document.getElementById("wishes-list");

  const { data, error } = await supabaseClient
    .from("guest_wishes")
    .select("id, guest_name, message, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    list.textContent = "Unable to load wishes. Please try again.";
    console.error("Unable to load guest wishes:", error);
    return;
  }

  const { data: likeStats, error: likesError } = await supabaseClient.rpc(
    "get_wish_like_stats",
    { p_guest_token: wishLikeGuestId },
  );

  if (likesError) {
    list.textContent = "Unable to load wishes. Please try again.";
    console.error("Unable to load wish likes:", likesError);
    return;
  }

  const statsByWish = new Map(
    (likeStats || []).map((item) => [String(item.wish_id), item]),
  );

  list.replaceChildren();

  if (!data.length) {
    const empty = document.createElement("p");
    empty.className = "empty-wishes-message";
    empty.textContent = "Be the first to leave a Dua";
    list.appendChild(empty);
    return;
  }

  data.forEach((wish) => {
    const card = document.createElement("article");
    card.className = "wish-card";
    card.id = `wish-${wish.id}`;

    const name = document.createElement("h3");
    name.textContent = wish.guest_name || "Guest";

    const message = document.createElement("p");
    message.textContent = wish.message || "";

    const stats = statsByWish.get(String(wish.id));
    const likeCount = Number(stats?.like_count || 0);
    const isLiked = Boolean(stats?.liked_by_guest);

    const actions = document.createElement("div");
    actions.className = "wish-actions";

    const likeButton = document.createElement("button");
    likeButton.type = "button";
    likeButton.className = `wish-like-button${isLiked ? " is-liked" : ""}`;
    likeButton.setAttribute("aria-pressed", String(isLiked));
    likeButton.setAttribute(
      "aria-label",
      `${isLiked ? "Unlike" : "Like"} this wish. ${likeCount} ${
        likeCount === 1 ? "like" : "likes"
      }`,
    );
    likeButton.dataset.wishId = String(wish.id);

    const heart = document.createElement("span");
    heart.className = "wish-like-heart";
    heart.setAttribute("aria-hidden", "true");
    heart.textContent = "♥";

    const count = document.createElement("span");
    count.className = "wish-like-count";
    count.textContent = String(likeCount);

    likeButton.append(heart, count);
    likeButton.addEventListener("click", () =>
      toggleWishLike(wish.id, likeButton),
    );

    actions.appendChild(likeButton);
    card.append(name, message, actions);
    list.appendChild(card);
  });
}

async function toggleWishLike(wishId, button) {
  if (button.disabled) return;

  button.disabled = true;

  const { data, error } = await supabaseClient.rpc("toggle_wish_like", {
    p_wish_id: String(wishId),
    p_guest_token: wishLikeGuestId,
  });

  button.disabled = false;

  if (error || !data?.length) {
    console.error("Unable to update wish like:", error);
    return;
  }

  const result = data[0];
  const liked = Boolean(result.liked);
  const count = Number(result.like_count || 0);

  button.classList.toggle("is-liked", liked);
  button.setAttribute("aria-pressed", String(liked));
  button.setAttribute(
    "aria-label",
    `${liked ? "Unlike" : "Like"} this wish. ${count} ${
      count === 1 ? "like" : "likes"
    }`,
  );

  const countElement = button.querySelector(".wish-like-count");
  if (countElement) countElement.textContent = String(count);

  if (liked) {
    // The database trigger has already queued this unique like event.
    // The Edge Function sends it to the wish owner's registered devices.
    button.classList.remove("wish-like-pop");
    // Restart the small heart animation on repeated likes.
    void button.offsetWidth;
    button.classList.add("wish-like-pop");
  }
}

function subscribeToWishLikeChanges() {
  if (wishesRealtimeChannel) return;

  wishesRealtimeChannel = supabaseClient
    .channel("public-wish-likes")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "wish_likes" },
      () => {
        clearTimeout(wishesReloadTimer);
        wishesReloadTimer = setTimeout(loadWishes, 250);
      },
    )
    .subscribe((status) => {
      if (status === "CHANNEL_ERROR") {
        console.warn("Wish-like live updates are temporarily unavailable.");
      }
    });
}

// Browser push notifications for the owner of an individual wish.
function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  return Uint8Array.from([...raw].map((char) => char.charCodeAt(0)));
}

async function registerWishPush(wishId, ownerToken) {
  try {
    if (
      !("serviceWorker" in navigator) ||
      !("PushManager" in window) ||
      !("Notification" in window)
    ) {
      throw new Error("This browser does not support push notifications.");
    }
    if (PUSH_VAPID_PUBLIC_KEY === "PASTE_VAPID_PUBLIC_KEY_HERE") {
      throw new Error("Push public key has not been configured yet.");
    }
    const permission = await Notification.requestPermission();
    if (permission !== "granted")
      throw new Error("Notification permission was not granted.");

    const registration = await navigator.serviceWorker.register(
      "./service-worker.js",
    );
    await navigator.serviceWorker.ready;
    let subscription = await registration.pushManager.getSubscription();
    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(PUSH_VAPID_PUBLIC_KEY),
      });
    }

    const { data, error } = await supabaseClient.functions.invoke(
      PUSH_FUNCTION_NAME,
      {
        body: {
          action: "register",
          wish_id: String(wishId),
          owner_token: ownerToken,
          subscription: subscription.toJSON(),
        },
      },
    );
    if (error || !data?.ok)
      throw (
        error || new Error(data?.error || "Could not save push subscription.")
      );
    return true;
  } catch (error) {
    console.warn("Wish push setup did not complete:", error);
    return false;
  }
}

async function processWishPushQueue(wishId) {
  try {
    await supabaseClient.functions.invoke(PUSH_FUNCTION_NAME, {
      body: { action: "process", wish_id: String(wishId) },
    });
  } catch (error) {
    console.warn(
      "Wish push notification dispatch could not be requested:",
      error,
    );
  }
}

// Submit a new wish

async function submitWish(event) {
  event.preventDefault();

  const name = document.getElementById("wish-name").value.trim();
  const message = document.getElementById("wish-message").value.trim();
  const status = document.getElementById("wish-status");
  const button = document.getElementById("wish-submit");

  if (!name || !message) return;

  const wantsPush = document.getElementById("wish-push-optin")?.checked;
  const wishOwnerToken = wantsPush
    ? Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) =>
        b.toString(16).padStart(2, "0"),
      ).join("")
    : null;
  let ownerTokenHash = null;
  if (wishOwnerToken) {
    const tokenHash = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(wishOwnerToken),
    );
    ownerTokenHash = Array.from(new Uint8Array(tokenHash), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
  }

  button.disabled = true;
  status.textContent = "Sending your Dua...";

  const { data: insertedWish, error } = await supabaseClient
    .from("guest_wishes")
    .insert([
      {
        guest_name: name,
        message: message,
        ...(ownerTokenHash ? { owner_token_hash: ownerTokenHash } : {}),
      },
    ])
    .select("id")
    .single();

  button.disabled = false;

  if (error || !insertedWish) {
    status.textContent = "Unable to send your Dua. Please try again.";
    console.error("Unable to save wish:", error);
    return;
  }

  document.getElementById("wish-form").reset();
  status.textContent = "Your Dua has been shared successfully. 🤍";

  if (wantsPush) {
    status.textContent =
      "Your Dua was shared. Setting up notifications on this device...";
    const pushResult = await registerWishPush(insertedWish.id, wishOwnerToken);
    status.textContent = pushResult
      ? "Your Dua is shared! You'll be notified on this device when someone likes it. 🤍"
      : "Your Dua is shared! Notifications weren't enabled. You can still enjoy the wishes. 🤍";
  }

  await loadWishes();
}

// =======================================
// RSVP DATABASE
// =======================================

let selectedAttendeeCount = 1;
// =======================================
// RSVP INTERACTION EFFECTS
// =======================================

let rsvpEffectTimer;

function showRSVPEffect(type) {
  const section = document.getElementById("rsvp");
  if (!section) return;

  let effectLayer = document.getElementById("rsvp-effect-layer");

  if (!effectLayer) {
    effectLayer = document.createElement("div");
    effectLayer.id = "rsvp-effect-layer";
    effectLayer.className = "rsvp-effect-layer";
    effectLayer.setAttribute("aria-live", "polite");
    section.appendChild(effectLayer);
  }

  clearTimeout(rsvpEffectTimer);

  // Remove the previous effect before showing another.
  effectLayer.replaceChildren();
  effectLayer.className = "rsvp-effect-layer";

  if (type === "celebration") {
    effectLayer.classList.add("rsvp-celebration");

    for (let i = 0; i < 34; i++) {
      const particle = document.createElement("span");
      particle.className = "rsvp-particle";

      particle.style.left = `${Math.random() * 100}%`;
      particle.style.setProperty("--drift", `${Math.random() * 100 - 50}px`);
      particle.style.animationDelay = `${Math.random() * 0.7}s`;
      particle.style.animationDuration = `${2 + Math.random() * 1.5}s`;

      effectLayer.appendChild(particle);
    }

    for (let i = 0; i < 12; i++) {
      const sparkle = document.createElement("span");
      sparkle.className = "rsvp-sparkle";
      sparkle.textContent = "✦";
      sparkle.style.left = `${Math.random() * 100}%`;
      sparkle.style.top = `${15 + Math.random() * 70}%`;
      sparkle.style.animationDelay = `${Math.random() * 0.8}s`;

      effectLayer.appendChild(sparkle);
    }

    rsvpEffectTimer = setTimeout(() => {
      effectLayer.replaceChildren();
      effectLayer.className = "rsvp-effect-layer";
    }, 4500);
  }

  if (type === "miss-you") {
    const message = document.createElement("p");
    message.className = "rsvp-miss-message";
    message.textContent = "We will miss you! ❤️";

    effectLayer.appendChild(message);
    effectLayer.classList.add("rsvp-message-visible");

    rsvpEffectTimer = setTimeout(() => {
      effectLayer.replaceChildren();
      effectLayer.className = "rsvp-effect-layer";
    }, 3500);
  }
}
function initRSVPSelector() {
  const yesButton = document.getElementById("rsvp-yes");
  const noButton = document.getElementById("rsvp-no");
  const selector = document.getElementById("attendance-selector");
  const countDisplay = document.getElementById("attendee-count");
  const minusButton = document.getElementById("attendee-minus");
  const plusButton = document.getElementById("attendee-plus");
  const confirmButton = document.getElementById("confirm-attendance");
  const status = document.getElementById("rsvp-status");

  function updateCount() {
    countDisplay.textContent = selectedAttendeeCount;
  }

  yesButton.addEventListener("click", () => {
    showRSVPEffect("celebration");
    selectedAttendeeCount = 1;
    updateCount();
    selector.hidden = false;
    status.textContent = "";
  });

  noButton.addEventListener("click", () => {
    showRSVPEffect("miss-you");
    selector.hidden = true;
    saveRSVP("not_attending", 1);
  });

  minusButton.addEventListener("click", () => {
    selectedAttendeeCount = Math.max(1, selectedAttendeeCount - 1);
    updateCount();
  });

  plusButton.addEventListener("click", () => {
    selectedAttendeeCount++;
    updateCount();
  });

  confirmButton.addEventListener("click", () => {
    saveRSVP("attending", selectedAttendeeCount);
  });
}

async function saveRSVP(response, attendeeCount) {
  const name = document.getElementById("rsvp-name").value.trim();
  const status = document.getElementById("rsvp-status");

  if (!name) {
    status.textContent = "Please enter your name first.";
    document.getElementById("rsvp-name").focus();
    return;
  }

  const buttons = document.querySelectorAll("#rsvp-form button");
  buttons.forEach((button) => (button.disabled = true));

  status.textContent = "Submitting your response...";

  const { error } = await supabaseClient.from("guest_rsvps").insert([
    {
      guest_name: name,
      response: response,
      attendee_count: attendeeCount,
    },
  ]);

  buttons.forEach((button) => (button.disabled = false));

  if (error) {
    console.error("RSVP error:", error);
    status.textContent = "Unable to submit. Please try again.";
    return;
  }

  document.getElementById("rsvp-form").reset();
  document.getElementById("attendance-selector").hidden = true;

  selectedAttendeeCount = 1;
  document.getElementById("attendee-count").textContent = "1";

  status.textContent =
    response === "attending"
      ? "JazakAllahu Khairan! We look forward to seeing you. 🤍"
      : "JazakAllahu Khairan! Thank you for letting us know. 🤍";
}
// =======================================
// INITIALIZE DATABASE FEATURES
// =======================================

function initDatabaseFeatures() {
  document.getElementById("wish-form").addEventListener("submit", submitWish);

  initRSVPSelector();

  initWishesToggle();

  loadWishes().then(() => {
    const targetWish = new URLSearchParams(window.location.search).get("wish");
    if (!targetWish) return;

    // Open the invitation if the visitor arrived from a push notification.
    if (!invitationHasOpened) {
      openInvitation();
    }

    const toggle = document.getElementById("wishes-toggle");

    // Open the Previous Wishes panel.
    if (toggle && toggle.getAttribute("aria-expanded") !== "true") {
      toggle.click();
    }

    // Wait for the invitation and wish card to become visible.
    let attempts = 0;

    const findAndScroll = () => {
      const wishCard = document.getElementById(`wish-${targetWish}`);

      if (wishCard) {
        wishCard.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
        return;
      }

      if (attempts++ < 30) {
        setTimeout(findAndScroll, 300);
      }
    };

    setTimeout(findAndScroll, 700);
  });

  subscribeToWishLikeChanges();

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker
      .register("./service-worker.js")
      .catch((error) =>
        console.warn("Service worker registration failed:", error),
      );
  }
}

initDatabaseFeatures();
async function testSupabaseConnection() {
  const { data, error } = await supabaseClient
    .from("guest_wishes")
    .select("id")
    .limit(1);

  if (error) {
    console.error("Supabase connection test failed:", error.message);
    return;
  }

  console.log("Supabase connected successfully!", data);
}

document.addEventListener("DOMContentLoaded", init);
// YouTube background music
let invitationMusicPlayer;
let youtubePlayerReady = false;

function onYouTubeIframeAPIReady() {
  invitationMusicPlayer = new YT.Player("youtube-player", {
    height: "200",
    width: "200",
    videoId: "ivrumxRUz_Y",
    playerVars: {
      autoplay: 0,
      controls: 0,
      loop: 1,
      playlist: "ivrumxRUz_Y",
      playsinline: 1,
      rel: 0,
    },
    events: {
      onReady: function () {
        youtubePlayerReady = true;
        invitationMusicPlayer.setVolume(35);
      },
    },
  });
}

function playInvitationMusic() {
  if (youtubePlayerReady && invitationMusicPlayer) {
    invitationMusicPlayer.playVideo();
  }
}
