/* ============================================================
   Andrea Feliz Calvo — CV interactions
   ============================================================ */

/*
 * CONTACT FORM
 * Messages are sent directly through FormSubmit (formsubmit.co) and forwarded
 * to CONTACT_EMAIL. The very first message triggers an activation email to that
 * address; nothing is forwarded until the "Activate" link in it is clicked.
 * After activation FormSubmit offers a random alias: you can replace the email
 * in the URL below with it, e.g. "https://formsubmit.co/ajax/abc123def456".
 * Leave FORM_ENDPOINT empty to go back to opening the visitor's email app.
 */
const FORM_ENDPOINT = "https://formsubmit.co/ajax/hello@andreafeliz.eu";
const CONTACT_EMAIL = "hello@andreafeliz.eu";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- Language: English (written in the HTML), German (i18n-de.js), Spanish (i18n-es.js) ---------- */
const I18N = (() => {
  const DICTS = { de: window.I18N_DE || {}, es: window.I18N_ES || {} };
  const LANGS = ["en", "de", "es"];
  const NAMES = { en: "English", de: "Deutsch", es: "Español" };
  const metaDesc = document.querySelector('meta[name="description"]');
  // English strings used only by the script
  const EN_STR = {
    "meta.title": document.title,
    "meta.description": metaDesc ? metaDesc.content : "",
    "roles": JSON.parse(document.querySelector(".typed")?.dataset.roles || "[]"),
    "form.from": "from",
    "form.err": "Please fill in your name, a valid email and a message.",
    "form.okMail": "Your email app should open with the message ready to send.",
    "form.sending": "Sending…",
    "form.okSent": "Thanks! Your message is on its way — I’ll get back to you soon.",
    "form.fail": "Something went wrong. Please email me directly at",
  };
  // Remember the English HTML/attributes so we can switch back
  const textNodes = [...document.querySelectorAll("[data-i18n]")];
  textNodes.forEach((n) => { n._en = n.innerHTML; });
  const attrNodes = [...document.querySelectorAll("[data-i18n-attr]")];
  attrNodes.forEach((n) => {
    n._attrs = n.dataset.i18nAttr.split(";").map((pair) => {
      const [attr, key] = pair.split(":").map((x) => x.trim());
      return { attr, key, en: n.getAttribute(attr) };
    });
  });

  let lang = "en";
  const listeners = [];
  const tr = (key) => (lang !== "en" && DICTS[lang][key] != null ? DICTS[lang][key] : null);
  const t = (key) => tr(key) ?? EN_STR[key];

  // Language switch: one circle with the current language; it opens downwards to show the other two
  const sw = document.querySelector(".lang-switch");
  const current = sw?.querySelector(".lang-switch__current");
  const options = sw ? [...sw.querySelectorAll(".lang-switch__options [data-lang]")] : [];
  const setOpen = (open) => {
    if (!sw) return;
    sw.classList.toggle("is-open", open);
    current.setAttribute("aria-expanded", String(open));
    options.forEach((b) => { b.tabIndex = open ? 0 : -1; });
  };

  const apply = (next) => {
    lang = LANGS.includes(next) ? next : "en";
    document.documentElement.lang = lang;
    textNodes.forEach((n) => { n.innerHTML = tr(n.dataset.i18n) ?? n._en; });
    attrNodes.forEach((n) => n._attrs.forEach(({ attr, key, en }) => {
      const v = tr(key);
      n.setAttribute(attr, v != null ? v.replace(/&amp;/g, "&") : en);
    }));
    document.title = t("meta.title");
    if (metaDesc) metaDesc.content = t("meta.description");
    if (current) {
      current.textContent = lang.toUpperCase();
      current.setAttribute("aria-label", `Language: ${NAMES[lang]}. Change language`);
      options.forEach((b) => { b.hidden = b.dataset.lang === lang; });
    }
    listeners.forEach((fn) => fn(lang));
  };

  // Initial language: ?lang=… in the URL, then the visitor's last choice, then the browser language
  const fromUrl = new URLSearchParams(location.search).get("lang");
  let saved = null;
  try { saved = localStorage.getItem("lang"); } catch {}
  const browser = (navigator.languages || [navigator.language || ""])
    .map((l) => l.slice(0, 2).toLowerCase()).find((l) => LANGS.includes(l));
  apply(fromUrl || saved || browser || "en");

  if (sw) {
    setOpen(false);
    current.addEventListener("click", () => setOpen(!sw.classList.contains("is-open")));
    options.forEach((b) => b.addEventListener("click", () => {
      apply(b.dataset.lang);
      try { localStorage.setItem("lang", lang); } catch {}
      const url = new URL(location.href);
      url.searchParams.set("lang", lang);
      history.replaceState(null, "", url);
      setOpen(false);
      current.focus();
    }));
    document.addEventListener("click", (e) => { if (!sw.contains(e.target)) setOpen(false); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && sw.classList.contains("is-open")) { setOpen(false); current.focus(); }
    });
  }

  return { t, get lang() { return lang; }, onChange: (fn) => listeners.push(fn) };
})();

/* ---------- Reveal on scroll (with stagger between siblings) ---------- */
(() => {
  const els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("is-in"));
    return;
  }
  // stagger elements that share a parent
  const groups = new Map();
  els.forEach((el) => {
    const i = groups.get(el.parentElement) || 0;
    el.style.setProperty("--d", `${Math.min(i, 6) * 0.07}s`);
    groups.set(el.parentElement, i + 1);
  });
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    }),
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );
  els.forEach((el) => io.observe(el));
})();

/* ---------- Replay the section icon's mini animation on hover ---------- */
(() => {
  if (reduceMotion) return;
  document.querySelectorAll(".section__title").forEach((title) => {
    const icon = title.querySelector(".ico--title");
    if (!icon) return;
    let busy = false;
    title.addEventListener("mouseenter", () => {
      if (busy || !title.classList.contains("is-in")) return;
      busy = true;
      icon.style.animation = "none";
      void icon.offsetWidth;            // restart the CSS animation
      icon.style.animation = "";
      icon.style.animationDelay = "0s";
      icon.addEventListener("animationend", () => { busy = false; }, { once: true });
    });
  });
})();

/* ---------- Count-up stats ---------- */
(() => {
  const nums = document.querySelectorAll("[data-count]");
  const run = (el) => {
    const target = +el.dataset.count;
    if (reduceMotion) { el.textContent = target; return; }
    const dur = 1400, t0 = performance.now();
    const tick = (t) => {
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { run(e.target); io.unobserve(e.target); }
  }), { threshold: 0.6 });
  nums.forEach((n) => io.observe(n));
})();

/* ---------- Smooth accordions on <details> ---------- */
(() => {
  document.querySelectorAll("details.item").forEach((d) => {
    // index each timeline step so the CSS can stagger dots and lines
    d.querySelectorAll(".timeline li").forEach((li, i) => li.style.setProperty("--i", i));
    if (d.open) d.classList.add("is-open");
    const body = d.querySelector(".item__body");
    d.querySelector("summary").addEventListener("click", (ev) => {
      ev.preventDefault();
      if (d.open) {
        d.classList.remove("is-open");
        if (reduceMotion) { d.open = false; return; }
        const done = (e) => {
          if (e.propertyName !== "grid-template-rows") return;
          body.removeEventListener("transitionend", done);
          if (!d.classList.contains("is-open")) d.open = false;
        };
        body.addEventListener("transitionend", done);
      } else {
        d.open = true;
        requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add("is-open")));
      }
    });
  });
})();

/* ---------- Brands: one row per page, arrows to browse (never moves on its own) ---------- */
(() => {
  const grid = document.querySelector(".brands__grid");
  const nav = document.querySelector(".brands__nav");
  if (!grid || !nav) return;
  const items = [...grid.children];
  const count = nav.querySelector(".brands__count");
  let page = 0;
  const ROWS = 1;
  const perPage = () => (parseInt(getComputedStyle(grid).getPropertyValue("--cols"), 10) || 6) * ROWS;

  const render = () => {
    const per = perPage();
    const pages = Math.ceil(items.length / per);
    if (pages <= 1) {
      nav.hidden = true; grid.classList.remove("is-paged");
      items.forEach((li) => { li.hidden = false; });
      return;
    }
    nav.hidden = false; grid.classList.add("is-paged");
    page = Math.min(page, pages - 1);
    items.forEach((li, i) => { li.hidden = i < page * per || i >= (page + 1) * per; });
    count.textContent = `${page + 1} / ${pages}`;
  };

  nav.querySelectorAll("[data-dir]").forEach((btn) => btn.addEventListener("click", () => {
    const pages = Math.ceil(items.length / perPage());
    const go = () => { page = (page + Number(btn.dataset.dir) + pages) % pages; render(); };
    if (reduceMotion) return go();
    grid.classList.add("is-fading");
    setTimeout(() => { go(); grid.classList.remove("is-fading"); }, 180);
  }));

  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(render, 120); });
  render();
})();

/* ---------- Typewriter: job titles type, pause, erase, next ---------- */
(() => {
  const el = document.querySelector(".typed");
  if (!el) return;
  let roles = I18N.t("roles");
  // Screen readers get the full list once instead of the animation
  const line = el.closest(".profile__role");
  line.setAttribute("aria-label", roles.join(", "));
  el.textContent = roles[0];

  // Reserve the height of the tallest title so the buttons below never jump,
  // even when a long title wraps onto two lines. Re-measured on resize.
  const reserve = () => {
    const current = el.textContent;
    line.style.removeProperty("--role-h");
    let max = 0;
    roles.forEach((r) => { el.textContent = r; max = Math.max(max, line.offsetHeight); });
    el.textContent = current;
    line.style.setProperty("--role-h", `${max}px`);
  };
  reserve();
  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(reserve, 120); });
  document.fonts?.ready.then(reserve);

  const TYPE = 75, ERASE = 40, HOLD = 1800, GAP = 350;
  let r = 0, i = roles[0].length, erasing = true;

  // Switching language restarts the list in the new language
  I18N.onChange(() => {
    roles = I18N.t("roles");
    line.setAttribute("aria-label", roles.join(", "));
    r = 0; i = roles[0].length; erasing = true;
    el.textContent = roles[0];
    reserve();
  });

  if (reduceMotion) return;
  const step = () => {
    const word = roles[r];
    if (erasing) {
      i--;
      el.textContent = word.slice(0, i);
      if (i === 0) { erasing = false; r = (r + 1) % roles.length; return setTimeout(step, GAP); }
      return setTimeout(step, ERASE);
    }
    i++;
    el.textContent = roles[r].slice(0, i);
    if (i === roles[r].length) { erasing = true; return setTimeout(step, HOLD); }
    setTimeout(step, TYPE);
  };
  setTimeout(step, HOLD + 600); // first title is already shown on load
})();

/* ---------- Contact form ---------- */
(() => {
  const form = document.getElementById("contact-form");
  const note = form.querySelector(".form__note");
  const btn = form.querySelector("button[type=submit]");
  const setNote = (msg, cls) => { note.textContent = msg; note.className = `form__note ${cls || ""}`; };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    let valid = true;
    form.querySelectorAll("[required]").forEach((f) => {
      const ok = f.checkValidity() && f.value.trim() !== "";
      f.closest(".field").classList.toggle("is-invalid", !ok);
      if (!ok) valid = false;
    });
    if (!valid) { setNote(I18N.t("form.err"), "err"); return; }

    const data = Object.fromEntries(new FormData(form));
    if (data._honey) return;   // hidden anti-spam field: only bots fill it in

    if (!FORM_ENDPOINT) {
      const subject = `${data.topic} — ${I18N.t("form.from")} ${data.name}`;
      const body = `${data.message}\n\n— ${data.name} (${data.email})`;
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setNote(I18N.t("form.okMail"), "ok");
      return;
    }

    btn.disabled = true;
    setNote(I18N.t("form.sending"));
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          _subject: `${data.topic} — ${I18N.t("form.from")} ${data.name}`,
          _template: "table",
        }),
      });
      const reply = await res.json().catch(() => ({}));
      // FormSubmit answers {"success":"true"} when the message was accepted
      if (!res.ok || String(reply.success) !== "true") throw new Error(reply.message || res.status);
      form.reset();
      setNote(I18N.t("form.okSent"), "ok");
    } catch {
      setNote(`${I18N.t("form.fail")} ${CONTACT_EMAIL}.`, "err");
    } finally {
      btn.disabled = false;
    }
  });

  form.addEventListener("input", (e) => e.target.closest(".field")?.classList.remove("is-invalid"));
})();
