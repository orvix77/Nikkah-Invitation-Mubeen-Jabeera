const SUPABASE_URL = "https://zmwqzjayxrqmhboetjeg.supabase.co";
const SUPABASE_KEY = "sb_publishable_dKpwlVNM8QXXjzyP2WdNvQ_8vhtdI70";
const ADMIN_EMAIL = "jabeerabinthabdulla246@gmail.com";

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const $ = (id) => document.getElementById(id);

let allGuests = [];
let allWishes = [];
let realtimeChannel = null;

function showDashboard(isLoggedIn) {
  $("login-panel").hidden = isLoggedIn;
  $("dashboard-content").hidden = !isLoggedIn;
  $("logout-button").hidden = !isLoggedIn;
}

function showMessage(id, message) {
  $(id).textContent = message;
}

async function login(event) {
  event.preventDefault();

  const email = $("admin-email").value.trim().toLowerCase();
  const password = $("admin-password").value;
  const button = $("login-button");

  if (email !== ADMIN_EMAIL) {
    showMessage("login-status", "This email is not authorised.");
    return;
  }

  button.disabled = true;
  button.textContent = "Signing in...";
  showMessage("login-status", "");

  const { data, error } = await db.auth.signInWithPassword({
    email,
    password,
  });

  button.disabled = false;
  button.textContent = "Sign in";

  if (error) {
    showMessage("login-status", error.message);
    return;
  }

  if (data.user?.email?.toLowerCase() !== ADMIN_EMAIL) {
    await db.auth.signOut();
    showMessage("login-status", "This account is not authorised.");
    return;
  }

  await loadDashboard();
  subscribeToChanges();
}

async function loadDashboard() {
  showDashboard(true);
  showMessage("dashboard-status", "Loading RSVP data...");

  const { data, error } = await db
    .from("guest_rsvps")
    .select("id, guest_name, response, attendee_count, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Dashboard loading error:", error);
    showMessage(
      "dashboard-status",
      "Unable to load RSVP records. Check your Supabase permissions.",
    );
    return;
  }

  allGuests = data || [];
  updateDashboard();
  showMessage("dashboard-status", "Live RSVP data loaded.");
}
async function deleteWish(id) {
  const confirmed = confirm("Are you sure you want to delete this wish?");

  if (!confirmed) return;

  const { error } = await db.from("guest_wishes").delete().eq("id", id);

  if (error) {
    console.error("Delete wish error:", error);
    alert("Could not delete this wish. Please try again.");
    return;
  }

  await loadWishes();
  alert("Wish deleted successfully.");
}
function renderWishes() {
  const body = $("wishes-table-body");
  body.replaceChildren();

  if (!allWishes.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.textContent = "No wishes yet.";
    row.appendChild(cell);
    body.appendChild(row);
  }

  allWishes.forEach((wish) => {
    const row = document.createElement("tr");

    const name = document.createElement("td");
    name.textContent = wish.guest_name || "Guest";

    const message = document.createElement("td");
    message.textContent = wish.message || "";

    const date = document.createElement("td");
    date.textContent = wish.created_at
      ? new Date(wish.created_at).toLocaleDateString()
      : "-";

    const action = document.createElement("td");
    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.className = "delete-wish-button";
    deleteButton.dataset.id = wish.id;

    action.appendChild(deleteButton);
    row.append(name, message, date, action);
    body.appendChild(row);
  });

  $("wishes-count-label").textContent = `${allWishes.length} guest wishes`;
}
async function loadWishes() {
  const body = $("wishes-table-body");
  body.textContent = "Loading wishes...";

  const { data, error } = await db
    .from("guest_wishes")
    .select("id, guest_name, message, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Wishes loading error:", error);
    body.textContent = "Unable to load wishes.";
    return;
  }

  allWishes = data || [];
  renderWishes();
}

function updateDashboard() {
  const totalResponses = allGuests.length;

  const attending = allGuests.filter((guest) => guest.response === "attending");

  const declined = allGuests.filter(
    (guest) => guest.response === "not_attending",
  );

  const confirmedHeadcount = attending.reduce(
    (total, guest) => total + Math.max(1, Number(guest.attendee_count) || 1),
    0,
  );

  $("total-responses").textContent = totalResponses;
  $("attending-count").textContent = confirmedHeadcount;
  $("declined-count").textContent = declined.length;

  $("attending-responses").textContent = attending.length;
  $("declined-responses").textContent = declined.length;

  $("confirmed-headcount").textContent = confirmedHeadcount;
  $("attending-total").textContent = attending.length;
  $("declined-total").textContent = declined.length;

  const responseTotal = attending.length + declined.length;

  const attendingPercentage = responseTotal
    ? (attending.length / responseTotal) * 100
    : 0;

  const declinedPercentage = responseTotal
    ? (declined.length / responseTotal) * 100
    : 0;

  $("attending-bar").style.width = `${attendingPercentage}%`;
  $("declined-bar").style.width = `${declinedPercentage}%`;

  $("chart-note").textContent = responseTotal
    ? `${attendingPercentage.toFixed(1)}% attending · ${declinedPercentage.toFixed(1)}% not attending`
    : "No responses yet.";

  renderGuestTable();
}

function renderGuestTable() {
  const search = $("guest-search").value.trim().toLowerCase();

  const filteredGuests = allGuests.filter((guest) =>
    (guest.guest_name || "").toLowerCase().includes(search),
  );

  const body = $("guest-table-body");
  body.replaceChildren();

  if (!filteredGuests.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 5;
    cell.textContent = allGuests.length
      ? "No matching guests found."
      : "No RSVP responses yet.";
    row.appendChild(cell);
    body.appendChild(row);
  }

  filteredGuests.forEach((guest) => {
    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    nameCell.textContent = guest.guest_name || "Guest";

    const responseCell = document.createElement("td");
    const pill = document.createElement("span");
    const isAttending = guest.response === "attending";

    pill.className = `response-pill ${
      isAttending ? "response-yes" : "response-no"
    }`;
    pill.textContent = isAttending ? "Attending" : "Not attending";
    responseCell.appendChild(pill);

    const countCell = document.createElement("td");
    countCell.textContent = isAttending
      ? Math.max(1, Number(guest.attendee_count) || 1)
      : "—";

    const dateCell = document.createElement("td");
    dateCell.textContent = guest.created_at
      ? new Date(guest.created_at).toLocaleString()
      : "—";

    const actionsCell = document.createElement("td");

    const editButton = document.createElement("button");
    editButton.textContent = "Edit";
    editButton.className = "action-button";
    editButton.dataset.action = "edit";
    editButton.dataset.id = guest.id;

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.className = "action-button delete-button";
    deleteButton.dataset.action = "delete";
    deleteButton.dataset.id = guest.id;

    actionsCell.append(editButton, deleteButton);
    row.append(nameCell, responseCell, countCell, dateCell, actionsCell);
    body.appendChild(row);
  });

  $("guest-count-label").textContent =
    `Showing ${filteredGuests.length} of ${allGuests.length} responses`;
}

function subscribeToChanges() {
  if (realtimeChannel) {
    db.removeChannel(realtimeChannel);
  }

  realtimeChannel = db
    .channel("admin-rsvp-live")
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "guest_rsvps",
      },
      () => loadDashboard(),
    )
    .subscribe((status) => {
      if (status === "SUBSCRIBED") {
        showMessage("dashboard-status", "Live updates connected.");
      } else if (status === "CHANNEL_ERROR") {
        showMessage(
          "dashboard-status",
          "Live updates unavailable. Use Refresh data to reload.",
        );
      }
    });
}

async function logout() {
  if (realtimeChannel) {
    await db.removeChannel(realtimeChannel);
    realtimeChannel = null;
  }

  await db.auth.signOut();
  allGuests = [];
  $("login-form").reset();
  showDashboard(false);
  showMessage("login-status", "You have signed out.");
}

async function checkExistingSession() {
  const { data } = await db.auth.getSession();
  const user = data.session?.user;

  if (user?.email?.toLowerCase() === ADMIN_EMAIL) {
    await loadDashboard();
    subscribeToChanges();
  } else {
    if (user) await db.auth.signOut();
    showDashboard(false);
  }
}

$("login-form").addEventListener("submit", login);
$("logout-button").addEventListener("click", logout);
$("refresh-button").addEventListener("click", loadDashboard);
$("guest-search").addEventListener("input", renderGuestTable);

db.auth.onAuthStateChange((event, session) => {
  if (event === "SIGNED_OUT") {
    showDashboard(false);
  }
});

showDashboard(false);
checkExistingSession();

async function editGuest(id) {
  const guest = allGuests.find((item) => String(item.id) === String(id));
  if (!guest) return;

  const name = prompt("Guest name:", guest.guest_name);
  if (name === null) return;

  if (!name.trim()) {
    alert("Guest name cannot be empty.");
    return;
  }

  const response = prompt("Enter attending or not_attending:", guest.response);

  if (response === null) return;

  const cleanResponse = response.trim().toLowerCase();

  if (!["attending", "not_attending"].includes(cleanResponse)) {
    alert("Please enter attending or not_attending.");
    return;
  }

  let attendeeCount = 1;

  if (cleanResponse === "attending") {
    const count = prompt("Number of attendees:", guest.attendee_count || 1);

    if (count === null) return;

    attendeeCount = Number(count);

    if (!Number.isInteger(attendeeCount) || attendeeCount < 1) {
      alert("Please enter a valid attendee count of at least 1.");
      return;
    }
  }

  const { error } = await db
    .from("guest_rsvps")
    .update({
      guest_name: name.trim(),
      response: cleanResponse,
      attendee_count: attendeeCount,
    })
    .eq("id", id);

  if (error) {
    alert("Unable to update guest: " + error.message);
    return;
  }

  await loadDashboard();
  showMessage("dashboard-status", "Guest details updated successfully.");
}

async function deleteGuest(id) {
  const guest = allGuests.find((item) => String(item.id) === String(id));
  if (!guest) return;

  const confirmed = confirm(
    `Delete the RSVP submitted by ${guest.guest_name}? This cannot be undone.`,
  );

  if (!confirmed) return;

  const { error } = await db.from("guest_rsvps").delete().eq("id", id);

  if (error) {
    alert("Unable to delete guest: " + error.message);
    return;
  }

  await loadDashboard();
  showMessage("dashboard-status", "RSVP deleted successfully.");
}

$("guest-table-body").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const id = button.dataset.id;

  if (button.dataset.action === "edit") {
    editGuest(id);
  }

  if (button.dataset.action === "delete") {
    deleteGuest(id);
  }
});
$("wishes-table-body").addEventListener("click", (event) => {
  const button = event.target.closest(".delete-wish-button");
  if (!button) return;

  deleteWish(button.dataset.id);
});

$("refresh-wishes-button").addEventListener("click", loadWishes);

loadWishes();
