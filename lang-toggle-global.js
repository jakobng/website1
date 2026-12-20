(function () {
  var IS_JP =
    location.pathname === "/jp" ||
    location.pathname.startsWith("/jp/") ||
    document.documentElement.lang === "ja";
  var LANG_LABEL = IS_JP ? "EN" : "\u65e5\u672c\u8a9e";
  var LANG_ARIA = IS_JP ? "\u8a00\u8a9e\u3092\u5207\u308a\u66ff\u3048" : "Switch language";

  function targetForPage(file) {
    var cleanFile = (file || "index.html").replace(/^\/+/, "").replace(/^jp\//, "");
    if (IS_JP) {
      return "/" + cleanFile;
    }
    return "/jp/" + cleanFile;
  }

  function inferFile() {
    var path = location.pathname.replace(/^\/jp(?=\/|$)/, "");
    var segment = path.split("/").filter(Boolean).pop();
    return segment || "index.html";
  }

  function handleToggle(event) {
    event.preventDefault();
    var file = this.getAttribute("data-lang-file") || inferFile();
    location.href = targetForPage(file);
  }

  function initMobileMenu() {
    var topbar = document.querySelector(".cat-topbar, .film-topbar, .collage-header-v4");
    if (!topbar || document.querySelector(".mobile-menu-btn")) return;

    var menuBtn = document.createElement("button");
    menuBtn.className = "mobile-menu-btn";
    menuBtn.innerHTML = "\u2630";
    menuBtn.setAttribute("aria-label", IS_JP ? "\u30e1\u30cb\u30e5\u30fc" : "Menu");

    // Position it at the end
    topbar.appendChild(menuBtn);

    var overlay = document.querySelector(".mobile-menu-overlay");
    if (!overlay) {
      var prefix = IS_JP ? "/jp/" : "/";
      var currentFile = inferFile();
      var navItems = IS_JP
        ? [
            { href: prefix + "index.html", label: "\u30db\u30fc\u30e0" },
            { href: prefix + "films.html", label: "\u4f5c\u54c1" },
            { href: prefix + "other-projects.html", label: "\u305d\u306e\u4ed6\u306e\u30d7\u30ed\u30b8\u30a7\u30af\u30c8" },
            { href: prefix + "cv.html", label: "\u7d4c\u6b74" }
          ]
        : [
            { href: prefix + "index.html", label: "Home" },
            { href: prefix + "films.html", label: "Films" },
            { href: prefix + "other-projects.html", label: "Other Projects" },
            { href: prefix + "cv.html", label: "CV" }
          ];

      overlay = document.createElement("div");
      overlay.className = "mobile-menu-overlay";

      var closeBtnEl = document.createElement("button");
      closeBtnEl.className = "mobile-close-btn";
      closeBtnEl.setAttribute("aria-label", IS_JP ? "\u9589\u3058\u308b" : "Close");
      closeBtnEl.innerHTML = "&times;";

      var navEl = document.createElement("nav");
      navEl.className = "mobile-nav-links";

      navItems.forEach(function (item) {
        var link = document.createElement("a");
        link.href = item.href;
        link.textContent = item.label;
        navEl.appendChild(link);
      });

      var langLink = document.createElement("a");
      langLink.href = targetForPage(currentFile);
      langLink.setAttribute("data-lang-toggle", "");
      langLink.setAttribute("data-lang-file", currentFile);
      langLink.setAttribute("aria-label", LANG_ARIA);
      langLink.textContent = LANG_LABEL;
      navEl.appendChild(langLink);

      overlay.appendChild(closeBtnEl);
      overlay.appendChild(navEl);
      document.body.appendChild(overlay);
    }

    var closeBtn = overlay.querySelector(".mobile-close-btn");

    menuBtn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      overlay.classList.add("is-open");
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        overlay.classList.remove("is-open");
      });
    }

    overlay.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        overlay.classList.remove("is-open");
      });
    });
  }

  function wireExistingToggles() {
    var toggles = document.querySelectorAll("[data-lang-toggle]");
    toggles.forEach(function (toggle) {
      var file = toggle.getAttribute("data-lang-file") || inferFile();
      toggle.setAttribute("href", targetForPage(file));
      toggle.removeEventListener("click", handleToggle);
      toggle.addEventListener("click", handleToggle);
      toggle.textContent = LANG_LABEL;
    });
    return toggles.length > 0;
  }

  function init() {
    initMobileMenu();
    wireExistingToggles();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
