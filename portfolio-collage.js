(function () {
  var data = window.COLLAGE_LAYOUT;
  var stage = document.getElementById("collageStage");
  var layer = document.getElementById("hotspotLayer");
  var image = document.getElementById("collageImage");
  
  // Mobile Menu Logic
  var menuBtn = document.getElementById("mobileMenuBtn");
  var menuOverlay = document.getElementById("mobileMenu");
  var menuClose = document.getElementById("mobileMenuClose");

  if (menuBtn && menuOverlay && menuClose) {
      menuBtn.addEventListener("click", function() {
          menuOverlay.classList.add("is-open");
      });
      menuClose.addEventListener("click", function() {
          menuOverlay.classList.remove("is-open");
      });
  }

  var fallbackWorldImage = image ? image.getAttribute("src") : "";

  if (image) {
    image.addEventListener("error", function () {
      if (fallbackWorldImage) image.src = fallbackWorldImage;
    });
  }

  if (!data) return;

  var isJp =
    location.pathname === "/jp" ||
    location.pathname.startsWith("/jp/") ||
    document.documentElement.lang === "ja";

  var jpProjectsById = {
    mouthful: {
      title: "川の声を聴く",
      status: "開発中",
      role: "監督",
      runtime: "未定",
      summary: "AIが川の声を可視化する新しい手段を与える一方で、その巨大なインフラは、私たちが耳を傾けようとする同じ川そのものを脅かしている。"
    },
    sik: {
      title: "スペースマン・イン・コンゴ",
      status: "制作中",
      role: "プロデューサー",
      runtime: "90分",
      summary: "若きロケット技術者2人が、コンゴ初の宇宙計画の実現に挑む。"
    },
    mulika: {
      title: "ムリカ",
      status: "アーカイブ",
      role: "監督",
      runtime: "14分",
      summary: "火山ニイラゴンゴの火口に墜落した宇宙船の残骸から、ひとりの「アフロノート」が現れる。"
    },
    sij: {
      title: "サンデー・イン・ジャパン",
      status: "制作中",
      role: "監督",
      runtime: "85分",
      summary: "「ウガンダのジャッキー・チェン」サンデーが、東京で難民申請者として生きる自身の経験をもとにアクションシーンを生み出していく。"
    },
    broadlistening: {
      title: "ブロード・リスニング",
      status: "ドキュメンタリー",
      role: "監督",
      runtime: "35分",
      summary: "SF作家からAIエンジニアへと転じた人物が日本の政界へ挑み、オープンソース技術でデジタルツールが民主主義を損なうのではなく深められるのかを問う。"
    },
    arakawacats: {
      title: "荒川キャッツ",
      status: "完成",
      role: "監督",
      runtime: "12分",
      summary: "東京・荒川の河川敷で、ささやかな救済を探す。"
    }
  };

  var jpStatusFallback = {
    "Development": "開発中",
    "In Development": "開発中",
    "In Production": "制作中",
    "Completed": "完成",
    "Archive": "アーカイブ",
    "Documentary": "ドキュメンタリー"
  };

  var jpRoleFallback = {
    "Director": "監督",
    "Producer": "プロデューサー",
    "Director, Producer": "監督・プロデューサー"
  };

  function translateRuntime(runtime) {
    if (!runtime) return "";
    if (runtime === "TBA") return "未定";
    return runtime.replace(/\s*mins?\b/i, "分");
  }

  function localizedProject(project) {
    if (!isJp) return project;
    var jp = jpProjectsById[project.id] || {};
    return {
      title: jp.title || project.title,
      year: project.year,
      status: jp.status || jpStatusFallback[project.status] || project.status,
      role: jp.role || jpRoleFallback[project.role] || project.role,
      runtime: jp.runtime || translateRuntime(project.runtime),
      summary: jp.summary || project.summary || ""
    };
  }

  function projectHref(project) {
    if (!isJp) return project.url;
    return "/jp/" + project.url.replace(/^\/+/, "");
  }

  function resolveAssetPath(assetPath) {
    if (!assetPath) return "";
    if (/^(https?:)?\//.test(assetPath)) return assetPath;
    return isJp ? "../" + assetPath : assetPath;
  }

  var isSmall = window.matchMedia("(max-width: 768px)").matches;
  var armedId = "";
  var activeHotspot = null;
  var clearActiveTimer = 0;
  var lastPointer = { x: null, y: null };

  // Create single Desat Mask
  var desatMask = document.createElement("div");
  desatMask.className = "desat-mask";
  layer.appendChild(desatMask);
  
  // Create Callout Wrapper
  var calloutWrapper = document.createElement("div");
  calloutWrapper.className = "callout-wrapper";
  stage.appendChild(calloutWrapper);

  function pct(value) {
    return (value * 100).toFixed(6) + "%";
  }

  function setFocusWindowFromHotspot(hotspot) {
    layer.style.setProperty("--focus-left", hotspot.style.left || "0%");
    layer.style.setProperty("--focus-top", hotspot.style.top || "0%");
    layer.style.setProperty("--focus-width", hotspot.style.width || "0%");
    layer.style.setProperty("--focus-height", hotspot.style.height || "0%");
  }

  function setActive(hotspot) {
    if (clearActiveTimer) clearTimeout(clearActiveTimer);
    if (activeHotspot === hotspot) return;
    
    if (activeHotspot) {
        activeHotspot.classList.remove("is-active");
        if (activeHotspot._callout) activeHotspot._callout.classList.remove("is-active");
    }
    
    activeHotspot = hotspot || null;
    
    if (activeHotspot) {
      activeHotspot.classList.add("is-active");
      if (activeHotspot._callout) activeHotspot._callout.classList.add("is-active");
      setFocusWindowFromHotspot(activeHotspot);
      layer.classList.add("has-active");
    } else {
      layer.classList.remove("has-active");
    }
  }

  function isProjectTarget(target, hotspot) {
    return !!(
      target &&
      hotspot &&
      (hotspot.contains(target) || (hotspot._callout && hotspot._callout.contains(target)))
    );
  }

  function pointerIsStillOnActiveProject() {
    if (!activeHotspot || lastPointer.x === null || lastPointer.y === null) return false;

    var target = document.elementFromPoint(lastPointer.x, lastPointer.y);
    return isProjectTarget(target, activeHotspot);
  }

  function queueClearActive(hotspot, event) {
    if (event && isProjectTarget(event.relatedTarget, hotspot || activeHotspot)) return;
    if (clearActiveTimer) clearTimeout(clearActiveTimer);

    clearActiveTimer = setTimeout(function () {
      if (pointerIsStillOnActiveProject()) return;
      setActive(null);
    }, 140);
  }

  function bindDesktopHover(target, hotspot) {
    target.addEventListener("pointerenter", function () { if (!isSmall) setActive(hotspot); });
    target.addEventListener("pointerleave", function (event) { if (!isSmall) queueClearActive(hotspot, event); });
    target.addEventListener("mouseenter", function () { if (!isSmall) setActive(hotspot); });
    target.addEventListener("mouseleave", function (event) { if (!isSmall) queueClearActive(hotspot, event); });
  }

  document.addEventListener("pointermove", function (event) {
    lastPointer.x = event.clientX;
    lastPointer.y = event.clientY;
  }, true);

  document.addEventListener("mousemove", function (event) {
    lastPointer.x = event.clientX;
    lastPointer.y = event.clientY;
  }, true);

  if (image && data.world_image) image.src = resolveAssetPath(data.world_image);

  data.projects.forEach(function (project) {
    var display = localizedProject(project);
    var href = projectHref(project);
    var metaText = [display.year, display.status, display.role, display.runtime].filter(Boolean).join(" / ");

    var hotspot = document.createElement("a");
    hotspot.className = "hotspot-v4";
    hotspot.href = href;
    hotspot.style.left = pct(project.x_pct);
    hotspot.style.top = pct(project.y_pct);
    hotspot.style.width = pct(project.width_pct);
    hotspot.style.height = pct(project.height_pct);

    var label = document.createElement("span");
    label.className = "hotspot-label";

    var title = document.createElement("span");
    title.className = "hotspot-title";
    title.textContent = display.title;

    var meta = document.createElement("span");
    meta.className = "hotspot-meta";
    meta.textContent = metaText;

    var summary = document.createElement("span");
    summary.className = "hotspot-summary";
    summary.textContent = display.summary || "";

    label.appendChild(title);
    label.appendChild(meta);
    label.appendChild(summary);
    hotspot.appendChild(label);

    // Interaction handlers
    bindDesktopHover(hotspot, hotspot);
    hotspot.addEventListener("focus", function () { if (!isSmall) setActive(hotspot); });
    hotspot.addEventListener("blur", function (event) { if (!isSmall) queueClearActive(hotspot, event); });

    // Single click/tap navigation for all devices
    hotspot.addEventListener("click", function (event) {
        // No event.preventDefault() - let the link click happen naturally
    });

    layer.appendChild(hotspot);

    // Callout (Desktop)
    var callout = document.createElement("div");
    var centerX_pct = project.x_pct + (project.width_pct / 2);
    var isLeft = centerX_pct < 0.5;
    callout.className = isLeft ? "callout left" : "callout right";
    
    var centerY = project.y_pct + (project.height_pct / 2);
    callout.style.top = pct(centerY);
    
    var content = document.createElement("a");
    content.className = "callout-content";
    content.href = href;
    content.setAttribute("aria-label", display.title);

    var text = document.createElement("span");
    text.className = "callout-text";
    text.textContent = display.title;

    var calloutMeta = document.createElement("span");
    calloutMeta.className = "callout-meta";
    calloutMeta.textContent = metaText;

    var calloutSummary = document.createElement("span");
    calloutSummary.className = "callout-summary";
    calloutSummary.textContent = display.summary || "";

    var calloutDetails = document.createElement("span");
    calloutDetails.className = "callout-details";
    
    var line = document.createElement("span");
    line.className = "callout-line";

    content.appendChild(text);
    calloutDetails.appendChild(calloutMeta);
    calloutDetails.appendChild(calloutSummary);
    content.appendChild(calloutDetails);
    callout.appendChild(content);
    callout.appendChild(line);
    calloutWrapper.appendChild(callout);
    
    hotspot._callout = callout;

    bindDesktopHover(callout, hotspot);
    content.addEventListener("focus", function() { if (!isSmall) setActive(hotspot); });
    content.addEventListener("blur", function(event) { if (!isSmall) queueClearActive(hotspot, event); });
  });

  document.addEventListener("click", function (event) {
    if (!stage.contains(event.target) && !event.target.closest('.mobile-menu-btn')) {
      setActive(null);
    }
  });

})();
