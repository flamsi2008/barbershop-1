"use strict";

/* ===== КАРТА: вкажіть координати свого барбершопу =====
   Google Maps → правий клік по будівлі → натисніть на цифри, щоб скопіювати. */
const MAP_CONFIG = {
  coords: "46.41717089610655, 30.72273495051197",   // ПРИКЛАД (центр Києва)
  zoom: 16,
  note: "", // після заміни координат залиште ""
};

(function () {
  const LEAFLET = "https://unpkg.com/leaflet@1.9.4/dist/leaflet";
  const section = $("#map");
  const box = $("#mapBox");
  const point = MAP_CONFIG.coords.split(",").map((v) => parseFloat(v));
  const valid = point.length === 2 && point.every(Number.isFinite)
    && Math.abs(point[0]) <= 90 && Math.abs(point[1]) <= 180;

  /* ---------- Підвал ---------- */
  const column = (title, nodes) => nodes.length
    && el("div", { className: "footer__col" }, el("h3", { textContent: title }), ...nodes);
  const text = (value) => value && el("p", { textContent: value });
  const link = (label, href, newTab) => href
    && el("a", { href, textContent: label, ...(newTab ? external : {}) });

  $("#footerHours").textContent = CONFIG.hours;
  $("#footerColumns").replaceChildren(...[
    column("Контакти", [
      text(CONFIG.address),
      link(CONFIG.phone, CONFIG.phone && `tel:${CONFIG.phone.replace(/[^+\d]/g, "")}`),
    ].filter(Boolean)),
    column("Послуги", CONFIG.services.map((s) => link(s.name, "#services")).filter(Boolean)),
    column("Ми в мережі", [
      link("Telegram ↗", telegramUrl, true),
      link("Instagram ↗", profileUrl, true),
    ].filter(Boolean)),
  ].filter(Boolean));

  /* ---------- Карта ---------- */
  if (!valid) return; // без координат блок залишається прихованим
  section.hidden = false;
  numberSections();

  $("#mapAddress").textContent = CONFIG.address;
  $("#mapNote").textContent = MAP_CONFIG.note;
  $("#mapRoute").href = CONFIG.mapUrl
    || `https://www.google.com/maps/dir/?api=1&destination=${point.join(",")}`;

  const fail = () => { box.textContent = "Карта не завантажилася. Скористайтеся кнопкою маршруту."; };

  function draw() {
    const map = L.map(box, {
      center: point,
      zoom: MAP_CONFIG.zoom,
      scrollWheelZoom: false,      // колесо миші гортає сторінку
      dragging: !L.Browser.mobile, // палець теж гортає сторінку
    });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      referrerPolicy: "strict-origin-when-cross-origin",
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
    const icon = L.divIcon({ className: "pin", html: "<span>✂</span>", iconSize: [56, 56], iconAnchor: [28, 28] });
    L.marker(point, { icon, title: CONFIG.name, alt: CONFIG.name, keyboard: false }).addTo(map);
  }

  // Бібліотеку завантажуємо лише тоді, коли відвідувач наближається до карти
  function load() {
    document.head.append(el("link", {
      rel: "stylesheet", href: `${LEAFLET}.css`, crossOrigin: "",
      integrity: "sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=",
    }));
    const script = el("script", {
      src: `${LEAFLET}.js`, crossOrigin: "",
      integrity: "sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=",
    });
    script.onload = draw;
    script.onerror = fail;
    document.head.append(script);
  }

  if (!("IntersectionObserver" in window)) return load();
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    load();
  }, { rootMargin: "400px" });
  observer.observe(box);
})();
