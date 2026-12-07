import { catalog } from "./catalog.js";

const params = new URLSearchParams(location.search);
const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const dateLabel = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
const filters = ["location", "arrival", "departure", "guests", "budget", "type", "sort", "saved"];
const money = (amount) => currency.format(amount);
const countLabel = (count, singular, plural = singular + "s") =>
  `${count} ${count === 1 ? singular : plural}`;
const findStay = (id) => catalog.find((stay) => stay.id === id) ?? catalog[0];
const photo = (stay) => `assets/${stay.id}.webp`;

function linkTo(path, values) {
  const query = new URLSearchParams(values).toString();
  return query ? `${path}?${query.replaceAll("&", "&amp;")}` : path;
}

function selectParams(keys, source = params) {
  return [...source].filter(([key, value]) => keys.includes(key) && value);
}

function today() {
  const date = new Date();
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, "0"))
    .join("-");
}

function parseDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? "")) return null;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === value ? date : null;
}

function configureDates(form) {
  const { arrival, departure } = form.elements;
  arrival.min = departure.min = today();
  function validate() {
    const invalidRange = arrival.value && departure.value && departure.value <= arrival.value;
    const message = invalidRange ? "Choose a check-out date after check-in." : "";
    departure.setCustomValidity(message);
    if (message) departure.setAttribute("aria-invalid", "true");
    else departure.removeAttribute("aria-invalid");
    const error = form.querySelector("[data-date-error]");
    error.textContent = message;
    error.hidden = !message;
  }
  form.addEventListener("input", validate);
  window.addEventListener("pageshow", validate);
  return validate;
}

function configureNavigation() {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("navigation");
  const mobile = matchMedia("(max-width: 54.99rem)");

  function setOpen(open) {
    toggle.setAttribute("aria-expanded", String(open));
  }
  toggle.hidden = false;
  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") === "false"));
  toggle.closest("header").addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      mobile.matches &&
      toggle.getAttribute("aria-expanded") === "true"
    ) {
      setOpen(false);
      toggle.focus();
    }
  });
  mobile.addEventListener("change", ({ matches }) => {
    if (matches && nav.contains(document.activeElement)) toggle.focus();
    setOpen(false);
    if (!matches && document.activeElement === toggle) nav.querySelector("a").focus();
  });
}

const storageKey = "tide-haven-saved";
let saved = new Set();
try {
  const stored = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(stored)) saved = new Set(stored);
} catch {
  // The saved view remains available for this page when storage is restricted.
}

function toggleSave(id) {
  if (saved.has(id)) saved.delete(id);
  else saved.add(id);
  try {
    localStorage.setItem(storageKey, JSON.stringify([...saved]));
  } catch {
    // Some browsing modes deny storage.
  }
}

function staySpecs(stay) {
  return [
    countLabel(stay.guests, "guest"),
    countLabel(stay.beds, "bed"),
    countLabel(stay.baths, "bath"),
  ].join(" · ");
}

function card(stay, details = []) {
  const url = linkTo("property-detail.html", [["stay", stay.id], ...details]);
  return `<article class="property-card">
    <div class="card-photo">
      <img src="${photo(stay)}" alt="${stay.alt}" width="800" height="534" loading="lazy">
      <button class="save-button" type="button" data-save="${stay.id}"
        aria-label="Save ${stay.name}" aria-pressed="${saved.has(stay.id)}"><span aria-hidden="true">${saved.has(stay.id) ? "♥" : "♡"}</span></button>
    </div>
    <div class="card-body">
      <p class="eyebrow">${stay.type}</p>
      <h3><a href="${url}">${stay.name}</a></h3>
      <p class="card-meta">${stay.location}</p>
      <p class="card-meta">${staySpecs(stay)}</p>
      <div class="card-footer">
        <p class="price"><strong>${money(stay.rate)}</strong> / night</p>
        <a class="text-link" href="${url}" aria-label="View stay: ${stay.name}">View stay</a>
      </div>
    </div>
  </article>`;
}

function configureCatalog() {
  const featured = document.querySelector("[data-featured]");
  const results = document.querySelector("[data-results]");
  if (featured)
    featured.innerHTML = catalog
      .slice(0, 3)
      .map((stay) => card(stay))
      .join("");
  if (!results) return;

  const state = new URLSearchParams(params);
  const form = document.querySelector("[data-filter-form]");
  const toolbar = document.querySelector("[data-results-toolbar]");
  const sort = document.getElementById("sort");
  const savedButton = document.querySelector("[data-show-saved]");
  const empty = document.querySelector("[data-empty]");
  const count = document.querySelector("[data-count]");
  const dateNotice = document.querySelector("[data-date-notice]");
  const panel = document.querySelector("[data-filter-panel]");
  const desktop = matchMedia("(min-width: 55rem)");
  panel.open = desktop.matches || [...params].some(([key, value]) => key === "location" && value);
  desktop.addEventListener("change", ({ matches }) => {
    if (matches) panel.open = true;
  });

  for (const field of form.elements) {
    if (field.type === "checkbox") field.checked = state.getAll("type").includes(field.value);
    else if (field.name && state.has(field.name)) {
      field.value = state.get(field.name);
      if (field.validity.rangeOverflow || field.validity.rangeUnderflow) field.value = "";
    }
  }
  sort.value = state.get("sort") || "popular";
  if (!sort.value) sort.value = "popular";
  form.elements.sort.value = sort.value;
  toolbar.hidden = false;

  function render() {
    const query = (state.get("location") ?? "").trim().toLowerCase();
    const guests = Number(state.get("guests"));
    const budget = state.get("budget") || Infinity;
    const types = state.getAll("type");
    const savedOnly = state.get("saved") === "1";
    const matches = catalog.filter(
      (stay) =>
        (!savedOnly || saved.has(stay.id)) &&
        (!query || `${stay.location} ${stay.name}`.toLowerCase().includes(query)) &&
        !(guests > stay.guests) &&
        !(Number(budget) >= 0 && stay.rate > Number(budget)) &&
        (!types.length || types.includes(stay.type.toLowerCase())),
    );
    if (sort.value === "price-low") matches.sort((a, b) => a.rate - b.rate);
    if (sort.value === "price-high") matches.sort((a, b) => b.rate - a.rate);
    results.innerHTML = matches.map((stay) => card(stay, selectParams(filters, state))).join("");
    count.textContent = countLabel(matches.length, savedOnly ? "saved stay" : "stay") + " found";
    savedButton.setAttribute("aria-pressed", String(savedOnly));
    empty.hidden = matches.length > 0;
    if (
      dateNotice.hidden &&
      (parseDate(state.get("arrival")) || parseDate(state.get("departure")))
    ) {
      dateNotice.textContent =
        "Your dates carry to checkout. The sample catalog does not check live availability.";
      dateNotice.hidden = false;
    }
  }

  function update(key, value) {
    if (value) state.set(key, value);
    else state.delete(key);
    form.elements[key].value = value;
    const query = state.toString();
    history.replaceState(null, "", query ? `?${query}` : location.pathname);
    render();
  }

  sort.addEventListener("change", () => update("sort", sort.value));
  savedButton.addEventListener("click", () =>
    update("saved", state.get("saved") === "1" ? "" : "1"),
  );
  results.addEventListener("stay-unsaved", () => {
    if (state.get("saved") !== "1") return;
    render();
    (results.querySelector("[data-save]") ?? savedButton).focus();
  });
  render();
}

function configureDetail() {
  const detail = document.querySelector("[data-property-detail]");
  if (!detail) return;
  const stay = findStay(params.get("stay"));
  document.title = `${stay.name} | Tide & Haven`;
  const back = document.querySelector("[data-back-results]");
  back.href = linkTo("properties.html", selectParams(filters)).replaceAll("&amp;", "&");
  const dates = selectParams(["arrival", "departure", "guests"]);
  detail.innerHTML = `<header class="page-heading">
      <p class="eyebrow">${stay.type}</p>
      <h1>${stay.name}</h1>
      <p>${stay.location} · ${staySpecs(stay)}</p>
    </header>
    <img class="detail-image" src="${photo(stay)}" alt="${stay.alt}" width="800" height="534">
    <div class="detail-grid">
      <section class="panel stack">
        <div><h2>About this stay</h2><p>${stay.description}</p></div>
        <div><h3>Amenities</h3><ul class="amenities">${stay.amenities.map((amenity) => `<li>${amenity}</li>`).join("")}</ul></div>
      </section>
      <aside class="panel stack" aria-label="Stay price">
        <p class="price"><strong>${money(stay.rate)}</strong> / night</p>
        <p class="muted">Choose dates to see your estimated total, including the sample fees.</p>
        <a class="button" href="${linkTo("checkout-step1.html", [["stay", stay.id], ...dates])}">Plan this stay</a>
      </aside>
    </div>`;
}

function configureBooking() {
  const form = document.querySelector("[data-booking-form]");
  const review = document.querySelector("[data-review]");
  const confirmation = document.querySelector("[data-confirmation]");
  if (!form && !review && !confirmation) return;
  const stay = findStay(params.get("stay"));
  const dates = selectParams(["arrival", "departure", "guests"]);
  const bookingParams = [["stay", stay.id], ...dates];
  const editLink = linkTo("checkout-step1.html", bookingParams);

  if (form) {
    form.elements.stay.value = stay.id;
    for (const [key, value] of dates) form.elements[key].value = value;
    for (const option of form.elements.guests.options)
      option.disabled = Number(option.value) > stay.guests;
    const guests = Number(form.elements.guests.value);
    if (!guests || guests > stay.guests)
      form.elements.guests.value = String(Math.min(2, stay.guests));
    document.querySelector("[data-stay-name]").textContent = `${stay.name} · ${stay.location}`;
    document.querySelector("[data-back-property]").href = `property-detail.html?stay=${stay.id}`;
    return;
  }

  document.querySelector("[data-start-booking]").href = editLink.replaceAll("&amp;", "&");
  const arrival = parseDate(params.get("arrival"));
  const departure = parseDate(params.get("departure"));
  const guests = Number(params.get("guests"));
  if (
    !arrival ||
    !departure ||
    params.get("arrival") < today() ||
    departure <= arrival ||
    !Number.isInteger(guests) ||
    guests < 1 ||
    guests > stay.guests ||
    (confirmation && params.get("reviewed") !== "1")
  )
    return;

  const nights = (departure - arrival) / 86_400_000;
  const subtotal = nights * stay.rate;
  const fees = { cleaning: 25, service: 20 };
  const total = subtotal + fees.cleaning + fees.service;
  const dateRange = `${dateLabel.format(arrival)} – ${dateLabel.format(departure)}`;
  const guestLabel = countLabel(guests, "guest");
  document.querySelector("[data-booking-empty]").hidden = true;

  if (review) {
    review.innerHTML = `<div>
        <h2>${stay.name}</h2>
        <p>${dateRange} · ${guestLabel}</p>
      </div>
      <dl class="summary">
        <div><dt>${countLabel(nights, "night")} × ${money(stay.rate)}</dt><dd>${money(subtotal)}</dd></div>
        <div><dt>Cleaning fee</dt><dd>${money(fees.cleaning)}</dd></div>
        <div><dt>Service fee</dt><dd>${money(fees.service)}</dd></div>
        <div class="total"><dt>Estimated total (USD)</dt><dd>${money(total)}</dd></div>
      </dl>
      <p class="notice">No payment is collected and no reservation is made in this demo.</p>
      <div class="actions">
        <a class="button" href="${linkTo("checkout-step4.html", [...bookingParams, ["reviewed", "1"]])}">Finish demo booking</a>
        <a class="text-link" href="${editLink}">Edit dates or guests</a>
      </div>`;
    review.hidden = false;
  } else {
    confirmation.innerHTML = `<h2>Demo booking complete</h2>
      <p>${stay.name} · ${dateRange} · ${guestLabel}</p>
      <p>Sample total: <strong>${money(total)} USD</strong></p>
      <p class="notice">No reservation was created and no payment was collected.</p>
      <div class="actions">
        <a class="button" href="properties.html">Browse more properties</a>
        <a class="text-link" href="index.html">Return home</a>
      </div>`;
    confirmation.hidden = false;
  }
}

function configureContact() {
  const form = document.querySelector("[data-contact-form]");
  if (!form) return;
  const status = form.querySelector("[data-contact-status]");
  form.querySelector("[type=submit]").disabled = false;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    status.textContent = "Your sample message passes the form checks. Nothing was sent.";
  });
  form.addEventListener("input", () => {
    status.textContent = "";
  });
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-save]");
  if (!button) return;
  const id = button.dataset.save;
  toggleSave(id);
  const isSaved = saved.has(id);
  button.setAttribute("aria-pressed", String(isSaved));
  button.firstElementChild.textContent = isSaved ? "♥" : "♡";
  if (!isSaved) button.dispatchEvent(new Event("stay-unsaved", { bubbles: true }));
});

configureNavigation();
configureCatalog();
configureDetail();
configureBooking();
configureContact();
document.querySelectorAll("form[data-dates]").forEach((form) => configureDates(form)());
