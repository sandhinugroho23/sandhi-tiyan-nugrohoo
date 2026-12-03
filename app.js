/* =========================================================
   S. JOURNAL — APPLICATION LOGIC
   Includes:
   1. Floating Pill Navbar (Scroll & Click Toggle)
   2. LocalStorage Persistence & Export
   3. Safe Markdown Parser & Reading Time Calculator
   4. Article Filtering, Search, Bookmarking & Reader Modal
   5. Add/Edit Article & Edit Profile Modals
   ========================================================= */

(() => {
  "use strict";

  const STORAGE_KEYS = {
    ARTICLES: "sjournal_articles_v1",
    PROFILE: "sjournal_profile_v1",
    BOOKMARKS: "sjournal_bookmarks_v1",
    THEME: "sjournal_theme_v1",
    FONT_SIZE: "sjournal_fontsize_v1",
    AUTH_HASH: "sjournal_auth_hash_v1",
    AUTH_SESSION: "sjournal_auth_unlocked_v1"
  };

  const ARTICLES_PER_PAGE = 6;

  const state = {
    articles: [],
    profile: null,
    bookmarks: [],
    activeCategory: "Semua",
    searchQuery: "",
    onlyBookmarked: false,
    sortBy: "newest",
    currentPage: 1,
    activeArticleId: null,
    fontSize: "md",
    isEditorUnlocked: false,
    pendingAuthAction: null
  };

  // DOM References
  const el = {
    floatingNav: document.getElementById("floatingNav"),
    navLogoBtn: document.getElementById("navLogoBtn"),
    navLinks: document.querySelectorAll(".nav-link"),
    navSearchTrigger: document.getElementById("navSearchTrigger"),
    navWriteBtn: document.getElementById("navWriteBtn"),
    themeToggleBtn: document.getElementById("themeToggleBtn"),

    statTotalArticles: document.getElementById("statTotalArticles"),
    statTotalTopics: document.getElementById("statTotalTopics"),
    statTotalReadTime: document.getElementById("statTotalReadTime"),
    heroSpotlight: document.getElementById("heroSpotlight"),
    heroAddArticleBtn: document.getElementById("heroAddArticleBtn"),

    categoryPills: document.getElementById("categoryPills"),
    articleSearchInput: document.getElementById("articleSearchInput"),
    bookmarkFilterBtn: document.getElementById("bookmarkFilterBtn"),
    bookmarkCount: document.getElementById("bookmarkCount"),
    articleSortSelect: document.getElementById("articleSortSelect"),
    articlesGrid: document.getElementById("articlesGrid"),
    articlesPagination: document.getElementById("articlesPagination"),
    prevPageBtn: document.getElementById("prevPageBtn"),
    nextPageBtn: document.getElementById("nextPageBtn"),
    paginationPages: document.getElementById("paginationPages"),
    articlesEmptyState: document.getElementById("articlesEmptyState"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),
    emptyAddBtn: document.getElementById("emptyAddBtn"),
    addArticleBtn: document.getElementById("addArticleBtn"),
    exportArticlesBtn: document.getElementById("exportArticlesBtn"),

    profileAvatar: document.getElementById("profileAvatar"),
    profileStatus: document.getElementById("profileStatus"),
    profileLocation: document.getElementById("profileLocation"),
    profileName: document.getElementById("profileName"),
    profileRole: document.getElementById("profileRole"),
    profileBio: document.getElementById("profileBio"),
    profileSocials: document.getElementById("profileSocials"),
    profileTopics: document.getElementById("profileTopics"),
    profileQuote: document.getElementById("profileQuote"),
    profileQuoteNote: document.getElementById("profileQuoteNote"),
    profileTimeline: document.getElementById("profileTimeline"),
    profileHobbies: document.getElementById("profileHobbies"),
    profileBento: document.getElementById("profileBento"),
    profileTabs: document.getElementById("profileTabs"),
    editProfileBtn: document.getElementById("editProfileBtn"),

    copyEmailBtn: document.getElementById("copyEmailBtn"),
    contactEmailLabel: document.getElementById("contactEmailLabel"),
    footerYear: document.getElementById("footerYear"),
    footerAuthorName: document.getElementById("footerAuthorName"),
    footerSocials: document.getElementById("footerSocials"),
    resetDataBtn: document.getElementById("resetDataBtn"),

    // Reader Modal
    readerModal: document.getElementById("readerModal"),
    readerShell: document.getElementById("readerShell"),
    readerProgressBar: document.getElementById("readerProgressBar"),
    closeReaderBtn: document.getElementById("closeReaderBtn"),
    readerCategory: document.getElementById("readerCategory"),
    readerDate: document.getElementById("readerDate"),
    readerReadTime: document.getElementById("readerReadTime"),
    readerViews: document.getElementById("readerViews"),
    readerTitle: document.getElementById("readerTitle"),
    readerExcerpt: document.getElementById("readerExcerpt"),
    readerAvatar: document.getElementById("readerAvatar"),
    readerAuthor: document.getElementById("readerAuthor"),
    readerAuthorRole: document.getElementById("readerAuthorRole"),
    readerTags: document.getElementById("readerTags"),
    readerCoverWrap: document.getElementById("readerCoverWrap"),
    readerCoverImg: document.getElementById("readerCoverImg"),
    readerVideoWrap: document.getElementById("readerVideoWrap"),
    readerProse: document.getElementById("readerProse"),
    readerLinkWrap: document.getElementById("readerLinkWrap"),
    readerPdfBtn: document.getElementById("readerPdfBtn"),
    readerBookmarkBtn: document.getElementById("readerBookmarkBtn"),
    readerEditBtn: document.getElementById("readerEditBtn"),
    readerShareBtn: document.getElementById("readerShareBtn"),
    prevArticleBtn: document.getElementById("prevArticleBtn"),
    prevArticleTitle: document.getElementById("prevArticleTitle"),
    nextArticleBtn: document.getElementById("nextArticleBtn"),
    nextArticleTitle: document.getElementById("nextArticleTitle"),

    // Auth Modal
    authModal: document.getElementById("authModal"),
    authDialogCard: document.getElementById("authDialogCard"),
    authModalSubtitle: document.getElementById("authModalSubtitle"),
    closeAuthModalBtn: document.getElementById("closeAuthModalBtn"),
    cancelAuthModalBtn: document.getElementById("cancelAuthModalBtn"),
    authForm: document.getElementById("authForm"),
    authPasswordInput: document.getElementById("authPasswordInput"),
    toggleAuthPasswordBtn: document.getElementById("toggleAuthPasswordBtn"),
    authErrorMsg: document.getElementById("authErrorMsg"),
    authRememberSession: document.getElementById("authRememberSession"),

    // Editor Modal
    editorModal: document.getElementById("editorModal"),
    editorModalTitle: document.getElementById("editorModalTitle"),
    toggleChangePwdBtn: document.getElementById("toggleChangePwdBtn"),
    lockEditorBtn: document.getElementById("lockEditorBtn"),
    changePasswordPanel: document.getElementById("changePasswordPanel"),
    newAuthorPassword: document.getElementById("newAuthorPassword"),
    confirmAuthorPassword: document.getElementById("confirmAuthorPassword"),
    saveNewPasswordBtn: document.getElementById("saveNewPasswordBtn"),
    changePwdFeedback: document.getElementById("changePwdFeedback"),
    closeEditorBtn: document.getElementById("closeEditorBtn"),
    cancelEditorBtn: document.getElementById("cancelEditorBtn"),
    articleForm: document.getElementById("articleForm"),
    editArticleId: document.getElementById("editArticleId"),
    inputTitle: document.getElementById("inputTitle"),
    inputCategory: document.getElementById("inputCategory"),
    inputDate: document.getElementById("inputDate"),
    inputTags: document.getElementById("inputTags"),
    inputCoverUrl: document.getElementById("inputCoverUrl"),
    pickCoverFileBtn: document.getElementById("pickCoverFileBtn"),
    inputCoverFile: document.getElementById("inputCoverFile"),
    inputVideoUrl: document.getElementById("inputVideoUrl"),
    pickVideoFileBtn: document.getElementById("pickVideoFileBtn"),
    inputVideoFile: document.getElementById("inputVideoFile"),
    pickInlineImageBtn: document.getElementById("pickInlineImageBtn"),
    pickInlineVideoBtn: document.getElementById("pickInlineVideoBtn"),
    inputInlineImageFile: document.getElementById("inputInlineImageFile"),
    inputInlineVideoFile: document.getElementById("inputInlineVideoFile"),
    inputLinkUrl: document.getElementById("inputLinkUrl"),
    inputLinkLabel: document.getElementById("inputLinkLabel"),
    inputExcerpt: document.getElementById("inputExcerpt"),
    inputContent: document.getElementById("inputContent"),
    inputFeatured: document.getElementById("inputFeatured"),
    deleteArticleBtn: document.getElementById("deleteArticleBtn"),

    // Profile Modal
    profileModal: document.getElementById("profileModal"),
    lockProfileBtn: document.getElementById("lockProfileBtn"),
    closeProfileModalBtn: document.getElementById("closeProfileModalBtn"),
    cancelProfileModalBtn: document.getElementById("cancelProfileModalBtn"),
    profileForm: document.getElementById("profileForm"),
    profInputName: document.getElementById("profInputName"),
    profInputLocation: document.getElementById("profInputLocation"),
    profInputAvatar: document.getElementById("profInputAvatar"),
    profInputRole: document.getElementById("profInputRole"),
    profInputStatus: document.getElementById("profInputStatus"),
    profInputBio: document.getElementById("profInputBio"),
    profInputEmail: document.getElementById("profInputEmail"),
    profInputGithub: document.getElementById("profInputGithub"),
    profInputYoutube: document.getElementById("profInputYoutube"),
    profInputInstagram: document.getElementById("profInputInstagram"),
    profInputTwitter: document.getElementById("profInputTwitter"),
    profInputQuote: document.getElementById("profInputQuote"),
    profInputTopics: document.getElementById("profInputTopics"),
    profInputTimeline: document.getElementById("profInputTimeline"),
    profInputHobbies: document.getElementById("profInputHobbies"),

    // Confirm Reset Modal
    confirmResetModal: document.getElementById("confirmResetModal"),
    closeConfirmResetBtn: document.getElementById("closeConfirmResetBtn"),
    cancelConfirmResetBtn: document.getElementById("cancelConfirmResetBtn"),
    confirmResetBtn: document.getElementById("confirmResetBtn"),

    toast: document.getElementById("toast")
  };

  /* =========================================================
     1. FLOATING PILL NAVBAR — SCROLL & CLICK TOGGLE
     Collapses to S logo only on scroll; click expands nav items;
     scrolling down again collapses back to S logo only
     ========================================================= */
  const navState = {
    SCROLL_THRESHOLD: 56,
    COLLAPSE_DOWN_DELTA: 10,
    isCollapsed: false,
    manuallyExpanded: false,
    lastScrollY: 0,
    expandAnchorY: 0
  };

  function setNavCollapsed(collapsed) {
    navState.isCollapsed = collapsed;
    el.floatingNav.dataset.collapsed = String(collapsed);
    el.navLogoBtn.setAttribute("aria-expanded", String(!collapsed));
    el.navLogoBtn.title = collapsed
      ? "Klik untuk membuka menu navigasi"
      : "Menu navigasi terbuka (scroll ke bawah untuk meringkas)";
  }

  function handleNavbarScroll() {
    const currentY = Math.max(0, window.scrollY || window.pageYOffset);
    const isScrollingDown = currentY > navState.lastScrollY;

    if (currentY <= navState.SCROLL_THRESHOLD) {
      // At top of page: always show full expanded floating pill
      navState.manuallyExpanded = false;
      if (navState.isCollapsed) {
        setNavCollapsed(false);
      }
    } else if (navState.manuallyExpanded) {
      // User clicked S while scrolled: update anchor if scrolling up,
      // and collapse back to S logo only as soon as user scrolls down again
      if (currentY < navState.expandAnchorY) {
        navState.expandAnchorY = currentY;
      }
      if (isScrollingDown && currentY - navState.expandAnchorY >= navState.COLLAPSE_DOWN_DELTA) {
        navState.manuallyExpanded = false;
        setNavCollapsed(true);
      }
    } else {
      // Scrolled past threshold and not manually expanded: collapse to S logo only
      if (!navState.isCollapsed) {
        setNavCollapsed(true);
      }
    }

    navState.lastScrollY = currentY;
    updateActiveSectionLink();
  }

  function initFloatingNavbar() {
    navState.lastScrollY = Math.max(0, window.scrollY || 0);
    handleNavbarScroll();

    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          window.requestAnimationFrame(() => {
            handleNavbarScroll();
            ticking = false;
          });
          ticking = true;
        }
      },
      { passive: true }
    );

    // Click on S logo:
    // - If collapsed -> expand nav items
    // - If expanded while scrolled -> collapse back to S logo
    // - If expanded at top -> smooth scroll to top
    el.navLogoBtn.addEventListener("click", () => {
      const currentY = Math.max(0, window.scrollY || 0);
      if (navState.isCollapsed) {
        navState.manuallyExpanded = true;
        navState.expandAnchorY = currentY;
        setNavCollapsed(false);
      } else if (currentY > navState.SCROLL_THRESHOLD) {
        navState.manuallyExpanded = false;
        setNavCollapsed(true);
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });

    // Click outside navbar while manually expanded collapses back cleanly
    document.addEventListener("click", (event) => {
      if (
        navState.manuallyExpanded &&
        !navState.isCollapsed &&
        !el.floatingNav.contains(event.target)
      ) {
        navState.manuallyExpanded = false;
        setNavCollapsed(true);
      }
    });
  }

  function updateActiveSectionLink() {
    const sections = ["hero", "articles", "profile", "contact"];
    const scrollPos = (window.scrollY || 0) + 180;
    let currentSection = "hero";

    for (const id of sections) {
      const node = document.getElementById(id);
      if (node && node.offsetTop <= scrollPos) {
        currentSection = id;
      }
    }

    el.navLinks.forEach((link) => {
      link.classList.toggle("active", link.dataset.section === currentSection);
    });
  }

  /* =========================================================
     2. STORAGE & INITIALIZATION
     ========================================================= */
  function loadState() {
    try {
      const savedArticles = localStorage.getItem(STORAGE_KEYS.ARTICLES);
      state.articles = savedArticles ? JSON.parse(savedArticles) : structuredClone(DEFAULT_ARTICLES);
    } catch {
      state.articles = structuredClone(DEFAULT_ARTICLES);
    }

    try {
      const savedProfile = localStorage.getItem(STORAGE_KEYS.PROFILE);
      if (savedProfile) {
        const parsedProfile = JSON.parse(savedProfile);
        state.profile = { ...structuredClone(DEFAULT_PROFILE), ...parsedProfile };
        if (!state.profile.avatarUrl || state.profile.avatarUrl === "assets/profile-avatar.jpg") {
          state.profile.avatarUrl = DEFAULT_PROFILE.avatarUrl;
        }
        const hasLegacyTimeline =
          Array.isArray(state.profile.timeline) &&
          state.profile.timeline.some((t) => t.title === "Eksplorasi Web Engineering & Editorial UI");
        if (hasLegacyTimeline || !Array.isArray(state.profile.timeline)) {
          state.profile.timeline = structuredClone(DEFAULT_PROFILE.timeline);
        }
        const hasLegacyHobbies =
          Array.isArray(state.profile.hobbies) &&
          state.profile.hobbies.some((h) => h.title === "Eksplorasi Desain & Web");
        if (hasLegacyHobbies || !Array.isArray(state.profile.hobbies) || state.profile.hobbies.length === 0) {
          state.profile.hobbies = structuredClone(DEFAULT_PROFILE.hobbies);
        }
      } else {
        state.profile = structuredClone(DEFAULT_PROFILE);
      }
    } catch {
      state.profile = structuredClone(DEFAULT_PROFILE);
    }

    try {
      const savedBookmarks = localStorage.getItem(STORAGE_KEYS.BOOKMARKS);
      state.bookmarks = savedBookmarks ? JSON.parse(savedBookmarks) : [];
    } catch {
      state.bookmarks = [];
    }

    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) || "light";
    applyTheme(savedTheme);

    const savedFontSize = localStorage.getItem(STORAGE_KEYS.FONT_SIZE) || "md";
    applyReaderFontSize(savedFontSize);

    state.isEditorUnlocked = sessionStorage.getItem(STORAGE_KEYS.AUTH_SESSION) === "true";
  }

  function saveArticles() {
    localStorage.setItem(STORAGE_KEYS.ARTICLES, JSON.stringify(state.articles));
  }

  function saveProfile() {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(state.profile));
  }

  function saveBookmarks() {
    localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(state.bookmarks));
  }

  /* =========================================================
     3. UTILITIES (XSS-safe HTML, Markdown, Dates, Read Time)
     ========================================================= */
  function escapeHtml(str = "") {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderViewStatHtml(views = 0) {
    const count = Math.max(0, Number(views) || 0);
    return `<span class="view-stat" title="Total dilihat ${count} kali"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg><span>${count}</span></span>`;
  }

  function formatDateID(dateStr) {
    if (!dateStr) return "";
    const parsed = new Date(dateStr + "T00:00:00");
    if (Number.isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  function calculateReadTime(text = "") {
    const words = String(text).trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(words / 180));
  }

  /* =========================================================
     3B. LOCAL MEDIA STORE (IndexedDB for Local Files & Relative Paths)
     ========================================================= */
  const MEDIA_DB_NAME = "sjournal_media_db";
  const MEDIA_STORE_NAME = "media";
  const mediaObjectUrlCache = new Map();

  function openMediaDb() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error("IndexedDB tidak didukung"));
        return;
      }
      const req = indexedDB.open(MEDIA_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(MEDIA_STORE_NAME)) {
          db.createObjectStore(MEDIA_STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveBlobToMediaDb(blob, prefix = "file") {
    const db = await openMediaDb();
    const key = `media-${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(MEDIA_STORE_NAME, "readwrite");
      tx.objectStore(MEDIA_STORE_NAME).put(blob, key);
      tx.oncomplete = () => {
        const uri = `idb://${key}`;
        mediaObjectUrlCache.set(uri, URL.createObjectURL(blob));
        resolve(uri);
      };
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getMediaBlobUrl(idbUri) {
    if (!idbUri || !idbUri.startsWith("idb://")) return idbUri;
    if (mediaObjectUrlCache.has(idbUri)) return mediaObjectUrlCache.get(idbUri);
    const db = await openMediaDb();
    const key = idbUri.slice(6);
    return new Promise((resolve, reject) => {
      const tx = db.transaction(MEDIA_STORE_NAME, "readonly");
      const req = tx.objectStore(MEDIA_STORE_NAME).get(key);
      req.onsuccess = () => {
        if (req.result instanceof Blob) {
          const objUrl = URL.createObjectURL(req.result);
          mediaObjectUrlCache.set(idbUri, objUrl);
          resolve(objUrl);
        } else {
          resolve("");
        }
      };
      req.onerror = () => reject(req.error);
    });
  }

  function hydrateLocalMedia(rootEl) {
    if (!rootEl) return;
    rootEl.querySelectorAll("[data-idb-src]").forEach(async (node) => {
      const uri = node.getAttribute("data-idb-src");
      if (!uri) return;
      try {
        const objUrl = await getMediaBlobUrl(uri);
        if (objUrl) {
          node.src = objUrl;
          node.removeAttribute("data-idb-src");
        }
      } catch {
        // Ignore missing IndexedDB entry gracefully
      }
    });
  }

  function isWindowsAbsolutePath(url = "") {
    return /^[a-zA-Z]:[\\/]/.test(String(url).trim()) || /^file:\/\//i.test(String(url).trim());
  }

  function normalizeMediaInput(raw = "") {
    const trimmed = String(raw).trim();
    if (!trimmed) return "";
    if (/^[a-zA-Z]:\\/.test(trimmed)) return trimmed;
    return trimmed.replace(/\\/g, "/");
  }

  function isSafeMediaUrl(url = "", allowDataImage = false) {
    const trimmed = normalizeMediaInput(url);
    if (!trimmed || isWindowsAbsolutePath(trimmed) || trimmed.startsWith("//")) return false;
    if (/^https?:\/\//i.test(trimmed) || /^idb:\/\/media-/i.test(trimmed)) return true;
    if (allowDataImage && /^data:image\/(png|jpe?g|gif|webp|svg\+xml);base64,/i.test(trimmed)) {
      return true;
    }
    // Allow relative local paths such as assets/foto.jpg, ./media/vid.mp4, video.mp4
    return !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed);
  }

  function renderMediaImgTag(rawUrl, altText = "") {
    const url = normalizeMediaInput(rawUrl);
    if (!isSafeMediaUrl(url, true)) return "";
    if (url.startsWith("idb://")) {
      return `<img data-idb-src="${escapeHtml(url)}" alt="${escapeHtml(altText)}" loading="lazy" />`;
    }
    return `<img src="${escapeHtml(url)}" alt="${escapeHtml(altText)}" loading="lazy" />`;
  }

  function renderVideoEmbedHtml(rawUrl = "") {
    const url = normalizeMediaInput(rawUrl);
    if (!isSafeMediaUrl(url, false)) return "";

    if (url.startsWith("idb://")) {
      return `<div class="reader-video-frame"><video controls playsinline preload="metadata" data-idb-src="${escapeHtml(url)}"></video></div>`;
    }

    const ytMatch = url.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,15})/
    );
    if (ytMatch) {
      return `<div class="reader-video-frame"><iframe src="https://www.youtube-nocookie.com/embed/${escapeHtml(ytMatch[1])}" title="Pemutar video YouTube" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`;
    }

    const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d{5,12})/);
    if (vimeoMatch) {
      return `<div class="reader-video-frame"><iframe src="https://player.vimeo.com/video/${escapeHtml(vimeoMatch[1])}" title="Pemutar video Vimeo" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`;
    }

    if (/\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(url)) {
      return `<div class="reader-video-frame"><video controls playsinline preload="metadata" src="${escapeHtml(url)}"></video></div>`;
    }

    return renderAttachmentCardHtml(url, "Tonton Video Lampiran", "video");
  }

  function renderAttachmentCardHtml(rawUrl = "", customLabel = "", kind = "link") {
    const url = String(rawUrl).trim();
    if (!isSafeMediaUrl(url, false)) return "";
    const label = customLabel?.trim() || "Buka Tautan / Dokumen";
    const iconSvg =
      kind === "video"
        ? '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>'
        : '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>';

    return `
      <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="attachment-card">
        <div class="attachment-meta">
          <span class="attachment-icon">${iconSvg}</span>
          <div>
            <strong>${escapeHtml(label)}</strong>
            <span>${escapeHtml(url)}</span>
          </div>
        </div>
        <span class="attachment-cta">Buka &nearr;</span>
      </a>`;
  }

  function renderInlineMarkdown(escapedLine) {
    return escapedLine
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g, "<em>$1</em>")
      .replace(
        /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
        '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
      );
  }

  function parseMarkdownToHtml(markdown = "") {
    const lines = String(markdown).replace(/\r\n/g, "\n").split("\n");
    const html = [];
    let inCode = false;
    let codeBuffer = [];
    let inUl = false;
    let inOl = false;

    const closeLists = () => {
      if (inUl) {
        html.push("</ul>");
        inUl = false;
      }
      if (inOl) {
        html.push("</ol>");
        inOl = false;
      }
    };

    for (const rawLine of lines) {
      const trimmed = rawLine.trim();

      if (trimmed.startsWith("```")) {
        closeLists();
        if (!inCode) {
          inCode = true;
          codeBuffer = [];
        } else {
          html.push(`<pre><code>${escapeHtml(codeBuffer.join("\n"))}</code></pre>`);
          inCode = false;
        }
        continue;
      }

      if (inCode) {
        codeBuffer.push(rawLine);
        continue;
      }

      if (!trimmed) {
        closeLists();
        continue;
      }

      const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
      const videoMatch = trimmed.match(/^@\[video\]\(([^)\s]+)\)$/i);

      if (imgMatch && isSafeMediaUrl(imgMatch[2], true)) {
        closeLists();
        const altText = imgMatch[1].trim();
        html.push(
          `<figure class="prose-media">${renderMediaImgTag(imgMatch[2], altText || "Gambar artikel")}${
            altText ? `<figcaption>${escapeHtml(altText)}</figcaption>` : ""
          }</figure>`
        );
      } else if (videoMatch && isSafeMediaUrl(videoMatch[1], false)) {
        closeLists();
        html.push(`<div class="reader-video">${renderVideoEmbedHtml(videoMatch[1])}</div>`);
      } else if (trimmed.startsWith("## ")) {
        closeLists();
        html.push(`<h2>${renderInlineMarkdown(escapeHtml(trimmed.slice(3)))}</h2>`);
      } else if (trimmed.startsWith("### ")) {
        closeLists();
        html.push(`<h3>${renderInlineMarkdown(escapeHtml(trimmed.slice(4)))}</h3>`);
      } else if (trimmed.startsWith("> ")) {
        closeLists();
        html.push(`<blockquote>${renderInlineMarkdown(escapeHtml(trimmed.slice(2)))}</blockquote>`);
      } else if (/^[-*]\s+/.test(trimmed)) {
        if (inOl) {
          html.push("</ol>");
          inOl = false;
        }
        if (!inUl) {
          html.push("<ul>");
          inUl = true;
        }
        html.push(`<li>${renderInlineMarkdown(escapeHtml(trimmed.replace(/^[-*]\s+/, "")))}</li>`);
      } else if (/^\d+\.\s+/.test(trimmed)) {
        if (inUl) {
          html.push("</ul>");
          inUl = false;
        }
        if (!inOl) {
          html.push("<ol>");
          inOl = true;
        }
        html.push(`<li>${renderInlineMarkdown(escapeHtml(trimmed.replace(/^\d+\.\s+/, "")))}</li>`);
      } else {
        closeLists();
        html.push(`<p>${renderInlineMarkdown(escapeHtml(trimmed))}</p>`);
      }
    }

    if (inCode && codeBuffer.length) {
      html.push(`<pre><code>${escapeHtml(codeBuffer.join("\n"))}</code></pre>`);
    }
    closeLists();

    return html.join("\n");
  }

  let toastTimer;
  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.classList.remove("show");
    }, 2600);
  }

  /* =========================================================
     4. THEME & READER FONT SIZE
     ========================================================= */
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  }

  function applyReaderFontSize(size) {
    state.fontSize = size;
    localStorage.setItem(STORAGE_KEYS.FONT_SIZE, size);
    el.readerProse.classList.remove("font-sm", "font-md", "font-lg");
    el.readerProse.classList.add(`font-${size}`);

    document.querySelectorAll("[data-font-size]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.fontSize === size);
    });
  }

  /* =========================================================
     5. RENDERING: STATS, SPOTLIGHT, CATEGORIES, GRID, PROFILE
     ========================================================= */
  function getFilteredArticles() {
    const query = state.searchQuery.trim().toLowerCase();

    const filtered = state.articles.filter((article) => {
      if (state.activeCategory !== "Semua" && article.category !== state.activeCategory) {
        return false;
      }
      if (state.onlyBookmarked && !state.bookmarks.includes(article.id)) {
        return false;
      }
      if (!query) return true;

      const haystack = [
        article.title,
        article.category,
        article.excerpt,
        article.content,
        ...(article.tags || [])
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    });

    return filtered.sort((a, b) => {
      if (state.sortBy === "oldest") {
        return new Date(a.date) - new Date(b.date);
      }
      if (state.sortBy === "shortest") {
        return calculateReadTime(a.content) - calculateReadTime(b.content);
      }
      if (state.sortBy === "longest") {
        return calculateReadTime(b.content) - calculateReadTime(a.content);
      }
      return new Date(b.date) - new Date(a.date);
    });
  }

  function renderStatsAndSpotlight() {
    const totalArticles = state.articles.length;
    const uniqueTopics = new Set(state.articles.map((a) => a.category).filter(Boolean));
    const totalMinutes = state.articles.reduce((sum, a) => sum + calculateReadTime(a.content), 0);

    el.statTotalArticles.textContent = totalArticles;
    el.statTotalTopics.textContent = uniqueTopics.size;
    el.statTotalReadTime.textContent = `${totalMinutes} mnt`;
    el.bookmarkCount.textContent = state.bookmarks.length;

    // Spotlight article: featured first, otherwise newest
    const sorted = [...state.articles].sort((a, b) => new Date(b.date) - new Date(a.date));
    const spotlight = sorted.find((a) => a.featured) || sorted[0];

    if (!spotlight) {
      el.heroSpotlight.innerHTML = `
        <div class="spotlight-card" id="spotlightEmptyCard">
          <div class="spotlight-cover">
            <span class="spotlight-badge">✦ Ruang Kosong</span>
          </div>
          <h3 class="spotlight-title">Mulai Publikasikan Artikel Pertamamu</h3>
          <p class="spotlight-excerpt">Klik tombol "+ Tempatkan Artikel Baru" untuk menempel atau menulis artikelmu di sini.</p>
          <div class="spotlight-footer">
            <span>Siap diterbitkan</span>
            <span class="read-more-link">Tambah Artikel &rarr;</span>
          </div>
        </div>
      `;
      document.getElementById("spotlightEmptyCard")?.addEventListener("click", () => openEditorModal());
      return;
    }

    const minutes = calculateReadTime(spotlight.content);
    el.heroSpotlight.innerHTML = `
      <div class="spotlight-card" data-open-id="${escapeHtml(spotlight.id)}" tabindex="0" role="button" aria-label="Baca artikel pilihan: ${escapeHtml(spotlight.title)}">
        <div class="spotlight-cover">
          ${spotlight.coverUrl ? renderMediaImgTag(spotlight.coverUrl, spotlight.title) : ""}
          <span class="spotlight-badge">✦ Artikel Pilihan &middot; ${escapeHtml(spotlight.category)}</span>
        </div>
        <h3 class="spotlight-title">${escapeHtml(spotlight.title)}</h3>
        <p class="spotlight-excerpt">${escapeHtml(spotlight.excerpt)}</p>
        <div class="spotlight-footer">
          <span class="card-meta-left">${formatDateID(spotlight.date)} &middot; ${minutes} mnt baca &middot; ${renderViewStatHtml(spotlight.views)}</span>
          <span class="read-more-link">Baca Sekarang &rarr;</span>
        </div>
      </div>
    `;

    const card = el.heroSpotlight.querySelector(".spotlight-card");
    hydrateLocalMedia(el.heroSpotlight);
    card.addEventListener("click", () => openReaderModal(spotlight.id));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openReaderModal(spotlight.id);
      }
    });
  }

  function renderCategoryPills() {
    const categories = ["Semua", ...new Set(state.articles.map((a) => a.category).filter(Boolean))];
    if (!categories.includes(state.activeCategory)) {
      state.activeCategory = "Semua";
    }

    el.categoryPills.innerHTML = categories
      .map(
        (cat) => `
        <button
          type="button"
          class="category-pill ${state.activeCategory === cat ? "active" : ""}"
          data-category="${escapeHtml(cat)}"
          role="tab"
          aria-selected="${state.activeCategory === cat}"
        >
          ${escapeHtml(cat)}
        </button>`
      )
      .join("");

    el.categoryPills.querySelectorAll(".category-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeCategory = btn.dataset.category;
        state.currentPage = 1;
        renderCategoryPills();
        renderArticlesGrid();
      });
    });
  }

  function goToArticlePage(page) {
    state.currentPage = page;
    renderArticlesGrid();
    document.getElementById("articles")?.scrollIntoView({ behavior: "smooth" });
  }

  function renderPagination(totalItems) {
    const totalPages = Math.max(1, Math.ceil(totalItems / ARTICLES_PER_PAGE));
    if (state.currentPage > totalPages) state.currentPage = totalPages;
    if (state.currentPage < 1) state.currentPage = 1;

    if (totalItems <= ARTICLES_PER_PAGE) {
      el.articlesPagination.classList.add("hidden");
      el.paginationPages.innerHTML = "";
      return;
    }

    el.articlesPagination.classList.remove("hidden");
    el.prevPageBtn.disabled = state.currentPage <= 1;
    el.nextPageBtn.disabled = state.currentPage >= totalPages;

    el.paginationPages.innerHTML = Array.from({ length: totalPages }, (_, i) => {
      const pageNum = i + 1;
      const isActive = pageNum === state.currentPage;
      return `<button type="button" class="page-num-btn ${isActive ? "active" : ""}" data-page="${pageNum}" aria-current="${isActive ? "page" : "false"}">${pageNum}</button>`;
    }).join("");

    el.paginationPages.querySelectorAll(".page-num-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = Number(btn.dataset.page);
        if (target && target !== state.currentPage) {
          goToArticlePage(target);
        }
      });
    });
  }

  function renderArticlesGrid() {
    const list = getFilteredArticles();

    if (list.length === 0) {
      el.articlesGrid.innerHTML = "";
      el.articlesPagination.classList.add("hidden");
      el.articlesEmptyState.classList.remove("hidden");
      return;
    }

    el.articlesEmptyState.classList.add("hidden");
    renderPagination(list.length);

    const startIdx = (state.currentPage - 1) * ARTICLES_PER_PAGE;
    const pageItems = list.slice(startIdx, startIdx + ARTICLES_PER_PAGE);

    el.articlesGrid.innerHTML = pageItems
      .map((article) => {
        const readTime = calculateReadTime(article.content);
        const isBookmarked = state.bookmarks.includes(article.id);
        const tagsHtml = (article.tags || [])
          .slice(0, 3)
          .map((t) => `<span class="tag-chip">#${escapeHtml(t)}</span>`)
          .join("");
        const mediaBadges = [];
        if (article.coverUrl) mediaBadges.push('<span class="media-badge">Gambar</span>');
        if (article.videoUrl) mediaBadges.push('<span class="media-badge">Video</span>');
        if (article.linkUrl) mediaBadges.push('<span class="media-badge">Tautan</span>');
        const mediaBadgesHtml = mediaBadges.length
          ? `<div class="article-media-badges">${mediaBadges.join("")}</div>`
          : "";

        return `
        <article class="article-card" data-id="${escapeHtml(article.id)}" tabindex="0">
          <div>
            ${
              article.coverUrl && isSafeMediaUrl(article.coverUrl, true)
                ? `<div class="article-card-cover">${renderMediaImgTag(article.coverUrl, article.title)}</div>`
                : ""
            }
            <div class="article-card-top">
              <span class="article-category-badge">${escapeHtml(article.category)}</span>
              <div class="article-card-actions">
                <button
                  type="button"
                  class="card-pdf-btn"
                  data-action="download-pdf"
                  data-id="${escapeHtml(article.id)}"
                  title="Unduh artikel dalam format PDF"
                  aria-label="Unduh PDF"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                    <polyline points="7 10 12 15 17 10"></polyline>
                    <line x1="12" y1="15" x2="12" y2="3"></line>
                  </svg>
                  <span>PDF</span>
                </button>
                <button
                  type="button"
                  class="card-icon-btn ${isBookmarked ? "bookmarked" : ""}"
                  data-action="bookmark"
                  data-id="${escapeHtml(article.id)}"
                  title="${isBookmarked ? "Hapus dari tersimpan" : "Simpan artikel"}"
                  aria-label="Simpan artikel"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
                  </svg>
                </button>
                <button
                  type="button"
                  class="card-icon-btn"
                  data-action="edit"
                  data-id="${escapeHtml(article.id)}"
                  title="Edit artikel"
                  aria-label="Edit artikel"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                </button>
              </div>
            </div>

            <h3 class="article-card-title">${escapeHtml(article.title)}</h3>
            <p class="article-card-excerpt">${escapeHtml(article.excerpt)}</p>
          </div>

          <div>
            ${mediaBadgesHtml}
            ${tagsHtml ? `<div class="article-tags-row">${tagsHtml}</div>` : ""}
            <div class="article-card-footer">
              <span class="card-meta-left">${formatDateID(article.date)} &middot; ${readTime} mnt baca &middot; ${renderViewStatHtml(article.views)}</span>
              <span class="read-more-link">Baca &rarr;</span>
            </div>
          </div>
        </article>`;
      })
      .join("");

    hydrateLocalMedia(el.articlesGrid);
    el.articlesGrid.querySelectorAll(".article-card").forEach((card) => {
      const id = card.dataset.id;
      card.addEventListener("click", (e) => {
        const actionBtn = e.target.closest("[data-action]");
        if (actionBtn) {
          e.stopPropagation();
          if (actionBtn.dataset.action === "bookmark") {
            toggleBookmark(id);
          } else if (actionBtn.dataset.action === "edit") {
            openEditorModal(id);
          } else if (actionBtn.dataset.action === "download-pdf") {
            downloadArticleAsPdf(id);
          }
          return;
        }
        openReaderModal(id);
      });

      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          if (e.target.closest("[data-action]")) return;
          e.preventDefault();
          openReaderModal(id);
        }
      });
    });
  }

  function renderAvatarInto(container, avatarUrl, name = "Sandhi") {
    const initial = (name || "S").trim().charAt(0).toUpperCase();
    container.innerHTML = "";

    if (avatarUrl) {
      const img = document.createElement("img");
      img.src = avatarUrl;
      img.alt = name || "Foto Profil";
      img.addEventListener("error", () => {
        container.textContent = initial;
      });
      container.appendChild(img);
    } else {
      container.textContent = initial;
    }
  }

  function renderProfile() {
    const p = state.profile;

    renderAvatarInto(el.profileAvatar, p.avatarUrl, p.name);
    el.profileStatus.textContent = p.status;
    el.profileLocation.textContent = p.location;
    el.profileName.textContent = p.name;
    el.profileRole.textContent = p.role;
    el.profileBio.textContent = p.bio;
    el.profileQuote.textContent = p.quote;
    el.profileQuoteNote.textContent = p.quoteNote;
    el.contactEmailLabel.textContent = p.email;
    el.footerAuthorName.textContent = p.name;
    el.footerYear.textContent = new Date().getFullYear();

    // Social links (shared between Profile card and Footer)
    const socialSpecs = [
      {
        key: "github",
        label: "GitHub",
        href: p.github,
        external: true,
        icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>'
      },
      {
        key: "youtube",
        label: "YouTube",
        href: p.youtube,
        external: true,
        icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon></svg>'
      },
      {
        key: "instagram",
        label: "Instagram",
        href: p.instagram,
        external: true,
        icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>'
      },
      {
        key: "twitter",
        label: "X / Twitter",
        href: p.twitter,
        external: true,
        icon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4l16 16"></path><path d="M20 4L4 20"></path></svg>'
      },
      {
        key: "email",
        label: "Email",
        href: p.email ? `mailto:${p.email}` : "",
        external: false,
        icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>'
      }
    ].filter((item) => Boolean(item.href));

    el.profileSocials.innerHTML = socialSpecs
      .map((item) => {
        const attrs = item.external ? ' target="_blank" rel="noopener noreferrer"' : "";
        const suffix = item.external ? " &nearr;" : "";
        return `<a href="${escapeHtml(item.href)}"${attrs} class="social-pill">${item.label}${suffix}</a>`;
      })
      .join("");

    el.footerSocials.innerHTML = socialSpecs
      .map((item) => {
        const attrs = item.external ? ' target="_blank" rel="noopener noreferrer"' : "";
        return `<a href="${escapeHtml(item.href)}"${attrs} class="footer-social-link" aria-label="${item.label}" title="${item.label}">${item.icon}</a>`;
      })
      .join("");

    // Topics cloud (clickable to filter articles)
    el.profileTopics.innerHTML = (p.topics || [])
      .map(
        (topic) => `
        <button type="button" class="topic-btn" data-topic="${escapeHtml(topic)}">
          ${escapeHtml(topic)}
        </button>`
      )
      .join("");

    el.profileTopics.querySelectorAll(".topic-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const topic = btn.dataset.topic;
        const hasExactCategory = state.articles.some((a) => a.category === topic);
        if (hasExactCategory) {
          state.activeCategory = topic;
          state.searchQuery = "";
          el.articleSearchInput.value = "";
        } else {
          state.activeCategory = "Semua";
          state.searchQuery = topic;
          el.articleSearchInput.value = topic;
        }
        renderCategoryPills();
        renderArticlesGrid();
        document.getElementById("articles").scrollIntoView({ behavior: "smooth" });
      });
    });

    // Education Timeline
    el.profileTimeline.innerHTML = (p.timeline || [])
      .map(
        (item) => `
        <li class="timeline-item">
          <span class="timeline-year">${escapeHtml(item.year)}</span>
          <div>
            <strong>${escapeHtml(item.title)}</strong>
            <p>${escapeHtml(item.desc)}</p>
          </div>
        </li>`
      )
      .join("");

    // Hobbies Page / Grid
    el.profileHobbies.innerHTML = (p.hobbies || [])
      .map(
        (hobby) => `
        <div class="hobby-card">
          <span class="hobby-icon" aria-hidden="true">${escapeHtml(hobby.icon || "✦")}</span>
          <div>
            <strong>${escapeHtml(hobby.title)}</strong>
            <p>${escapeHtml(hobby.desc)}</p>
          </div>
        </div>`
      )
      .join("");
  }

  function renderAll() {
    renderStatsAndSpotlight();
    renderCategoryPills();
    renderArticlesGrid();
    renderProfile();
  }

  /* =========================================================
     6. BOOKMARK & READER MODAL
     ========================================================= */
  function toggleBookmark(articleId) {
    const idx = state.bookmarks.indexOf(articleId);
    if (idx === -1) {
      state.bookmarks.push(articleId);
      showToast("Artikel ditambahkan ke daftar tersimpan");
    } else {
      state.bookmarks.splice(idx, 1);
      showToast("Artikel dihapus dari daftar tersimpan");
    }
    saveBookmarks();
    renderStatsAndSpotlight();
    renderArticlesGrid();

    if (state.activeArticleId === articleId) {
      el.readerBookmarkBtn.classList.toggle("bookmarked", state.bookmarks.includes(articleId));
    }
  }

  function openReaderModal(articleId) {
    const sorted = [...state.articles].sort((a, b) => new Date(b.date) - new Date(a.date));
    const idx = sorted.findIndex((a) => a.id === articleId);
    if (idx === -1) return;

    const article = sorted[idx];
    article.views = (Number(article.views) || 0) + 1;
    saveArticles();
    renderStatsAndSpotlight();
    renderArticlesGrid();

    state.activeArticleId = article.id;

    el.readerCategory.textContent = article.category;
    el.readerDate.textContent = formatDateID(article.date);
    el.readerReadTime.textContent = `${calculateReadTime(article.content)} mnt baca`;
    el.readerViews.textContent = `${article.views} kali dilihat`;
    el.readerTitle.textContent = article.title;
    el.readerExcerpt.textContent = article.excerpt;

    renderAvatarInto(el.readerAvatar, state.profile.avatarUrl, state.profile.name);
    el.readerAuthor.textContent = state.profile.name;
    el.readerAuthorRole.textContent = state.profile.role;

    el.readerTags.innerHTML = (article.tags || [])
      .map((t) => `<span class="tag-chip">#${escapeHtml(t)}</span>`)
      .join("");

    if (article.coverUrl && isSafeMediaUrl(article.coverUrl, true)) {
      const normalizedCover = normalizeMediaInput(article.coverUrl);
      if (normalizedCover.startsWith("idb://")) {
        el.readerCoverImg.removeAttribute("src");
        el.readerCoverImg.setAttribute("data-idb-src", normalizedCover);
      } else {
        el.readerCoverImg.removeAttribute("data-idb-src");
        el.readerCoverImg.src = normalizedCover;
      }
      el.readerCoverImg.alt = article.title;
      el.readerCoverWrap.classList.remove("hidden");
    } else {
      el.readerCoverWrap.classList.add("hidden");
      el.readerCoverImg.removeAttribute("data-idb-src");
      el.readerCoverImg.src = "";
    }

    const videoHtml = article.videoUrl ? renderVideoEmbedHtml(article.videoUrl) : "";
    if (videoHtml) {
      el.readerVideoWrap.innerHTML = videoHtml;
      el.readerVideoWrap.classList.remove("hidden");
    } else {
      el.readerVideoWrap.innerHTML = "";
      el.readerVideoWrap.classList.add("hidden");
    }

    el.readerProse.innerHTML = parseMarkdownToHtml(article.content);

    const linkHtml = article.linkUrl ? renderAttachmentCardHtml(article.linkUrl, article.linkLabel, "link") : "";
    if (linkHtml) {
      el.readerLinkWrap.innerHTML = linkHtml;
      el.readerLinkWrap.classList.remove("hidden");
    } else {
      el.readerLinkWrap.innerHTML = "";
      el.readerLinkWrap.classList.add("hidden");
    }

    el.readerBookmarkBtn.classList.toggle("bookmarked", state.bookmarks.includes(article.id));

    // Prev / Next navigation
    const prev = idx > 0 ? sorted[idx - 1] : null;
    const next = idx < sorted.length - 1 ? sorted[idx + 1] : null;

    el.prevArticleBtn.disabled = !prev;
    el.prevArticleTitle.textContent = prev ? prev.title : "Ini artikel paling baru";
    el.prevArticleBtn.onclick = prev ? () => openReaderModal(prev.id) : null;

    el.nextArticleBtn.disabled = !next;
    el.nextArticleTitle.textContent = next ? next.title : "Ini artikel paling awal";
    el.nextArticleBtn.onclick = next ? () => openReaderModal(next.id) : null;

    el.readerModal.classList.remove("hidden");
    hydrateLocalMedia(el.readerModal);
    document.body.classList.add("modal-open");
    el.readerModal.scrollTop = 0;
    updateReaderProgress();
  }

  function closeReaderModal() {
    el.readerModal.classList.add("hidden");
    el.readerVideoWrap.innerHTML = "";
    document.body.classList.remove("modal-open");
    state.activeArticleId = null;
    el.readerProgressBar.style.width = "0%";
  }

  function updateReaderProgress() {
    const modal = el.readerModal;
    const maxScroll = modal.scrollHeight - modal.clientHeight;
    if (maxScroll <= 0) {
      el.readerProgressBar.style.width = "100%";
      return;
    }
    const pct = Math.min(100, Math.max(0, (modal.scrollTop / maxScroll) * 100));
    el.readerProgressBar.style.width = `${pct}%`;
  }

  /* =========================================================
     7. AUTHOR PASSWORD GATE, ADD/EDIT ARTICLE & PROFILE MODALS
     ========================================================= */
  function hashPassword(password = "") {
    const salted = `sjournal::auth::${password}`;
    let h1 = 0x811c9dc5;
    let h2 = 5381;
    for (let i = 0; i < salted.length; i++) {
      const code = salted.charCodeAt(i);
      h1 ^= code;
      h1 = Math.imul(h1, 0x01000193) >>> 0;
      h2 = (((h2 << 5) + h2) ^ code) >>> 0;
    }
    return `${h1.toString(16).padStart(8, "0")}${h2.toString(16).padStart(8, "0")}`;
  }

  function getConfiguredAuthHash() {
    const localHash = localStorage.getItem(STORAGE_KEYS.AUTH_HASH);
    if (localHash) return localHash;
    if (typeof DEFAULT_AUTH !== "undefined" && DEFAULT_AUTH?.passwordHash) {
      return DEFAULT_AUTH.passwordHash;
    }
    return "";
  }

  function verifyAuthorPassword(inputPassword) {
    const configuredHash = getConfiguredAuthHash();
    if (configuredHash) {
      return hashPassword(inputPassword) === configuredHash;
    }
    const fallback = typeof DEFAULT_AUTHOR_PASSWORD !== "undefined" ? DEFAULT_AUTHOR_PASSWORD : "";
    return inputPassword === fallback;
  }

  function openAuthModal(action, subtitleText = "Masukkan kata sandi untuk mengakses fitur tambah dan kelola artikel.") {
    state.pendingAuthAction = action;
    el.authModalSubtitle.textContent = subtitleText;
    el.authForm.reset();
    el.authRememberSession.checked = true;
    el.authErrorMsg.classList.add("hidden");
    el.authPasswordInput.type = "password";
    el.toggleAuthPasswordBtn.querySelector(".eye-open").classList.remove("hidden");
    el.toggleAuthPasswordBtn.querySelector(".eye-closed").classList.add("hidden");
    el.authModal.classList.remove("hidden");
    document.body.classList.add("modal-open");
    setTimeout(() => el.authPasswordInput.focus(), 40);
  }

  function closeAuthModal() {
    el.authModal.classList.add("hidden");
    state.pendingAuthAction = null;
    if (
      el.readerModal.classList.contains("hidden") &&
      el.editorModal.classList.contains("hidden") &&
      el.profileModal.classList.contains("hidden")
    ) {
      document.body.classList.remove("modal-open");
    }
  }

  function openEditorModal(articleId = null, skipAuthCheck = false) {
    if (!skipAuthCheck && !state.isEditorUnlocked) {
      openAuthModal(
        { type: "editor", articleId },
        "Masukkan kata sandi untuk mengakses fitur tambah dan kelola artikel."
      );
      return;
    }

    el.changePasswordPanel.classList.add("hidden");
    el.changePwdFeedback.textContent = "";
    el.changePwdFeedback.className = "change-pwd-hint";
    el.newAuthorPassword.value = "";
    el.confirmAuthorPassword.value = "";

    const existing = articleId ? state.articles.find((a) => a.id === articleId) : null;

    if (existing) {
      el.editorModalTitle.textContent = "Edit Artikel";
      el.editArticleId.value = existing.id;
      el.inputTitle.value = existing.title;
      el.inputCategory.value = existing.category;
      el.inputDate.value = existing.date || new Date().toISOString().slice(0, 10);
      el.inputTags.value = (existing.tags || []).join(", ");
      el.inputCoverUrl.value = existing.coverUrl || "";
      el.inputVideoUrl.value = existing.videoUrl || "";
      el.inputLinkUrl.value = existing.linkUrl || "";
      el.inputLinkLabel.value = existing.linkLabel || "";
      el.inputExcerpt.value = existing.excerpt || "";
      el.inputContent.value = existing.content || "";
      el.inputFeatured.checked = Boolean(existing.featured);
      el.deleteArticleBtn.classList.remove("hidden");
    } else {
      el.editorModalTitle.textContent = "Tambahkan Artikel, Esai & Dokumen";
      el.articleForm.reset();
      el.editArticleId.value = "";
      el.inputDate.value = new Date().toISOString().slice(0, 10);
      el.deleteArticleBtn.classList.add("hidden");
    }
    el.inputCoverFile.value = "";
    el.inputVideoFile.value = "";
    el.inputInlineImageFile.value = "";
    el.inputInlineVideoFile.value = "";

    el.editorModal.classList.remove("hidden");
    document.body.classList.add("modal-open");
    setTimeout(() => el.inputTitle.focus(), 40);
  }

  function closeEditorModal() {
    el.editorModal.classList.add("hidden");
    if (
      el.readerModal.classList.contains("hidden") &&
      el.authModal.classList.contains("hidden") &&
      el.profileModal.classList.contains("hidden")
    ) {
      document.body.classList.remove("modal-open");
    }
  }

  function openProfileModal(skipAuthCheck = false) {
    if (!skipAuthCheck && !state.isEditorUnlocked) {
      openAuthModal(
        { type: "profile" },
        "Masukkan kata sandi untuk mengakses menu Edit Profil."
      );
      return;
    }

    const p = state.profile;
    el.profInputName.value = p.name || "";
    el.profInputLocation.value = p.location || "";
    el.profInputAvatar.value = p.avatarUrl || "";
    el.profInputRole.value = p.role || "";
    el.profInputStatus.value = p.status || "";
    el.profInputBio.value = p.bio || "";
    el.profInputEmail.value = p.email || "";
    el.profInputGithub.value = p.github || "";
    el.profInputYoutube.value = p.youtube || "";
    el.profInputInstagram.value = p.instagram || "";
    el.profInputTwitter.value = p.twitter || "";
    el.profInputQuote.value = p.quote || "";
    el.profInputTopics.value = (p.topics || []).join(", ");
    el.profInputTimeline.value = (p.timeline || [])
      .map((item) => `${item.year || ""} | ${item.title || ""} | ${item.desc || ""}`)
      .join("\n");
    el.profInputHobbies.value = (p.hobbies || [])
      .map((item) => `${item.icon || "✦"} | ${item.title || ""} | ${item.desc || ""}`)
      .join("\n");

    el.profileModal.classList.remove("hidden");
    document.body.classList.add("modal-open");
  }

  function closeProfileModal() {
    el.profileModal.classList.add("hidden");
    if (
      el.readerModal.classList.contains("hidden") &&
      el.authModal.classList.contains("hidden") &&
      el.editorModal.classList.contains("hidden")
    ) {
      document.body.classList.remove("modal-open");
    }
  }

  function generateExcerpt(content) {
    const clean = content
      .replace(/```[\s\S]*?```/g, "")
      .replace(/[#>*_`[\]]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    return clean.length > 155 ? clean.slice(0, 152) + "..." : clean;
  }

  function exportArticlesFile() {
    const customHash = getConfiguredAuthHash();
    const defaultPwdExport = customHash
      ? ""
      : typeof DEFAULT_AUTHOR_PASSWORD !== "undefined"
      ? DEFAULT_AUTHOR_PASSWORD
      : "sandhi123";

    const fileContent =
      `// Ekspor data dari S. Journal (${new Date().toLocaleDateString("id-ID")})\n` +
      `const DEFAULT_AUTHOR_PASSWORD = ${JSON.stringify(defaultPwdExport)};\n` +
      `const DEFAULT_AUTH = ${JSON.stringify({ passwordHash: customHash }, null, 2)};\n\n` +
      `const DEFAULT_PROFILE = ${JSON.stringify(state.profile, null, 2)};\n\n` +
      `const DEFAULT_ARTICLES = ${JSON.stringify(state.articles, null, 2)};\n`;

    const blob = new Blob([fileContent], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "data.js";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("File data.js berhasil diekspor!");
  }

  /* =========================================================
     PDF GENERATOR (Zero-dependency offline PDF 1.4 builder)
     ========================================================= */
  function toPdfAscii(text = "") {
    const normalized = String(text)
      .replace(/[“”]/g, '"')
      .replace(/[‘’]/g, "'")
      .replace(/—/g, "--")
      .replace(/[–·•]/g, "-")
      .replace(/…/g, "...")
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "");

    let out = "";
    for (let i = 0; i < normalized.length; i++) {
      const code = normalized.charCodeAt(i);
      if (code >= 32 && code <= 255) {
        out += normalized[i];
      } else if (code === 10 || code === 13 || code === 9) {
        out += " ";
      }
    }
    return out;
  }

  function stripInlineMarkdown(line = "") {
    return String(line)
      .replace(/@\[video\]\(([^)\s]+)\)/gi, "Video: $1")
      .replace(/!\[([^\]]*)\]\((data:image\/[^)\s]+)\)/g, (_, alt) => `[Gambar: ${alt || "Lampiran"}]`)
      .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, url) => `[Gambar${alt ? ": " + alt : ""}] (${url})`)
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/\*([^*]+)\*/g, "$1")
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, "$1 ($2)");
  }

  function escapePdfStr(str = "") {
    return str.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
  }

  function wrapPdfLines(text, maxWidthPt, fontSize, isMono = false) {
    const clean = toPdfAscii(text).trim();
    if (!clean) return [""];

    const charFactor = isMono ? 0.6 : 0.51;
    const maxChars = Math.max(12, Math.floor(maxWidthPt / (fontSize * charFactor)));
    const words = clean.split(/\s+/);
    const lines = [];
    let current = "";

    for (const word of words) {
      if (word.length > maxChars) {
        if (current) {
          lines.push(current);
          current = "";
        }
        for (let i = 0; i < word.length; i += maxChars) {
          lines.push(word.slice(i, i + maxChars));
        }
        continue;
      }

      const candidate = current ? `${current} ${word}` : word;
      if (candidate.length <= maxChars) {
        current = candidate;
      } else {
        lines.push(current);
        current = word;
      }
    }

    if (current) lines.push(current);
    return lines;
  }

  function buildArticlePdfBytes(article) {
    const PAGE_W = 595.28;
    const PAGE_H = 841.89;
    const MARGIN_X = 56;
    const CONTENT_W = PAGE_W - MARGIN_X * 2;
    const TOP_Y = PAGE_H - 58;
    const BOTTOM_Y = 62;

    const pages = [[]];
    let y = TOP_Y;

    const newPage = () => {
      pages.push([]);
      y = TOP_Y;
    };

    const ensureSpace = (heightPt) => {
      if (y - heightPt < BOTTOM_Y) {
        newPage();
      }
    };

    const drawTextLine = (x, posY, text, font = "F1", size = 10.5, rgb = "0.10 0.10 0.09") => {
      const safe = escapePdfStr(toPdfAscii(text));
      pages[pages.length - 1].push(
        `BT ${rgb} rg /${font} ${size} Tf 1 0 0 1 ${x.toFixed(2)} ${posY.toFixed(2)} Tm (${safe}) Tj ET`
      );
    };

    const drawRule = (x1, y1, x2, y2, width = 0.75, rgb = "0.84 0.82 0.78") => {
      pages[pages.length - 1].push(
        `q ${width} w ${rgb} RG ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S Q`
      );
    };

    // Document Header
    const readTime = calculateReadTime(article.content);
    const metaLine = `${(article.category || "Artikel").toUpperCase()}  |  ${formatDateID(article.date)}  |  ${readTime} menit baca`;
    drawTextLine(MARGIN_X, y, metaLine, "F2", 8.5, "0.78 0.32 0.17");
    y -= 22;

    // Title
    const titleLines = wrapPdfLines(article.title, CONTENT_W, 18.5);
    for (const line of titleLines) {
      ensureSpace(24);
      drawTextLine(MARGIN_X, y, line, "F2", 18.5, "0.09 0.09 0.08");
      y -= 24;
    }

    // Author
    y -= 2;
    const authorLine = `Oleh ${state.profile?.name || "Sandhi"}${state.profile?.role ? " - " + state.profile.role : ""}`;
    for (const line of wrapPdfLines(authorLine, CONTENT_W, 9.5)) {
      ensureSpace(14);
      drawTextLine(MARGIN_X, y, line, "F1", 9.5, "0.38 0.36 0.34");
      y -= 14;
    }

    // Excerpt
    if (article.excerpt) {
      y -= 4;
      for (const line of wrapPdfLines(article.excerpt, CONTENT_W, 10.5)) {
        ensureSpace(15);
        drawTextLine(MARGIN_X, y, line, "F3", 10.5, "0.30 0.29 0.27");
        y -= 15;
      }
    }

    y -= 6;
    drawRule(MARGIN_X, y, PAGE_W - MARGIN_X, y, 0.85, "0.82 0.80 0.76");
    y -= 20;

    // Body Markdown Blocks
    const rawLines = String(article.content || "").replace(/\r\n/g, "\n").split("\n");
    let inCode = false;

    for (const rawLine of rawLines) {
      const trimmed = rawLine.trim();

      if (trimmed.startsWith("```")) {
        inCode = !inCode;
        y -= 4;
        continue;
      }

      if (inCode) {
        const codeLines = wrapPdfLines(rawLine || " ", CONTENT_W - 16, 9, true);
        for (const cl of codeLines) {
          ensureSpace(13);
          drawTextLine(MARGIN_X + 12, y, cl, "F4", 9, "0.18 0.20 0.24");
          y -= 13;
        }
        continue;
      }

      if (!trimmed) {
        y -= 6;
        continue;
      }

      if (trimmed.startsWith("## ")) {
        y -= 6;
        const hLines = wrapPdfLines(stripInlineMarkdown(trimmed.slice(3)), CONTENT_W, 13.5);
        for (const hl of hLines) {
          ensureSpace(19);
          drawTextLine(MARGIN_X, y, hl, "F2", 13.5, "0.09 0.09 0.08");
          y -= 18.5;
        }
        y -= 3;
      } else if (trimmed.startsWith("### ")) {
        y -= 4;
        const hLines = wrapPdfLines(stripInlineMarkdown(trimmed.slice(4)), CONTENT_W, 11.5);
        for (const hl of hLines) {
          ensureSpace(16);
          drawTextLine(MARGIN_X, y, hl, "F2", 11.5, "0.12 0.12 0.11");
          y -= 16;
        }
        y -= 2;
      } else if (trimmed.startsWith("> ")) {
        const qLines = wrapPdfLines(stripInlineMarkdown(trimmed.slice(2)), CONTENT_W - 20, 10.5);
        for (const ql of qLines) {
          ensureSpace(15.5);
          drawRule(MARGIN_X + 4, y - 3, MARGIN_X + 4, y + 10, 2, "0.78 0.32 0.17");
          drawTextLine(MARGIN_X + 16, y, ql, "F3", 10.5, "0.28 0.27 0.25");
          y -= 15.5;
        }
        y -= 4;
      } else if (/^[-*]\s+/.test(trimmed)) {
        const itemText = `- ${stripInlineMarkdown(trimmed.replace(/^[-*]\s+/, ""))}`;
        const lLines = wrapPdfLines(itemText, CONTENT_W - 14, 10.5);
        lLines.forEach((ll, idx) => {
          ensureSpace(15.5);
          drawTextLine(MARGIN_X + (idx === 0 ? 8 : 16), y, ll, "F1", 10.5, "0.12 0.12 0.11");
          y -= 15.5;
        });
      } else if (/^\d+\.\s+/.test(trimmed)) {
        const lLines = wrapPdfLines(stripInlineMarkdown(trimmed), CONTENT_W - 14, 10.5);
        lLines.forEach((ll, idx) => {
          ensureSpace(15.5);
          drawTextLine(MARGIN_X + (idx === 0 ? 8 : 18), y, ll, "F1", 10.5, "0.12 0.12 0.11");
          y -= 15.5;
        });
      } else {
        const pLines = wrapPdfLines(stripInlineMarkdown(trimmed), CONTENT_W, 10.5);
        for (const pl of pLines) {
          ensureSpace(15.5);
          drawTextLine(MARGIN_X, y, pl, "F1", 10.5, "0.12 0.12 0.11");
          y -= 15.5;
        }
        y -= 5;
      }
    }

    if (article.videoUrl || article.linkUrl) {
      y -= 8;
      ensureSpace(34);
      drawTextLine(MARGIN_X, y, "LAMPIRAN & TAUTAN", "F2", 9.5, "0.78 0.32 0.17");
      y -= 15;
      if (article.videoUrl) {
        for (const vl of wrapPdfLines(`Video: ${article.videoUrl}`, CONTENT_W, 9.5)) {
          ensureSpace(14);
          drawTextLine(MARGIN_X, y, vl, "F1", 9.5, "0.20 0.20 0.19");
          y -= 14;
        }
      }
      if (article.linkUrl) {
        const linkText = `${article.linkLabel || "Tautan"}: ${article.linkUrl}`;
        for (const ll of wrapPdfLines(linkText, CONTENT_W, 9.5)) {
          ensureSpace(14);
          drawTextLine(MARGIN_X, y, ll, "F1", 9.5, "0.20 0.20 0.19");
          y -= 14;
        }
      }
    }

    // Page Footers
    const totalPages = pages.length;
    const shortTitle = toPdfAscii(article.title).slice(0, 56);
    pages.forEach((ops, idx) => {
      ops.push(
        `q 0.6 w 0.86 0.84 0.80 RG ${MARGIN_X.toFixed(2)} 44.00 m ${(PAGE_W - MARGIN_X).toFixed(2)} 44.00 l S Q`
      );
      ops.push(
        `BT 0.48 0.46 0.44 rg /F1 8 Tf 1 0 0 1 ${MARGIN_X.toFixed(2)} 30.00 Tm (${escapePdfStr(`S. Journal - ${shortTitle}`)}) Tj ET`
      );
      const pageLabel = `Halaman ${idx + 1} / ${totalPages}`;
      ops.push(
        `BT 0.48 0.46 0.44 rg /F1 8 Tf 1 0 0 1 ${(PAGE_W - MARGIN_X - 58).toFixed(2)} 30.00 Tm (${escapePdfStr(pageLabel)}) Tj ET`
      );
    });

    // Assemble PDF 1.4 Objects & XRef
    const parts = ["%PDF-1.4\n"];
    const offsets = [0];
    let byteCursor = parts[0].length;

    const addObj = (id, body) => {
      offsets[id] = byteCursor;
      const chunk = `${id} 0 obj\n${body}\nendobj\n`;
      parts.push(chunk);
      byteCursor += chunk.length;
    };

    const pageObjIds = pages.map((_, idx) => 8 + idx * 2);

    addObj(1, "<< /Type /Catalog /Pages 2 0 R >>");
    addObj(2, `<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pages.length} >>`);
    addObj(3, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
    addObj(4, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
    addObj(5, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>");
    addObj(6, "<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>");

    pages.forEach((ops, idx) => {
      const contentId = 7 + idx * 2;
      const pageId = 8 + idx * 2;
      const stream = ops.join("\n");
      addObj(contentId, `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
      addObj(
        pageId,
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R /F4 6 0 R >> >> /Contents ${contentId} 0 R >>`
      );
    });

    const totalObjects = 6 + pages.length * 2;
    const xrefStart = byteCursor;
    let xref = `xref\n0 ${totalObjects + 1}\n0000000000 65535 f \n`;
    for (let id = 1; id <= totalObjects; id++) {
      xref += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
    }

    const trailer =
      `trailer\n<< /Size ${totalObjects + 1} /Root 1 0 R >>\n` +
      `startxref\n${xrefStart}\n%%EOF`;

    const fullPdfString = parts.join("") + xref + trailer;
    const bytes = new Uint8Array(fullPdfString.length);
    for (let i = 0; i < fullPdfString.length; i++) {
      bytes[i] = fullPdfString.charCodeAt(i) & 0xff;
    }
    return bytes;
  }

  function downloadArticleAsPdf(articleId) {
    const article = state.articles.find((a) => a.id === articleId);
    if (!article) return;

    const bytes = buildArticlePdfBytes(article);
    const slug = (article.title || "artikel")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 64) || "artikel";

    const blob = new Blob([bytes], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slug}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Mengunduh ${slug}.pdf`);
  }

  /* =========================================================
     8. EVENT BINDINGS
     ========================================================= */
  function bindEvents() {
    el.themeToggleBtn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      applyTheme(current === "dark" ? "light" : "dark");
    });

    el.navSearchTrigger.addEventListener("click", () => {
      document.getElementById("articles").scrollIntoView({ behavior: "smooth" });
      setTimeout(() => el.articleSearchInput.focus(), 320);
    });

    el.navWriteBtn.addEventListener("click", () => openEditorModal());
    el.heroAddArticleBtn.addEventListener("click", () => openEditorModal());
    el.addArticleBtn.addEventListener("click", () => openEditorModal());
    el.emptyAddBtn.addEventListener("click", () => openEditorModal());
    el.exportArticlesBtn.addEventListener("click", exportArticlesFile);

    el.articleSearchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      state.currentPage = 1;
      renderArticlesGrid();
    });

    el.bookmarkFilterBtn.addEventListener("click", () => {
      state.onlyBookmarked = !state.onlyBookmarked;
      state.currentPage = 1;
      el.bookmarkFilterBtn.setAttribute("aria-pressed", String(state.onlyBookmarked));
      renderArticlesGrid();
    });

    el.articleSortSelect.addEventListener("change", (e) => {
      state.sortBy = e.target.value;
      state.currentPage = 1;
      renderArticlesGrid();
    });

    el.prevPageBtn.addEventListener("click", () => {
      if (state.currentPage > 1) goToArticlePage(state.currentPage - 1);
    });

    el.nextPageBtn.addEventListener("click", () => {
      const totalPages = Math.ceil(getFilteredArticles().length / ARTICLES_PER_PAGE);
      if (state.currentPage < totalPages) goToArticlePage(state.currentPage + 1);
    });

    el.resetFiltersBtn.addEventListener("click", () => {
      state.activeCategory = "Semua";
      state.searchQuery = "";
      state.onlyBookmarked = false;
      state.currentPage = 1;
      el.articleSearchInput.value = "";
      el.bookmarkFilterBtn.setAttribute("aria-pressed", "false");
      renderCategoryPills();
      renderArticlesGrid();
    });

    // Reader Modal Controls
    el.closeReaderBtn.addEventListener("click", closeReaderModal);
    el.readerModal.addEventListener("scroll", updateReaderProgress, { passive: true });
    el.readerModal.addEventListener("click", (e) => {
      if (e.target === el.readerModal) closeReaderModal();
    });

    document.querySelectorAll("[data-font-size]").forEach((btn) => {
      btn.addEventListener("click", () => applyReaderFontSize(btn.dataset.fontSize));
    });

    el.readerPdfBtn.addEventListener("click", () => {
      if (state.activeArticleId) downloadArticleAsPdf(state.activeArticleId);
    });

    el.readerBookmarkBtn.addEventListener("click", () => {
      if (state.activeArticleId) toggleBookmark(state.activeArticleId);
    });

    el.readerEditBtn.addEventListener("click", () => {
      if (!state.activeArticleId) return;
      const id = state.activeArticleId;
      closeReaderModal();
      openEditorModal(id);
    });

    el.readerShareBtn.addEventListener("click", async () => {
      const article = state.articles.find((a) => a.id === state.activeArticleId);
      if (!article) return;
      const summary = `${article.title}\n\n${article.excerpt}`;
      try {
        await navigator.clipboard.writeText(summary);
        showToast("Judul & ringkasan artikel disalin ke clipboard");
      } catch {
        showToast("Tidak dapat menyalin otomatis di browser ini");
      }
    });

    // Auth Modal Events
    el.closeAuthModalBtn.addEventListener("click", closeAuthModal);
    el.cancelAuthModalBtn.addEventListener("click", closeAuthModal);
    el.authModal.addEventListener("click", (e) => {
      if (e.target === el.authModal) closeAuthModal();
    });

    el.toggleAuthPasswordBtn.addEventListener("click", () => {
      const isHidden = el.authPasswordInput.type === "password";
      el.authPasswordInput.type = isHidden ? "text" : "password";
      el.toggleAuthPasswordBtn.querySelector(".eye-open").classList.toggle("hidden", isHidden);
      el.toggleAuthPasswordBtn.querySelector(".eye-closed").classList.toggle("hidden", !isHidden);
      el.authPasswordInput.focus();
    });

    el.authPasswordInput.addEventListener("input", () => {
      el.authErrorMsg.classList.add("hidden");
    });

    el.authForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const entered = el.authPasswordInput.value;

      if (!verifyAuthorPassword(entered)) {
        el.authErrorMsg.classList.remove("hidden");
        el.authDialogCard.classList.remove("shake");
        void el.authDialogCard.offsetWidth;
        el.authDialogCard.classList.add("shake");
        el.authPasswordInput.select();
        return;
      }

      const pendingAction = state.pendingAuthAction;
      const remember = el.authRememberSession.checked;
      state.isEditorUnlocked = remember;
      if (remember) {
        sessionStorage.setItem(STORAGE_KEYS.AUTH_SESSION, "true");
      } else {
        sessionStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
      }

      closeAuthModal();
      if (pendingAction?.type === "profile") {
        openProfileModal(true);
      } else {
        openEditorModal(pendingAction?.articleId ?? null, true);
      }
      showToast("Akses penulis dibuka");
    });

    // Editor Security Controls (Change Password & Lock)
    el.toggleChangePwdBtn.addEventListener("click", () => {
      const willShow = el.changePasswordPanel.classList.contains("hidden");
      el.changePasswordPanel.classList.toggle("hidden");
      el.changePwdFeedback.textContent = "";
      el.changePwdFeedback.className = "change-pwd-hint";
      if (willShow) el.newAuthorPassword.focus();
    });

    el.saveNewPasswordBtn.addEventListener("click", () => {
      const newPwd = el.newAuthorPassword.value;
      const confirmPwd = el.confirmAuthorPassword.value;

      if (newPwd.length < 4) {
        el.changePwdFeedback.textContent = "Kata sandi minimal 4 karakter.";
        el.changePwdFeedback.className = "change-pwd-hint error";
        return;
      }
      if (newPwd !== confirmPwd) {
        el.changePwdFeedback.textContent = "Konfirmasi kata sandi tidak cocok.";
        el.changePwdFeedback.className = "change-pwd-hint error";
        return;
      }

      localStorage.setItem(STORAGE_KEYS.AUTH_HASH, hashPassword(newPwd));
      el.newAuthorPassword.value = "";
      el.confirmAuthorPassword.value = "";
      el.changePwdFeedback.textContent = "Kata sandi baru tersimpan! Gunakan 'Ekspor Data' di menu Edit Profil jika ingin menyimpannya ke data.js.";
      el.changePwdFeedback.className = "change-pwd-hint success";
      showToast("Kata sandi penulis diperbarui");
    });

    el.lockEditorBtn.addEventListener("click", () => {
      state.isEditorUnlocked = false;
      sessionStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
      closeEditorModal();
      showToast("Akses penulis dikunci kembali");
    });

    // Editor Modal Events
    el.closeEditorBtn.addEventListener("click", closeEditorModal);
    el.cancelEditorBtn.addEventListener("click", closeEditorModal);
    el.editorModal.addEventListener("click", (e) => {
      if (e.target === el.editorModal) closeEditorModal();
    });

    const insertTextAtCursor = (textarea, snippet) => {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      textarea.value = textarea.value.slice(0, start) + snippet + textarea.value.slice(end);
      textarea.focus();
      textarea.selectionStart = textarea.selectionEnd = start + snippet.length;
    };

    const readImageFileToMediaRef = async (file) => {
      if (file.size <= 420 * 1024) {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(file);
        });
      }
      return saveBlobToMediaDb(file, "img");
    };

    // Cover Image & Video Local File Pickers
    el.pickCoverFileBtn.addEventListener("click", () => el.inputCoverFile.click());
    el.pickVideoFileBtn.addEventListener("click", () => el.inputVideoFile.click());
    el.pickInlineImageBtn.addEventListener("click", () => el.inputInlineImageFile.click());
    el.pickInlineVideoBtn.addEventListener("click", () => el.inputInlineVideoFile.click());

    el.inputCoverFile.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const ref = await readImageFileToMediaRef(file);
        if (ref) {
          el.inputCoverUrl.value = ref;
          showToast(`Gambar "${file.name}" berhasil dipilih`);
        }
      } catch {
        showToast("Gagal membaca file gambar lokal");
      }
    });

    el.inputVideoFile.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const ref = await saveBlobToMediaDb(file, "vid");
        el.inputVideoUrl.value = ref;
        showToast(`Video "${file.name}" siap diputar`);
      } catch {
        showToast("Gagal menyimpan video lokal di browser");
      }
    });

    el.inputInlineImageFile.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const ref = await readImageFileToMediaRef(file);
        if (ref) {
          const cleanName = file.name.replace(/\.[^.]+$/, "");
          insertTextAtCursor(el.inputContent, `\n![${cleanName}](${ref})\n`);
          showToast(`Gambar "${file.name}" disisipkan ke isi artikel`);
        }
      } catch {
        showToast("Gagal menyisipkan gambar lokal");
      } finally {
        el.inputInlineImageFile.value = "";
      }
    });

    el.inputInlineVideoFile.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const ref = await saveBlobToMediaDb(file, "vid");
        insertTextAtCursor(el.inputContent, `\n@[video](${ref})\n`);
        showToast(`Video "${file.name}" disisipkan ke isi artikel`);
      } catch {
        showToast("Gagal menyisipkan video lokal");
      } finally {
        el.inputInlineVideoFile.value = "";
      }
    });

    // Markdown Quick Insert Toolbar
    document.querySelectorAll(".md-chip[data-md]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const snippet = chip.dataset.md.replace(/\\n/g, "\n");
        insertTextAtCursor(el.inputContent, snippet);
      });
    });

    el.articleForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const id = el.editArticleId.value.trim();
      const title = el.inputTitle.value.trim();
      const category = el.inputCategory.value.trim();
      const content = el.inputContent.value.trim();
      if (!title || !category || !content) return;

      const rawCover = el.inputCoverUrl.value.trim();
      const rawVideo = el.inputVideoUrl.value.trim();
      if (isWindowsAbsolutePath(rawCover) || isWindowsAbsolutePath(rawVideo)) {
        showToast("Gunakan tombol 'Pilih' untuk unggah dari komputer, atau isi path relatif seperti assets/nama-file");
        return;
      }

      const tags = el.inputTags.value
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const featured = el.inputFeatured.checked;
      if (featured) {
        state.articles.forEach((a) => {
          a.featured = false;
        });
      }

      const existingArticle = id ? state.articles.find((a) => a.id === id) : null;
      const payload = {
        id: id || `art-${Date.now()}`,
        title,
        category,
        date: el.inputDate.value || new Date().toISOString().slice(0, 10),
        tags,
        coverUrl: normalizeMediaInput(rawCover),
        videoUrl: normalizeMediaInput(rawVideo),
        linkUrl: el.inputLinkUrl.value.trim(),
        linkLabel: el.inputLinkLabel.value.trim(),
        excerpt: el.inputExcerpt.value.trim() || generateExcerpt(content),
        content,
        featured,
        views: existingArticle ? Number(existingArticle.views) || 0 : 0
      };

      if (id) {
        const idx = state.articles.findIndex((a) => a.id === id);
        if (idx !== -1) state.articles[idx] = payload;
        showToast("Artikel berhasil diperbarui");
      } else {
        state.articles.unshift(payload);
        state.currentPage = 1;
        showToast("Artikel baru berhasil ditambahkan");
      }

      saveArticles();
      renderAll();
      closeEditorModal();
    });

    el.deleteArticleBtn.addEventListener("click", () => {
      const id = el.editArticleId.value.trim();
      if (!id) return;
      state.articles = state.articles.filter((a) => a.id !== id);
      state.bookmarks = state.bookmarks.filter((b) => b !== id);
      saveArticles();
      saveBookmarks();
      renderAll();
      closeEditorModal();
      showToast("Artikel telah dihapus");
    });

    // Profile Tabs (Ringkasan / Riwayat Pendidikan / Hobi)
    el.profileTabs?.querySelectorAll(".profile-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const view = btn.dataset.profileView || "all";
        el.profileBento.dataset.profileView = view;
        el.profileTabs.querySelectorAll(".profile-tab-btn").forEach((tab) => {
          const isActive = tab === btn;
          tab.classList.toggle("active", isActive);
          tab.setAttribute("aria-selected", String(isActive));
        });
      });
    });

    // Profile Modal Events
    el.editProfileBtn.addEventListener("click", () => openProfileModal());
    el.lockProfileBtn.addEventListener("click", () => {
      state.isEditorUnlocked = false;
      sessionStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
      closeProfileModal();
      showToast("Akses penulis dikunci kembali");
    });
    el.closeProfileModalBtn.addEventListener("click", closeProfileModal);
    el.cancelProfileModalBtn.addEventListener("click", closeProfileModal);
    el.profileModal.addEventListener("click", (e) => {
      if (e.target === el.profileModal) closeProfileModal();
    });

    el.profileForm.addEventListener("submit", (e) => {
      e.preventDefault();
      state.profile = {
        ...state.profile,
        name: el.profInputName.value.trim() || "Sandhi",
        location: el.profInputLocation.value.trim(),
        avatarUrl: el.profInputAvatar.value.trim(),
        role: el.profInputRole.value.trim(),
        status: el.profInputStatus.value.trim(),
        bio: el.profInputBio.value.trim(),
        email: el.profInputEmail.value.trim(),
        github: el.profInputGithub.value.trim(),
        youtube: el.profInputYoutube.value.trim(),
        instagram: el.profInputInstagram.value.trim(),
        twitter: el.profInputTwitter.value.trim(),
        quote: el.profInputQuote.value.trim(),
        topics: el.profInputTopics.value
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        timeline: el.profInputTimeline.value
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean)
          .map((line) => {
            const [year = "", title = "", ...descParts] = line.split("|").map((s) => s.trim());
            return { year, title, desc: descParts.join(" | ") };
          }),
        hobbies: el.profInputHobbies.value
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean)
          .map((line) => {
            const [icon = "✦", title = "", ...descParts] = line.split("|").map((s) => s.trim());
            return { icon: icon || "✦", title, desc: descParts.join(" | ") };
          })
      };

      saveProfile();
      renderProfile();
      closeProfileModal();
      showToast("Profil berhasil diperbarui");
    });

    // Copy Email
    el.copyEmailBtn.addEventListener("click", async () => {
      const email = state.profile.email;
      try {
        await navigator.clipboard.writeText(email);
        showToast(`Email ${email} berhasil disalin`);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });

    // Reset Data (with confirmation modal)
    const openConfirmResetModal = () => {
      el.confirmResetModal.classList.remove("hidden");
      document.body.classList.add("modal-open");
      setTimeout(() => el.cancelConfirmResetBtn.focus(), 40);
    };

    const closeConfirmResetModal = () => {
      el.confirmResetModal.classList.add("hidden");
      if (
        el.readerModal.classList.contains("hidden") &&
        el.authModal.classList.contains("hidden") &&
        el.editorModal.classList.contains("hidden") &&
        el.profileModal.classList.contains("hidden")
      ) {
        document.body.classList.remove("modal-open");
      }
    };

    el.resetDataBtn.addEventListener("click", openConfirmResetModal);
    el.closeConfirmResetBtn.addEventListener("click", closeConfirmResetModal);
    el.cancelConfirmResetBtn.addEventListener("click", closeConfirmResetModal);
    el.confirmResetModal.addEventListener("click", (e) => {
      if (e.target === el.confirmResetModal) closeConfirmResetModal();
    });

    el.confirmResetBtn.addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEYS.ARTICLES);
      localStorage.removeItem(STORAGE_KEYS.PROFILE);
      localStorage.removeItem(STORAGE_KEYS.BOOKMARKS);
      loadState();
      renderAll();
      closeConfirmResetModal();
      closeProfileModal();
      showToast("Data dikembalikan ke contoh awal");
    });

    // Keyboard Shortcuts
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!el.confirmResetModal.classList.contains("hidden")) closeConfirmResetModal();
        else if (!el.authModal.classList.contains("hidden")) closeAuthModal();
        else if (!el.readerModal.classList.contains("hidden")) closeReaderModal();
        else if (!el.editorModal.classList.contains("hidden")) closeEditorModal();
        else if (!el.profileModal.classList.contains("hidden")) closeProfileModal();
        else if (navState.manuallyExpanded && !navState.isCollapsed) {
          navState.manuallyExpanded = false;
          setNavCollapsed(true);
        }
      }

      const isTyping = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);
      if (!isTyping && (e.key === "/" || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k"))) {
        e.preventDefault();
        document.getElementById("articles").scrollIntoView({ behavior: "smooth" });
        setTimeout(() => el.articleSearchInput.focus(), 200);
      }
    });
  }

  // Bootstrap
  loadState();
  initFloatingNavbar();
  renderAll();
  bindEvents();
})();
