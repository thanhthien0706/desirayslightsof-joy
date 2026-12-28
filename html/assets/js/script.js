/**
 * DESIRAY'S LIGHTS OF JOY (DLOJ) - OFFICIAL JAVASCRIPT
 * 100% Pure Vanilla JS (Zero External Libraries, Zero Frameworks)
 * Shared by every page
 */

document.addEventListener("DOMContentLoaded", () => {

  // ==========================================
  // 4. LIGHTS OFF MODE TOGGLE (soft pink by default, dark neon-glow mode on request)
  // ==========================================
  const nightModeToggles = [
    document.getElementById("nightModeToggle"),
    document.getElementById("nightModeToggleDonate"),
    document.getElementById("nightModeToggleAbout"),
    document.getElementById("nightModeToggleContact"),
    document.getElementById("nightModeToggleWhatWeDo"),
    document.getElementById("nightModeToggleChild")
  ].filter(Boolean);

  const savedTheme = localStorage.getItem("dloj_theme") || "light";

  function applyTheme(theme) {
    document.body.setAttribute("data-theme", theme);
    const isDark = theme === "dark";
    nightModeToggles.forEach(btn => {
      btn.setAttribute("aria-pressed", isDark ? "true" : "false");
    });
  }

  applyTheme(savedTheme);

  nightModeToggles.forEach(btn => {
    btn.addEventListener("click", () => {
      const isDark = document.body.getAttribute("data-theme") === "dark";
      const nextTheme = isDark ? "light" : "dark";
      applyTheme(nextTheme);
      localStorage.setItem("dloj_theme", nextTheme);
    });
  });

  // ==========================================
  // 8. WALL OF HOPE / GUESTBOOK
  // ==========================================
  const initialMessages = [
    {
      author: "Nurse Katie",
      location: "Rady Children's Hospital, San Diego",
      dedication: "For All Young Warriors",
      time: "2 hours ago",
      body: "Working on the 4th floor bone marrow unit, these neon lights bring the biggest smiles we see all week. Desiray's legacy is lighting up every single night shift!"
    },
    {
      author: "The Thompson Family",
      location: "San Marcos, CA",
      dedication: "In Memory of Desiray Joy",
      time: "Yesterday",
      body: "Marlene, your courage in turning grief into endless joy for other families is breathtaking. We sponsored a light in honor of Desiray, our forever Pink Buffalo Girl! 💖"
    },
    {
      author: "Dr. Jonathan Reyes",
      location: "Pediatric Oncology",
      dedication: "For Sophia & Mateo",
      time: "3 days ago",
      body: "A personalized bedside light does wonders for morale. When medical treatments get exhausting, having their own name glowing bright gives our patients a sense of identity and strength."
    },
    {
      author: "Emily & Marcus",
      location: "Carlsbad, CA",
      dedication: "For Brave Emma",
      time: "5 days ago",
      body: "Sending all our love and prayers to every child fighting right now. You are stronger than you know, and we are cheering for you every step of the way!"
    }
  ];

  const messagesList = document.getElementById("messagesList");
  const messageForm = document.getElementById("messageForm");

  function loadMessages() {
    const saved = localStorage.getItem("dloj_messages");
    let messages = saved ? JSON.parse(saved) : initialMessages;
    renderMessages(messages);
  }

  function renderMessages(messages) {
    if (!messagesList) return;
    messagesList.innerHTML = "";

    messages.forEach(msg => {
      const card = document.createElement("div");
      card.className = "sticky-note-card";

      card.innerHTML = `
        <div class="note-head">
          <div>
            <span class="note-author">${escapeHTML(msg.author)}</span>
            <span class="note-location">${escapeHTML(msg.location || "Community Supporter")}</span>
          </div>
          <span class="note-time">${escapeHTML(msg.time || "Just now")}</span>
        </div>
        ${msg.dedication ? `<span class="note-dedication-tag">${escapeHTML(msg.dedication)}</span>` : ""}
        <p class="note-message">${escapeHTML(msg.body)}</p>
      `;

      messagesList.appendChild(card);
    });
  }

  function escapeHTML(str) {
    const div = document.createElement("div");
    div.innerText = str;
    return div.innerHTML;
  }

  if (messageForm) {
    messageForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const author = document.getElementById("msgSender")?.value.trim();
      const location = document.getElementById("msgLocation")?.value.trim();
      const dedication = document.getElementById("msgChildDedication")?.value.trim();
      const body = document.getElementById("msgText")?.value.trim();

      if (!author || !body) return;

      const newMessage = {
        author,
        location: location || "Friend of DLOJ",
        dedication: dedication || "For All Brave Warriors",
        time: "Just now",
        body
      };

      const saved = localStorage.getItem("dloj_messages");
      let messages = saved ? JSON.parse(saved) : [...initialMessages];
      messages.unshift(newMessage);
      localStorage.setItem("dloj_messages", JSON.stringify(messages));

      renderMessages(messages);
      messageForm.reset();

      alert("Thank you! Your heartfelt message has been posted to the Wall of Hope.");
    });
  }

  loadMessages();

  // ==========================================
  // 8b. QUICK AMOUNT TILES (donate.html — smaller gift options)
  // ==========================================
  const amountNote = document.getElementById("selectedAmountNote");
  // Announce the chosen amount to screen readers when the note text changes
  if (amountNote) amountNote.setAttribute("aria-live", "polite");
  document.querySelectorAll(".amount-tile[data-amount]").forEach((tile) => {
    tile.addEventListener("click", () => {
      document.querySelectorAll(".amount-tile[data-amount]").forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-pressed", "false");
      });
      tile.classList.add("active");
      tile.setAttribute("aria-pressed", "true");
      if (amountNote) {
        amountNote.textContent = `You selected $${tile.getAttribute("data-amount")} — send that amount below. Thank you!`;
      }
      // Tiles that are real <button>s don't jump to the QR code like <a href="#..."> tiles do,
      // so bring it into view the same way. data-scroll names the target id (home page default: homeZelleQr).
      if (tile.tagName === "BUTTON") {
        const qr = document.getElementById(tile.dataset.scroll || "homeZelleQr");
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (qr) qr.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
      }
    });
  });

  // ==========================================
  // 9. MOBILE MENU & NAVIGATION
  // ==========================================
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("menu-open");
      menuToggle.setAttribute("aria-expanded", isOpen);
    });

    document.querySelectorAll(".nav-link").forEach(link => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("menu-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // ==========================================
  // 10. CONTACT FORM
  // ==========================================
  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    // There is no backend: the message opens in the visitor's own email app, addressed to the board.
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = (id) => document.getElementById(id)?.value.trim() || "";
      const body = `${val("cMessage")}\n\n\u2014 ${val("cName")} (${val("cEmail")})`;
      const href = `mailto:marlene@desirayslightsofjoy.org?subject=${encodeURIComponent(val("cSubject"))}&body=${encodeURIComponent(body)}`;
      const status = document.getElementById("contactStatus");
      if (status) {
        status.textContent = "Opening your email app\u2026 If nothing opens, write to marlene@desirayslightsofjoy.org.";
      }
      window.location.href = href;
    });
  }

  // ==========================================
  // 11. LIGHT GALLERY CARDS now link straight to each child's own page
  // (html/light/<slug>.html) instead of opening a lightbox.
  // ==========================================

  // ==========================================
  // 12. MOMENTS PHOTO WALL (home page): show more + full-screen viewer.
  // Without JavaScript all photos show and each link opens the image.
  // ==========================================
  const moments = document.getElementById("momentsGrid");
  const lightbox = document.getElementById("lightbox");
  if (moments && lightbox && lightbox.showModal) {
    const links = [...moments.querySelectorAll("a")];
    const view = lightbox.querySelector(".lightbox-img");
    const count = lightbox.querySelector(".lightbox-count");
    let current = 0;

    const show = (i) => {
      current = (i + links.length) % links.length;
      view.src = links[current].href;
      view.alt = links[current].querySelector("img").alt;
      count.textContent = `${current + 1} / ${links.length}`;
    };

    moments.addEventListener("click", (e) => {
      const link = e.target.closest("a");
      if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      show(links.indexOf(link));
      lightbox.showModal();
    });

    lightbox.addEventListener("click", (e) => {
      const step = e.target.closest("[data-step]");
      if (step) show(current + Number(step.dataset.step));
      // The dialog fills the screen, so a click on it (not the photo) is a backdrop click
      else if (e.target === lightbox || e.target.closest("[data-close]")) lightbox.close();
    });

    lightbox.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") show(current - 1);
      if (e.key === "ArrowRight") show(current + 1);
    });

    let startX = null;
    lightbox.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
    lightbox.addEventListener("touchend", (e) => {
      const dx = startX === null ? 0 : e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
      startX = null;
    });

    const more = document.getElementById("momentsMore");
    if (more) {
      moments.classList.add("is-collapsed");
      more.hidden = false;
      more.addEventListener("click", () => {
        moments.classList.remove("is-collapsed");
        more.hidden = true;
        links[12]?.focus({ preventScroll: true });
      });
    }
  }
});

/**
 * NO #FRAGMENTS IN THE ADDRESS BAR
 * In-page links scroll to their section without adding #name to the URL. A link
 * arriving from another page (/what_we_do#gallery) still lands on its section,
 * then the fragment is removed.
 */
(function () {
  const targetOf = (hash) => hash && document.getElementById(decodeURIComponent(hash.slice(1)));

  // Keyboard and screen reader users move with the view, as a native jump would
  function goTo(el) {
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
    el.scrollIntoView();
  }

  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest("a[href]");
    if (!a || a.target === "_blank") return;
    const url = new URL(a.href, window.location.href);
    if (url.origin !== window.location.origin || url.pathname !== window.location.pathname) return;
    const el = targetOf(url.hash);
    if (!el) return;
    e.preventDefault();
    goTo(el);
  });

  window.addEventListener("load", () => {
    const el = targetOf(window.location.hash);
    if (!el) return;
    goTo(el);
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
  });
})();

/**
 * LOCAL PREVIEW LINKS
 * Markup uses the live clean URLs (/about, /light/lily). Vercel serves those
 * (see vercel.json), a plain local server does not, so on a local address only
 * they are turned into .html links. Nothing changes on the deployed site.
 */
(function () {
  const isLocal =
    window.location.protocol === "file:" ||
    /^(localhost|127\.|0\.0\.0\.0|\[::1?\]|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(window.location.hostname);
  if (!isLocal) return;

  // "" for root pages, "../" for pages in light/: taken from how this script was included.
  const root = document.currentScript.getAttribute("src").replace(/assets\/js\/script\.js.*$/, "");

  function toLocal(href) {
    const [, path, query = "", hash = ""] = href.match(/^([^?#]*)(\?[^#]*)?(#.*)?$/);
    const light = path.match(/^\/light\/([^/]+)$/);
    if (light) return `${root}light/${light[1]}.html${query}${hash}`;
    if (path === "/") return `${root}index.html${query}${hash}`;
    const page = path.match(/^\/(about|contact|donate|what_we_do)$/);
    return page ? `${root}${page[1]}.html${query}${hash}` : href;
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll('a[href^="/"]').forEach((a) => {
      a.setAttribute("href", toLocal(a.getAttribute("href")));
    });
  });
})();
