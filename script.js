"use strict";

/* =====================================================================
   НАЛАШТУВАННЯ БІЗНЕСУ — редагуйте лише цей блок
   Порожнє значення "" приховує відповідне поле або кнопку.
   ===================================================================== */
const CONFIG = {
  name: "Назва барбершопу",
  eyebrow: "Барбершоп",
  city: "Одеса",

  hero: {
    line1: "Стрижка,",
    line2: "що тримає",
    line3: "характер",
    text: "Точна форма, охайна борода та спокійна атмосфера без поспіху.",
  },

  // Посилання на онлайн-запис (CRM), повна адреса з https://
  bookingUrl: "",

  // Запис: тільки імена користувачів, без @ та посилань
  telegram: "bukergold",
  instagram: "derkol_holk",

  // Контакти
  phone: "+380 67 600 00 00",            // напр. "+380 XX XXX XX XX"
  address: "вул. Люстдорфська дорога, 96 к1, Одеса, Одеська область, 65000",          // вулиця, будинок, місто
  mapUrl: "https://maps.app.goo.gl/McZQb1Aw8rm5XXQu5",           // посилання "Поділитися" з Google Maps
  hours: "Пн–Сб: 10:00–20:00\nНд: вихідний",            // напр. "Пн–Сб: 10:00–20:00\nНд: вихідний"

  // ПРИКЛАДИ цін — замініть на справжні, потім очистіть priceNote
  priceNote: "Ціни наведені як приклад і потребують уточнення.",
  services: [
    { name: "Чоловіча стрижка",  text: "Консультація, стрижка, миття та укладання.", price: "500 грн", time: "60 хв" },
    { name: "Стрижка машинкою",  text: "Одна або кілька насадок, окантовка.",       price: "300 грн", time: "30 хв" },
    { name: "Оформлення бороди", text: "Форма, контур і догляд.",                   price: "350 грн", time: "30 хв" },
    { name: "Стрижка + борода",  text: "Повний образ за один візит.",               price: "750 грн", time: "90 хв" },
    { name: "Королівське гоління", text: "Гарячі рушники та гоління бритвою.",      price: "450 грн", time: "45 хв" },
  ],

  // Фото: покладіть файли в папку images і вкажіть шлях, напр. "images/work-1.webp"
  gallery: [
    { src: "images/work-1.webp", title: "Фейд" },
    { src: "images/work-2.webp", title: "Класика" },
    { src: "images/work-3.webp", title: "Борода" },
    { src: "images/work-4.webp", title: "Текстурна стрижка" },
  ],

  // Майстри: порожній список приховує блок.
  // Приклад: { name: "Імʼя", role: "Барбер", photo: "images/master.webp" }
  masters: [ { name: "Олег", role: "Барбер", photo: "images/master-1.webp" } ],

  // Часті питання: порожній список приховує блок.
  // Приклад: { question: "Питання?", answer: "Відповідь." }
  faq: [],
};
/* ===================== Кінець налаштувань ============================ */

const $ = (selector) => document.querySelector(selector);

// Безпечне створення елементів (текст не інтерпретується як HTML)
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(Boolean));
  return node;
}

const external = { target: "_blank", rel: "noopener noreferrer" };
const handle = (value) => value.trim().replace(/^@/, "");
const telegramUrl = CONFIG.telegram && `https://t.me/${handle(CONFIG.telegram)}`;
const instagramUrl = CONFIG.instagram && `https://ig.me/m/${handle(CONFIG.instagram)}`;
const profileUrl = CONFIG.instagram && `https://www.instagram.com/${handle(CONFIG.instagram)}/`;

function renderTexts() {
  document.querySelectorAll("[data-text]").forEach((node) => {
    const value = node.dataset.text.split(".").reduce((obj, key) => obj?.[key], CONFIG);
    if (value) node.textContent = value;
  });
  document.title = [CONFIG.name?.trim() || "Барбершоп", "стрижки та догляд за бородою"].join(" — ");
  $("#year").textContent = new Date().getFullYear();
}

const MARQUEE_SPEED = 60; // пікселів за секунду

function renderMarquee() {
  const track = $("#marquee");
  const names = CONFIG.services.map((item) => item.name).filter(Boolean);
  track.parentElement.hidden = !names.length;
  if (!names.length) return;

  const items = () => names.map((name) => el("span", { textContent: name }));
  let lastWidth = 0;
  const fill = () => {
    track.replaceChildren(...items());
    const setWidth = track.getBoundingClientRect().width;
    if (!setWidth) return;
    // Половина стрічки має бути не вужчою за екран
    const copies = Math.ceil(window.innerWidth / setWidth) + 1;
    track.replaceChildren(...Array.from({ length: copies * 2 }, items).flat());
    track.style.animationDuration = `${(setWidth * copies) / MARQUEE_SPEED}s`;
    lastWidth = window.innerWidth;
  };

  fill();
  document.fonts?.ready.then(fill);
  // На телефонах resize спрацьовує і від панелі браузера, тому зважаємо лише на ширину
  window.addEventListener("resize", () => { if (window.innerWidth !== lastWidth) fill(); });
}

function renderServices() {
  $("#servicesList").replaceChildren(...CONFIG.services.map((s, i) =>
    el("li", { className: "service reveal" },
      el("span", { className: "service__num", textContent: String(i + 1).padStart(2, "0") }),
      el("div", {},
        el("h3", { textContent: s.name }),
        el("p", { textContent: s.text })),
      el("div", { className: "service__meta" },
        el("span", { className: "service__price", textContent: s.price }),
        el("span", { className: "service__time", textContent: s.time })))
  ));
  $("#priceNote").textContent = CONFIG.priceNote;
}

function renderGallery() {
  const dialog = $("#lightbox");
  let trigger = null;
  const placeholder = () => el("span", { className: "work__empty", textContent: "Місце для фото" });

  $("#galleryGrid").replaceChildren(...CONFIG.gallery.map(({ src, title }) => {
    const card = el(src ? "button" : "figure", { className: "work reveal" });
    const caption = el("span", { className: "work__caption", textContent: title });
    if (!src) {
      card.append(placeholder(), caption);
      return card;
    }
    card.type = "button";
    const img = el("img", { src, alt: title, loading: "lazy", decoding: "async" });
    img.addEventListener("error", () => { img.replaceWith(placeholder()); card.disabled = true; });
    card.append(img, caption);
    card.addEventListener("click", () => {
      const big = dialog.querySelector("img");
      big.src = src;
      big.alt = title;
      dialog.querySelector("p").textContent = title;
      trigger = card;
      dialog.showModal();
    });
    return card;
  }));

  dialog.addEventListener("close", () => trigger?.focus({ preventScroll: true }));
  dialog.querySelector("button").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
}

function renderMasters() {
  $("#masters").hidden = !CONFIG.masters.length;
  $("#mastersList").replaceChildren(...CONFIG.masters.map(({ name, role, photo }) => {
    const img = photo ? el("img", { src: photo, alt: name, loading: "lazy", decoding: "async" }) : null;
    img?.addEventListener("error", () => img.remove());
    return el("article", { className: "master reveal" },
      img, el("h3", { textContent: name }), el("p", { textContent: role }));
  }));
}

function renderFaq() {
  $("#faq").hidden = !CONFIG.faq.length;
  $("#faqList").replaceChildren(...CONFIG.faq.map(({ question, answer }) =>
    el("details", { className: "faq reveal" },
      el("summary", { textContent: question }),
      el("p", { textContent: answer }))));
}

// Нумерує лише видимі блоки
function numberSections() {
  [...document.querySelectorAll("[data-label]")]
    .filter((node) => !node.closest("[hidden]"))
    .forEach((node, i) => { node.textContent = `${String(i + 1).padStart(2, "0")} — ${node.dataset.label}`; });
}

function renderBooking() {
  const links = [["Записатися онлайн", CONFIG.bookingUrl], ["Записатися в Telegram", telegramUrl], ["Записатися в Instagram", instagramUrl]]
    .filter(([, url]) => url)
    .map(([label, url], i) =>
      el("a", { className: i ? "btn btn--ghost" : "btn", href: url, textContent: label, ...external }));

  $("#bookingButtons").replaceChildren(...(links.length
    ? links
    : [el("p", { className: "note", textContent: "Онлайн-запис скоро буде доступний." })]));
}

function renderContacts() {
  const phoneUrl = CONFIG.phone && `tel:${CONFIG.phone.replace(/[^+\d]/g, "")}`;
  const items = [
    ["Адреса", CONFIG.address, CONFIG.mapUrl],
    ["Графік роботи", CONFIG.hours, ""],
    ["Телефон", CONFIG.phone, phoneUrl],
    ["Telegram", CONFIG.telegram && `@${handle(CONFIG.telegram)}`, telegramUrl],
    ["Instagram", CONFIG.instagram && `@${handle(CONFIG.instagram)}`, profileUrl],
  ].filter(([, value]) => value);

  if (!items.length) items.push(["Контакти", "Інформація незабаром з’явиться.", ""]);

  $("#contactsList").replaceChildren(...items.map(([label, value, url]) => {
    const isWeb = url && url.startsWith("http");
    const content = url
      ? el("a", { className: "link", href: url, textContent: value, ...(isWeb ? external : {}) })
      : el("p", { textContent: value });
    return el("div", { className: "contact" }, el("h3", { textContent: label }), content);
  }));
}

function initHeader() {
  const header = $(".header");
  const burger = $(".burger");
  const setMenu = (open) => {
    header.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
  };
  burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
  $("#nav").addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  $(".header__cta").addEventListener("click", () => setMenu(false));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 20);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

function initReveal() {
  if (!("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("js");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0, rootMargin: "0px 0px -24px 0px" });
  document.querySelectorAll(".reveal").forEach((node) => observer.observe(node));
}

renderTexts();
renderMarquee();
renderServices();
renderGallery();
renderMasters();
renderFaq();
renderBooking();
renderContacts();
numberSections();
initHeader();
initReveal();
