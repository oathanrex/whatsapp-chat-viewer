(() => {
  const chats = [];
  let activeId = null;
  let openPickerCleanup = null;
  let showAllParticipants = false;

  const QUICK_EMOJIS = ["👍", "❤️", "😂", "😮", "😢", "🙏", "🔥", "👏"];

  const STOP_WORDS = new Set([
    "a", "about", "above", "after", "again", "against", "all", "also", "am", "an", "and", "any", "are", "aren", "as", "at",
    "be", "because", "been", "before", "being", "below", "between", "both", "but", "by", "can", "cant", "could", "couldn",
    "did", "didn", "do", "does", "doesn", "doing", "don", "dont", "down", "during", "each", "few", "for", "from", "further",
    "get", "got", "had", "hadn", "has", "hasn", "have", "haven", "having", "he", "her", "here", "hers", "herself", "him",
    "himself", "his", "how", "i", "if", "ill", "im", "in", "into", "is", "isn", "it", "its", "itself", "ive", "just",
    "let", "like", "ll", "me", "more", "most", "my", "myself", "no", "nor", "not", "now", "of", "off", "ok", "okay", "on",
    "once", "one", "only", "or", "other", "our", "ours", "out", "over", "own", "re", "really", "s", "same", "she", "should",
    "so", "some", "still", "such", "t", "than", "that", "thats", "the", "their", "theirs", "them", "then", "there", "these",
    "they", "this", "those", "through", "to", "too", "under", "until", "up", "us", "ve", "very", "was", "wasn", "we", "well",
    "were", "weren", "what", "when", "where", "which", "while", "who", "whom", "why", "will", "with", "won", "wont", "would",
    "yeah", "yep", "yes", "yet", "you", "youd", "youll", "your", "youre", "yours", "yourself", "youve",
    // Common WhatsApp export tokens & Hinglish fillers
    "omitted", "media", "attached", "file", "message", "deleted", "edited", "null", "http", "https", "www", "com",
    "hai", "hain", "tha", "thi", "the", "kya", "nahi", "nhi", "bhi", "aur", "par", "mein", "main", "kar", "kiya", "ho",
    "hoga", "raha", "rahi", "ko", "se", "ka", "ki", "ke", "toh", "ye", "yeh", "woh", "wo", "ab", "hi", "hum", "tum", "aap"
  ]);

  const $ = (id) => document.getElementById(id);
  const fileInput = $("fileInput");
  const dropZone = $("dropZone");
  const sidebar = $("sidebar");
  const sidebarBackdrop = $("sidebarBackdrop");
  const mobileToolsBackdrop = $("mobileToolsBackdrop");
  const sidebarTagFilterBar = $("sidebarTagFilterBar");
  const chatList = $("chatList");
  const sidebarStats = $("sidebarStats");
  const sidebarStatsBody = $("sidebarStatsBody");
  const sidebarStatsMedia = $("sidebarStatsMedia");
  const sidebarStatsPeak = $("sidebarStatsPeak");
  const sidebarExportPdfBtn = $("sidebarExportPdfBtn");
  const sidebarAnalyticsBtn = $("sidebarAnalyticsBtn");
  const analyticsWidgetBtn = $("analyticsWidgetBtn");
  const chatAnalyticsWidget = $("chatAnalyticsWidget");
  const chatAnalyticsMount = $("chatAnalyticsMount");
  const chatHeader = $("chatHeader");
  const chatControls = $("chatControls");
  const mobileSheetHead = $("mobileSheetHead");
  const mobileSheetCloseBtn = $("mobileSheetCloseBtn");
  const mobileSidebarSoundBtn = $("mobileSidebarSoundBtn");
  const mobileSidebarThemeBtn = $("mobileSidebarThemeBtn");
  const mobileSidebarCloseBtn = $("mobileSidebarCloseBtn");
  const mobileNewChatFab = $("mobileNewChatFab");
  const chatAvatar = $("chatAvatar");
  const chatHeaderTags = $("chatHeaderTags");
  const autoScrollStatusPill = $("autoScrollStatusPill");
  const mobileBackBtn = $("mobileBackBtn");
  const mobileChatSoundBtn = $("mobileChatSoundBtn");
  const mobileSearchBtn = $("mobileSearchBtn");
  const mobileGalleryBtn = $("mobileGalleryBtn");
  const mobileMoreBtn = $("mobileMoreBtn");
  const messagesEl = $("messages");
  const emptyState = $("emptyState");
  const chatTitle = $("chatTitle");
  const chatSubtitle = $("chatSubtitle");
  const meSelect = $("meSelect");
  const filterSelect = $("filterSelect");
  const senderFilterSelect = $("senderFilterSelect");
  const pinChatBtn = $("pinChatBtn");
  const starredFilterBtn = $("starredFilterBtn");
  const starredCountBadge = $("starredCountBadge");
  const searchBoxWrap = $("searchBoxWrap");
  const searchInput = $("searchInput");
  const searchHistoryDropdown = $("searchHistoryDropdown");
  const searchNavWrap = $("searchNavWrap");
  const searchMatchCount = $("searchMatchCount");
  const searchPrevBtn = $("searchPrevBtn");
  const searchNextBtn = $("searchNextBtn");
  const autoScrollToggleBtn = $("autoScrollToggleBtn");
  const reactionsToggleBtn = $("reactionsToggleBtn");
  const soundToggleBtn = $("soundToggleBtn");
  const themeBtn = $("themeBtn");
  const themeLabel = $("themeLabel");
  const modal = $("modal");
  const modalBody = $("modalBody");
  const statsModal = $("statsModal");
  const statsModalTitle = $("statsModalTitle");
  const statsModalSub = $("statsModalSub");
  const statsModalBody = $("statsModalBody");
  const wordCloudModal = $("wordCloudModal");
  const wordCloudTitle = $("wordCloudTitle");
  const wordCloudSub = $("wordCloudSub");
  const wordCloudBody = $("wordCloudBody");
  const wcParticipantSelect = $("wcParticipantSelect");
  const wcMinLenSelect = $("wcMinLenSelect");
  const wcStopWordsCheck = $("wcStopWordsCheck");
  const shortcutsModal = $("shortcutsModal");
  const compareModal = $("compareModal");
  const compareModalSub = $("compareModalSub");
  const compareToolbar = $("compareToolbar");
  const compareSelectA = $("compareSelectA");
  const compareSelectB = $("compareSelectB");
  const compareSwapBtn = $("compareSwapBtn");
  const compareTabStats = $("compareTabStats");
  const compareTabDualChat = $("compareTabDualChat");
  const compareBody = $("compareBody");
  const starredExportModal = $("starredExportModal");
  const starredExportSub = $("starredExportSub");
  const starredExportBody = $("starredExportBody");
  const starredPresetSelect = $("starredPresetSelect");
  const starredDownloadPresetBtn = $("starredDownloadPresetBtn");
  const starredCopyBtn = $("starredCopyBtn");
  const exportDialogBtn = $("exportDialogBtn");
  const exportBackupModal = $("exportBackupModal");
  const exportBackupSub = $("exportBackupSub");
  const exportBackupClose = $("exportBackupClose");
  const exportPresetSelect = $("exportPresetSelect");
  const exportScopeSelect = $("exportScopeSelect");
  const exportIncludeMetaCheck = $("exportIncludeMetaCheck");
  const exportPresetMeta = $("exportPresetMeta");
  const exportPreviewFileName = $("exportPreviewFileName");
  const exportPreviewBadge = $("exportPreviewBadge");
  const exportPreviewCode = $("exportPreviewCode");
  const exportCopyBtn = $("exportCopyBtn");
  const exportDownloadBtn = $("exportDownloadBtn");
  const chatReadProgress = $("chatReadProgress");
  const chatReadProgressBar = $("chatReadProgressBar");
  const dropOverlay = $("dropOverlay");
  const sidebarArchiveBar = $("sidebarArchiveBar");
  const sidebarArchiveMeta = $("sidebarArchiveMeta");
  const sidebarCompareBtn = $("sidebarCompareBtn");
  const exportAllZipBtn = $("exportAllZipBtn");
  const exportAllZipLabel = $("exportAllZipLabel");
  const toastStack = $("toastStack");
  const jumpLatestBtn = $("jumpLatestBtn");
  const jumpLatestLabel = $("jumpLatestLabel");
  const jumpUnreadBadge = $("jumpUnreadBadge");

  // Sidebar mode & Voice Note Playlist DOM refs
  const sidebarTabChats = $("sidebarTabChats");
  const sidebarTabVoice = $("sidebarTabVoice");
  const sidebarChatsCount = $("sidebarChatsCount");
  const sidebarVoiceCount = $("sidebarVoiceCount");
  const sidebarChatsView = $("sidebarChatsView");
  const sidebarVoiceView = $("sidebarVoiceView");
  const voicePlaylistTitle = $("voicePlaylistTitle");
  const voicePlaylistSub = $("voicePlaylistSub");
  const voiceDownloadAllBtn = $("voiceDownloadAllBtn");
  const voiceDownloadAllLabel = $("voiceDownloadAllLabel");
  const galleryVoiceZipBtn = $("galleryVoiceZipBtn");
  const galleryVoiceZipLabel = $("galleryVoiceZipLabel");
  const voiceDeck = $("voiceDeck");
  const voiceNowSender = $("voiceNowSender");
  const voiceNowIndex = $("voiceNowIndex");
  const voiceNowFile = $("voiceNowFile");
  const voiceTimeCurrent = $("voiceTimeCurrent");
  const voiceTimeTotal = $("voiceTimeTotal");
  const voiceSeek = $("voiceSeek");
  const voicePrevBtn = $("voicePrevBtn");
  const voicePlayPauseBtn = $("voicePlayPauseBtn");
  const voiceNextBtn = $("voiceNextBtn");
  const voiceSpeedBtn = $("voiceSpeedBtn");
  const voiceContinuousBtn = $("voiceContinuousBtn");
  const voiceTrackList = $("voiceTrackList");

  // All Media Gallery + WhatsApp Web Lightbox DOM refs
  const galleryModal = $("galleryModal");
  const galleryModalTitle = $("galleryModalTitle");
  const galleryModalSub = $("galleryModalSub");
  const galleryBackToGridBtn = $("galleryBackToGridBtn");
  const galleryToolbar = $("galleryToolbar");
  const galleryFilterAll = $("galleryFilterAll");
  const galleryFilterPhotos = $("galleryFilterPhotos");
  const galleryFilterVideos = $("galleryFilterVideos");
  const galleryFilterDocs = $("galleryFilterDocs");
  const galleryFilterLinks = $("galleryFilterLinks");
  const galleryFilterVoice = $("galleryFilterVoice");
  const galleryExtWrap = $("galleryExtWrap");
  const galleryExtSelect = $("galleryExtSelect");
  const gallerySenderSelect = $("gallerySenderSelect");
  const gallerySortSelect = $("gallerySortSelect");
  const galleryGridBody = $("galleryGridBody");
  const galleryLightbox = $("galleryLightbox");
  const lightboxAvatar = $("lightboxAvatar");
  const lightboxSenderName = $("lightboxSenderName");
  const lightboxTimestamp = $("lightboxTimestamp");
  const lightboxZoomGroup = $("lightboxZoomGroup");
  const lightboxZoomOutBtn = $("lightboxZoomOutBtn");
  const lightboxZoomResetBtn = $("lightboxZoomResetBtn");
  const lightboxZoomInBtn = $("lightboxZoomInBtn");
  const lightboxRotateBtn = $("lightboxRotateBtn");
  const lightboxReactBtn = $("lightboxReactBtn");
  const lightboxStarBtn = $("lightboxStarBtn");
  const lightboxStage = $("lightboxStage");
  const lightboxPrevBtn = $("lightboxPrevBtn");
  const lightboxNextBtn = $("lightboxNextBtn");
  const lightboxMediaFrame = $("lightboxMediaFrame");
  const lightboxFileName = $("lightboxFileName");
  const lightboxMetaDetails = $("lightboxMetaDetails");
  const lightboxCaption = $("lightboxCaption");
  const lightboxJumpMsgBtn = $("lightboxJumpMsgBtn");
  const lightboxDownloadBtn = $("lightboxDownloadBtn");
  const lightboxFilmstrip = $("lightboxFilmstrip");

  let isPinnedToBottom = true;

  // =========================================================================
  // Sidebar Chat Tagging & Color-Coding System + Mobile Navigation Helpers
  // =========================================================================
  const CHAT_TAGS = [
    { id: "family", label: "Family", color: "#f59e0b" },
    { id: "work", label: "Work", color: "#38bdf8" },
    { id: "friends", label: "Friends", color: "#00a884" },
    { id: "personal", label: "Personal", color: "#a78bfa" },
    { id: "important", label: "Important", color: "#fb7185" }
  ];
  const CHAT_TAG_MAP = new Map(CHAT_TAGS.map((t) => [t.id, t]));
  const CHAT_TAGS_STORAGE_KEY = "wa_viewer_chat_tags_v1";
  const CHAT_PINS_STORAGE_KEY = "wa_viewer_chat_pins_v1";
  let activeTagFilter = "all";
  let closeTagPickerCleanup = null;

  function loadAllChatPinsMap() {
    try {
      const raw = safeGetStorage(CHAT_PINS_STORAGE_KEY, "");
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveChatPin(chat) {
    if (!chat) return;
    const key = chatTagStorageKey(chat);
    if (!key) return;
    const all = loadAllChatPinsMap();
    if (chat.pinned) {
      all[key] = Number(chat.pinnedAt) || Date.now();
    } else {
      delete all[key];
    }
    try {
      safeSetStorage(CHAT_PINS_STORAGE_KEY, JSON.stringify(all));
    } catch {
      // Ignore storage quota errors
    }
  }

  function applySavedPin(chat) {
    if (!chat) return;
    const key = chatTagStorageKey(chat);
    const all = loadAllChatPinsMap();
    if (key && Object.prototype.hasOwnProperty.call(all, key) && all[key]) {
      chat.pinned = true;
      chat.pinnedAt = Number(all[key]) || Date.now();
    } else {
      chat.pinned = false;
      chat.pinnedAt = 0;
    }
  }

  function getOrderedChats(sourceList = chats) {
    const pinned = [];
    const regular = [];
    for (const c of sourceList) {
      if (c && c.pinned) pinned.push(c);
      else regular.push(c);
    }
    pinned.sort((a, b) => (Number(b.pinnedAt) || 0) - (Number(a.pinnedAt) || 0));
    return { pinned, regular, ordered: pinned.concat(regular) };
  }

  function syncPinChatControls(chat) {
    if (!pinChatBtn) return;
    const isPinned = Boolean(chat && chat.pinned);
    pinChatBtn.classList.toggle("active", isPinned);
    pinChatBtn.setAttribute("aria-pressed", String(isPinned));
    pinChatBtn.title = isPinned
      ? "Unpin this chat from the top of the sidebar (P)"
      : "Pin this chat to the top of the sidebar (P)";
    const lbl = pinChatBtn.querySelector("[data-pin-label]");
    if (lbl) lbl.textContent = isPinned ? "Pinned" : "Pin Chat";
  }

  function toggleChatPin(chat) {
    if (!chat) return;
    chat.pinned = !chat.pinned;
    chat.pinnedAt = chat.pinned ? Date.now() : 0;
    saveChatPin(chat);
    renderSidebar();
    if (chat.id === activeId) {
      renderChatHeaderMeta(chat);
      syncPinChatControls(chat);
    }
    if (chat.pinned) {
      playMessageSound("sent", { force: true });
      showToast(`Pinned "${chat.name}" to top of sidebar`, "success");
    } else {
      showToast(`Unpinned "${chat.name}"`, "info");
    }
  }

  function chatTagStorageKey(chat) {
    if (!chat) return "";
    if (chat.isCompareDemo) return "__demo_compare_chat__";
    if (chat.isDemo) return "__demo_chat__";
    return String(chat.name || chat.id || "").trim().toLowerCase();
  }

  function loadAllChatTagsMap() {
    try {
      const raw = safeGetStorage(CHAT_TAGS_STORAGE_KEY, "");
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveChatTags(chat) {
    if (!chat) return;
    const key = chatTagStorageKey(chat);
    if (!key) return;
    const all = loadAllChatTagsMap();
    const valid = Array.isArray(chat.tags) ? chat.tags.filter((id) => CHAT_TAG_MAP.has(id)) : [];
    if (valid.length > 0) {
      all[key] = valid;
    } else {
      all[key] = [];
    }
    try {
      safeSetStorage(CHAT_TAGS_STORAGE_KEY, JSON.stringify(all));
    } catch {
      // Ignore storage quota errors
    }
  }

  function applySavedTags(chat, opts = {}) {
    if (!chat) return;
    const key = chatTagStorageKey(chat);
    const all = loadAllChatTagsMap();
    if (Object.prototype.hasOwnProperty.call(all, key) && Array.isArray(all[key])) {
      chat.tags = all[key].filter((id) => CHAT_TAG_MAP.has(id));
      return;
    }
    if (Array.isArray(opts.defaultTags) && opts.defaultTags.length > 0) {
      chat.tags = opts.defaultTags.filter((id) => CHAT_TAG_MAP.has(id));
      return;
    }
    chat.tags = [];
  }

  function getPrimaryTagDef(chat) {
    if (!chat || !Array.isArray(chat.tags) || chat.tags.length === 0) return null;
    return CHAT_TAG_MAP.get(chat.tags[0]) || null;
  }

  function closeTagPicker() {
    if (closeTagPickerCleanup) {
      closeTagPickerCleanup();
      closeTagPickerCleanup = null;
    }
  }

  function toggleChatTag(chat, tagId) {
    if (!chat || !CHAT_TAG_MAP.has(tagId)) return;
    if (!Array.isArray(chat.tags)) chat.tags = [];
    const idx = chat.tags.indexOf(tagId);
    if (idx >= 0) {
      chat.tags.splice(idx, 1);
    } else {
      chat.tags.push(tagId);
    }
    saveChatTags(chat);
    renderSidebar();
    if (chat.id === activeId) renderChatHeaderMeta(chat);
  }

  function clearChatTags(chat) {
    if (!chat) return;
    chat.tags = [];
    saveChatTags(chat);
    renderSidebar();
    if (chat.id === activeId) renderChatHeaderMeta(chat);
  }

  function openChatTagPicker(chat, anchorEl) {
    if (!chat || !anchorEl) return;
    closeTagPicker();
    closeReactionPicker();
    closeMessageMenu();
    closeDateJumper();

    const pop = document.createElement("div");
    pop.className = "tag-picker-popover";
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-label", `Tag ${chat.name}`);

    const renderOptions = () => {
      pop.innerHTML = "";
      const head = document.createElement("div");
      head.className = "tag-picker-head";
      head.textContent = `Tags · ${chat.name}`;
      pop.appendChild(head);

      const currentTags = Array.isArray(chat.tags) ? chat.tags : [];
      for (const tag of CHAT_TAGS) {
        const isSelected = currentTags.includes(tag.id);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tag-picker-option" + (isSelected ? " selected" : "");
        btn.style.setProperty("--tag-color", tag.color);
        btn.setAttribute("aria-pressed", String(isSelected));
        btn.innerHTML = `
          <span class="tag-picker-left">
            <span class="tag-picker-swatch" style="--tag-color:${tag.color}"></span>
            <span>${escapeHtml(tag.label)}</span>
          </span>
          <span class="tag-picker-check" aria-hidden="true">${isSelected ? "✓" : ""}</span>
        `;
        btn.onclick = (e) => {
          e.stopPropagation();
          toggleChatTag(chat, tag.id);
          renderOptions();
        };
        pop.appendChild(btn);
      }

      if (currentTags.length > 0) {
        const clearBtn = document.createElement("button");
        clearBtn.type = "button";
        clearBtn.className = "tag-picker-clear";
        clearBtn.textContent = "Clear tags";
        clearBtn.onclick = (e) => {
          e.stopPropagation();
          clearChatTags(chat);
          closeTagPicker();
        };
        pop.appendChild(clearBtn);
      }
    };

    renderOptions();
    document.body.appendChild(pop);

    const rect = anchorEl.getBoundingClientRect();
    const popW = 220;
    const popH = pop.offsetHeight || 225;
    let left = rect.right - popW;
    if (left < 10) left = Math.min(rect.left, window.innerWidth - popW - 10);
    if (left + popW > window.innerWidth - 10) left = window.innerWidth - popW - 10;
    let top = rect.bottom + 6;
    if (top + popH > window.innerHeight - 10) {
      top = Math.max(10, rect.top - popH - 6);
    }
    pop.style.left = `${Math.max(10, Math.round(left))}px`;
    pop.style.top = `${Math.max(10, Math.round(top))}px`;

    const onOutside = (e) => {
      if (!pop.contains(e.target) && !anchorEl.contains(e.target)) closeTagPicker();
    };
    const onScroll = () => closeTagPicker();
    const onKey = (e) => { if (e.key === "Escape") closeTagPicker(); };

    setTimeout(() => {
      document.addEventListener("pointerdown", onOutside, true);
      window.addEventListener("resize", onScroll);
      if (chatList) chatList.addEventListener("scroll", onScroll, { passive: true });
      document.addEventListener("keydown", onKey);
    }, 0);

    closeTagPickerCleanup = () => {
      pop.remove();
      document.removeEventListener("pointerdown", onOutside, true);
      window.removeEventListener("resize", onScroll);
      if (chatList) chatList.removeEventListener("scroll", onScroll);
      document.removeEventListener("keydown", onKey);
    };
  }

  function getChatInitials(name) {
    const cleaned = String(name || "W").replace(/^[^a-zA-Z0-9]+/, "").trim();
    if (!cleaned) return "W";
    const parts = cleaned.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return cleaned.slice(0, 2).toUpperCase();
  }

  function renderChatHeaderMeta(chat) {
    if (!chat) return;
    const primaryTag = getPrimaryTagDef(chat);
    if (chatAvatar) {
      chatAvatar.textContent = getChatInitials(chat.name);
      const baseColor = primaryTag ? primaryTag.color : senderColor(chat.name);
      chatAvatar.style.background = `linear-gradient(135deg, ${baseColor}, color-mix(in srgb, ${baseColor} 72%, #0b141a))`;
    }
    if (chatHeaderTags) {
      chatHeaderTags.innerHTML = "";
      const tags = Array.isArray(chat.tags) ? chat.tags : [];
      for (const tid of tags) {
        const def = CHAT_TAG_MAP.get(tid);
        if (!def) continue;
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "chat-tag-chip";
        chip.style.setProperty("--tag-color", def.color);
        chip.title = `Tagged "${def.label}" — click to edit chat tags`;
        chip.innerHTML = `<span class="chat-tag-chip-dot" style="--tag-color:${def.color}"></span><span>${escapeHtml(def.label)}</span>`;
        chip.onclick = (e) => {
          e.stopPropagation();
          openChatTagPicker(chat, chip);
        };
        chatHeaderTags.appendChild(chip);
      }
      const pinBtn = document.createElement("button");
      pinBtn.type = "button";
      pinBtn.className = "chat-header-pin-btn" + (chat.pinned ? " is-pinned" : "");
      pinBtn.setAttribute("aria-pressed", String(Boolean(chat.pinned)));
      pinBtn.title = chat.pinned ? "Pinned to top — click to unpin (P)" : "Pin chat to top of sidebar (P)";
      pinBtn.innerHTML = `<svg width="11" height="11" viewBox="0 0 24 24" fill="${chat.pinned ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="17" x2="12" y2="22"/><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z"/></svg><span>${chat.pinned ? "Pinned" : "Pin"}</span>`;
      pinBtn.onclick = (e) => {
        e.stopPropagation();
        toggleChatPin(chat);
      };
      chatHeaderTags.appendChild(pinBtn);

      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "chat-header-tag-add";
      addBtn.title = "Add or edit color tags for this chat";
      addBtn.textContent = tags.length ? "Edit tags" : "+ Tag";
      addBtn.onclick = (e) => {
        e.stopPropagation();
        openChatTagPicker(chat, addBtn);
      };
      chatHeaderTags.appendChild(addBtn);
    }
    syncPinChatControls(chat);
  }

  function syncMobileAppChrome() {
    const isMobile = window.innerWidth <= 780;
    const hasChat = Boolean(activeId && chats.some((c) => c.id === activeId));
    const sidebarOpen = Boolean(sidebar && sidebar.classList.contains("open"));
    document.body.classList.toggle("mobile-chat-active", isMobile && hasChat && !sidebarOpen);
    if (mobileSidebarCloseBtn) {
      mobileSidebarCloseBtn.hidden = false;
      const closeLabel = hasChat ? "Return to chat" : "Close menu";
      mobileSidebarCloseBtn.title = closeLabel;
      mobileSidebarCloseBtn.setAttribute("aria-label", closeLabel);
    }
  }

  function closeMobileHeaderPanels() {
    if (!chatHeader) return;
    chatHeader.classList.remove("mobile-search-open", "mobile-tools-open");
    if (mobileToolsBackdrop) mobileToolsBackdrop.classList.remove("visible");
    if (mobileSearchBtn) {
      mobileSearchBtn.classList.remove("active");
      mobileSearchBtn.setAttribute("aria-pressed", "false");
    }
    if (mobileMoreBtn) {
      mobileMoreBtn.classList.remove("active");
      mobileMoreBtn.setAttribute("aria-expanded", "false");
    }
    closeSearchHistoryDropdown();
  }

  function setMobileSidebarOpen(open) {
    const isOpen = Boolean(open);
    if (sidebar) sidebar.classList.toggle("open", isOpen);
    if (sidebarBackdrop) sidebarBackdrop.classList.toggle("visible", isOpen);
    if (isOpen) {
      closeMobileHeaderPanels();
      closeTagPicker();
    }
    syncMobileAppChrome();
  }

  // =========================================================================
  // Per-Chat Recent Search History Dropdown
  // =========================================================================
  const SEARCH_HISTORY_STORAGE_KEY = "wa_viewer_search_history_v1";
  const MAX_SEARCH_HISTORY = 10;
  let searchHistoryHighlightIdx = -1;
  let searchHistorySaveTimer = null;

  function loadAllSearchHistoryMap() {
    try {
      const raw = safeGetStorage(SEARCH_HISTORY_STORAGE_KEY, "");
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveAllSearchHistoryMap(map) {
    try {
      safeSetStorage(SEARCH_HISTORY_STORAGE_KEY, JSON.stringify(map));
    } catch {
      // Ignore storage quota errors
    }
  }

  function getChatSearchHistory(chat) {
    if (!chat) return [];
    const key = chatTagStorageKey(chat);
    if (!key) return [];
    const all = loadAllSearchHistoryMap();
    const list = Array.isArray(all[key]) ? all[key] : [];
    return list.filter((x) => typeof x === "string" && x.trim().length > 0).slice(0, MAX_SEARCH_HISTORY);
  }

  function addChatSearchHistory(chat, rawQuery) {
    if (!chat) return;
    const query = String(rawQuery || "").trim();
    if (query.length < 2) return;
    const key = chatTagStorageKey(chat);
    if (!key) return;
    const all = loadAllSearchHistoryMap();
    const existing = Array.isArray(all[key]) ? all[key] : [];
    const lower = query.toLowerCase();
    const next = [query, ...existing.filter((item) => typeof item === "string" && item.toLowerCase() !== lower)].slice(0, MAX_SEARCH_HISTORY);
    all[key] = next;
    saveAllSearchHistoryMap(all);
  }

  function removeChatSearchHistoryItem(chat, query) {
    if (!chat) return;
    const key = chatTagStorageKey(chat);
    if (!key) return;
    const all = loadAllSearchHistoryMap();
    const existing = Array.isArray(all[key]) ? all[key] : [];
    const lower = String(query || "").toLowerCase();
    all[key] = existing.filter((item) => typeof item === "string" && item.toLowerCase() !== lower);
    saveAllSearchHistoryMap(all);
  }

  function clearChatSearchHistory(chat) {
    if (!chat) return;
    const key = chatTagStorageKey(chat);
    if (!key) return;
    const all = loadAllSearchHistoryMap();
    delete all[key];
    saveAllSearchHistoryMap(all);
  }

  function countSearchMatchesForQuery(chat, query) {
    if (!chat || !query) return 0;
    const q = query.toLowerCase();
    let count = 0;
    for (const m of chat.messages) {
      if (m.system) continue;
      if ((m.body && m.body.toLowerCase().includes(q)) || (m.sender && m.sender.toLowerCase().includes(q))) {
        count++;
      }
    }
    return count;
  }

  function closeSearchHistoryDropdown() {
    if (!searchHistoryDropdown) return;
    searchHistoryDropdown.hidden = true;
    searchHistoryHighlightIdx = -1;
  }

  function applyRecentSearchQuery(query) {
    const chat = chats.find((c) => c.id === activeId);
    if (!chat) return;
    const cleaned = String(query || "").trim();
    if (!cleaned) return;
    if (searchHistorySaveTimer) {
      clearTimeout(searchHistorySaveTimer);
      searchHistorySaveTimer = null;
    }
    searchInput.value = cleaned;
    addChatSearchHistory(chat, cleaned);
    closeSearchHistoryDropdown();
    renderMessages(chat);
    if (searchMatchNodes.length > 0) {
      activateSearchMatch(0, true);
    }
  }

  function renderSearchHistoryDropdown() {
    if (!searchHistoryDropdown) return;
    const chat = chats.find((c) => c.id === activeId);
    if (!chat) {
      closeSearchHistoryDropdown();
      return;
    }
    const allItems = getChatSearchHistory(chat);
    const filterVal = searchInput.value.trim().toLowerCase();
    const visible = filterVal
      ? allItems.filter((item) => item.toLowerCase().includes(filterVal) && item.toLowerCase() !== filterVal)
      : allItems;

    if (visible.length === 0) {
      closeSearchHistoryDropdown();
      return;
    }

    searchHistoryHighlightIdx = -1;
    searchHistoryDropdown.innerHTML = "";

    const head = document.createElement("div");
    head.className = "search-history-head";
    head.innerHTML = `<span>Recent in this chat</span>`;
    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "search-history-clear";
    clearBtn.textContent = "Clear all";
    clearBtn.onmousedown = (e) => e.preventDefault();
    clearBtn.onclick = (e) => {
      e.stopPropagation();
      clearChatSearchHistory(chat);
      closeSearchHistoryDropdown();
      showToast("Cleared recent searches for this chat", "info");
    };
    head.appendChild(clearBtn);
    searchHistoryDropdown.appendChild(head);

    visible.forEach((query, idx) => {
      const row = document.createElement("div");
      row.className = "search-history-row";
      row.setAttribute("role", "option");
      row.dataset.historyIdx = String(idx);
      row.dataset.query = query;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "search-history-item";
      const hits = countSearchMatchesForQuery(chat, query);
      btn.innerHTML = `
        <span class="search-history-icon" aria-hidden="true">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>
        </span>
        <span class="search-history-query"></span>
        <span class="search-history-hits">${formatNum(hits)} ${hits === 1 ? "msg" : "msgs"}</span>
      `;
      btn.querySelector(".search-history-query").textContent = query;
      btn.onmousedown = (e) => e.preventDefault();
      btn.onclick = (e) => {
        e.stopPropagation();
        applyRecentSearchQuery(query);
      };

      const rmBtn = document.createElement("button");
      rmBtn.type = "button";
      rmBtn.className = "search-history-remove";
      rmBtn.title = `Remove "${query}" from history`;
      rmBtn.setAttribute("aria-label", `Remove ${query}`);
      rmBtn.textContent = "×";
      rmBtn.onmousedown = (e) => e.preventDefault();
      rmBtn.onclick = (e) => {
        e.stopPropagation();
        removeChatSearchHistoryItem(chat, query);
        renderSearchHistoryDropdown();
      };

      row.appendChild(btn);
      row.appendChild(rmBtn);
      searchHistoryDropdown.appendChild(row);
    });

    searchHistoryDropdown.hidden = false;
  }

  function scheduleSearchHistorySave() {
    if (searchHistorySaveTimer) clearTimeout(searchHistorySaveTimer);
    searchHistorySaveTimer = setTimeout(() => {
      searchHistorySaveTimer = null;
      const chat = chats.find((c) => c.id === activeId);
      const q = searchInput ? searchInput.value.trim() : "";
      if (chat && q.length >= 2 && countSearchMatchesForQuery(chat, q) > 0) {
        addChatSearchHistory(chat, q);
      }
    }, 900);
  }

  function safeGetStorage(key, fallback) {
    try {
      const val = localStorage.getItem(key);
      return val === null ? fallback : val;
    } catch {
      return fallback;
    }
  }

  function safeSetStorage(key, val) {
    try {
      localStorage.setItem(key, val);
    } catch {
      // Ignore storage quota or sandbox restrictions
    }
  }

  function syncBodyScrollLock() {
    const anyOpen = modal.classList.contains("open") ||
      statsModal.classList.contains("open") ||
      wordCloudModal.classList.contains("open") ||
      (shortcutsModal && shortcutsModal.classList.contains("open")) ||
      (compareModal && compareModal.classList.contains("open")) ||
      (starredExportModal && starredExportModal.classList.contains("open")) ||
      (exportBackupModal && exportBackupModal.classList.contains("open")) ||
      (galleryModal && galleryModal.classList.contains("open"));
    document.body.style.overflow = anyOpen ? "hidden" : "";
  }

  function updateReadingProgress(active) {
    if (!chatReadProgress || !chatReadProgressBar) return;
    if (messagesEl.hidden || !active) {
      chatReadProgress.hidden = true;
      chatReadProgressBar.style.width = "0%";
      return;
    }
    chatReadProgress.hidden = false;
    const maxScroll = Math.max(0, messagesEl.scrollHeight - messagesEl.clientHeight);
    const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (messagesEl.scrollTop / maxScroll) * 100)) : 100;
    chatReadProgressBar.style.width = `${pct.toFixed(1)}%`;
  }

  function updateJumpLatestVisibility() {
    const active = chats.find((c) => c.id === activeId);
    updateReadingProgress(active);
    if (!jumpLatestBtn) return;
    if (messagesEl.hidden || !active) {
      jumpLatestBtn.hidden = true;
      jumpLatestBtn.classList.remove("visible", "has-unread");
      if (jumpUnreadBadge) jumpUnreadBadge.hidden = true;
      return;
    }
    const distanceFromBottom = messagesEl.scrollHeight - messagesEl.scrollTop - messagesEl.clientHeight;
    const hasOverflow = messagesEl.scrollHeight > messagesEl.clientHeight + 80;
    isPinnedToBottom = distanceFromBottom <= 60;
    if (isPinnedToBottom && active.unreadCount) {
      active.unreadCount = 0;
    }
    const isVisible = hasOverflow && distanceFromBottom > 140;
    const unread = Math.max(0, Number(active.unreadCount || 0));
    const showUnread = isVisible && unread > 0;

    jumpLatestBtn.hidden = false;
    jumpLatestBtn.classList.toggle("visible", isVisible);
    jumpLatestBtn.classList.toggle("has-unread", showUnread);

    if (jumpLatestLabel) {
      jumpLatestLabel.textContent = showUnread ? "New" : "Latest";
    }
    if (jumpUnreadBadge) {
      jumpUnreadBadge.hidden = !showUnread;
      if (showUnread) {
        jumpUnreadBadge.textContent = unread > 99 ? "99+" : String(unread);
      }
    }
    const ariaText = showUnread
      ? `Jump to ${unread} unread ${unread === 1 ? "message" : "messages"}`
      : "Jump to latest message";
    jumpLatestBtn.setAttribute("aria-label", ariaText);
    jumpLatestBtn.title = ariaText;
  }

  function scrollToLatest(smooth = false) {
    if (messagesEl.hidden) return;
    const active = chats.find((c) => c.id === activeId);
    const hadUnread = active ? Number(active.unreadCount || 0) : 0;
    if (active) active.unreadCount = 0;
    isPinnedToBottom = true;
    if (smooth && typeof messagesEl.scrollTo === "function") {
      messagesEl.scrollTo({ top: messagesEl.scrollHeight, behavior: "smooth" });
    } else {
      messagesEl.scrollTop = messagesEl.scrollHeight;
      requestAnimationFrame(() => {
        if (!messagesEl.hidden && isPinnedToBottom) {
          messagesEl.scrollTop = messagesEl.scrollHeight;
        }
      });
    }
    if (smooth && hadUnread > 0) {
      playMessageSound("received");
    }
    updateJumpLatestVisibility();
  }

  // Non-blocking toast notification helper
  function showToast(message, type = "info") {
    if (!toastStack) return;
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.setAttribute("role", type === "error" ? "alert" : "status");
    const span = document.createElement("span");
    span.textContent = message;
    const close = document.createElement("button");
    close.type = "button";
    close.className = "chat-remove-btn";
    close.style.opacity = "0.8";
    close.setAttribute("aria-label", "Dismiss notification");
    close.textContent = "×";
    const dismiss = () => toast.remove();
    close.onclick = dismiss;
    toast.appendChild(span);
    toast.appendChild(close);
    toastStack.appendChild(toast);
    setTimeout(dismiss, type === "error" ? 5200 : 3400);
  }

  // Theme toggle (persisted, SVG tactile switch)
  function syncThemeUI(theme) {
    const isDark = theme !== "light";
    const resolved = isDark ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", resolved);
    if (themeLabel) themeLabel.textContent = isDark ? "Dark" : "Light";
    const nextLabel = isDark ? "Switch to light theme" : "Switch to dark theme";
    if (themeBtn) {
      themeBtn.setAttribute("aria-checked", String(isDark));
      themeBtn.setAttribute("aria-label", nextLabel);
      themeBtn.title = nextLabel;
    }
    if (mobileSidebarThemeBtn) {
      mobileSidebarThemeBtn.setAttribute("aria-label", nextLabel);
      mobileSidebarThemeBtn.title = nextLabel;
      mobileSidebarThemeBtn.innerHTML = isDark
        ? `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`
        : `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
    }
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", isDark ? "#0b141a" : "#f0f2f5");
    }
  }

  const savedTheme = safeGetStorage("wa_viewer_theme", "dark");
  syncThemeUI(savedTheme);
  if (themeBtn) {
    themeBtn.onclick = () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      syncThemeUI(next);
      safeSetStorage("wa_viewer_theme", next);
      const active = chats.find((c) => c.id === activeId);
      if (active) {
        const prevTop = messagesEl.scrollTop;
        renderMessages(active, { preserveScroll: true, scrollTop: prevTop });
        renderVoicePlaylist(active);
        if (statsModal.classList.contains("open")) renderStatsModal(active, { preserveScroll: true });
        if (wordCloudModal.classList.contains("open")) renderWordCloudModal(active);
      }
    };
  }

  // Subtle Web Audio Message Sound Effects (Sent / Received) + Header Mute Toggle
  const SOUND_MUTED_STORAGE_KEY = "wa_viewer_sound_muted";
  let soundMuted = safeGetStorage(SOUND_MUTED_STORAGE_KEY, "false") === "true";
  let soundAudioCtx = null;
  let lastSoundTriggerMs = 0;

  function ensureSoundContext() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!soundAudioCtx) {
      try {
        soundAudioCtx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (soundAudioCtx.state === "suspended") {
      soundAudioCtx.resume().catch(() => {});
    }
    return soundAudioCtx;
  }

  function isAnyChatAudioPlaying() {
    try {
      if (voiceAudio && !voiceAudio.paused && !voiceAudio.ended) return true;
      const mediaEls = document.querySelectorAll(".messages audio, .messages video");
      for (const el of mediaEls) {
        if (!el.paused && !el.ended) return true;
      }
    } catch {
      // Ignore query issues
    }
    return false;
  }

  function scheduleMessageTone(ctx, kind) {
    if (!ctx || ctx.state === "closed") return;
    try {
      const t0 = ctx.currentTime + 0.006;
      if (kind === "sent") {
        // Warm, crisp outgoing message pop (ascending soft tone)
        const osc = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        overtone.type = "triangle";
        osc.frequency.setValueAtTime(490, t0);
        osc.frequency.exponentialRampToValueAtTime(740, t0 + 0.055);
        overtone.frequency.setValueAtTime(980, t0);
        overtone.frequency.exponentialRampToValueAtTime(1480, t0 + 0.055);

        const overGain = ctx.createGain();
        overGain.gain.setValueAtTime(0.18, t0);
        overtone.connect(overGain);
        overGain.connect(gain);
        osc.connect(gain);
        gain.connect(ctx.destination);

        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(0.068, t0 + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.085);

        osc.start(t0);
        overtone.start(t0);
        osc.stop(t0 + 0.095);
        overtone.stop(t0 + 0.095);
      } else {
        // Gentle two-note incoming message chime
        const notes = [
          { freq: 659.25, delay: 0, dur: 0.085, peak: 0.055 },
          { freq: 880.0, delay: 0.052, dur: 0.125, peak: 0.062 }
        ];
        for (const n of notes) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          const start = t0 + n.delay;
          osc.frequency.setValueAtTime(n.freq, start);
          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.linearRampToValueAtTime(n.peak, start + 0.012);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + n.dur);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + n.dur + 0.015);
        }
      }
    } catch {
      // Gracefully ignore audio scheduling errors on restricted browsers
    }
  }

  function playMessageSound(kind = "received", opts = {}) {
    if (soundMuted) return;
    const nowMs = Date.now();
    if (!opts.force && nowMs - lastSoundTriggerMs < 95) return;
    if (!opts.force && isAnyChatAudioPlaying()) return;
    const ctx = ensureSoundContext();
    if (!ctx || ctx.state === "closed") return;
    lastSoundTriggerMs = nowMs;
    if (ctx.state === "suspended") {
      ctx.resume().then(() => scheduleMessageTone(ctx, kind)).catch(() => {});
      return;
    }
    scheduleMessageTone(ctx, kind);
  }

  function playLatestMessageDirectionSound(chat, opts = {}) {
    if (!chat || !Array.isArray(chat.messages) || !chat.messages.length) return;
    for (let i = chat.messages.length - 1; i >= 0; i--) {
      const m = chat.messages[i];
      if (!m || m.system) continue;
      const isOut = Boolean(chat.me && m.sender === chat.me);
      playMessageSound(isOut ? "sent" : "received", opts);
      return;
    }
  }

  function buildSoundSvg(isMuted, size = 16) {
    if (isMuted) {
      return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`;
    }
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
  }

  function syncSoundUI() {
    const isUnmuted = !soundMuted;
    const label = isUnmuted ? "Mute message sound effects" : "Unmute message sound effects";
    const tipDesktop = isUnmuted ? "Message sounds: On (M)" : "Message sounds: Muted (M)";
    const tipMobile = isUnmuted ? "Message sounds: On" : "Message sounds: Muted";
    const pairs = [
      [soundToggleBtn, 16, tipDesktop],
      [mobileSidebarSoundBtn, 17, tipMobile],
      [mobileChatSoundBtn, 17, tipMobile]
    ];
    for (const [btn, sz, tip] of pairs) {
      if (!btn) continue;
      btn.classList.toggle("is-muted", soundMuted);
      btn.classList.toggle("is-unmuted", isUnmuted);
      btn.setAttribute("aria-pressed", String(isUnmuted));
      btn.setAttribute("aria-label", label);
      btn.title = tip;
      btn.innerHTML = buildSoundSvg(soundMuted, sz);
    }
  }

  function toggleSoundMute() {
    soundMuted = !soundMuted;
    safeSetStorage(SOUND_MUTED_STORAGE_KEY, String(soundMuted));
    syncSoundUI();
    if (!soundMuted) {
      playMessageSound("received", { force: true });
      showToast("Message sound effects enabled", "info");
    } else {
      showToast("Message sound effects muted", "info");
    }
  }

  // Silently unlock Web Audio on first user interaction
  const unlockAudioOnce = () => {
    if (!soundMuted) ensureSoundContext();
  };
  document.addEventListener("pointerdown", unlockAudioOnce, { once: true, passive: true });
  document.addEventListener("keydown", unlockAudioOnce, { once: true, passive: true });

  syncSoundUI();
  if (soundToggleBtn) soundToggleBtn.onclick = toggleSoundMute;
  if (mobileSidebarSoundBtn) mobileSidebarSoundBtn.onclick = toggleSoundMute;
  if (mobileChatSoundBtn) mobileChatSoundBtn.onclick = toggleSoundMute;
  if (pinChatBtn) {
    pinChatBtn.onclick = () => {
      const active = chats.find((c) => c.id === activeId);
      if (active) toggleChatPin(active);
    };
  }

  // Auto-scroll preference toggle (persisted) + glowing status pill
  let autoScrollEnabled = safeGetStorage("wa_viewer_auto_scroll", "true") !== "false";
  function syncAutoScrollToggleUI() {
    if (autoScrollToggleBtn) {
      autoScrollToggleBtn.classList.toggle("active", autoScrollEnabled);
      autoScrollToggleBtn.setAttribute("aria-pressed", String(autoScrollEnabled));
      autoScrollToggleBtn.textContent = autoScrollEnabled ? "Auto-scroll: On" : "Auto-scroll: Off";
    }
    if (autoScrollStatusPill) {
      autoScrollStatusPill.hidden = !autoScrollEnabled;
    }
  }
  function toggleAutoScrollPreference() {
    autoScrollEnabled = !autoScrollEnabled;
    safeSetStorage("wa_viewer_auto_scroll", String(autoScrollEnabled));
    syncAutoScrollToggleUI();
    showToast(
      autoScrollEnabled
        ? "Auto-scroll enabled for newly loaded messages"
        : "Auto-scroll paused — new messages will pulse the Jump button",
      "info"
    );
  }
  syncAutoScrollToggleUI();
  if (autoScrollToggleBtn) {
    autoScrollToggleBtn.onclick = toggleAutoScrollPreference;
  }
  if (autoScrollStatusPill) {
    autoScrollStatusPill.onclick = (e) => {
      e.stopPropagation();
      toggleAutoScrollPreference();
    };
  }

  // Reaction tags visibility toggle (persisted)
  let showReactions = safeGetStorage("wa_viewer_show_reactions", "true") !== "false";
  function syncReactionsToggleUI() {
    messagesEl.classList.toggle("hide-reactions", !showReactions);
    reactionsToggleBtn.classList.toggle("active", showReactions);
    reactionsToggleBtn.setAttribute("aria-pressed", String(showReactions));
    reactionsToggleBtn.textContent = showReactions ? "Reactions: On" : "Reactions: Off";
    if (!showReactions) closeReactionPicker();
  }
  syncReactionsToggleUI();
  reactionsToggleBtn.onclick = () => {
    showReactions = !showReactions;
    safeSetStorage("wa_viewer_show_reactions", String(showReactions));
    syncReactionsToggleUI();
  };

  // Pure-JS ZIP Reader (Store + Deflate via native DecompressionStream)
  async function inflateRaw(u8) {
    if (typeof DecompressionStream === "undefined") {
      throw new Error("Your browser does not support DecompressionStream for local ZIP extraction.");
    }
    const ds = new DecompressionStream("deflate-raw");
    const writer = ds.writable.getWriter();
    writer.write(u8);
    writer.close();
    return new Uint8Array(await new Response(ds.readable).arrayBuffer());
  }

  async function readZip(arrayBuffer) {
    const view = new DataView(arrayBuffer);
    const u8 = new Uint8Array(arrayBuffer);
    if (u8.length < 22) throw new Error("File is too small to be a valid ZIP archive.");
    let eocd = -1;
    for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65558); i--) {
      if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error("Invalid or corrupted ZIP archive.");
    const cdCount = view.getUint16(eocd + 10, true);
    const cdOffset = view.getUint32(eocd + 16, true);

    const files = new Map();
    const dec = new TextDecoder("utf-8");
    let pos = cdOffset;
    for (let i = 0; i < cdCount; i++) {
      if (pos + 46 > u8.length || view.getUint32(pos, true) !== 0x02014b50) break;
      const method = view.getUint16(pos + 10, true);
      const compSize = view.getUint32(pos + 20, true);
      const nameLen = view.getUint16(pos + 28, true);
      const extraLen = view.getUint16(pos + 30, true);
      const commentLen = view.getUint16(pos + 32, true);
      const localOffset = view.getUint32(pos + 42, true);
      const rawName = dec.decode(u8.subarray(pos + 46, pos + 46 + nameLen));
      pos += 46 + nameLen + extraLen + commentLen;
      if (rawName.endsWith("/")) continue;

      if (localOffset + 30 > u8.length) continue;
      const lNameLen = view.getUint16(localOffset + 26, true);
      const lExtraLen = view.getUint16(localOffset + 28, true);
      const dataStart = localOffset + 30 + lNameLen + lExtraLen;
      if (dataStart + compSize > u8.length) continue;
      const compSlice = u8.subarray(dataStart, dataStart + compSize);

      let content;
      if (method === 0) content = compSlice;
      else if (method === 8) content = await inflateRaw(compSlice);
      else continue;

      const base = rawName.split("/").pop();
      files.set(rawName, content);
      if (base && !files.has(base)) files.set(base, content);
    }
    return files;
  }

  function guessMime(name) {
    const ext = (String(name || "").split(".").pop() || "").toLowerCase();
    const map = {
      jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", gif: "image/gif", webp: "image/webp", svg: "image/svg+xml",
      mp4: "video/mp4", webm: "video/webm", mov: "video/quicktime", mkv: "video/x-matroska", "3gp": "video/3gpp",
      mp3: "audio/mpeg", m4a: "audio/mp4", ogg: "audio/ogg", opus: "audio/ogg", wav: "audio/wav", aac: "audio/aac",
      pdf: "application/pdf",
      doc: "application/msword",
      docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      odt: "application/vnd.oasis.opendocument.text",
      rtf: "application/rtf",
      xls: "application/vnd.ms-excel",
      xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      csv: "text/csv",
      ppt: "application/vnd.ms-powerpoint",
      pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      zip: "application/zip", rar: "application/vnd.rar", "7z": "application/x-7z-compressed", gz: "application/gzip",
      txt: "text/plain", md: "text/plain", log: "text/plain", json: "application/json", xml: "application/xml"
    };
    return map[ext] || "application/octet-stream";
  }

  // WhatsApp Web-style distinct document type symbols (PDF, Word, Excel, PowerPoint, Text, Archive)
  function getDocTypeMeta(filename, mime) {
    const raw = String(filename || "");
    const ext = raw.includes(".") ? raw.split(".").pop().toLowerCase() : "";
    const lowerMime = String(mime || "").toLowerCase();

    if (ext === "pdf" || lowerMime === "application/pdf") {
      return { kind: "pdf", badge: "PDF", label: "PDF", color: "#e53935", foldColor: "#b71c1c", accentTint: "rgba(229,57,53,0.14)", canPreview: true };
    }
    if (ext === "doc" || ext === "docx" || ext === "odt" || ext === "rtf" || lowerMime.includes("word")) {
      return { kind: "word", badge: ext === "docx" ? "DOCX" : "DOC", label: ext === "docx" ? "DOCX" : "Word", color: "#2b579a", foldColor: "#1b3a6b", accentTint: "rgba(43,87,154,0.15)", canPreview: false };
    }
    if (ext === "xls" || ext === "xlsx" || ext === "ods" || ext === "csv" || lowerMime.includes("excel") || lowerMime.includes("spreadsheet")) {
      return { kind: "excel", badge: ext === "csv" ? "CSV" : "XLS", label: ext === "csv" ? "CSV" : "Excel", color: "#1d6f42", foldColor: "#124c2c", accentTint: "rgba(29,111,66,0.15)", canPreview: ext === "csv" };
    }
    if (ext === "ppt" || ext === "pptx" || ext === "odp" || lowerMime.includes("powerpoint") || lowerMime.includes("presentation")) {
      return { kind: "ppt", badge: "PPT", label: "PowerPoint", color: "#d24726", foldColor: "#9a3016", accentTint: "rgba(210,71,38,0.15)", canPreview: false };
    }
    if (ext === "zip" || ext === "rar" || ext === "7z" || ext === "tar" || ext === "gz") {
      return { kind: "archive", badge: ext.toUpperCase().slice(0, 4), label: "Archive", color: "#d97706", foldColor: "#9a5204", accentTint: "rgba(217,119,6,0.15)", canPreview: false };
    }
    if (ext === "txt" || ext === "md" || ext === "log" || ext === "json" || ext === "xml" || lowerMime === "text/plain") {
      return { kind: "text", badge: (ext || "TXT").toUpperCase().slice(0, 4), label: ext === "json" ? "JSON" : "TXT", color: "#546e7a", foldColor: "#37474f", accentTint: "rgba(84,110,122,0.16)", canPreview: true };
    }
    return {
      kind: "file",
      badge: (ext || "FILE").toUpperCase().slice(0, 4),
      label: ext ? ext.toUpperCase() : "File",
      color: "#64748b",
      foldColor: "#475569",
      accentTint: "rgba(100,116,139,0.16)",
      canPreview: false
    };
  }

  function createDocTypeSvg(meta) {
    const fontSize = meta.badge.length >= 4 ? "7.8" : "9.2";
    const symbolMark = meta.kind === "word"
      ? `<text x="20" y="21.5" text-anchor="middle" fill="${meta.color}" font-family="system-ui,sans-serif" font-size="13" font-weight="800">W</text>`
      : meta.kind === "excel"
        ? `<text x="20" y="21.5" text-anchor="middle" fill="${meta.color}" font-family="system-ui,sans-serif" font-size="13" font-weight="800">X</text>`
        : meta.kind === "ppt"
          ? `<text x="20" y="21.5" text-anchor="middle" fill="${meta.color}" font-family="system-ui,sans-serif" font-size="13" font-weight="800">P</text>`
          : `<rect x="10" y="13" width="13" height="2.2" rx="1.1" fill="${meta.color}" opacity="0.38"/><rect x="10" y="18" width="18" height="2.2" rx="1.1" fill="${meta.color}" opacity="0.28"/>`;

    return `
      <svg width="36" height="42" viewBox="0 0 40 46" fill="none" aria-hidden="true">
        <path d="M7 2h18l11 11v27a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4Z" fill="#f8fafc" stroke="rgba(15,23,42,0.14)" stroke-width="1.2"/>
        <path d="M25 2v9a2 2 0 0 0 2 2h9L25 2Z" fill="${meta.foldColor}" opacity="0.88"/>
        ${symbolMark}
        <rect x="2" y="26.5" width="36" height="13.5" rx="3.2" fill="${meta.color}"/>
        <text x="20" y="36.2" text-anchor="middle" fill="#ffffff" font-family="system-ui,-apple-system,sans-serif" font-size="${fontSize}" font-weight="800" letter-spacing="0.4">${escapeHtml(meta.badge)}</text>
      </svg>
    `;
  }

  function renderWhatsAppDocCard(media) {
    const meta = getDocTypeMeta(media.name, media.mime);
    const hasFile = Boolean(media.url);
    const card = document.createElement("div");
    card.className = "doc-card";
    card.dataset.docKind = meta.kind;

    const iconWrap = document.createElement("div");
    iconWrap.className = "doc-type-icon";
    iconWrap.innerHTML = createDocTypeSvg(meta);

    const info = document.createElement("div");
    info.className = "doc-info";
    const nameEl = document.createElement("div");
    nameEl.className = "doc-name";
    nameEl.textContent = media.name;
    nameEl.title = media.name;
    const metaLine = document.createElement("div");
    metaLine.className = "doc-meta-line";
    metaLine.textContent = hasFile
      ? `${meta.label} · ${formatBytes(media.size)}`
      : `${meta.label} · Not in ZIP`;
    info.appendChild(nameEl);
    info.appendChild(metaLine);

    card.appendChild(iconWrap);
    card.appendChild(info);

    if (hasFile) {
      const actions = document.createElement("div");
      actions.className = "doc-actions";

      if (meta.canPreview) {
        const prevBtn = document.createElement("button");
        prevBtn.type = "button";
        prevBtn.className = "doc-btn preview-btn";
        prevBtn.textContent = "Open";
        prevBtn.title = `Preview ${media.name}`;
        prevBtn.onclick = () => openModal(`<iframe src="${media.url}" title="${escapeHtml(media.name)}"></iframe>`);
        actions.appendChild(prevBtn);
      }

      const dl = document.createElement("a");
      dl.className = "doc-btn-circle";
      dl.href = media.url;
      dl.download = media.name;
      dl.title = `Download ${media.name}`;
      dl.setAttribute("aria-label", `Download ${media.name}`);
      dl.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;
      actions.appendChild(dl);
      card.appendChild(actions);
    }

    return card;
  }

  function cleanInvisibleChars(str) {
    return String(str || "").replace(/[\u200e\u200f\u202a-\u202e\uFEFF]/g, "").trim();
  }

  function extractAttachmentName(body) {
    const cleaned = String(body || "").replace(/[\u200e\u200f\u202a-\u202e\uFEFF]/g, "");
    const m1 = cleaned.match(/<attached:\s*([^>]+)>/i);
    if (m1) return cleanInvisibleChars(m1[1]);
    const m2 = cleaned.match(/^([^\n]+?\.[a-z0-9]{2,5})\s+\(file attached\)/im);
    if (m2) return cleanInvisibleChars(m2[1]);
    return null;
  }

  function findMedia(chat, attName) {
    if (!chat || !chat.mediaMap || !attName) return null;
    if (chat.mediaMap.has(attName)) return chat.mediaMap.get(attName);
    const lower = cleanInvisibleChars(attName).toLowerCase();
    if (chat.mediaLowerMap && chat.mediaLowerMap.has(lower)) {
      return chat.mediaLowerMap.get(lower);
    }
    return null;
  }

  function buildMediaLowerMap(mediaMap) {
    const lowerMap = new Map();
    if (!mediaMap) return lowerMap;
    for (const [k, v] of mediaMap.entries()) {
      lowerMap.set(cleanInvisibleChars(k).toLowerCase(), v);
    }
    return lowerMap;
  }

  function classifyMediaCategory(mime, filename) {
    const m = mime || guessMime(filename || "");
    if (m.startsWith("image/")) return "images";
    if (m.startsWith("video/")) return "videos";
    if (m.startsWith("audio/")) return "voiceNotes";
    if (filename && /^PTT-/i.test(filename)) return "voiceNotes";
    return "documents";
  }

  function detectOmittedMediaCategory(body) {
    if (/\b(image|photo|sticker|gif)\s+omitted\b/i.test(body)) return "images";
    if (/\bvideo\s+omitted\b/i.test(body)) return "videos";
    if (/\b(audio|voice\s*(note|message)?)\s+omitted\b/i.test(body)) return "voiceNotes";
    if (/\bdocument\s+omitted\b/i.test(body)) return "documents";
    return null;
  }

  function getMessageMediaCategory(msg, chat) {
    const attName = extractAttachmentName(msg.body);
    if (attName) {
      const media = findMedia(chat, attName);
      return classifyMediaCategory(media ? media.mime : guessMime(attName), attName);
    }
    return detectOmittedMediaCategory(msg.body);
  }

  function stripAttachmentMeta(body) {
    return String(body || "")
      .replace(/[\u200e\u200f\u202a-\u202e\uFEFF]/g, "")
      .replace(/<attached:\s*[^>]+>/gi, "")
      .replace(/^[^\n]+?\.[a-z0-9]{2,5}\s+\(file attached\)/gim, "")
      .trim();
  }

  // WhatsApp Emoji Reaction Parser
  const EMOJI_TOKEN = "((?:\\p{Extended_Pictographic}|[\\u2600-\\u27BF])(?:\\uFE0F|\\p{Emoji_Modifier}|\\u200D(?:\\p{Extended_Pictographic}|[\\u2600-\\u27BF]))*)";
  const SENDER_REACT_RE = new RegExp(`^Reacted\\s+${EMOJI_TOKEN}\\s+to\\s+(?:["“](.+?)["”]|(.+))\\s*$`, "iu");
  const SYSTEM_REACT_RE = new RegExp(`^(.+?)\\s+reacted\\s+${EMOJI_TOKEN}\\s+to\\s+(?:["“](.+?)["”]|(.+))\\s*$`, "iu");
  const REMOVE_REACT_RE = /^(?:Removed(?:\s+your|\s+their)?\s+reaction|(.+?)\s+removed(?:\s+their|\s+a)?\s+reaction)(?:\s+from\s+(?:["“](.+?)["”]|(.+)))?\s*$/iu;
  const INLINE_REACT_RE = new RegExp(`\\[Reaction:\\s*${EMOJI_TOKEN}\\]`, "giu");

  function normalizeForMatch(str) {
    return String(str || "")
      .replace(/[\u200e\u200f\u202a-\u202e\u202f]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function detectReactionTargetMedia(desc) {
    const s = normalizeForMatch(desc);
    if (/\b(photo|image|picture|sticker|gif)\b/.test(s)) return "images";
    if (/\bvideo\b/.test(s)) return "videos";
    if (/\b(voice|audio)\b/.test(s)) return "voiceNotes";
    if (/\b(document|file|pdf)\b/.test(s)) return "documents";
    return null;
  }

  function findReactionTarget(msgs, targetQuoted, targetDesc) {
    const nonSysIndices = [];
    for (let i = msgs.length - 1; i >= 0; i--) {
      if (!msgs[i].system) nonSysIndices.push(i);
    }
    if (!nonSysIndices.length) return null;

    if (targetQuoted) {
      const cleanedQuote = normalizeForMatch(targetQuoted).replace(/(?:\.\.\.|…)+$/, "").trim();
      if (cleanedQuote.length > 0) {
        for (const idx of nonSysIndices) {
          const normBody = normalizeForMatch(msgs[idx].body);
          if (normBody === cleanedQuote || normBody.startsWith(cleanedQuote) || normBody.includes(cleanedQuote)) {
            return msgs[idx];
          }
        }
      }
    }

    if (targetDesc) {
      const mediaKind = detectReactionTargetMedia(targetDesc);
      if (mediaKind) {
        for (const idx of nonSysIndices) {
          if (getMessageMediaCategory(msgs[idx], null) === mediaKind) {
            return msgs[idx];
          }
        }
      }
    }

    return msgs[nonSysIndices[0]];
  }

  function applyParsedReaction(target, sender, emoji, isRemoval) {
    if (!target) return false;
    if (!Array.isArray(target.reactions)) target.reactions = [];
    const actor = (sender || "Someone").trim();
    if (isRemoval) {
      target.reactions = target.reactions.filter((r) => r.sender !== actor);
      return true;
    }
    const existingIdx = target.reactions.findIndex((r) => r.sender === actor && r.emoji === emoji);
    if (existingIdx < 0) {
      target.reactions.push({ emoji, sender: actor, source: "parsed" });
    }
    return true;
  }

  function parseWhatsAppText(text) {
    const clean = String(text || "").replace(/^\uFEFF/, "").replace(/[\u200e\u200f\u202a-\u202e\u202f]/g, " ");
    const lines = clean.split(/\r?\n/);
    const androidRe = /^\s*(\d{1,4}[\/.\-]\d{1,2}[\/.\-]\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[ap]\.?m\.?)?)\s+-\s+(.*)$/i;
    const iosRe = /^\s*\[(\d{1,4}[\/.\-]\d{1,2}[\/.\-]\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[ap]\.?m\.?)?)\]\s+(.*)$/i;

    const msgs = [];
    const senders = new Map();
    let msgSeq = 0;
    let lastWasConsumedReaction = false;

    for (const rawLine of lines) {
      const m = rawLine.match(androidRe) || rawLine.match(iosRe);
      if (m) {
        lastWasConsumedReaction = false;
        const [, date, time, rest] = m;
        const colon = rest.indexOf(": ");
        const potentialSender = colon > 0 ? rest.slice(0, colon).trim() : "";
        const isSystemPrefix = /^(Messages and calls|You created group|You changed|.* added |.* removed |.* left$|.* changed the |.* changed this group|.* joined using)/i.test(potentialSender);
        if (colon > 0 && potentialSender.length > 0 && !isSystemPrefix) {
          const sender = potentialSender;
          let body = rest.slice(colon + 2);

          const sr = body.match(SENDER_REACT_RE);
          if (sr) {
            const target = findReactionTarget(msgs, sr[2], sr[3]);
            if (applyParsedReaction(target, sender, sr[1], false)) {
              lastWasConsumedReaction = true;
              continue;
            }
          }
          const rm = body.match(REMOVE_REACT_RE);
          if (rm) {
            const target = findReactionTarget(msgs, rm[2], rm[3]);
            if (applyParsedReaction(target, rm[1] || sender, null, true)) {
              lastWasConsumedReaction = true;
              continue;
            }
          }

          const inlineReactions = [];
          body = body.replace(INLINE_REACT_RE, (_, em) => {
            inlineReactions.push({ emoji: em, sender, source: "parsed" });
            return "";
          }).trimEnd();

          senders.set(sender, (senders.get(sender) || 0) + 1);
          msgs.push({
            id: "m_" + (++msgSeq),
            date,
            time: time.trim(),
            sender,
            body,
            system: false,
            reactions: inlineReactions
          });
        } else {
          const sysR = rest.match(SYSTEM_REACT_RE);
          if (sysR) {
            const target = findReactionTarget(msgs, sysR[3], sysR[4]);
            if (applyParsedReaction(target, sysR[1], sysR[2], false)) {
              lastWasConsumedReaction = true;
              continue;
            }
          }
          const sysRm = rest.match(REMOVE_REACT_RE);
          if (sysRm) {
            const target = findReactionTarget(msgs, sysRm[2], sysRm[3]);
            if (applyParsedReaction(target, sysRm[1] || "Someone", null, true)) {
              lastWasConsumedReaction = true;
              continue;
            }
          }

          msgs.push({
            id: "m_" + (++msgSeq),
            date,
            time: time.trim(),
            sender: null,
            body: rest,
            system: true,
            reactions: []
          });
        }
      } else if (msgs.length > 0 && !(lastWasConsumedReaction && rawLine.trim() === "")) {
        lastWasConsumedReaction = false;
        msgs[msgs.length - 1].body += "\n" + rawLine;
      }
    }
    return { msgs, senders: [...senders.entries()].sort((a, b) => b[1] - a[1]).map((x) => x[0]) };
  }

  function senderColor(name) {
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    const colors = isLight
      ? ["#027eb5", "#b45309", "#6d28d9", "#15803d", "#be123c", "#0f766e"]
      : ["#53bdeb", "#e5a04d", "#a695e7", "#7bc862", "#f07178", "#4dd0e1"];
    let h = 0;
    const s = String(name || "");
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return colors[h % colors.length];
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }

  function highlightRawText(text, q) {
    const raw = String(text || "");
    if (!q) return escapeHtml(raw);
    const escQ = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const parts = raw.split(new RegExp(`(${escQ})`, "gi"));
    let out = "";
    for (let i = 0; i < parts.length; i++) {
      if (!parts[i]) continue;
      out += i % 2 === 1 ? `<mark>${escapeHtml(parts[i])}</mark>` : escapeHtml(parts[i]);
    }
    return out;
  }

  function formatBody(body, q) {
    const raw = String(body || "");
    const urlRe = /(https?:\/\/[^\s<]+)/g;
    let out = "";
    let lastIdx = 0;
    let match;
    while ((match = urlRe.exec(raw)) !== null) {
      if (match.index > lastIdx) {
        out += highlightRawText(raw.slice(lastIdx, match.index), q);
      }
      const token = match[0];
      const trailing = token.match(/[.,!?;:)\]]+$/);
      const cleanUrl = trailing ? token.slice(0, -trailing[0].length) : token;
      const suffix = trailing ? trailing[0] : "";
      if (cleanUrl) {
        out += `<a href="${escapeHtml(cleanUrl)}" target="_blank" rel="noopener noreferrer">${highlightRawText(cleanUrl, q)}</a>`;
      }
      if (suffix) {
        out += highlightRawText(suffix, q);
      }
      lastIdx = urlRe.lastIndex;
    }
    if (lastIdx < raw.length) {
      out += highlightRawText(raw.slice(lastIdx), q);
    }
    return out;
  }

  function formatBytes(b) {
    if (b < 1024) return b + " B";
    if (b < 1048576) return (b / 1024).toFixed(1) + " KB";
    return (b / 1048576).toFixed(2) + " MB";
  }

  function formatNum(n) {
    return Number(n || 0).toLocaleString();
  }

  // Consistent chat-wide date order inference (DMY vs MDY vs YMD) for accurate timeline sorting
  function detectDateOrder(dateStrings) {
    let sawFirstOver12 = false;
    let sawSecondOver12 = false;
    for (const d of dateStrings) {
      if (/^\d{4}[\/.\-]\d{1,2}[\/.\-]\d{1,2}$/.test(d)) return "YMD";
      const m = String(d).match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})$/);
      if (!m) continue;
      const a = Number(m[1]);
      const b = Number(m[2]);
      if (a > 12) sawFirstOver12 = true;
      if (b > 12) sawSecondOver12 = true;
    }
    if (sawSecondOver12 && !sawFirstOver12) return "MDY";
    return "DMY";
  }

  function parseDateParts(dateStr, order) {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const iso = String(dateStr || "").match(/^(\d{4})[\/.\-](\d{1,2})[\/.\-](\d{1,2})$/);
    if (iso) {
      const year = Number(iso[1]);
      const month = Number(iso[2]);
      const day = Number(iso[3]);
      return {
        ts: Date.UTC(year, month - 1, day),
        label: month >= 1 && month <= 12 ? `${day} ${months[month - 1]}` : String(dateStr)
      };
    }
    const m = String(dateStr || "").match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})$/);
    if (m) {
      let year = Number(m[3]);
      if (year < 100) year += 2000;
      const day = order === "MDY" ? Number(m[2]) : Number(m[1]);
      const month = order === "MDY" ? Number(m[1]) : Number(m[2]);
      if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
        return {
          ts: Date.UTC(year, month - 1, day),
          label: `${day} ${months[month - 1]}`
        };
      }
    }
    return { ts: Number.MAX_SAFE_INTEGER, label: String(dateStr || "") };
  }

  function parseMessageHour(timeStr) {
    if (!timeStr) return -1;
    const cleaned = cleanInvisibleChars(String(timeStr)).replace(/[\u202f\u00a0]/g, " ").trim();
    const m = cleaned.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(a\.?m\.?|p\.?m\.?)?$/i);
    if (!m) return -1;
    let h = Number(m[1]);
    const meridiem = (m[3] || "").replace(/\./g, "").toLowerCase();
    if (meridiem === "am") {
      if (h === 12) h = 0;
      else if (h > 12) return -1;
    } else if (meridiem === "pm") {
      if (h >= 1 && h <= 11) h += 12;
      else if (h !== 12) return -1;
    }
    return h >= 0 && h <= 23 ? h : -1;
  }

  function formatHourPeakCompact(h) {
    if (typeof h !== "number" || h < 0 || h > 23) return "";
    const fmt = (hr) => {
      const mod = ((hr % 24) + 24) % 24;
      const suffix = mod >= 12 ? "PM" : "AM";
      const h12 = mod % 12 === 0 ? 12 : mod % 12;
      return `${h12} ${suffix}`;
    };
    return `${fmt(h)} – ${fmt(h + 1)}`;
  }

  // Compute Summary Statistics for a Chat
  function computeChatStats(chat) {
    const media = { total: 0, images: 0, videos: 0, voiceNotes: 0, documents: 0 };
    const matchedMediaNames = new Set();
    const participantMap = new Map();
    const reactionsGivenMap = new Map();
    const dailyMap = new Map();
    const parsedDateCache = new Map();
    const analyticsRecords = [];
    const hourCounts = new Array(24).fill(0);
    const dowCounts = new Array(7).fill(0);
    const activeDates = new Set();
    let totalMessages = 0;
    let systemMessages = 0;
    let linksCount = 0;
    let reactionsCount = 0;
    let reactedMessagesCount = 0;
    let firstDate = "";
    let lastDate = "";

    const ensureParticipant = (name) => {
      if (!participantMap.has(name)) {
        participantMap.set(name, { name, count: 0, mediaCount: 0, reactionsGiven: 0 });
      }
      return participantMap.get(name);
    };

    const allDates = [];
    for (const m of chat.messages) {
      if (m.date) allDates.push(m.date);
    }
    const dateOrder = detectDateOrder(allDates);

    for (const m of chat.messages) {
      if (m.date) {
        if (!firstDate) firstDate = m.date;
        lastDate = m.date;
        activeDates.add(m.date);
      }

      if (m.system) {
        systemMessages++;
        continue;
      }

      totalMessages++;
      const senderName = m.sender || "Unknown";
      const p = ensureParticipant(senderName);
      p.count++;

      let parsedDate = null;
      if (m.date) {
        parsedDate = parsedDateCache.get(m.date);
        if (!parsedDate) {
          parsedDate = parseDateParts(m.date, dateOrder);
          parsedDateCache.set(m.date, parsedDate);
        }
        if (!dailyMap.has(m.date)) {
          dailyMap.set(m.date, {
            date: m.date,
            label: parsedDate.label,
            ts: parsedDate.ts,
            orderIdx: dailyMap.size,
            count: 0,
            mediaCount: 0,
            senders: new Set()
          });
        }
        const dayEntry = dailyMap.get(m.date);
        dayEntry.count++;
        dayEntry.senders.add(senderName);
      }

      if (/https?:\/\//i.test(m.body)) linksCount++;

      const attName = extractAttachmentName(m.body);
      const cat = getMessageMediaCategory(m, chat);
      if (attName) matchedMediaNames.add(cleanInvisibleChars(attName).toLowerCase());
      if (cat) {
        media[cat]++;
        media.total++;
        p.mediaCount++;
        if (m.date && dailyMap.has(m.date)) {
          dailyMap.get(m.date).mediaCount++;
        }
      }

      const msgHour = parseMessageHour(m.time);
      const msgTs = parsedDate ? parsedDate.ts : Number.MAX_SAFE_INTEGER;
      if (msgHour >= 0) hourCounts[msgHour]++;
      if (msgTs < Number.MAX_SAFE_INTEGER) {
        dowCounts[new Date(msgTs).getUTCDay()]++;
      }
      analyticsRecords.push({
        ts: msgTs,
        date: m.date || "",
        hour: msgHour,
        sender: senderName,
        hasMedia: Boolean(cat)
      });

      if (Array.isArray(m.reactions) && m.reactions.length > 0) {
        reactedMessagesCount++;
        reactionsCount += m.reactions.length;
        for (const r of m.reactions) {
          if (r.sender) {
            reactionsGivenMap.set(r.sender, (reactionsGivenMap.get(r.sender) || 0) + 1);
          }
        }
      }
    }

    for (const [sender, rCount] of reactionsGivenMap.entries()) {
      if (participantMap.has(sender)) {
        participantMap.get(sender).reactionsGiven = rCount;
      }
    }

    // Include any unreferenced media files inside the ZIP archive
    if (chat.mediaMap && chat.mediaMap.size > 0) {
      for (const [name, item] of chat.mediaMap.entries()) {
        if (matchedMediaNames.has(cleanInvisibleChars(name).toLowerCase())) continue;
        const cat = classifyMediaCategory(item.mime, name);
        media[cat]++;
        media.total++;
      }
    }

    const participants = [...participantMap.values()]
      .sort((a, b) => b.count - a.count || b.mediaCount - a.mediaCount || a.name.localeCompare(b.name))
      .map((p) => ({
        ...p,
        pct: totalMessages > 0 ? Math.round((p.count / totalMessages) * 1000) / 10 : 0
      }));

    const timeline = [...dailyMap.values()]
      .sort((a, b) => (a.ts - b.ts) || (a.orderIdx - b.orderIdx))
      .map((d) => ({
        date: d.date,
        label: d.label,
        ts: d.ts,
        count: d.count,
        mediaCount: d.mediaCount,
        participantsCount: d.senders.size
      }));

    let peakHour = -1;
    let peakHourCount = 0;
    for (let h = 0; h < 24; h++) {
      if (hourCounts[h] > peakHourCount) {
        peakHourCount = hourCounts[h];
        peakHour = h;
      }
    }
    const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    let busiestDow = -1;
    let busiestDowCount = 0;
    for (let d = 0; d < 7; d++) {
      if (dowCounts[d] > busiestDowCount) {
        busiestDowCount = dowCounts[d];
        busiestDow = d;
      }
    }

    return {
      totalMessages,
      systemMessages,
      activeDays: activeDates.size,
      firstDate,
      lastDate,
      media,
      linksCount,
      reactionsCount,
      reactedMessagesCount,
      participants,
      timeline,
      analyticsRecords,
      peakHour,
      peakHourCount,
      peakHourLabel: formatHourPeakCompact(peakHour),
      busiestDayLabel: busiestDow >= 0 ? dayLabels[busiestDow] : ""
    };
  }

  // Word Frequency & Word Cloud Engine
  function computeWordFrequencies(chat, opts = {}) {
    const participant = opts.participant || "";
    const minLen = Number(opts.minLen) || 3;
    const filterStopWords = opts.filterStopWords !== false;
    const limit = Number(opts.limit) || 64;

    const counts = new Map();
    let totalTokens = 0;
    let scannedMessages = 0;

    for (const m of chat.messages) {
      if (m.system) continue;
      if (participant && m.sender !== participant) continue;
      scannedMessages++;

      let text = stripAttachmentMeta(m.body);
      text = text
        .replace(/https?:\/\/\S+/gi, " ")
        .replace(/<media omitted>/gi, " ")
        .replace(/\b(image|photo|video|audio|voice\s*(?:note|message)?|document|sticker|gif)\s+omitted\b/gi, " ")
        .replace(/\bthis message was deleted\b/gi, " ")
        .replace(/\byou deleted this message\b/gi, " ");

      const tokens = text.toLowerCase().match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu) || [];
      for (const raw of tokens) {
        const word = raw.replace(/^['’]+|['’]+$/g, "");
        if (word.length < minLen) continue;
        if (/^\d+$/.test(word)) continue;
        if (filterStopWords && STOP_WORDS.has(word)) continue;
        totalTokens++;
        counts.set(word, (counts.get(word) || 0) + 1);
      }
    }

    const words = [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, limit)
      .map(([word, count]) => ({
        word,
        count,
        pct: totalTokens > 0 ? Math.round((count / totalTokens) * 1000) / 10 : 0
      }));

    return { words, uniqueCount: counts.size, totalTokens, scannedMessages };
  }

  function renderWordCloudVisual(words, container, hoverBar, onWordClick) {
    const W = 720;
    const H = 340;
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    const palette = isLight
      ? ["#008069", "#027eb5", "#6d28d9", "#b45309", "#15803d", "#be123c", "#0f766e", "#334155"]
      : ["#00a884", "#53bdeb", "#a695e7", "#e5a04d", "#7bc862", "#f07178", "#4dd0e1", "#e9edef"];

    const maxCount = words[0].count;
    const minCount = words[words.length - 1].count;
    const spread = Math.max(1, maxCount - minCount);

    // Deterministic spiral bounding-box placement (zero overlaps)
    const placed = [];
    const collides = (box) => {
      if (box.x < 12 || box.y < 10 || box.x + box.w > W - 12 || box.y + box.h > H - 10) return true;
      for (const p of placed) {
        if (box.x < p.x + p.w + 6 && box.x + box.w + 6 > p.x && box.y < p.y + p.h + 4 && box.y + box.h + 4 > p.y) {
          return true;
        }
      }
      return false;
    };

    const cx = W / 2;
    const cy = H / 2;

    for (let i = 0; i < words.length; i++) {
      const item = words[i];
      const norm = minCount === maxCount ? 1 : (item.count - minCount) / spread;
      const rawSize = Math.round(14 + Math.pow(norm, 0.72) * 32);
      const maxSafeSize = Math.floor((W - 48) / Math.max(1, item.word.length * 0.62));
      const fontSize = Math.max(12, Math.min(rawSize, maxSafeSize));
      const fontWeight = fontSize >= 28 ? 700 : fontSize >= 20 ? 600 : 500;
      const approxW = Math.ceil(item.word.length * fontSize * 0.6) + 8;
      const approxH = Math.ceil(fontSize * 1.14);

      let placedBox = null;
      const angleOffset = i * 2.39996; // Golden angle
      for (let step = 0; step < 480; step++) {
        const radius = step * 1.65;
        const theta = angleOffset + step * 0.34;
        const x = cx + Math.cos(theta) * radius * 1.48 - approxW / 2;
        const y = cy + Math.sin(theta) * radius * 0.78 - approxH / 2;
        const candidate = { x, y, w: approxW, h: approxH };
        if (!collides(candidate)) {
          placedBox = candidate;
          break;
        }
      }
      if (placedBox) {
        placed.push({
          ...placedBox,
          item,
          fontSize,
          fontWeight,
          color: palette[i % palette.length]
        });
      }
    }

    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("class", "wc-svg");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", `Word cloud of top ${placed.length} words`);

    for (const p of placed) {
      const txt = document.createElementNS(ns, "text");
      txt.setAttribute("x", String(Math.round(p.x + p.w / 2)));
      txt.setAttribute("y", String(Math.round(p.y + p.h * 0.78)));
      txt.setAttribute("text-anchor", "middle");
      txt.setAttribute("fill", p.color);
      txt.setAttribute("font-size", String(p.fontSize));
      txt.setAttribute("font-weight", String(p.fontWeight));
      txt.setAttribute("class", "wc-word");
      txt.setAttribute("tabindex", "0");
      txt.setAttribute("role", "button");
      txt.setAttribute("aria-label", `${p.item.word}: ${p.item.count} occurrences. Click to search chat.`);
      txt.textContent = p.item.word;

      const showMeta = () => {
        if (hoverBar) {
          hoverBar.innerHTML = `<span><strong>${escapeHtml(p.item.word)}</strong> · ${formatNum(p.item.count)} ${p.item.count === 1 ? "occurrence" : "occurrences"} (${p.item.pct}%)</span><span>Click to search chat</span>`;
        }
      };
      const resetMeta = () => {
        if (hoverBar) {
          hoverBar.innerHTML = `<span>Hover any word for details</span><span>Click a word to filter messages</span>`;
        }
      };

      txt.addEventListener("mouseenter", showMeta);
      txt.addEventListener("focus", showMeta);
      txt.addEventListener("mouseleave", resetMeta);
      txt.addEventListener("blur", resetMeta);
      txt.addEventListener("click", () => onWordClick(p.item.word));
      txt.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onWordClick(p.item.word);
        }
      });

      svg.appendChild(txt);
    }

    container.innerHTML = "";
    container.appendChild(svg);
  }

  function renderWordCloudModal(chat) {
    if (!chat) return;
    const participant = wcParticipantSelect.value;
    const minLen = Number(wcMinLenSelect.value) || 3;
    const filterStopWords = wcStopWordsCheck.checked;

    const result = computeWordFrequencies(chat, { participant, minLen, filterStopWords, limit: 64 });
    wordCloudTitle.textContent = `Word Cloud — ${chat.name}`;
    wordCloudSub.textContent = `${formatNum(result.uniqueCount)} unique words · ${formatNum(result.totalTokens)} matched tokens across ${formatNum(result.scannedMessages)} ${result.scannedMessages === 1 ? "message" : "messages"}`;

    if (result.words.length === 0) {
      wordCloudBody.innerHTML = `
        <div class="filter-empty-state">
          <p>No qualifying words found with the current settings.</p>
          <span>Try lowering the minimum word length, switching to all participants, or turning off stop-word filtering.</span>
        </div>
      `;
      return;
    }

    const topTerms = result.words.slice(0, 12);
    const maxCount = topTerms[0].count;

    wordCloudBody.innerHTML = `
      <div class="wc-stage-wrap">
        <div id="wcSvgHost"></div>
        <div class="wc-hover-bar" id="wcHoverBar">
          <span>Hover any word for details</span>
          <span>Click a word to filter messages</span>
        </div>
      </div>

      <section>
        <div class="stats-section-head">
          <h3>Top Frequent Words</h3>
          <span class="stats-section-meta">Click any term to search in chat</span>
        </div>
        <div class="wc-terms-grid">
          ${topTerms.map((t, idx) => {
            const barW = Math.max(6, Math.round((t.count / maxCount) * 100));
            return `
              <button class="wc-term-row" type="button" data-word="${escapeHtml(t.word)}" title="Search chat for ${escapeHtml(t.word)}">
                <span class="participant-rank">#${idx + 1}</span>
                <span class="wc-term-word">${escapeHtml(t.word)}</span>
                <span class="breakdown-track" aria-hidden="true">
                  <span class="breakdown-fill" style="width:${barW}%;display:block"></span>
                </span>
                <span class="breakdown-val">${formatNum(t.count)}<span>${t.pct}%</span></span>
              </button>
            `;
          }).join("")}
        </div>
      </section>
    `;

    const applyWordSearch = (word) => {
      closeWordCloudModal();
      searchInput.value = word;
      addChatSearchHistory(chat, word);
      filterSelect.value = "all";
      if (senderFilterSelect) senderFilterSelect.value = "";
      renderMessages(chat);
      showToast(`Filtered chat by "${word}"`, "info");
    };

    renderWordCloudVisual(result.words, $("wcSvgHost"), $("wcHoverBar"), applyWordSearch);

    wordCloudBody.querySelectorAll(".wc-term-row").forEach((btn) => {
      btn.onclick = () => applyWordSearch(btn.getAttribute("data-word") || "");
    });
  }

  function openWordCloudModal() {
    const chat = chats.find((c) => c.id === activeId);
    if (!chat) return;
    closeDateJumper();
    closeReactionPicker();
    closeMessageMenu();
    closeStatsModal();
    closeGalleryModal();
    closeCompareModal();
    closeStarredExportModal();
    closeExportBackupModal();
    const prevVal = wcParticipantSelect.value;
    wcParticipantSelect.innerHTML = `<option value="">All Participants</option>` +
      chat.senders.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join("");
    if (chat.senders.includes(prevVal)) wcParticipantSelect.value = prevVal;
    wordCloudModal.classList.add("open");
    syncBodyScrollLock();
    renderWordCloudModal(chat);
    $("wordCloudClose").focus();
  }

  function closeWordCloudModal() {
    wordCloudModal.classList.remove("open");
    syncBodyScrollLock();
  }

  // Structured JSON Payload Builder (shared by single-chat JSON & combined ZIP archive)
  function buildStructuredChatPayload(chat) {
    const stats = computeChatStats(chat);
    const topWords = computeWordFrequencies(chat, { minLen: 3, filterStopWords: true, limit: 30 }).words;

    const structuredMessages = chat.messages.map((m, idx) => {
      const attName = extractAttachmentName(m.body);
      const media = attName ? findMedia(chat, attName) : null;
      const mediaCategory = getMessageMediaCategory(m, chat);
      const cleanText = attName ? stripAttachmentMeta(m.body) : m.body;
      const links = (m.body.match(/https?:\/\/[^\s<]+/gi) || []);

      return {
        id: m.id,
        index: idx + 1,
        date: m.date,
        time: m.time,
        sender: m.sender,
        isMe: Boolean(!m.system && chat.me && m.sender === chat.me),
        type: m.system ? "system" : (mediaCategory || "text"),
        text: cleanText,
        rawBody: m.body,
        attachment: attName
          ? {
              filename: attName,
              category: mediaCategory || "documents",
              mimeType: media ? media.mime : guessMime(attName),
              sizeBytes: media ? media.size : null,
              includedInArchive: Boolean(media)
            }
          : null,
        links,
        starred: Boolean(m.starred),
        reactions: (m.reactions || []).map((r) => ({
          emoji: r.emoji,
          sender: r.sender,
          source: r.source || "parsed"
        }))
      };
    });

    return {
      stats,
      payload: {
        schemaVersion: "1.0",
        exportedAt: new Date().toISOString(),
        chat: {
          name: chat.name,
          me: chat.me || null,
          participants: chat.senders,
          dateRange: {
            start: stats.firstDate || null,
            end: stats.lastDate || null,
            activeDays: stats.activeDays
          }
        },
        summary: {
          totalMessages: stats.totalMessages,
          systemMessages: stats.systemMessages,
          starredCount: chat.messages.filter((m) => !m.system && m.starred).length,
          totalMedia: stats.media.total,
          mediaBreakdown: {
            images: stats.media.images,
            videos: stats.media.videos,
            voiceNotes: stats.media.voiceNotes,
            documents: stats.media.documents
          },
          linksCount: stats.linksCount,
          reactionsCount: stats.reactionsCount,
          reactedMessagesCount: stats.reactedMessagesCount,
          topParticipants: stats.participants,
          activityByDate: stats.timeline,
          topWords
        },
        messages: structuredMessages
      }
    };
  }

  // Structured JSON Export
  function exportChatJson(chat) {
    if (!chat) {
      showToast("Load a chat first to export JSON.", "error");
      return;
    }
    try {
      const { stats, payload } = buildStructuredChatPayload(chat);
      const jsonStr = JSON.stringify(payload, null, 2);
      const blob = new Blob([jsonStr], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const safeName = (chat.name || "whatsapp-chat")
        .replace(/[^a-z0-9_\-]+/gi, "-")
        .replace(/^-+|-+$/g, "")
        .toLowerCase() || "whatsapp-chat";
      const fileName = `${safeName}-backup.json`;

      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);

      showToast(`Exported ${fileName} (${formatNum(stats.totalMessages)} messages)`, "success");
    } catch (err) {
      showToast(`JSON export failed: ${err.message || "Unexpected error"}`, "error");
    }
  }

  // Combined Multi-Chat + Extracted Media ZIP Archive Export (via JSZip)
  let isExportingAllZip = false;
  async function exportAllLoadedChatsZip(triggerBtn) {
    if (isExportingAllZip) return;
    if (!chats.length) {
      showToast("Load at least one chat before exporting a combined ZIP archive.", "error");
      return;
    }
    if (!window.ChatReportExporter || typeof window.ChatReportExporter.exportAllChatsZip !== "function") {
      showToast("ZIP archive exporter is still loading. Please try again.", "error");
      return;
    }

    isExportingAllZip = true;
    const prevSidebarLabel = exportAllZipLabel ? exportAllZipLabel.textContent : "Export All ZIP";
    const prevTriggerLabel = triggerBtn && triggerBtn !== exportAllZipBtn ? triggerBtn.textContent : "";

    if (exportAllZipBtn) exportAllZipBtn.disabled = true;
    if (triggerBtn && triggerBtn !== exportAllZipBtn) triggerBtn.disabled = true;

    const setProgressLabel = (pct) => {
      const text = `Packing ${pct}%…`;
      if (exportAllZipLabel) exportAllZipLabel.textContent = text;
      if (triggerBtn && triggerBtn !== exportAllZipBtn) triggerBtn.textContent = text;
    };

    try {
      setProgressLabel(5);
      const entries = chats.map((c) => {
        const { stats, payload } = buildStructuredChatPayload(c);
        return {
          name: c.name,
          txtContent: formatChatAsWhatsAppTxt(c),
          jsonPayload: payload,
          messageCount: stats.totalMessages,
          starredCount: c.messages.filter((m) => !m.system && m.starred).length,
          participantsCount: stats.participants.length,
          mediaItems: c.mediaMap ? Array.from(c.mediaMap.values()) : []
        };
      });

      const result = await window.ChatReportExporter.exportAllChatsZip(entries, {
        onProgress: ({ percent }) => setProgressLabel(percent)
      });

      const sizeText = formatBytes(result.sizeBytes);
      const mediaNote = result.mediaCount > 0 ? `, ${formatNum(result.mediaCount)} media` : "";
      const skipNote = result.skippedMediaCount > 0 ? ` (${result.skippedMediaCount} skipped)` : "";
      showToast(
        `Exported ${result.fileName} (${result.chatCount} ${result.chatCount === 1 ? "chat" : "chats"}${mediaNote} · ${sizeText})${skipNote}`,
        "success"
      );
    } catch (err) {
      showToast(`Combined ZIP export failed: ${err.message || "Unexpected error"}`, "error");
    } finally {
      isExportingAllZip = false;
      if (exportAllZipLabel) exportAllZipLabel.textContent = prevSidebarLabel;
      if (exportAllZipBtn) exportAllZipBtn.disabled = chats.length === 0;
      if (triggerBtn && triggerBtn !== exportAllZipBtn) {
        triggerBtn.textContent = prevTriggerLabel;
        triggerBtn.disabled = false;
      }
    }
  }

  // Standardized WhatsApp .txt Export (round-trip compatible with Android/iOS parser)
  function formatChatAsWhatsAppTxt(chat) {
    const lines = [];
    for (const m of chat.messages || []) {
      const dateStr = (m.date || "").trim() || "01/01/2026";
      const timeStr = (m.time || "").trim() || "00:00";
      const bodyStr = String(m.body || "").replace(/\r\n?/g, "\n");
      if (m.system) {
        lines.push(`${dateStr}, ${timeStr} - ${bodyStr}`);
        continue;
      }
      const senderStr = (m.sender || "Unknown").replace(/[\r\n:]+/g, " ").trim() || "Unknown";
      lines.push(`${dateStr}, ${timeStr} - ${senderStr}: ${bodyStr}`);

      // Emit attached emoji reactions in standard WhatsApp reaction syntax so re-import preserves them
      for (const r of m.reactions || []) {
        const reactSender = (r.sender || "You").replace(/[\r\n:]+/g, " ").trim() || "You";
        const firstLine = bodyStr.split("\n")[0].replace(/[“”"]/g, "").trim();
        const snippet = firstLine.length > 60 ? firstLine.slice(0, 60).trim() : (firstLine || "message");
        lines.push(`${dateStr}, ${timeStr} - ${reactSender}: Reacted ${r.emoji} to "${snippet}"`);
      }
    }
    return lines.join("\n") + "\n";
  }

  function exportChatTxt(chat) {
    if (!chat) {
      showToast("Load a chat first to export WhatsApp .txt.", "error");
      return;
    }
    try {
      const txtContent = formatChatAsWhatsAppTxt(chat);
      const blob = new Blob([txtContent], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const safeName = (chat.name || "whatsapp-chat")
        .replace(/[^a-z0-9_\-]+/gi, "-")
        .replace(/^-+|-+$/g, "")
        .toLowerCase() || "whatsapp-chat";
      const fileName = `WhatsApp Chat with ${safeName}.txt`;

      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);

      const count = chat.messages.filter((m) => !m.system).length;
      showToast(`Exported ${fileName} (${formatNum(count)} messages)`, "success");
    } catch (err) {
      showToast(`TXT export failed: ${err.message || "Unexpected error"}`, "error");
    }
  }

  // =========================================================================
  // Export Chat Backup Dialog with Format Presets (Plain-Text, Markdown, CSV, WhatsApp TXT, JSON)
  // =========================================================================
  const EXPORT_PRESET_STORAGE_KEY = "wa_viewer_export_preset_v1";

  function csvSafeCell(value) {
    let s = String(value == null ? "" : value).replace(/\r\n?/g, "\n");
    if (/^[=+\-@\t\r]/.test(s)) {
      s = "'" + s;
    }
    if (/[",\n]/.test(s)) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  }

  function safeSlug(name) {
    return (String(name || "whatsapp-chat"))
      .replace(/[^a-z0-9_\-]+/gi, "-")
      .replace(/^-+|-+$/g, "")
      .toLowerCase() || "whatsapp-chat";
  }

  function getScopedExportMessages(chat, scope) {
    const all = Array.isArray(chat && chat.messages) ? chat.messages : [];
    if (scope === "starred") {
      return all.filter((m) => !m.system && m.starred);
    }
    if (scope === "filtered") {
      const q = (searchInput && searchInput.value ? searchInput.value.trim().toLowerCase() : "");
      const filter = filterSelect ? filterSelect.value : "all";
      const senderFilter = senderFilterSelect ? senderFilterSelect.value : "";
      return all.filter((m) => {
        if (m.system) return !q && filter === "all" && !senderFilter;
        if (senderFilter && m.sender !== senderFilter) return false;
        const attName = extractAttachmentName(m.body);
        const media = attName ? resolveMedia(chat, attName) : null;
        if (filter === "starred" && !m.starred) return false;
        if (filter === "media" && !media && !attName) return false;
        if (filter === "links" && !/https?:\/\//i.test(m.body)) return false;
        if (filter === "reactions" && (!m.reactions || m.reactions.length === 0)) return false;
        if (q) {
          const hay = `${m.sender || ""} ${m.body || ""} ${attName || ""}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    }
    return all;
  }

  function formatChatCleanPlainText(chat, msgs, includeMeta) {
    const lines = [];
    const userCount = msgs.filter((m) => !m.system).length;
    lines.push(`WhatsApp Chat Export: ${chat.name}`);
    lines.push(`Messages: ${formatNum(userCount)} | Exported: ${new Date().toLocaleString()}`);
    lines.push("=".repeat(56));
    let lastDate = null;
    for (const m of msgs) {
      const d = (m.date || "").trim() || "Undated";
      if (d !== lastDate) {
        lines.push("");
        lines.push(`--- ${d} ---`);
        lastDate = d;
      }
      if (m.system) {
        lines.push(`[${m.time || ""}] * ${String(m.body || "").replace(/\r\n?/g, "\n")}`);
        continue;
      }
      const attName = extractAttachmentName(m.body);
      const cleanBody = attName ? stripAttachmentMeta(m.body) : m.body;
      const starMark = includeMeta && m.starred ? " ★" : "";
      const attNote = attName ? ` [Attachment: ${attName}]` : "";
      const bodyPart = String(cleanBody || "").replace(/\r\n?/g, "\n").trim();
      lines.push(`[${m.time || ""}] ${m.sender || "Unknown"}${starMark}: ${bodyPart}${attNote}`.trimEnd());
      if (includeMeta && m.reactions && m.reactions.length > 0) {
        const grouped = groupReactions(m.reactions).map((g) => (g.count > 1 ? `${g.emoji}×${g.count}` : g.emoji)).join(" ");
        lines.push(`    Reactions: ${grouped}`);
      }
    }
    return lines.join("\n") + "\n";
  }

  function formatChatMarkdown(chat, msgs, includeMeta) {
    const lines = [];
    const userCount = msgs.filter((m) => !m.system).length;
    lines.push(`# ${chat.name}`);
    lines.push("");
    lines.push(`> Exported from WhatsApp Chat Viewer · **${formatNum(userCount)}** messages · ${new Date().toLocaleDateString()}`);
    let lastDate = null;
    for (const m of msgs) {
      const d = (m.date || "").trim() || "Undated";
      if (d !== lastDate) {
        lines.push("");
        lines.push(`## ${d}`);
        lines.push("");
        lastDate = d;
      }
      if (m.system) {
        lines.push(`- _${String(m.body || "").replace(/\r\n?/g, " ").trim()}_ (\`${m.time || ""}\`)`);
        continue;
      }
      const attName = extractAttachmentName(m.body);
      const cleanBody = attName ? stripAttachmentMeta(m.body) : m.body;
      const starMark = includeMeta && m.starred ? " ★" : "";
      const textLines = String(cleanBody || "").replace(/\r\n?/g, "\n").trim().split("\n");
      const firstLine = textLines[0] || "";
      const attBadge = attName ? ` _📎 \`${attName}\`_` : "";
      lines.push(`- **${m.sender || "Unknown"}** \`${m.time || ""}\`${starMark}${firstLine ? ` — ${firstLine}` : ""}${attBadge}`);
      for (let i = 1; i < textLines.length; i++) {
        lines.push(`  > ${textLines[i]}`);
      }
      if (includeMeta && m.reactions && m.reactions.length > 0) {
        const grouped = groupReactions(m.reactions).map((g) => (g.count > 1 ? `${g.emoji} ×${g.count}` : g.emoji)).join(" · ");
        lines.push(`  - _Reactions:_ ${grouped}`);
      }
    }
    return lines.join("\n") + "\n";
  }

  function formatChatTimestampedCsv(chat, msgs, includeMeta) {
    const header = includeMeta
      ? ["Date", "Time", "Sender", "Type", "Message", "Attachment", "Starred", "Reactions"]
      : ["Date", "Time", "Sender", "Type", "Message", "Attachment"];
    const rows = [header.join(",")];
    for (const m of msgs) {
      const attName = m.system ? "" : (extractAttachmentName(m.body) || "");
      const media = attName ? resolveMedia(chat, attName) : null;
      const cleanBody = attName ? stripAttachmentMeta(m.body) : (m.body || "");
      let msgType = m.system ? "system" : "text";
      if (!m.system && (media || attName)) {
        const mime = media ? media.mime : "";
        if (mime.startsWith("image/")) msgType = "image";
        else if (mime.startsWith("video/")) msgType = "video";
        else if (mime.startsWith("audio/")) msgType = "voice";
        else msgType = "document";
      }
      const baseCols = [
        csvSafeCell(m.date || ""),
        csvSafeCell(m.time || ""),
        csvSafeCell(m.system ? "System" : (m.sender || "Unknown")),
        csvSafeCell(msgType),
        csvSafeCell(String(cleanBody || "").trim()),
        csvSafeCell(attName)
      ];
      if (includeMeta) {
        const reactStr = (m.reactions || []).map((r) => `${r.emoji} (${r.sender})`).join("; ");
        baseCols.push(csvSafeCell(m.starred ? "Yes" : "No"));
        baseCols.push(csvSafeCell(reactStr));
      }
      rows.push(baseCols.join(","));
    }
    return "\uFEFF" + rows.join("\r\n") + "\r\n";
  }

  function buildBackupExportData(chat, preset, scope, includeMeta) {
    const msgs = getScopedExportMessages(chat, scope);
    const slug = safeSlug(chat.name);
    const scopeSuffix = scope === "all" ? "" : `-${scope}`;
    const userCount = msgs.filter((m) => !m.system).length;

    if (preset === "markdown") {
      return {
        content: formatChatMarkdown(chat, msgs, includeMeta),
        ext: "md",
        mime: "text/markdown;charset=utf-8",
        fileName: `${slug}${scopeSuffix}.md`,
        label: "Markdown (.md)",
        msgCount: userCount,
        rowCount: msgs.length
      };
    }
    if (preset === "csv") {
      return {
        content: formatChatTimestampedCsv(chat, msgs, includeMeta),
        ext: "csv",
        mime: "text/csv;charset=utf-8",
        fileName: `${slug}${scopeSuffix}-timestamped.csv`,
        label: "Timestamped CSV (.csv)",
        msgCount: userCount,
        rowCount: msgs.length
      };
    }
    if (preset === "whatsapp") {
      const subChat = { ...chat, messages: msgs };
      return {
        content: formatChatAsWhatsAppTxt(subChat),
        ext: "txt",
        mime: "text/plain;charset=utf-8",
        fileName: `WhatsApp Chat with ${slug}${scopeSuffix}.txt`,
        label: "WhatsApp Standard (.txt)",
        msgCount: userCount,
        rowCount: msgs.length
      };
    }
    if (preset === "json") {
      const subChat = { ...chat, messages: msgs };
      const { payload } = buildStructuredChatPayload(subChat);
      return {
        content: JSON.stringify(payload, null, 2) + "\n",
        ext: "json",
        mime: "application/json;charset=utf-8",
        fileName: `${slug}${scopeSuffix}-backup.json`,
        label: "Structured JSON (.json)",
        msgCount: userCount,
        rowCount: msgs.length
      };
    }
    return {
      content: formatChatCleanPlainText(chat, msgs, includeMeta),
      ext: "txt",
      mime: "text/plain;charset=utf-8",
      fileName: `${slug}${scopeSuffix}-clean.txt`,
      label: "Clean Plain-Text (.txt)",
      msgCount: userCount,
      rowCount: msgs.length
    };
  }

  function renderExportBackupPreview() {
    if (!exportBackupModal || !exportPreviewCode) return;
    const chat = chats.find((c) => c.id === activeId);
    if (!chat) {
      closeExportBackupModal();
      return;
    }
    const preset = exportPresetSelect ? exportPresetSelect.value : "plain";
    const scope = exportScopeSelect ? exportScopeSelect.value : "all";
    const includeMeta = exportIncludeMetaCheck ? exportIncludeMetaCheck.checked : true;
    safeSetStorage(EXPORT_PRESET_STORAGE_KEY, preset);

    if (exportIncludeMetaCheck) {
      const metaApplicable = preset === "plain" || preset === "markdown" || preset === "csv";
      exportIncludeMetaCheck.disabled = !metaApplicable;
    }

    const result = buildBackupExportData(chat, preset, scope, includeMeta);
    const bytes = new Blob([result.content]).size;
    const allLines = result.content.replace(/^\uFEFF/, "").split(/\r?\n/);
    const maxPreviewLines = 90;
    const truncated = allLines.length > maxPreviewLines;

    if (exportBackupSub) {
      exportBackupSub.textContent = `${chat.name} · ${result.label}`;
    }
    if (exportPresetMeta) {
      exportPresetMeta.innerHTML = `
        <span><strong>${formatNum(result.msgCount)}</strong> ${result.msgCount === 1 ? "message" : "messages"}</span>
        <span><strong>${formatNum(allLines.length)}</strong> lines</span>
        <span>Est. size: <strong>${formatBytes(bytes)}</strong></span>
      `;
    }
    if (exportPreviewFileName) {
      exportPreviewFileName.textContent = result.fileName;
    }
    if (exportPreviewBadge) {
      exportPreviewBadge.textContent = result.rowCount === 0
        ? "No matching messages"
        : (truncated ? `Preview: first ${maxPreviewLines} of ${formatNum(allLines.length)} lines` : "Full preview");
    }
    exportPreviewCode.textContent = result.rowCount === 0
      ? "No messages match this scope. Try switching Message scope to \"All messages in chat\"."
      : (truncated ? allLines.slice(0, maxPreviewLines).join("\n") + `\n\n… (${formatNum(allLines.length - maxPreviewLines)} more lines included in download)` : result.content.replace(/^\uFEFF/, ""));

    const disabled = result.rowCount === 0;
    if (exportDownloadBtn) {
      exportDownloadBtn.disabled = disabled;
      exportDownloadBtn.textContent = `Download .${result.ext}`;
    }
    if (exportCopyBtn) {
      exportCopyBtn.disabled = disabled;
    }
  }

  function openExportBackupModal(defaultPreset) {
    const chat = chats.find((c) => c.id === activeId);
    if (!chat) {
      showToast("Load a chat first to export a backup.", "error");
      return;
    }
    closeDateJumper();
    closeReactionPicker();
    closeMessageMenu();
    closeStatsModal();
    closeWordCloudModal();
    closeGalleryModal();
    closeCompareModal();
    closeStarredExportModal();

    if (exportPresetSelect) {
      const saved = defaultPreset || safeGetStorage(EXPORT_PRESET_STORAGE_KEY, "plain");
      if (["plain", "markdown", "csv", "whatsapp", "json"].includes(saved)) {
        exportPresetSelect.value = saved;
      }
    }
    if (exportScopeSelect) {
      const hasActiveFilter = Boolean(
        (searchInput && searchInput.value.trim()) ||
        (filterSelect && filterSelect.value !== "all") ||
        (senderFilterSelect && senderFilterSelect.value)
      );
      exportScopeSelect.value = hasActiveFilter ? "filtered" : "all";
    }
    renderExportBackupPreview();
    if (exportBackupModal) {
      exportBackupModal.classList.add("open");
      syncBodyScrollLock();
      if (exportPresetSelect) exportPresetSelect.focus();
    }
  }

  function closeExportBackupModal() {
    if (!exportBackupModal) return;
    exportBackupModal.classList.remove("open");
    syncBodyScrollLock();
  }

  function downloadActiveExportPreset() {
    const chat = chats.find((c) => c.id === activeId);
    if (!chat) return;
    const preset = exportPresetSelect ? exportPresetSelect.value : "plain";
    const scope = exportScopeSelect ? exportScopeSelect.value : "all";
    const includeMeta = exportIncludeMetaCheck ? exportIncludeMetaCheck.checked : true;
    const result = buildBackupExportData(chat, preset, scope, includeMeta);
    if (!result.rowCount) {
      showToast("No messages to export in this scope.", "error");
      return;
    }
    try {
      const blob = new Blob([result.content], { type: result.mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = result.fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      showToast(`Exported ${result.fileName} (${formatNum(result.msgCount)} messages)`, "success");
    } catch (err) {
      showToast(`Export failed: ${err.message || "Unexpected error"}`, "error");
    }
  }

  async function copyActiveExportPreset() {
    const chat = chats.find((c) => c.id === activeId);
    if (!chat) return;
    const preset = exportPresetSelect ? exportPresetSelect.value : "plain";
    const scope = exportScopeSelect ? exportScopeSelect.value : "all";
    const includeMeta = exportIncludeMetaCheck ? exportIncludeMetaCheck.checked : true;
    const result = buildBackupExportData(chat, preset, scope, includeMeta);
    if (!result.rowCount) {
      showToast("No messages to copy in this scope.", "error");
      return;
    }
    await copyTextToClipboard(result.content.replace(/^\uFEFF/, ""), `Copied ${result.label} (${formatNum(result.msgCount)} messages)`);
  }

  function exportStatsCsv(chat) {
    if (!chat) {
      showToast("Load a chat first to export a CSV report.", "error");
      return;
    }
    if (!window.ChatReportExporter || !window.ChatReportExporter.exportCsvReport) {
      showToast("Report exporter is still loading. Please try again.", "error");
      return;
    }
    try {
      const stats = computeChatStats(chat);
      const topWords = computeWordFrequencies(chat, { minLen: 3, filterStopWords: true, limit: 30 }).words;
      const fileName = window.ChatReportExporter.exportCsvReport(stats, chat, topWords);
      showToast(`Downloaded ${fileName}`, "success");
    } catch (err) {
      showToast(`CSV export failed: ${err.message || "Unexpected error"}`, "error");
    }
  }

  let isExportingStatsPdf = false;
  async function exportStatsPdf(chat, triggerBtn) {
    if (isExportingStatsPdf) return;
    if (!chat) {
      showToast("Load a chat first to export a PDF report.", "error");
      return;
    }
    if (!window.ChatReportExporter || !window.ChatReportExporter.exportPdfReport) {
      showToast("PDF report exporter is still loading. Please try again.", "error");
      return;
    }
    isExportingStatsPdf = true;
    const labelTarget = triggerBtn ? (triggerBtn.querySelector("[data-btn-label]") || triggerBtn) : null;
    const prevLabel = labelTarget ? labelTarget.textContent : "";
    if (triggerBtn) triggerBtn.disabled = true;
    if (labelTarget) labelTarget.textContent = "Generating PDF…";
    try {
      const stats = computeChatStats(chat);
      const topWords = computeWordFrequencies(chat, { minLen: 3, filterStopWords: true, limit: 20 }).words;
      const chartHost = (statsModal && statsModal.classList.contains("open")) ? $("statsTimelineMount") : null;
      const fileName = await window.ChatReportExporter.exportPdfReport(stats, chat, topWords, chartHost);
      showToast(`Downloaded ${fileName} with analytics & participant charts`, "success");
    } catch (err) {
      showToast(`PDF export failed: ${err.message || "Unexpected error"}`, "error");
    } finally {
      isExportingStatsPdf = false;
      if (triggerBtn) triggerBtn.disabled = false;
      if (labelTarget) labelTarget.textContent = prevLabel || "Export PDF";
    }
  }

  function renderSidebarStats(chat) {
    if (!chat) {
      sidebarStats.hidden = true;
      return;
    }
    const stats = computeChatStats(chat);
    sidebarStats.hidden = false;
    sidebarStatsBody.innerHTML = `
      <div class="sidebar-stat-cell">
        <span class="sidebar-stat-val">${formatNum(stats.totalMessages)}</span>
        <span class="sidebar-stat-lbl">Messages</span>
      </div>
      <div class="sidebar-stat-cell">
        <span class="sidebar-stat-val">${formatNum(stats.media.total)}</span>
        <span class="sidebar-stat-lbl">Media</span>
      </div>
      <div class="sidebar-stat-cell">
        <span class="sidebar-stat-val">${formatNum(stats.participants.length)}</span>
        <span class="sidebar-stat-lbl">Participants</span>
      </div>
    `;
    const mediaLine = sidebarStatsMedia || sidebarStats.querySelector(".sidebar-stats-media");
    if (mediaLine) {
      mediaLine.textContent = `${stats.media.images} images · ${stats.media.videos} videos · ${stats.media.voiceNotes} voice notes`;
    }
    if (sidebarStatsPeak) {
      if (stats.peakHourLabel || stats.busiestDayLabel) {
        const parts = [];
        if (stats.peakHourLabel) parts.push(`Peak ${stats.peakHourLabel}`);
        if (stats.busiestDayLabel) parts.push(`Busiest ${stats.busiestDayLabel}`);
        sidebarStatsPeak.textContent = parts.join(" · ");
        sidebarStatsPeak.hidden = false;
      } else {
        sidebarStatsPeak.textContent = "";
        sidebarStatsPeak.hidden = true;
      }
    }
  }

  let analyticsWidgetOpen = false;

  function syncAnalyticsWidgetBtn() {
    if (analyticsWidgetBtn) {
      analyticsWidgetBtn.classList.toggle("active", analyticsWidgetOpen);
      analyticsWidgetBtn.setAttribute("aria-pressed", String(analyticsWidgetOpen));
    }
  }

  function renderInlineAnalyticsWidget(chat) {
    if (!chatAnalyticsWidget || !chatAnalyticsMount) return;
    if (!analyticsWidgetOpen || !chat) {
      chatAnalyticsWidget.hidden = true;
      if (window.ChatTimelineChart && window.ChatTimelineChart.unmountAnalytics) {
        window.ChatTimelineChart.unmountAnalytics(chatAnalyticsMount);
      }
      syncAnalyticsWidgetBtn();
      return;
    }
    const stats = computeChatStats(chat);
    chatAnalyticsWidget.hidden = false;
    syncAnalyticsWidgetBtn();
    if (window.ChatTimelineChart && window.ChatTimelineChart.mountAnalytics) {
      window.ChatTimelineChart.mountAnalytics(chatAnalyticsMount, {
        chatId: chat.id,
        records: stats.analyticsRecords,
        participants: stats.participants,
        compact: true,
        onSelectDate: (dateStr) => jumpToDate(chat, dateStr),
        onOpenFullStats: () => openStatsModal(),
        onClose: () => toggleAnalyticsWidget(false)
      });
    }
  }

  function toggleAnalyticsWidget(forceState) {
    const chat = chats.find((c) => c.id === activeId);
    if (!chat) {
      analyticsWidgetOpen = false;
      renderInlineAnalyticsWidget(null);
      return;
    }
    analyticsWidgetOpen = typeof forceState === "boolean" ? forceState : !analyticsWidgetOpen;
    if (analyticsWidgetOpen) {
      setMobileSidebarOpen(false);
      closeMobileHeaderPanels();
    }
    renderInlineAnalyticsWidget(chat);
  }

  function unmountStatsTimeline() {
    const prevMount = $("statsTimelineMount");
    if (prevMount && window.ChatTimelineChart) {
      window.ChatTimelineChart.unmount(prevMount);
    }
    const prevAnalyticsMount = $("statsAnalyticsMount");
    if (prevAnalyticsMount && window.ChatTimelineChart && window.ChatTimelineChart.unmountAnalytics) {
      window.ChatTimelineChart.unmountAnalytics(prevAnalyticsMount);
    }
  }

  function jumpToDate(chat, dateStr) {
    closeStatsModal();
    if (!dateStr) return;
    let pill = [...messagesEl.querySelectorAll(".date-pill")].find((el) => el.dataset.date === dateStr);
    if (!pill && (searchInput.value.trim() || filterSelect.value !== "all" || (senderFilterSelect && senderFilterSelect.value))) {
      searchInput.value = "";
      filterSelect.value = "all";
      if (senderFilterSelect) senderFilterSelect.value = "";
      renderMessages(chat);
      pill = [...messagesEl.querySelectorAll(".date-pill")].find((el) => el.dataset.date === dateStr);
    }
    if (pill) {
      pill.scrollIntoView({ behavior: "smooth", block: "center" });
      pill.classList.add("jump-highlight");
      setTimeout(() => pill.classList.remove("jump-highlight"), 1800);
    }
  }

  function renderStatsModal(chat, opts = {}) {
    if (!chat) return;
    const prevScrollTop = opts.preserveScroll ? statsModalBody.scrollTop : 0;
    unmountStatsTimeline();
    const stats = computeChatStats(chat);
    statsModalTitle.textContent = chat.name;
    const dateRangeStr = stats.firstDate && stats.lastDate
      ? (stats.firstDate === stats.lastDate ? stats.firstDate : `${stats.firstDate} – ${stats.lastDate}`)
      : "No date range";
    statsModalSub.textContent = `${dateRangeStr} · ${stats.activeDays} active ${stats.activeDays === 1 ? "day" : "days"}${stats.linksCount ? ` · ${formatNum(stats.linksCount)} links` : ""}`;

    const mediaRows = [
      { label: "Images", count: stats.media.images },
      { label: "Videos", count: stats.media.videos },
      { label: "Voice Notes", count: stats.media.voiceNotes },
      { label: "Documents & Other", count: stats.media.documents }
    ];
    const maxMedia = Math.max(1, ...mediaRows.map((r) => r.count));

    const mediaHtml = stats.media.total === 0
      ? `<p class="stats-empty">No images, videos, voice notes, or documents found in this chat.</p>`
      : `<div class="breakdown-list">${mediaRows.map((row) => {
          const share = stats.media.total > 0 ? Math.round((row.count / stats.media.total) * 100) : 0;
          const barWidth = row.count > 0 ? Math.max(4, Math.round((row.count / maxMedia) * 100)) : 0;
          return `
            <div class="breakdown-row">
              <span class="breakdown-label">${escapeHtml(row.label)}</span>
              <div class="breakdown-track" aria-hidden="true">
                <div class="breakdown-fill" style="width:${barWidth}%"></div>
              </div>
              <span class="breakdown-val">${formatNum(row.count)}<span>${share}%</span></span>
            </div>
          `;
        }).join("")}</div>`;

    const visibleLimit = showAllParticipants ? stats.participants.length : 8;
    const visibleParticipants = stats.participants.slice(0, visibleLimit);
    const maxMsgs = Math.max(1, stats.participants[0] ? stats.participants[0].count : 1);

    const participantsHtml = stats.participants.length === 0
      ? `<p class="stats-empty">No participant messages found in this chat.</p>`
      : `<div class="participant-list">${visibleParticipants.map((p, idx) => {
          const barWidth = Math.max(4, Math.round((p.count / maxMsgs) * 100));
          const subParts = [];
          if (p.mediaCount > 0) subParts.push(`${formatNum(p.mediaCount)} media`);
          if (p.reactionsGiven > 0) subParts.push(`${formatNum(p.reactionsGiven)} reactions`);
          const subText = subParts.length ? subParts.join(" · ") : "Text messages";
          return `
            <button class="participant-row" type="button" data-sender="${escapeHtml(p.name)}" title="Filter chat by ${escapeHtml(p.name)}">
              <span class="participant-rank">#${idx + 1}</span>
              <span class="participant-info">
                <span class="participant-name" style="color:${senderColor(p.name)}">${escapeHtml(p.name)}</span>
                <span class="participant-sub">${escapeHtml(subText)}</span>
              </span>
              <span class="breakdown-track" aria-hidden="true">
                <span class="breakdown-fill" style="width:${barWidth}%;display:block"></span>
              </span>
              <span class="participant-count">${formatNum(p.count)}<span>${p.pct}%</span></span>
            </button>
          `;
        }).join("")}</div>${stats.participants.length > 8
          ? `<button class="btn btn-ghost btn-sm stats-expand-btn" id="toggleAllParticipantsBtn" type="button">${showAllParticipants ? "Show top 8" : `Show all ${stats.participants.length} participants`}</button>`
          : ""}`;

    statsModalBody.innerHTML = `
      <div class="stats-kpi-strip">
        <div class="stats-kpi">
          <span class="stats-kpi-num">${formatNum(stats.totalMessages)}</span>
          <span class="stats-kpi-label">Total Messages</span>
          <span class="stats-kpi-meta">${stats.systemMessages ? `${formatNum(stats.systemMessages)} system` : "User messages"}</span>
        </div>
        <div class="stats-kpi">
          <span class="stats-kpi-num">${formatNum(stats.media.total)}</span>
          <span class="stats-kpi-label">Media &amp; Files</span>
          <span class="stats-kpi-meta">${formatNum(stats.media.images)} img · ${formatNum(stats.media.videos)} vid · ${formatNum(stats.media.voiceNotes)} audio</span>
        </div>
        <div class="stats-kpi">
          <span class="stats-kpi-num">${formatNum(stats.participants.length)}</span>
          <span class="stats-kpi-label">Participants</span>
          <span class="stats-kpi-meta">${stats.participants[0] ? `Top: ${escapeHtml(stats.participants[0].name)}` : "None"}</span>
        </div>
        <div class="stats-kpi">
          <span class="stats-kpi-num">${formatNum(stats.reactionsCount)}</span>
          <span class="stats-kpi-label">Reactions</span>
          <span class="stats-kpi-meta">On ${formatNum(stats.reactedMessagesCount)} ${stats.reactedMessagesCount === 1 ? "msg" : "msgs"}</span>
        </div>
      </div>

      <section>
        <div class="stats-section-head">
          <h3>Activity Timeline</h3>
          <span class="stats-section-meta">Messages by date</span>
        </div>
        <div id="statsTimelineMount"></div>
      </section>

      <section>
        <div class="stats-section-head">
          <h3>Peak Hours &amp; Daily Activity Heatmap</h3>
          <span class="stats-section-meta">Hourly peaks, daily calendar &amp; weekly rhythm</span>
        </div>
        <div id="statsAnalyticsMount"></div>
      </section>

      <section>
        <div class="stats-section-head">
          <h3>Media Breakdown</h3>
          <span class="stats-section-meta">${formatNum(stats.media.total)} total items</span>
        </div>
        ${mediaHtml}
      </section>

      <section>
        <div class="stats-section-head">
          <h3>Top Active Participants</h3>
          <span class="stats-section-meta">Click a participant to filter chat</span>
        </div>
        ${participantsHtml}
      </section>
    `;

    const timelineMount = $("statsTimelineMount");
    if (timelineMount && window.ChatTimelineChart) {
      window.ChatTimelineChart.mount(timelineMount, {
        data: stats.timeline,
        onSelectDate: (dateStr) => jumpToDate(chat, dateStr)
      });
    }
    const statsAnalyticsMount = $("statsAnalyticsMount");
    if (statsAnalyticsMount && window.ChatTimelineChart && window.ChatTimelineChart.mountAnalytics) {
      window.ChatTimelineChart.mountAnalytics(statsAnalyticsMount, {
        chatId: chat.id,
        records: stats.analyticsRecords,
        participants: stats.participants,
        compact: false,
        onSelectDate: (dateStr) => jumpToDate(chat, dateStr)
      });
    }

    statsModalBody.querySelectorAll(".participant-row").forEach((btn) => {
      btn.onclick = () => {
        const sender = btn.getAttribute("data-sender") || "";
        searchInput.value = "";
        filterSelect.value = "all";
        if (senderFilterSelect) senderFilterSelect.value = sender;
        closeStatsModal();
        renderMessages(chat);
      };
    });

    const expandBtn = $("toggleAllParticipantsBtn");
    if (expandBtn) {
      expandBtn.onclick = () => {
        showAllParticipants = !showAllParticipants;
        renderStatsModal(chat);
      };
    }
    if (opts.preserveScroll) {
      statsModalBody.scrollTop = prevScrollTop;
    }
  }

  let statsUnmountTimer = null;

  function openStatsModal() {
    const chat = chats.find((c) => c.id === activeId);
    if (!chat) return;
    if (statsUnmountTimer) {
      clearTimeout(statsUnmountTimer);
      statsUnmountTimer = null;
    }
    showAllParticipants = false;
    closeDateJumper();
    closeReactionPicker();
    closeMessageMenu();
    closeWordCloudModal();
    closeGalleryModal();
    closeCompareModal();
    closeStarredExportModal();
    closeExportBackupModal();
    statsModal.classList.add("open");
    syncBodyScrollLock();
    renderStatsModal(chat);
    $("statsModalClose").focus();
  }

  function closeStatsModal() {
    statsModal.classList.remove("open");
    syncBodyScrollLock();
    if (statsUnmountTimer) clearTimeout(statsUnmountTimer);
    statsUnmountTimer = setTimeout(() => {
      statsUnmountTimer = null;
      if (!statsModal.classList.contains("open")) {
        unmountStatsTimeline();
      }
    }, 250);
  }

  // Interactive Emoji Reactions Helpers
  function closeReactionPicker() {
    if (openPickerCleanup) {
      openPickerCleanup();
      openPickerCleanup = null;
    }
  }

  function groupReactions(reactions) {
    const groups = new Map();
    for (const r of reactions || []) {
      if (!groups.has(r.emoji)) groups.set(r.emoji, []);
      groups.get(r.emoji).push(r.sender);
    }
    return [...groups.entries()].map(([emoji, users]) => ({ emoji, users, count: users.length }));
  }

  function toggleReaction(chat, msg, emoji, rowEl) {
    const actor = chat.me || "You";
    if (!Array.isArray(msg.reactions)) msg.reactions = [];
    const idx = msg.reactions.findIndex((r) => r.emoji === emoji && r.sender === actor);
    if (idx >= 0) {
      msg.reactions.splice(idx, 1);
    } else {
      msg.reactions.push({ emoji, sender: actor, source: "user" });
      playMessageSound("sent");
    }

    if (rowEl) {
      renderRowReactions(chat, msg, rowEl);
    }
    if (galleryModal && galleryModal.classList.contains("open") && galleryLightboxIdx >= 0) {
      const cur = galleryVisualItems[galleryLightboxIdx];
      if (cur && cur.msgId === msg.id) syncLightboxReactBtn(chat, msg);
    }
    renderSidebarStats(chat);
    if (statsModal.classList.contains("open")) {
      renderStatsModal(chat, { preserveScroll: true });
    }
    if (filterSelect.value === "reactions" && msg.reactions.length === 0) {
      const prevTop = messagesEl.scrollTop;
      renderMessages(chat, { preserveScroll: true, scrollTop: prevTop });
    }
  }

  function renderRowReactions(chat, msg, rowEl) {
    const host = rowEl.querySelector(".bubble-wrap") || rowEl;
    let bar = host.querySelector(".reactions-bar");
    const groups = groupReactions(msg.reactions);
    if (!groups.length) {
      if (bar) bar.remove();
      rowEl.classList.remove("has-reactions");
      return;
    }

    rowEl.classList.add("has-reactions");
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "reactions-bar";
      host.appendChild(bar);
    }
    bar.innerHTML = "";
    const actor = chat.me || "You";

    for (const g of groups) {
      const btn = document.createElement("button");
      btn.type = "button";
      const isMine = g.users.includes(actor);
      btn.className = "reaction-chip" + (isMine ? " reacted" : "");
      btn.title = `${g.users.join(", ")} — click to ${isMine ? "remove" : "add"} ${g.emoji}`;
      btn.setAttribute("aria-pressed", String(isMine));
      btn.innerHTML = `<span>${g.emoji}</span>${g.count > 1 ? `<span class="reaction-chip-count">${g.count}</span>` : ""}`;
      btn.onclick = (e) => {
        e.stopPropagation();
        toggleReaction(chat, msg, g.emoji, rowEl);
      };
      bar.appendChild(btn);
    }
  }

  function openReactionPicker(chat, msg, rowEl, triggerBtn) {
    const alreadyOpenForSame = triggerBtn.classList.contains("open");
    closeMessageMenu();
    closeReactionPicker();
    if (alreadyOpenForSame) return;

    const picker = document.createElement("div");
    picker.className = "reaction-picker";
    picker.setAttribute("role", "menu");
    picker.setAttribute("aria-label", "Toggle emoji reaction");

    const actor = chat.me || "You";
    for (const emoji of QUICK_EMOJIS) {
      const opt = document.createElement("button");
      opt.type = "button";
      const isSelected = (msg.reactions || []).some((r) => r.emoji === emoji && r.sender === actor);
      opt.className = "react-option" + (isSelected ? " selected" : "");
      opt.textContent = emoji;
      opt.title = `${isSelected ? "Remove" : "React with"} ${emoji}`;
      opt.onclick = (e) => {
        e.stopPropagation();
        toggleReaction(chat, msg, emoji, rowEl);
        closeReactionPicker();
      };
      picker.appendChild(opt);
    }

    document.body.appendChild(picker);
    triggerBtn.classList.add("open");

    const rect = triggerBtn.getBoundingClientRect();
    const pRect = picker.getBoundingClientRect();
    let top = rect.top - pRect.height - 8;
    if (top < 64) top = rect.bottom + 8;
    let left = rect.left + rect.width / 2 - pRect.width / 2;
    left = Math.max(10, Math.min(window.innerWidth - pRect.width - 10, left));
    picker.style.top = `${Math.round(top)}px`;
    picker.style.left = `${Math.round(left)}px`;

    const onOutside = (e) => {
      if (!picker.contains(e.target) && e.target !== triggerBtn) closeReactionPicker();
    };
    const onScroll = () => closeReactionPicker();
    setTimeout(() => {
      document.addEventListener("click", onOutside);
      messagesEl.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
    }, 0);

    openPickerCleanup = () => {
      picker.remove();
      triggerBtn.classList.remove("open");
      document.removeEventListener("click", onOutside);
      messagesEl.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }

  // Clipboard & WhatsApp Web Message Context Dropdown Menu (Copy, Download, View, Star, React)
  let openMsgMenuCleanup = null;

  function closeMessageMenu() {
    if (openMsgMenuCleanup) {
      openMsgMenuCleanup();
      openMsgMenuCleanup = null;
    }
  }

  function extractFileExt(name) {
    const raw = String(name || "").trim();
    const dot = raw.lastIndexOf(".");
    if (dot <= 0 || dot === raw.length - 1) return "";
    const ext = raw.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, "");
    return ext ? `.${ext}` : "";
  }

  function extractUrlsFromText(text) {
    const raw = String(text || "");
    const re = /https?:\/\/[^\s<>"']+/gi;
    const found = [];
    let m;
    while ((m = re.exec(raw)) !== null) {
      let url = m[0];
      while (url.length > 0 && /[.,!?;:)\]]$/.test(url)) {
        url = url.slice(0, -1);
      }
      if (url && !found.includes(url)) found.push(url);
    }
    return found;
  }

  async function copyTextToClipboard(text, successMsg = "Copied to clipboard") {
    const val = String(text || "");
    if (!val) {
      showToast("Nothing to copy.", "info");
      return false;
    }
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(val);
        showToast(successMsg, "success");
        return true;
      }
    } catch {
      // Fall through to execCommand fallback for restricted iframe contexts
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = val;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      if (ok) {
        showToast(successMsg, "success");
        return true;
      }
    } catch {
      // Ignore fallback error
    }
    showToast("Copy blocked by browser permissions.", "error");
    return false;
  }

  function openMessageMenu(chat, msg, media, rowEl, triggerBtn) {
    const alreadyOpenForSame = triggerBtn.classList.contains("open");
    closeReactionPicker();
    closeMessageMenu();
    if (alreadyOpenForSame) return;

    const attName = extractAttachmentName(msg.body);
    const cleanText = attName ? stripAttachmentMeta(msg.body) : msg.body;
    const copyPayload = (cleanText || "").trim() || (attName || msg.body || "").trim();
    const urls = extractUrlsFromText(msg.body);
    const isImage = Boolean(media && media.mime.startsWith("image/"));
    const isVideo = Boolean(media && media.mime.startsWith("video/"));
    const isAudio = Boolean(media && media.mime.startsWith("audio/"));
    const docMeta = media && !isImage && !isVideo && !isAudio ? getDocTypeMeta(media.name, media.mime) : null;
    const extBadge = media ? extractFileExt(media.name).replace(/^\./, "").toUpperCase() : "";

    const menu = document.createElement("div");
    menu.className = "msg-context-menu";
    menu.setAttribute("role", "menu");
    menu.setAttribute("aria-label", "Message actions");

    const addBtnItem = (iconSvg, label, onClick, opts = {}) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "msg-menu-item" + (opts.cls ? " " + opts.cls : "");
      btn.setAttribute("role", "menuitem");
      btn.innerHTML = `${iconSvg}<span>${escapeHtml(label)}</span>${opts.hint ? `<span class="msg-menu-hint">${escapeHtml(opts.hint)}</span>` : ""}`;
      btn.onclick = (e) => {
        e.stopPropagation();
        closeMessageMenu();
        onClick();
      };
      menu.appendChild(btn);
    };

    const addLinkDownload = (iconSvg, label, url, filename, hint) => {
      const a = document.createElement("a");
      a.className = "msg-menu-item";
      a.setAttribute("role", "menuitem");
      a.href = url;
      a.download = filename;
      a.innerHTML = `${iconSvg}<span>${escapeHtml(label)}</span>${hint ? `<span class="msg-menu-hint">${escapeHtml(hint)}</span>` : ""}`;
      a.onclick = (e) => {
        e.stopPropagation();
        closeMessageMenu();
        showToast(`Downloading ${filename}`, "success");
      };
      menu.appendChild(a);
    };

    const copyIcon = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
    const dlIcon = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;
    const viewIcon = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`;
    const linkIcon = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`;
    const micIcon = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>`;

    // WhatsApp-authentic quick emoji reaction bar right at the top of the message dropdown
    const reactBar = document.createElement("div");
    reactBar.className = "msg-menu-react-bar";
    reactBar.setAttribute("role", "group");
    reactBar.setAttribute("aria-label", "Quick emoji reactions");
    const actor = chat.me || "You";
    for (const emoji of QUICK_EMOJIS) {
      const rBtn = document.createElement("button");
      rBtn.type = "button";
      const isSelected = (msg.reactions || []).some((r) => r.emoji === emoji && r.sender === actor);
      rBtn.className = "msg-menu-react-btn" + (isSelected ? " selected" : "");
      rBtn.textContent = emoji;
      rBtn.title = `${isSelected ? "Remove" : "React with"} ${emoji}`;
      rBtn.setAttribute("aria-pressed", String(isSelected));
      rBtn.onclick = (e) => {
        e.stopPropagation();
        if (!showReactions) {
          showReactions = true;
          safeSetStorage("wa_viewer_show_reactions", "true");
          syncReactionsToggleUI();
        }
        toggleReaction(chat, msg, emoji, rowEl);
        closeMessageMenu();
      };
      reactBar.appendChild(rBtn);
    }
    menu.appendChild(reactBar);

    const reactSep = document.createElement("div");
    reactSep.className = "msg-menu-sep";
    menu.appendChild(reactSep);

    addBtnItem(
      createStarSvg(15, Boolean(msg.starred)),
      msg.starred ? "Unstar message" : "Star message",
      () => toggleMessageStar(chat, msg, rowEl),
      { cls: msg.starred ? "starred" : "" }
    );

    if (copyPayload) {
      addBtnItem(copyIcon, cleanText ? "Copy message" : "Copy file name", () => {
        copyTextToClipboard(copyPayload, cleanText ? "Message copied to clipboard" : "File name copied");
      });
    }

    if (urls.length > 0) {
      addBtnItem(linkIcon, "Copy link", () => {
        copyTextToClipboard(urls[0], "Link copied to clipboard");
      });
    }

    if (media && media.url) {
      addLinkDownload(dlIcon, "Download", media.url, media.name, extBadge || formatBytes(media.size));
    }

    if (media && media.url && (isImage || isVideo)) {
      addBtnItem(viewIcon, "Open in viewer", () => {
        openGalleryModal({ startMediaName: media.name, startMsgId: msg.id, fromChat: true });
      });
    } else if (media && media.url && docMeta && docMeta.canPreview) {
      addBtnItem(viewIcon, "Preview document", () => {
        openModal(`<iframe src="${media.url}" title="${escapeHtml(media.name)}"></iframe>`);
      });
    } else if (media && media.url && isAudio) {
      addBtnItem(micIcon, "Play in Voice Playlist", () => {
        setSidebarMode("voice");
        if (window.innerWidth <= 780) setMobileSidebarOpen(true);
        const tIdx = voiceTracks.findIndex((t) => t.msgId === msg.id || t.name.toLowerCase() === media.name.toLowerCase());
        if (tIdx >= 0) playVoiceTrack(tIdx, true);
      });
    }

    document.body.appendChild(menu);
    if (triggerBtn) triggerBtn.classList.add("open");

    const anchorEl = triggerBtn || (rowEl && rowEl.querySelector(".bubble")) || rowEl;
    const rect = anchorEl.getBoundingClientRect();
    const mRect = menu.getBoundingClientRect();
    let openedAbove = false;
    let top = rect.bottom + 6;
    if (top + mRect.height > window.innerHeight - 12) {
      top = Math.max(12, rect.top - mRect.height - 6);
      openedAbove = true;
    }
    let left = rect.right - mRect.width;
    if (left < 10) left = Math.min(window.innerWidth - mRect.width - 10, rect.left);
    left = Math.max(10, Math.min(window.innerWidth - mRect.width - 10, left));
    menu.style.transformOrigin = openedAbove ? "bottom right" : "top right";
    menu.style.top = `${Math.round(top)}px`;
    menu.style.left = `${Math.round(left)}px`;

    const onOutside = (e) => {
      if (!menu.contains(e.target) && (!triggerBtn || !triggerBtn.contains(e.target))) closeMessageMenu();
    };
    const onScroll = () => closeMessageMenu();
    setTimeout(() => {
      document.addEventListener("click", onOutside);
      messagesEl.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
    }, 0);

    openMsgMenuCleanup = () => {
      menu.remove();
      if (triggerBtn) triggerBtn.classList.remove("open");
      document.removeEventListener("click", onOutside);
      messagesEl.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }

  // Message Bookmarking / Starred Messages System (persisted locally per chat)
  const STARRED_STORAGE_KEY = "wa_viewer_starred_v1";

  function loadStarredStore() {
    try {
      const parsed = JSON.parse(safeGetStorage(STARRED_STORAGE_KEY, "{}"));
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveStarredStore(store) {
    safeSetStorage(STARRED_STORAGE_KEY, JSON.stringify(store));
  }

  function chatStarKey(chat) {
    return `${chat.isDemo ? "demo" : "chat"}:${String(chat.name || "").trim().toLowerCase()}`;
  }

  function applySavedStars(chat, opts = {}) {
    if (!chat) return;
    const store = loadStarredStore();
    const key = chatStarKey(chat);
    const saved = Array.isArray(store[key]) ? store[key] : null;
    if (saved) {
      const sigSet = new Set(saved);
      for (const m of chat.messages) {
        if (!m.system && sigSet.has(messageSignature(m))) {
          m.starred = true;
        }
      }
      return;
    }
    if (opts.defaultDemoStars) {
      for (const m of chat.messages) {
        if (!m.system && (m.body.includes("Sprint4-Report.pdf") || m.body.includes("Zero uploads — 100% client-side"))) {
          m.starred = true;
        }
      }
    }
  }

  function persistChatStars(chat) {
    if (!chat) return;
    const store = loadStarredStore();
    const key = chatStarKey(chat);
    store[key] = chat.messages
      .filter((m) => !m.system && m.starred)
      .map((m) => messageSignature(m));
    saveStarredStore(store);
  }

  function syncStarredFilterUI(chat) {
    const count = chat ? chat.messages.filter((m) => !m.system && m.starred).length : 0;
    const isStarredFilter = Boolean(filterSelect && filterSelect.value === "starred");
    if (starredCountBadge) {
      starredCountBadge.textContent = String(count);
      starredCountBadge.hidden = count === 0;
    }
    if (starredFilterBtn) {
      starredFilterBtn.classList.toggle("active", isStarredFilter);
      starredFilterBtn.setAttribute("aria-pressed", String(isStarredFilter));
    }
  }

  function createStarSvg(size, filled) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
  }

  function updateRowStarUI(rowEl, msg) {
    if (!rowEl) return;
    const timeMeta = rowEl.querySelector(".time-meta");
    if (timeMeta) {
      let icon = timeMeta.querySelector(".msg-star-icon");
      if (msg.starred && !icon) {
        icon = document.createElement("span");
        icon.className = "msg-star-icon";
        icon.title = "Starred message";
        icon.innerHTML = createStarSvg(10, true);
        timeMeta.prepend(icon);
      } else if (!msg.starred && icon) {
        icon.remove();
      }
    }
  }

  function syncLightboxStarBtn(msg) {
    if (!lightboxStarBtn) return;
    const active = Boolean(msg && msg.starred);
    lightboxStarBtn.classList.toggle("active", active);
    lightboxStarBtn.setAttribute("aria-pressed", String(active));
    lightboxStarBtn.title = active ? "Unstar message" : "Star message";
    lightboxStarBtn.innerHTML = createStarSvg(18, active);
  }

  function toggleMessageStar(chat, msg, rowEl) {
    if (!chat || !msg || msg.system) return;
    msg.starred = !msg.starred;
    if (msg.starred) playMessageSound("sent");
    persistChatStars(chat);

    const targetRow = rowEl || messagesEl.querySelector(`.row[data-msg-id="${CSS.escape(msg.id)}"]`);
    if (targetRow) updateRowStarUI(targetRow, msg);

    if (galleryModal && galleryModal.classList.contains("open") && galleryLightboxIdx >= 0) {
      const cur = galleryVisualItems[galleryLightboxIdx];
      if (cur && cur.msgId === msg.id) syncLightboxStarBtn(msg);
    }

    syncStarredFilterUI(chat);
    if (starredExportModal && starredExportModal.classList.contains("open")) {
      renderStarredExportModal(chat);
    }
    if (filterSelect.value === "starred" && !msg.starred) {
      const prevTop = messagesEl.scrollTop;
      renderMessages(chat, { preserveScroll: true, scrollTop: prevTop });
    }
  }

  function removeChat(chatId) {
    closeTagPicker();
    const idx = chats.findIndex((c) => c.id === chatId);
    if (idx < 0) return;
    if (activeId === chatId) {
      resetVoicePlayer();
      closeGalleryModal();
      closeStarredExportModal();
      closeExportBackupModal();
    }
    const prevOrder = getOrderedChats(chats).ordered;
    const visualIdx = prevOrder.findIndex((c) => c.id === chatId);
    const [removed] = chats.splice(idx, 1);
    if (removed && removed.mediaMap) {
      for (const item of removed.mediaMap.values()) {
        if (item && item.url) URL.revokeObjectURL(item.url);
      }
    }
    if (activeId === chatId) {
      const nextOrder = getOrderedChats(chats).ordered;
      const fallback = nextOrder[visualIdx] || nextOrder[visualIdx - 1] || nextOrder[0] || null;
      activeId = fallback ? fallback.id : null;
      searchInput.value = "";
      filterSelect.value = "all";
      if (senderFilterSelect) senderFilterSelect.value = "";
    }
    renderSidebar();
    renderChat();
    if (compareModal && compareModal.classList.contains("open")) {
      renderCompareModal();
    }
    showToast(`Closed "${removed.name}"`, "info");
  }

  function messageSignature(m) {
    return `${m.date || ""}|${m.time || ""}|${m.sender || ""}|${m.body || ""}`;
  }

  function mergeUpdatedChat(existing, parsed, mediaMap) {
    const prevUserMsgs = existing.messages.filter((m) => !m.system).length;
    const userReactionsBySig = new Map();
    const starredSigs = new Set();
    for (const m of existing.messages) {
      const sig = messageSignature(m);
      const userReacts = (m.reactions || []).filter((r) => r.source === "user");
      if (userReacts.length > 0) {
        userReactionsBySig.set(sig, userReacts);
      }
      if (m.starred) starredSigs.add(sig);
    }
    for (const m of parsed.msgs) {
      const sig = messageSignature(m);
      const saved = userReactionsBySig.get(sig);
      if (saved) {
        if (!Array.isArray(m.reactions)) m.reactions = [];
        for (const r of saved) {
          if (!m.reactions.some((x) => x.emoji === r.emoji && x.sender === r.sender)) {
            m.reactions.push(r);
          }
        }
      }
      if (starredSigs.has(sig)) m.starred = true;
    }
    if (existing.mediaMap) {
      for (const item of existing.mediaMap.values()) {
        if (item && item.url) URL.revokeObjectURL(item.url);
      }
    }
    existing.messages = parsed.msgs;
    existing.senders = parsed.senders;
    if (!parsed.senders.includes(existing.me)) {
      existing.me = parsed.senders[0] || "";
    }
    existing.mediaMap = mediaMap;
    existing.mediaLowerMap = buildMediaLowerMap(mediaMap);
    applySavedStars(existing);
    const newUserMsgs = parsed.msgs.filter((m) => !m.system).length;
    return Math.max(0, newUserMsgs - prevUserMsgs);
  }

  async function handleFiles(fileList) {
    let loadedCount = 0;
    let updatedInfo = null;
    const prevActiveId = activeId;
    const prevScrollTop = messagesEl.scrollTop;
    const wasPinned = isPinnedToBottom;
    const dzSpan = dropZone ? dropZone.querySelector("span") : null;
    const prevDzText = dzSpan ? dzSpan.textContent : "";

    if (dropZone) dropZone.classList.add("loading");
    if (dzSpan) dzSpan.textContent = "Extracting backup locally…";

    try {
      for (const file of fileList) {
        const lower = file.name.toLowerCase();
        try {
          let parsed = null;
          let mediaMap = null;
          let chatName = "";

          if (lower.endsWith(".zip")) {
            const buf = await file.arrayBuffer();
            const zipFiles = await readZip(buf);
            let chatEntry = null;
            for (const [k, v] of zipFiles.entries()) {
              if (k.toLowerCase().endsWith(".txt") && (!chatEntry || /_chat\.txt$|whatsapp chat/i.test(k))) {
                chatEntry = { name: k, bytes: v };
              }
            }
            if (!chatEntry) {
              showToast(`No exported chat .txt found inside ${file.name}`, "error");
              continue;
            }
            const text = new TextDecoder("utf-8").decode(chatEntry.bytes);
            parsed = parseWhatsAppText(text);
            if (parsed.msgs.length === 0) {
              showToast(`No recognizable WhatsApp messages found in ${file.name}`, "error");
              continue;
            }
            mediaMap = new Map();
            for (const [k, v] of zipFiles.entries()) {
              if (k === chatEntry.name) continue;
              const base = k.split("/").pop();
              if (!base) continue;
              const mime = guessMime(base);
              if (mediaMap.has(base)) {
                const prev = mediaMap.get(base);
                if (prev && prev.url) URL.revokeObjectURL(prev.url);
              }
              const blob = new Blob([v], { type: mime });
              mediaMap.set(base, { url: URL.createObjectURL(blob), blob, size: v.length, mime, name: base });
            }
            chatName = file.name.replace(/\.zip$/i, "").replace(/^WhatsApp Chat with\s+/i, "");
          } else if (lower.endsWith(".txt")) {
            const text = await file.text();
            parsed = parseWhatsAppText(text);
            if (parsed.msgs.length === 0) {
              showToast(`No recognizable WhatsApp messages found in ${file.name}`, "error");
              continue;
            }
            mediaMap = new Map();
            chatName = file.name.replace(/\.txt$/i, "").replace(/^WhatsApp Chat with\s+/i, "");
          } else {
            showToast(`Unsupported file "${file.name}". Please select a .zip or .txt export.`, "error");
            continue;
          }

          const existing = chats.find((c) => !c.isDemo && c.name.toLowerCase() === chatName.toLowerCase());
          if (existing) {
            const isSameActive = existing.id === prevActiveId;
            if (isSameActive) resetVoicePlayer();
            const delta = mergeUpdatedChat(existing, parsed, mediaMap);
            if (delta > 0) {
              if (isSameActive && (!autoScrollEnabled || !wasPinned)) {
                existing.unreadCount = (existing.unreadCount || 0) + delta;
                updatedInfo = { chat: existing, delta, preserveReadingPos: true };
              } else if (!autoScrollEnabled) {
                existing.unreadCount = (existing.unreadCount || 0) + delta;
                updatedInfo = { chat: existing, delta, preserveReadingPos: false };
              } else {
                existing.unreadCount = 0;
                updatedInfo = { chat: existing, delta, preserveReadingPos: false };
              }
            } else {
              updatedInfo = { chat: existing, delta: 0, preserveReadingPos: isSameActive && !wasPinned };
            }
            activeId = existing.id;
            loadedCount++;
          } else {
            const id = "c_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
            const newChat = {
              id,
              name: chatName,
              messages: parsed.msgs,
              senders: parsed.senders,
              me: parsed.senders[0] || "",
              mediaMap,
              mediaLowerMap: buildMediaLowerMap(mediaMap),
              unreadCount: 0
            };
            applySavedStars(newChat);
            applySavedTags(newChat);
            applySavedPin(newChat);
            chats.push(newChat);
            activeId = id;
            updatedInfo = null;
            loadedCount++;
          }
        } catch (err) {
          showToast(`Could not open ${file.name}: ${err.message || "Parse error"}`, "error");
        }
      }
    } finally {
      if (dropZone) dropZone.classList.remove("loading");
      if (dzSpan) dzSpan.textContent = prevDzText || "Load one or more exported chats";
    }

    if (loadedCount > 0) {
      const newlyActive = chats.find((c) => c.id === activeId);
      if (activeTagFilter !== "all" && newlyActive && !(Array.isArray(newlyActive.tags) && newlyActive.tags.includes(activeTagFilter))) {
        activeTagFilter = "all";
      }
      setMobileSidebarOpen(false);
      searchInput.value = "";
      filterSelect.value = "all";
      if (senderFilterSelect) senderFilterSelect.value = "";
      renderSidebar();
      if (updatedInfo && updatedInfo.preserveReadingPos) {
        renderChat({ preserveScroll: true, scrollTop: prevScrollTop });
      } else {
        renderChat({ isNewLoad: true });
      }
      if (compareModal && compareModal.classList.contains("open")) {
        if (chats.length >= 2 && activeId && compareIdA && compareIdA !== activeId) {
          compareIdB = activeId;
        }
        renderCompareModal();
      }
      if (updatedInfo && updatedInfo.delta > 0) {
        playLatestMessageDirectionSound(newlyActive);
        showToast(
          `Updated "${updatedInfo.chat.name}" (+${formatNum(updatedInfo.delta)} new ${updatedInfo.delta === 1 ? "message" : "messages"})`,
          "success"
        );
      } else {
        if (newlyActive) playLatestMessageDirectionSound(newlyActive);
        showToast(`Loaded ${loadedCount} ${loadedCount === 1 ? "chat backup" : "chat backups"} locally`, "success");
      }
    }
  }

  function synthesizeDemoWav(notes, sampleRate = 8000) {
    const totalSec = notes.reduce((acc, n) => acc + n.dur, 0);
    const numSamples = Math.floor(sampleRate * totalSec);
    const wavBuf = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(wavBuf);
    const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
    writeStr(0, "RIFF");
    view.setUint32(4, 36 + numSamples * 2, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, numSamples * 2, true);
    let cursor = 0;
    for (const note of notes) {
      const count = Math.floor(sampleRate * note.dur);
      for (let i = 0; i < count && cursor < numSamples; i++, cursor++) {
        const t = i / sampleRate;
        const attack = Math.min(1, t / 0.035);
        const release = Math.max(0, 1 - t / note.dur);
        const env = Math.sin(attack * Math.PI / 2) * release;
        const val = note.freq > 0 ? Math.sin(2 * Math.PI * note.freq * t) * 0.24 * env : 0;
        view.setInt16(44 + cursor * 2, Math.round(val * 32767), true);
      }
    }
    return new Blob([wavBuf], { type: "audio/wav" });
  }

  // Generate local in-memory sample media blobs for the demo chat (zero network requests)
  function createDemoMediaMap() {
    const mediaMap = new Map();

    const addSvg = (name, svg) => {
      const blob = new Blob([svg], { type: "image/svg+xml" });
      mediaMap.set(name, {
        url: URL.createObjectURL(blob),
        blob,
        size: blob.size,
        mime: "image/svg+xml",
        name
      });
    };

    addSvg("IMG-20261214-WA0001.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
      <rect width="640" height="400" fill="#0b141a"/>
      <rect x="28" y="28" width="584" height="344" rx="14" fill="#111b21" stroke="#2a3942"/>
      <text x="56" y="76" fill="#e9edef" font-family="system-ui,sans-serif" font-size="22" font-weight="700">Launch Checklist — Sprint 4</text>
      <text x="56" y="104" fill="#8696a0" font-family="system-ui,sans-serif" font-size="14">Offline ZIP extraction · Media gallery · Voice playlist</text>
      <rect x="56" y="138" width="490" height="16" rx="8" fill="#202c33"/>
      <rect x="56" y="138" width="430" height="16" rx="8" fill="#00a884"/>
      <text x="56" y="184" fill="#e9edef" font-family="system-ui,sans-serif" font-size="14">Parser coverage: 96% across Android &amp; iOS backups</text>
      <rect x="56" y="206" width="490" height="16" rx="8" fill="#202c33"/>
      <rect x="56" y="206" width="472" height="16" rx="8" fill="#53bdeb"/>
      <text x="56" y="252" fill="#e9edef" font-family="system-ui,sans-serif" font-size="14">Zero-upload browser privacy verified in offline mode</text>
      <text x="56" y="330" fill="#00a884" font-family="system-ui,sans-serif" font-size="13" font-weight="600">IMG-20261214-WA0001.svg · Sprint 4 Snapshot</text>
    </svg>`);

    addSvg("IMG-20261214-WA0002.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
      <rect width="640" height="400" fill="#101a21"/>
      <rect x="28" y="28" width="584" height="344" rx="14" fill="#18252d" stroke="#2a3942"/>
      <text x="56" y="74" fill="#e9edef" font-family="system-ui,sans-serif" font-size="21" font-weight="700">Media Gallery &amp; Lightbox Spec</text>
      <text x="56" y="100" fill="#8696a0" font-family="system-ui,sans-serif" font-size="13.5">Grid browse · Filmstrip scrub · Keyboard arrow navigation</text>
      <rect x="56" y="128" width="162" height="114" rx="10" fill="#0f2f2b" stroke="#00a884"/>
      <rect x="236" y="128" width="162" height="114" rx="10" fill="#162938" stroke="#53bdeb"/>
      <rect x="416" y="128" width="162" height="114" rx="10" fill="#25213a" stroke="#a695e7"/>
      <circle cx="137" cy="185" r="22" fill="#00a884" opacity="0.28"/>
      <polygon points="310,168 340,185 310,202" fill="#53bdeb"/>
      <rect x="462" y="168" width="70" height="34" rx="6" fill="#a695e7" opacity="0.35"/>
      <rect x="56" y="266" width="522" height="32" rx="8" fill="#0b141a"/>
      <text x="72" y="287" fill="#8696a0" font-family="system-ui,sans-serif" font-size="12.5">All · Photos · Videos · Sender filter · Jump to message</text>
      <text x="56" y="340" fill="#53bdeb" font-family="system-ui,sans-serif" font-size="13" font-weight="600">IMG-20261214-WA0002.svg · UI Wireframe</text>
    </svg>`);

    addSvg("IMG-20261214-WA0004.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
      <rect width="640" height="400" fill="#0d161c"/>
      <rect x="28" y="28" width="584" height="344" rx="14" fill="#142028" stroke="#2a3942"/>
      <text x="56" y="74" fill="#e9edef" font-family="system-ui,sans-serif" font-size="21" font-weight="700">Weekly Activity Benchmark</text>
      <text x="56" y="100" fill="#8696a0" font-family="system-ui,sans-serif" font-size="13.5">Client-side parsing speed &amp; memory telemetry</text>
      <rect x="70" y="220" width="58" height="72" rx="6" fill="#00a884" opacity="0.65"/>
      <rect x="150" y="182" width="58" height="110" rx="6" fill="#00a884" opacity="0.8"/>
      <rect x="230" y="156" width="58" height="136" rx="6" fill="#00a884"/>
      <rect x="310" y="196" width="58" height="96" rx="6" fill="#53bdeb" opacity="0.85"/>
      <rect x="390" y="138" width="58" height="154" rx="6" fill="#00a884"/>
      <rect x="470" y="168" width="58" height="124" rx="6" fill="#e5a04d" opacity="0.85"/>
      <line x1="56" y1="292" x2="564" y2="292" stroke="#2a3942" stroke-width="2"/>
      <text x="56" y="340" fill="#e5a04d" font-family="system-ui,sans-serif" font-size="13" font-weight="600">IMG-20261214-WA0004.svg · Benchmark Chart</text>
    </svg>`);

    const addAudio = (name, notes) => {
      const blob = synthesizeDemoWav(notes);
      mediaMap.set(name, {
        url: URL.createObjectURL(blob),
        blob,
        size: blob.size,
        mime: "audio/wav",
        name
      });
    };

    addAudio("PTT-20261213-WA0001.wav", [
      { freq: 392.0, dur: 0.32 },
      { freq: 493.88, dur: 0.32 },
      { freq: 587.33, dur: 0.48 }
    ]);
    addAudio("PTT-20261214-WA0003.wav", [
      { freq: 440.0, dur: 0.36 },
      { freq: 554.37, dur: 0.36 },
      { freq: 659.25, dur: 0.42 },
      { freq: 880.0, dur: 0.44 }
    ]);
    addAudio("PTT-20261214-WA0006.wav", [
      { freq: 523.25, dur: 0.3 },
      { freq: 659.25, dur: 0.3 },
      { freq: 783.99, dur: 0.35 },
      { freq: 1046.5, dur: 0.5 }
    ]);

    const docText = "WhatsApp Chat Viewer — Release Checklist\n\n1. Local ZIP & TXT parsing via DecompressionStream\n2. Photo & Video Grid Gallery + WhatsApp Web Lightbox (Zoom, Rotate, Pan, Star, React)\n3. Dedicated Voice Note Playlist sidebar with continuous playback & ZIP export\n4. Summary statistics panel, activity timeline & word cloud\n5. Parsed & interactive emoji reaction tags + Starred message bookmarking\n6. Standardized WhatsApp .txt, JSON, CSV, and PDF report export\n";
    const docBlob = new Blob([docText], { type: "text/plain" });
    mediaMap.set("Release-Notes.txt", {
      url: URL.createObjectURL(docBlob),
      blob: docBlob,
      size: docBlob.size,
      mime: "text/plain",
      name: "Release-Notes.txt"
    });

    const pdfBlob = createMinimalPdfBlob("Sprint 4 Release Report", [
      "WhatsApp Chat Viewer - Offline Backup Report",
      "Status: Verified 100% client-side in browser",
      "Features: Starred messages, WhatsApp .txt export,",
      "WhatsApp Web document badges (PDF, Word, Excel),",
      "and zoomable media viewer with rotate & pan."
    ]);
    mediaMap.set("Sprint4-Report.pdf", {
      url: URL.createObjectURL(pdfBlob),
      blob: pdfBlob,
      size: pdfBlob.size,
      mime: "application/pdf",
      name: "Sprint4-Report.pdf"
    });

    const docxText = "Project Brief — Sprint 4 Offline Chat Viewer\n\nDeliverables:\n- Authentic WhatsApp Web document cards (PDF, Word, Excel, PowerPoint)\n- Starred messages bookmarking & quick filter\n- Standardized WhatsApp .txt round-trip export\n- WhatsApp Web media viewer with zoom, pan, rotate, star, and reactions\n";
    const docxBlob = new Blob([docxText], {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    });
    mediaMap.set("Project-Brief.docx", {
      url: URL.createObjectURL(docxBlob),
      blob: docxBlob,
      size: docxBlob.size,
      mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      name: "Project-Brief.docx"
    });

    return mediaMap;
  }

  function createMinimalPdfBlob(title, lines) {
    const esc = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
    const textCmds = [
      "BT",
      "/F1 16 Tf",
      "50 740 Td",
      `(${esc(title)}) Tj`,
      "/F1 11 Tf",
      "0 -28 Td",
      ...lines.map((line, i) => `${i === 0 ? "" : "0 -18 Td "}(${esc(line)}) Tj`),
      "ET"
    ].join("\n");

    const encoder = new TextEncoder();
    const header = "%PDF-1.4\n";
    const objects = [
      "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
      "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
      "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n",
      "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
      `5 0 obj\n<< /Length ${encoder.encode(textCmds).length} >>\nstream\n${textCmds}\nendstream\nendobj\n`
    ];

    let body = header;
    const offsets = [0];
    for (const obj of objects) {
      offsets.push(encoder.encode(body).length);
      body += obj;
    }
    const xrefPos = encoder.encode(body).length;
    let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i < offsets.length; i++) {
      xref += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
    }
    const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
    return new Blob([body + xref + trailer], { type: "application/pdf" });
  }

  function loadDemoChat() {
    const existingDemo = chats.find((c) => c.isDemo);
    if (existingDemo) {
      if (activeId !== existingDemo.id) {
        resetVoicePlayer();
        closeGalleryModal();
      }
      activeId = existingDemo.id;
      searchInput.value = "";
      filterSelect.value = "all";
      if (senderFilterSelect) senderFilterSelect.value = "";
      renderSidebar();
      renderChat();
      return;
    }

    const sample = [
      "09/12/2026, 10:05 - Messages and calls are end-to-end encrypted. No one outside of this chat, not even WhatsApp, can read or listen to them.",
      "09/12/2026, 10:06 - Aarav: Kicking off Sprint 4 prep! Let's collect all exported backup files in one place.",
      "09/12/2026, 10:09 - You: Sounds good. I'll verify both Android and iOS ZIP backup exports locally in the browser.",
      "09/12/2026, 10:14 - Maya: Count me in — I'll review dark theme and light theme contrast across every panel.",
      "10/12/2026, 11:20 - Maya: Tested a 45 MB backup archive in Chrome. DecompressionStream parsed the backup in under a second.",
      "10/12/2026, 11:22 - Aarav: Reacted 🔥 to \"DecompressionStream parsed\"",
      "10/12/2026, 11:24 - Rohan: Nice! Did OPUS voice notes and audio clips play smoothly offline?",
      "10/12/2026, 11:26 - Maya: Yep, inline audio controls and the continuous voice note playlist work smoothly.",
      "10/12/2026, 11:30 - You: Let's also verify search highlighting and filter speed on large backup exports.",
      "10/12/2026, 11:35 - Aarav: Logged and verified across all test archives.",
      "11/12/2026, 14:40 - Rohan: Quick update: PDF preview modal handles multi-page receipts and documents cleanly.",
      "11/12/2026, 14:42 - Rohan: Sprint4-Report.pdf (file attached)\nUpdated PDF release summary for review.",
      "11/12/2026, 14:44 - You: Awesome, zero uploads confirmed in the browser network panel — complete offline privacy.",
      "12/12/2026, 16:05 - Aarav: Started working on emoji reaction parsing for Android and iOS chat exports.",
      "12/12/2026, 16:08 - Maya: Make sure reaction tags can also be toggled cleanly inside the chat view.",
      "12/12/2026, 16:10 - Maya: IMG-20261214-WA0002.svg (file attached)\nDrafting the Photo & Video Grid Gallery + Lightbox layout.",
      "12/12/2026, 16:12 - You: Good call — adding a per-message emoji picker plus a global Reactions toggle.",
      "12/12/2026, 16:15 - Rohan: And a summary stats modal with media breakdown, word cloud, and activity timeline!",
      "12/12/2026, 16:17 - You: Reacted 👍 to \"summary stats modal\"",
      "13/12/2026, 18:10 - Maya: Recorded a quick status voice note before wrapping today's design pass.",
      "13/12/2026, 18:11 - Maya: PTT-20261213-WA0001.wav (file attached)",
      "13/12/2026, 18:12 - Aarav: Hey team! Did you export the project backup ZIP with media?",
      "13/12/2026, 18:13 - Maya: Yes! Dropping the sprint snapshot here so everyone can verify offline.",
      "13/12/2026, 18:14 - Maya: IMG-20261214-WA0001.svg (file attached)\nHere is the Sprint 4 checklist progress.",
      "13/12/2026, 18:15 - Aarav: Reacted 🔥 to \"IMG-20261214-WA0001.svg\"",
      "13/12/2026, 18:15 - You: Reacted 👍 to \"IMG-20261214-WA0001.svg\"",
      "13/12/2026, 18:16 - Rohan: Looks super clean! I recorded a quick voice note summarizing the deployment steps.",
      "13/12/2026, 18:17 - Rohan: PTT-20261214-WA0003.wav (file attached)",
      "13/12/2026, 18:18 - Maya: Reacted ❤️ to a voice message",
      "14/12/2026, 09:12 - Aarav: IMG-20261214-WA0004.svg (file attached)\nWeekly activity benchmark across our sample archives.",
      "14/12/2026, 09:14 - Maya: Project-Brief.docx (file attached)\nWord brief with viewer shortcuts and checklist.",
      "14/12/2026, 09:16 - Aarav: Also attached the walkthrough video clip from QA.",
      "14/12/2026, 09:16 - Aarav: VID-20261214-WA0005.mp4 (file attached)\nDemo recording of mobile filter view",
      "14/12/2026, 09:17 - You: Yes, exported with media! You can browse everything in the Media Gallery or listen to voice notes back-to-back.",
      "14/12/2026, 09:18 - Aarav: PTT-20261214-WA0006.wav (file attached)",
      "14/12/2026, 09:18 - Aarav: Nice! Can we also export structured JSON or standardized WhatsApp .txt backups?",
      "14/12/2026, 09:19 - You: Zero uploads — 100% client-side in your browser, including JSON & WhatsApp .txt export and word cloud analysis. Check https://github.com/oathanrex/whatsapp-chat-viewer",
      "14/12/2026, 09:20 - Maya: Reacted 👏 to \"Zero uploads — 100% client-side\"",
      "14/12/2026, 09:20 - Rohan: Reacted 👍 to \"Zero uploads — 100% client-side\"",
      "14/12/2026, 09:21 - You: Release-Notes.txt (file attached)\nFull checklist for today's review."
    ].join("\n");
    const parsed = parseWhatsAppText(sample);
    const id = "demo_" + Date.now();
    const mediaMap = createDemoMediaMap();
    const demoChat = {
      id,
      isDemo: true,
      name: "Sample Demo Chat",
      messages: parsed.msgs,
      senders: parsed.senders,
      me: "You",
      mediaMap,
      mediaLowerMap: buildMediaLowerMap(mediaMap),
      unreadCount: 0
    };
    applySavedStars(demoChat, { defaultDemoStars: true });
    applySavedTags(demoChat, { defaultTags: ["work"] });
    applySavedPin(demoChat);
    chats.push(demoChat);
    activeId = id;
    searchInput.value = "";
    filterSelect.value = "all";
    if (senderFilterSelect) senderFilterSelect.value = "";
    setMobileSidebarOpen(false);
    renderSidebar();
    renderChat({ isNewLoad: true });
    playLatestMessageDirectionSound(demoChat);
  }

  function renderSidebarTagBar() {
    if (!sidebarTagFilterBar) return;
    if (chats.length === 0) {
      sidebarTagFilterBar.hidden = true;
      sidebarTagFilterBar.innerHTML = "";
      activeTagFilter = "all";
      return;
    }
    sidebarTagFilterBar.hidden = false;
    sidebarTagFilterBar.innerHTML = "";

    const makePill = (id, label, color, count) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sidebar-tag-pill" + (activeTagFilter === id ? " active" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(activeTagFilter === id));
      if (color) btn.style.setProperty("--tag-color", color);
      btn.innerHTML = `${color ? `<span class="sidebar-tag-dot" style="--tag-color:${color}"></span>` : ""}<span class="sidebar-tag-label">${escapeHtml(label)}</span><span class="sidebar-tag-count">${count}</span>`;
      btn.onclick = () => {
        activeTagFilter = id;
        renderSidebar();
      };
      return btn;
    };

    sidebarTagFilterBar.appendChild(makePill("all", "All", "", chats.length));
    for (const tag of CHAT_TAGS) {
      const cnt = chats.filter((c) => Array.isArray(c.tags) && c.tags.includes(tag.id)).length;
      sidebarTagFilterBar.appendChild(makePill(tag.id, tag.label, tag.color, cnt));
    }
  }

  function renderSidebar() {
    if (sidebarChatsCount) sidebarChatsCount.textContent = String(chats.length);
    if (sidebarArchiveBar) {
      const hasChats = chats.length > 0;
      sidebarArchiveBar.hidden = !hasChats;
      if (hasChats && sidebarArchiveMeta) {
        const totalFiles = chats.reduce((acc, c) => acc + (c.mediaMap ? c.mediaMap.size : 0), 0);
        sidebarArchiveMeta.textContent = `${chats.length} ${chats.length === 1 ? "chat" : "chats"} · ${formatNum(totalFiles)} ${totalFiles === 1 ? "file" : "files"}`;
      }
      if (exportAllZipBtn && !isExportingAllZip) {
        exportAllZipBtn.disabled = !hasChats;
      }
    }
    renderSidebarTagBar();

    chatList.innerHTML = "";
    const filteredChats = activeTagFilter === "all"
      ? chats
      : chats.filter((c) => Array.isArray(c.tags) && c.tags.includes(activeTagFilter));

    if (chats.length > 0 && filteredChats.length === 0) {
      const tagDef = CHAT_TAG_MAP.get(activeTagFilter);
      const emptyEl = document.createElement("div");
      emptyEl.className = "voice-empty";
      emptyEl.innerHTML = `
        <strong>No "${escapeHtml(tagDef ? tagDef.label : activeTagFilter)}" chats yet</strong>
        <span>Tap the tag icon on any chat to organize backups by Family, Work, Friends, Personal, or Important.</span>
      `;
      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "btn btn-ghost btn-sm";
      resetBtn.style.marginTop = "8px";
      resetBtn.textContent = "Show all chats";
      resetBtn.onclick = () => {
        activeTagFilter = "all";
        renderSidebar();
      };
      emptyEl.appendChild(resetBtn);
      chatList.appendChild(emptyEl);
      return;
    }

    const { pinned: pinnedChats, regular: regularChats } = getOrderedChats(filteredChats);

    const buildPinSvg = (filled) => `<svg width="13" height="13" viewBox="0 0 24 24" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="17" x2="12" y2="22"/><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z"/></svg>`;

    const appendSectionHeader = (label, count) => {
      const hdr = document.createElement("div");
      hdr.className = "chat-list-section";
      hdr.innerHTML = `<span>${escapeHtml(label)}</span><span class="chat-list-section-count">${count}</span>`;
      chatList.appendChild(hdr);
    };

    const appendChatRow = (c) => {
      const primaryTag = getPrimaryTagDef(c);
      const isPinned = Boolean(c.pinned);
      const div = document.createElement("div");
      div.className = "chat-item" + (c.id === activeId ? " active" : "") + (primaryTag ? " has-tag-accent" : "") + (isPinned ? " is-pinned" : "");
      if (primaryTag) {
        div.style.setProperty("--chat-tag-color", primaryTag.color);
      }

      const main = document.createElement("div");
      main.className = "chat-item-main";
      main.setAttribute("role", "button");
      main.setAttribute("tabindex", "0");
      const openThisChat = () => {
        if (activeId !== c.id) {
          resetVoicePlayer();
          closeGalleryModal();
        }
        activeId = c.id;
        setMobileSidebarOpen(false);
        searchInput.value = "";
        filterSelect.value = "all";
        if (senderFilterSelect) senderFilterSelect.value = "";
        renderSidebar();
        renderChat();
      };
      main.onclick = openThisChat;
      main.onkeydown = (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openThisChat();
        }
      };
      const last = c.messages[c.messages.length - 1];
      const msgCount = c.messages.filter((m) => !m.system).length;
      main.innerHTML = `<div class="chat-name-row"><div class="chat-name"></div>${isPinned ? `<span class="chat-pin-indicator" title="Pinned chat" aria-label="Pinned">${buildPinSvg(true)}</span>` : ""}</div><div class="chat-meta"><span>${formatNum(msgCount)} msgs · ${formatNum(c.mediaMap.size)} files</span><span>${last ? escapeHtml(last.date) : ""}</span></div>`;
      main.querySelector(".chat-name").textContent = c.name;

      const chatTags = Array.isArray(c.tags) ? c.tags : [];
      if (chatTags.length > 0) {
        const tagsRow = document.createElement("div");
        tagsRow.className = "chat-item-tags";
        for (const tid of chatTags) {
          const def = CHAT_TAG_MAP.get(tid);
          if (!def) continue;
          const chip = document.createElement("span");
          chip.className = "chat-tag-chip";
          chip.style.setProperty("--tag-color", def.color);
          chip.innerHTML = `<span class="chat-tag-chip-dot" style="--tag-color:${def.color}"></span><span>${escapeHtml(def.label)}</span>`;
          tagsRow.appendChild(chip);
        }
        main.appendChild(tagsRow);
      }

      const actionsWrap = document.createElement("div");
      actionsWrap.className = "chat-item-actions";

      const pinBtn = document.createElement("button");
      pinBtn.type = "button";
      pinBtn.className = "chat-pin-btn" + (isPinned ? " is-pinned" : "");
      pinBtn.title = isPinned ? `Unpin ${c.name}` : `Pin ${c.name} to top`;
      pinBtn.setAttribute("aria-label", isPinned ? `Unpin ${c.name}` : `Pin ${c.name}`);
      pinBtn.setAttribute("aria-pressed", String(isPinned));
      pinBtn.innerHTML = buildPinSvg(isPinned);
      pinBtn.onclick = (e) => {
        e.stopPropagation();
        toggleChatPin(c);
      };

      const tagBtn = document.createElement("button");
      tagBtn.type = "button";
      tagBtn.className = "chat-tag-btn" + (chatTags.length ? " has-tags" : "");
      if (primaryTag) tagBtn.style.setProperty("--chat-tag-color", primaryTag.color);
      tagBtn.title = chatTags.length ? `Edit tags for ${c.name}` : `Tag ${c.name} (Family, Work, Friends…)`;
      tagBtn.setAttribute("aria-label", `Tag ${c.name}`);
      tagBtn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="${chatTags.length ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><path d="M7 7h.01"/></svg>`;
      tagBtn.onclick = (e) => {
        e.stopPropagation();
        openChatTagPicker(c, tagBtn);
      };

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "chat-remove-btn";
      delBtn.title = `Close ${c.name}`;
      delBtn.setAttribute("aria-label", `Close ${c.name}`);
      delBtn.textContent = "×";
      delBtn.onclick = (e) => {
        e.stopPropagation();
        removeChat(c.id);
      };

      actionsWrap.appendChild(pinBtn);
      actionsWrap.appendChild(tagBtn);
      actionsWrap.appendChild(delBtn);

      div.appendChild(main);
      div.appendChild(actionsWrap);
      chatList.appendChild(div);
    };

    if (pinnedChats.length > 0) {
      appendSectionHeader("Pinned", pinnedChats.length);
      for (const c of pinnedChats) appendChatRow(c);
      if (regularChats.length > 0) {
        appendSectionHeader("All Chats", regularChats.length);
      }
    }
    for (const c of regularChats) appendChatRow(c);
  }

  function updateChatSubtitle(chat, shownCount, isFiltered) {
    const stats = computeChatStats(chat);
    if (isFiltered) {
      chatSubtitle.textContent = `Showing ${formatNum(shownCount)} of ${formatNum(stats.totalMessages)} messages · ${formatNum(stats.participants.length)} participants`;
    } else {
      chatSubtitle.textContent = `${formatNum(stats.totalMessages)} messages · ${formatNum(stats.media.total)} media/docs · ${formatNum(stats.participants.length)} participants`;
    }
  }

  function renderChat(opts = {}) {
    if (searchHistorySaveTimer) {
      clearTimeout(searchHistorySaveTimer);
      searchHistorySaveTimer = null;
    }
    closeDateJumper();
    closeReactionPicker();
    closeMessageMenu();
    closeTagPicker();
    closeMobileHeaderPanels();
    const chat = chats.find((c) => c.id === activeId);
    if (!chat) {
      pauseInlineMedia(null);
      messagesEl.innerHTML = "";
      refreshSearchMatches("");
      chatHeader.hidden = true;
      messagesEl.hidden = true;
      emptyState.hidden = false;
      renderSidebarStats(null);
      renderInlineAnalyticsWidget(null);
      renderVoicePlaylist(null);
      syncStarredFilterUI(null);
      updateJumpLatestVisibility();
      syncMobileAppChrome();
      return;
    }
    emptyState.hidden = true;
    chatHeader.hidden = false;
    messagesEl.hidden = false;
    chatTitle.textContent = chat.name;
    renderChatHeaderMeta(chat);
    syncMobileAppChrome();

    meSelect.innerHTML = `<option value="">(All Left)</option>` + chat.senders.map((s) => `<option value="${escapeHtml(s)}"${s === chat.me ? " selected" : ""}>${escapeHtml(s)}</option>`).join("");
    meSelect.onchange = () => {
      chat.me = meSelect.value;
      renderMessages(chat, { preserveScroll: true, scrollTop: messagesEl.scrollTop });
    };

    if (senderFilterSelect) {
      const prevSender = senderFilterSelect.value;
      senderFilterSelect.innerHTML = `<option value="">All Senders</option>` + chat.senders.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join("");
      senderFilterSelect.value = chat.senders.includes(prevSender) ? prevSender : "";
    }

    renderSidebarStats(chat);
    renderInlineAnalyticsWidget(chat);
    renderVoicePlaylist(chat);
    syncStarredFilterUI(chat);
    if (galleryModal && galleryModal.classList.contains("open")) {
      refreshGalleryForChat(chat);
    }
    renderMessages(chat, opts);
  }

  // Search match navigation state
  let searchMatchNodes = [];
  let searchMatchIdx = -1;

  function highlightPlainText(text, query) {
    const escaped = escapeHtml(text || "");
    if (!query) return escaped;
    const re = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
    return escaped.replace(re, "<mark>$1</mark>");
  }

  function activateSearchMatch(idx, scrollIntoView = true) {
    if (!searchMatchNodes.length) {
      searchMatchIdx = -1;
      if (searchMatchCount) searchMatchCount.textContent = "0 / 0";
      if (searchPrevBtn) searchPrevBtn.disabled = true;
      if (searchNextBtn) searchNextBtn.disabled = true;
      return;
    }
    searchMatchNodes.forEach((n) => n.classList.remove("active-match"));
    const total = searchMatchNodes.length;
    searchMatchIdx = ((idx % total) + total) % total;
    const target = searchMatchNodes[searchMatchIdx];
    target.classList.add("active-match");
    if (searchMatchCount) searchMatchCount.textContent = `${searchMatchIdx + 1} / ${total}`;
    if (searchPrevBtn) searchPrevBtn.disabled = total <= 1;
    if (searchNextBtn) searchNextBtn.disabled = total <= 1;
    if (scrollIntoView) {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  function refreshSearchMatches(query) {
    searchMatchNodes = [];
    searchMatchIdx = -1;
    if (!searchNavWrap) return;
    if (!query) {
      searchNavWrap.hidden = true;
      return;
    }
    searchMatchNodes = Array.from(messagesEl.querySelectorAll("mark"));
    searchNavWrap.hidden = false;
    activateSearchMatch(0, false);
  }

  function stepSearchMatch(delta) {
    if (!searchMatchNodes.length) return;
    activateSearchMatch(searchMatchIdx + delta, true);
    const target = searchMatchNodes[searchMatchIdx];
    const row = target ? target.closest(".row") : null;
    if (row) {
      playMessageSound(row.classList.contains("out") ? "sent" : "received");
    }
  }

  // Inline WhatsApp-style Voice Note Bubble Player with granular 0.75x – 2x speeds
  const INLINE_VOICE_SPEEDS = [0.75, 1, 1.25, 1.5, 2];

  function buildWaveformHeights(seedText, count = 28) {
    let hash = 2166136261;
    const s = String(seedText || "voice");
    for (let i = 0; i < s.length; i++) {
      hash ^= s.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const bars = [];
    for (let i = 0; i < count; i++) {
      hash ^= (hash << 13);
      hash ^= (hash >>> 17);
      hash ^= (hash << 5);
      const norm = ((hash >>> 0) % 1000) / 1000;
      const envelope = 0.45 + 0.55 * Math.sin(((i + 0.5) / count) * Math.PI);
      const pct = Math.round((0.22 + norm * 0.78) * envelope * 100);
      bars.push(Math.max(18, Math.min(100, pct)));
    }
    return bars;
  }

  function renderVoiceBubblePlayer(media) {
    const wrap = document.createElement("div");
    wrap.className = "voice-bubble-player";

    const aud = document.createElement("audio");
    aud.src = media.url;
    aud.preload = "metadata";
    aud.hidden = true;

    let currentRate = 1;
    let isScrubbing = false;

    const mainRow = document.createElement("div");
    mainRow.className = "voice-bubble-main";

    const playBtn = document.createElement("button");
    playBtn.type = "button";
    playBtn.className = "voice-bubble-play";
    playBtn.title = "Play voice note";
    playBtn.setAttribute("aria-label", `Play ${media.name}`);
    const playSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="7 4 20 12 7 20 7 4"/></svg>`;
    const pauseSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>`;
    playBtn.innerHTML = playSvg;

    const bodyCol = document.createElement("div");
    bodyCol.className = "voice-bubble-body";

    const waveWrap = document.createElement("div");
    waveWrap.className = "voice-wave-wrap";

    const waveBarsEl = document.createElement("div");
    waveBarsEl.className = "voice-wave-bars";
    waveBarsEl.setAttribute("aria-hidden", "true");
    const barHeights = buildWaveformHeights(media.name, 28);
    const barEls = barHeights.map((h) => {
      const b = document.createElement("span");
      b.className = "voice-wave-bar";
      b.style.height = `${h}%`;
      waveBarsEl.appendChild(b);
      return b;
    });

    const range = document.createElement("input");
    range.type = "range";
    range.className = "voice-bubble-range";
    range.min = "0";
    range.max = "1000";
    range.step = "1";
    range.value = "0";
    range.setAttribute("aria-label", `Seek ${media.name}`);

    const focusRing = document.createElement("span");
    focusRing.className = "voice-wave-focus-ring";
    focusRing.setAttribute("aria-hidden", "true");

    waveWrap.appendChild(waveBarsEl);
    waveWrap.appendChild(range);
    waveWrap.appendChild(focusRing);

    const metaRow = document.createElement("div");
    metaRow.className = "voice-bubble-meta";
    const timeLabel = document.createElement("span");
    timeLabel.className = "voice-bubble-time";
    timeLabel.textContent = "0:00";
    const fileLabel = document.createElement("span");
    fileLabel.className = "voice-bubble-fname";
    fileLabel.title = media.name;
    fileLabel.textContent = media.name;
    metaRow.appendChild(timeLabel);
    metaRow.appendChild(fileLabel);

    bodyCol.appendChild(waveWrap);
    bodyCol.appendChild(metaRow);

    mainRow.appendChild(playBtn);
    mainRow.appendChild(bodyCol);

    const footerRow = document.createElement("div");
    footerRow.className = "voice-bubble-footer";

    const speedGroup = document.createElement("div");
    speedGroup.className = "voice-speed-group";
    speedGroup.setAttribute("role", "group");
    speedGroup.setAttribute("aria-label", "Voice note playback speed");

    const speedButtons = INLINE_VOICE_SPEEDS.map((rate) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "voice-speed-pill" + (rate === currentRate ? " active" : "");
      btn.dataset.speed = String(rate);
      btn.setAttribute("aria-pressed", String(rate === currentRate));
      btn.title = `Set playback speed to ${rate}x`;
      btn.textContent = `${rate}×`;
      btn.onclick = (e) => {
        e.stopPropagation();
        currentRate = rate;
        aud.playbackRate = currentRate;
        speedButtons.forEach((sb) => {
          const isAct = Number(sb.dataset.speed) === currentRate;
          sb.classList.toggle("active", isAct);
          sb.setAttribute("aria-pressed", String(isAct));
        });
      };
      speedGroup.appendChild(btn);
      return btn;
    });

    const dlLink = document.createElement("a");
    dlLink.className = "voice-bubble-dl";
    dlLink.href = media.url;
    dlLink.download = media.name;
    dlLink.title = `Download ${media.name}`;
    dlLink.setAttribute("aria-label", `Download ${media.name}`);
    dlLink.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>`;

    footerRow.appendChild(speedGroup);
    footerRow.appendChild(dlLink);

    const paintProgress = (ratio) => {
      const clamped = Math.max(0, Math.min(1, Number.isFinite(ratio) ? ratio : 0));
      const filledCount = Math.round(clamped * barEls.length);
      for (let i = 0; i < barEls.length; i++) {
        barEls[i].classList.toggle("played", i < filledCount);
      }
      if (!isScrubbing) {
        range.value = String(Math.round(clamped * 1000));
      }
    };

    const updateTimeText = () => {
      const dur = Number.isFinite(aud.duration) && aud.duration > 0 ? aud.duration : 0;
      const cur = Number.isFinite(aud.currentTime) && aud.currentTime >= 0 ? aud.currentTime : 0;
      if (dur > 0) {
        timeLabel.textContent = `${formatDuration(cur)} / ${formatDuration(dur)}`;
        paintProgress(cur / dur);
      } else {
        timeLabel.textContent = formatDuration(cur);
      }
    };

    const syncPlayUI = () => {
      const playing = !aud.paused && !aud.ended;
      playBtn.classList.toggle("playing", playing);
      playBtn.innerHTML = playing ? pauseSvg : playSvg;
      playBtn.title = playing ? "Pause voice note" : "Play voice note";
      playBtn.setAttribute("aria-label", playing ? `Pause ${media.name}` : `Play ${media.name}`);
    };

    playBtn.onclick = (e) => {
      e.stopPropagation();
      if (aud.paused || aud.ended) {
        aud.playbackRate = currentRate;
        aud.play().catch(() => {
          showToast(`Unable to play "${media.name}" in this browser.`, "error");
        });
      } else {
        aud.pause();
      }
    };

    range.addEventListener("input", () => {
      isScrubbing = true;
      const ratio = Number(range.value) / 1000;
      paintProgress(ratio);
      if (Number.isFinite(aud.duration) && aud.duration > 0) {
        const previewSec = ratio * aud.duration;
        timeLabel.textContent = `${formatDuration(previewSec)} / ${formatDuration(aud.duration)}`;
      }
    });
    range.addEventListener("change", () => {
      const ratio = Number(range.value) / 1000;
      if (Number.isFinite(aud.duration) && aud.duration > 0) {
        aud.currentTime = ratio * aud.duration;
      }
      isScrubbing = false;
      updateTimeText();
    });

    aud.addEventListener("loadedmetadata", () => {
      aud.playbackRate = currentRate;
      updateTimeText();
    });
    aud.addEventListener("durationchange", updateTimeText);
    aud.addEventListener("play", () => {
      aud.playbackRate = currentRate;
      syncPlayUI();
    });
    aud.addEventListener("pause", syncPlayUI);
    aud.addEventListener("timeupdate", () => {
      if (!isScrubbing) updateTimeText();
    });
    aud.addEventListener("ended", () => {
      syncPlayUI();
      paintProgress(0);
      const dur = Number.isFinite(aud.duration) && aud.duration > 0 ? aud.duration : 0;
      timeLabel.textContent = dur > 0 ? `0:00 / ${formatDuration(dur)}` : "0:00";
    });

    wrap.appendChild(aud);
    wrap.appendChild(mainRow);
    wrap.appendChild(footerRow);
    return wrap;
  }

  function renderMessages(chat, opts = {}) {
    closeDateJumper();
    closeReactionPicker();
    closeMessageMenu();
    syncStarredFilterUI(chat);
    const q = searchInput.value.trim().toLowerCase();
    const filter = filterSelect.value;
    const senderFilter = senderFilterSelect ? senderFilterSelect.value : "";
    const isFiltered = Boolean(q || filter !== "all" || senderFilter);
    pauseInlineMedia(null);
    messagesEl.innerHTML = "";
    let lastDate = "";
    let renderedUserMsgs = 0;
    let renderedAny = 0;
    const frag = document.createDocumentFragment();

    for (const m of chat.messages) {
      const attName = extractAttachmentName(m.body);
      const hasOmittedMedia = !attName && Boolean(detectOmittedMediaCategory(m.body));
      if (senderFilter && (m.system || m.sender !== senderFilter)) continue;
      if (filter === "media" && !attName && !hasOmittedMedia) continue;
      if (filter === "links" && !/https?:\/\//i.test(m.body)) continue;
      if (filter === "reactions" && (!m.reactions || m.reactions.length === 0)) continue;
      if (filter === "starred" && !m.starred) continue;
      if (q && !m.body.toLowerCase().includes(q) && !(m.sender || "").toLowerCase().includes(q)) continue;

      if (m.date !== lastDate) {
        lastDate = m.date;
        const dp = document.createElement("div");
        dp.className = "date-pill clickable";
        dp.dataset.date = m.date;
        dp.textContent = m.date;
        dp.title = "Click to jump to any date in this chat";
        dp.setAttribute("role", "button");
        dp.setAttribute("tabindex", "0");
        dp.onclick = (e) => {
          e.stopPropagation();
          openDateJumper(chat, m.date, dp);
        };
        dp.onkeydown = (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openDateJumper(chat, m.date, dp);
          }
        };
        frag.appendChild(dp);
      }
      if (m.system) {
        renderedAny++;
        const sp = document.createElement("div");
        sp.className = "sys-pill";
        sp.textContent = m.body;
        frag.appendChild(sp);
        continue;
      }

      renderedUserMsgs++;
      renderedAny++;
      const isMe = chat.me && m.sender === chat.me;
      const row = document.createElement("div");
      row.className = "row " + (isMe ? "out" : "in");
      row.dataset.msgId = m.id;

      const bubbleWrap = document.createElement("div");
      bubbleWrap.className = "bubble-wrap";

      const bubble = document.createElement("div");
      bubble.className = "bubble";

      if (!isMe) {
        const sn = document.createElement("div");
        sn.className = "sender";
        sn.style.color = senderColor(m.sender);
        if (q) sn.innerHTML = highlightPlainText(m.sender, q);
        else sn.textContent = m.sender;
        bubble.appendChild(sn);
      }

      const media = attName ? findMedia(chat, attName) : null;
      const cleanText = attName ? stripAttachmentMeta(m.body) : m.body;
      let mediaMenuHost = null;

      if (media) {
        if (media.mime.startsWith("image/")) {
          const box = document.createElement("div");
          box.className = "media-box";
          const img = document.createElement("img");
          img.src = media.url;
          img.alt = media.name;
          img.loading = "lazy";
          img.addEventListener("load", () => {
            if (autoScrollEnabled && isPinnedToBottom) scrollToLatest(false);
            else updateJumpLatestVisibility();
          });
          img.onclick = () => openGalleryModal({ startMediaName: media.name, startMsgId: m.id, fromChat: true });
          box.appendChild(img);
          mediaMenuHost = box;
          bubble.appendChild(box);
        } else if (media.mime.startsWith("video/")) {
          const box = document.createElement("div");
          box.className = "media-box";
          const vid = document.createElement("video");
          vid.src = media.url;
          vid.controls = true;
          vid.preload = "metadata";
          box.appendChild(vid);

          const expBtn = document.createElement("button");
          expBtn.type = "button";
          expBtn.className = "video-expand-btn";
          expBtn.title = "Open in media viewer";
          expBtn.setAttribute("aria-label", `Open ${media.name} in media viewer`);
          expBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`;
          expBtn.onclick = (e) => {
            e.stopPropagation();
            vid.pause();
            openGalleryModal({ startMediaName: media.name, startMsgId: m.id, fromChat: true });
          };
          box.appendChild(expBtn);
          mediaMenuHost = box;
          bubble.appendChild(box);
        } else if (media.mime.startsWith("audio/")) {
          const box = document.createElement("div");
          box.className = "media-box";
          box.appendChild(renderVoiceBubblePlayer(media));
          bubble.appendChild(box);
        } else {
          bubble.appendChild(renderWhatsAppDocCard(media));
        }
      }

      if (!media && attName) {
        const guessed = guessMime(attName);
        if (!guessed.startsWith("image/") && !guessed.startsWith("video/") && !guessed.startsWith("audio/")) {
          bubble.appendChild(renderWhatsAppDocCard({ name: attName, mime: guessed, size: 0, url: null }));
        } else {
          const attDiv = document.createElement("div");
          attDiv.style.color = "var(--muted)";
          attDiv.style.fontSize = "12px";
          attDiv.style.marginBottom = cleanText ? "4px" : "0";
          attDiv.textContent = "📎 " + attName + " (not in ZIP)";
          bubble.appendChild(attDiv);
        }
      }

      if (cleanText) {
        const span = document.createElement("span");
        span.innerHTML = formatBody(cleanText, q);
        bubble.appendChild(span);
      }

      const menuBtn = document.createElement("button");
      menuBtn.type = "button";
      menuBtn.className = "msg-menu-btn" + (mediaMenuHost ? " over-media" : "");
      menuBtn.title = "Message options (React, Star, Copy, Download)";
      menuBtn.setAttribute("aria-label", "Message options");
      menuBtn.setAttribute("aria-haspopup", "menu");
      menuBtn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>`;
      menuBtn.onclick = (e) => {
        e.stopPropagation();
        openMessageMenu(chat, m, media, row, menuBtn);
      };
      if (mediaMenuHost) {
        mediaMenuHost.appendChild(menuBtn);
      } else {
        bubble.appendChild(menuBtn);
      }

      // Native WhatsApp mobile long-press on message bubble to open reactions & star menu
      let lpTimer = null;
      let lpStartX = 0;
      let lpStartY = 0;
      let lpSuppressContextMenuUntil = 0;
      const cancelLongPress = () => {
        if (lpTimer) {
          clearTimeout(lpTimer);
          lpTimer = null;
        }
        bubble.classList.remove("pressing");
      };
      bubble.addEventListener("touchstart", (e) => {
        if (e.touches.length !== 1) return;
        if (e.target && e.target.closest("a, button, audio, video, input, select")) return;
        lpStartX = e.touches[0].clientX;
        lpStartY = e.touches[0].clientY;
        bubble.classList.add("pressing");
        lpTimer = setTimeout(() => {
          lpTimer = null;
          lpSuppressContextMenuUntil = Date.now() + 650;
          bubble.classList.remove("pressing");
          openMessageMenu(chat, m, media, row, menuBtn);
        }, 460);
      }, { passive: true });
      bubble.addEventListener("contextmenu", (e) => {
        if (Date.now() < lpSuppressContextMenuUntil) {
          e.preventDefault();
        }
      });
      bubble.addEventListener("touchmove", (e) => {
        if (!lpTimer || !e.touches.length) return;
        const dx = Math.abs(e.touches[0].clientX - lpStartX);
        const dy = Math.abs(e.touches[0].clientY - lpStartY);
        if (dx > 10 || dy > 10) cancelLongPress();
      }, { passive: true });
      bubble.addEventListener("touchend", cancelLongPress, { passive: true });
      bubble.addEventListener("touchcancel", cancelLongPress, { passive: true });

      const timeMeta = document.createElement("span");
      timeMeta.className = "time-meta";
      if (m.starred) {
        const starBadge = document.createElement("span");
        starBadge.className = "msg-star-icon";
        starBadge.title = "Starred message";
        starBadge.innerHTML = createStarSvg(10, true);
        timeMeta.appendChild(starBadge);
      }
      const tm = document.createElement("span");
      tm.className = "time";
      tm.textContent = m.time;
      timeMeta.appendChild(tm);
      bubble.appendChild(timeMeta);

      bubbleWrap.appendChild(bubble);
      row.appendChild(bubbleWrap);

      renderRowReactions(chat, m, row);

      frag.appendChild(row);
    }

    updateChatSubtitle(chat, renderedUserMsgs, isFiltered);

    if (renderedAny === 0 && isFiltered) {
      const emptyBox = document.createElement("div");
      emptyBox.className = "filter-empty-state";
      const filterDescParts = [];
      if (senderFilter) filterDescParts.push(`Sender: ${senderFilter}`);
      if (filter !== "all") filterDescParts.push(`Filter: ${filterSelect.options[filterSelect.selectedIndex].text}`);
      if (q) filterDescParts.push(`Search: "${searchInput.value.trim()}"`);
      emptyBox.innerHTML = `
        <p>${filter === "starred" && !q && !senderFilter ? "No starred messages yet." : "No messages match your current filter."}</p>
        <span>${filter === "starred" && !q && !senderFilter ? "Open any message's dropdown menu (⌄) or long-press on mobile and select Star message." : escapeHtml(filterDescParts.join(" · "))}</span>
        <button class="btn btn-ghost btn-sm" type="button">Reset filters</button>
      `;
      emptyBox.querySelector("button").onclick = () => {
        searchInput.value = "";
        filterSelect.value = "all";
        if (senderFilterSelect) senderFilterSelect.value = "";
        renderMessages(chat);
      };
      messagesEl.appendChild(emptyBox);
      refreshSearchMatches(q);
      updateJumpLatestVisibility();
      return;
    }

    messagesEl.appendChild(frag);
    refreshSearchMatches(q);
    if (opts.preserveScroll && typeof opts.scrollTop === "number") {
      messagesEl.scrollTop = opts.scrollTop;
      updateJumpLatestVisibility();
    } else if (isFiltered) {
      messagesEl.scrollTop = 0;
      updateJumpLatestVisibility();
    } else if (autoScrollEnabled || opts.forceScrollBottom) {
      scrollToLatest(false);
      requestAnimationFrame(() => scrollToLatest(false));
    } else {
      messagesEl.scrollTop = 0;
      requestAnimationFrame(() => {
        const overflows = messagesEl.scrollHeight > messagesEl.clientHeight + 140;
        if (opts.isNewLoad && overflows && !chat.unreadCount && renderedUserMsgs > 0) {
          chat.unreadCount = renderedUserMsgs;
        }
        updateJumpLatestVisibility();
      });
    }
  }

  // Pure-JS Store ZIP writer (CRC32 + UTF-8 headers) for 1-click Download All Voice Notes
  const CRC32_TABLE = (() => {
    const tbl = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) {
        c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      }
      tbl[n] = c >>> 0;
    }
    return tbl;
  })();

  function crc32(u8) {
    let c = 0xffffffff;
    for (let i = 0; i < u8.length; i++) {
      c = CRC32_TABLE[(c ^ u8[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  function buildStoreZip(entries) {
    const enc = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;
    const usedNames = new Map();

    for (const entry of entries) {
      let safeName = String(entry.name || "audio.ogg").replace(/[\\/]+/g, "_");
      const key = safeName.toLowerCase();
      if (usedNames.has(key)) {
        const count = usedNames.get(key) + 1;
        usedNames.set(key, count);
        const dot = safeName.lastIndexOf(".");
        safeName = dot > 0 ? `${safeName.slice(0, dot)}_${count}${safeName.slice(dot)}` : `${safeName}_${count}`;
      } else {
        usedNames.set(key, 1);
      }

      const nameBytes = enc.encode(safeName);
      const data = entry.bytes instanceof Uint8Array ? entry.bytes : new Uint8Array(entry.bytes);
      const sum = crc32(data);

      const lh = new ArrayBuffer(30 + nameBytes.length);
      const lv = new DataView(lh);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
      lv.setUint16(8, 0, true);      // Store (uncompressed)
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0, true);
      lv.setUint32(14, sum, true);
      lv.setUint32(18, data.length, true);
      lv.setUint32(22, data.length, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      new Uint8Array(lh, 30).set(nameBytes);
      localParts.push(new Uint8Array(lh), data);

      const ch = new ArrayBuffer(46 + nameBytes.length);
      const cv = new DataView(ch);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0, true);
      cv.setUint32(16, sum, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      new Uint8Array(ch, 46).set(nameBytes);
      centralParts.push(new Uint8Array(ch));

      offset += 30 + nameBytes.length + data.length;
    }

    const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
    const eocd = new ArrayBuffer(22);
    const ev = new DataView(eocd);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob([...localParts, ...centralParts, new Uint8Array(eocd)], { type: "application/zip" });
  }

  function formatDuration(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const total = Math.round(sec);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }

  function jumpToMessage(chat, msgId) {
    if (!chat || !msgId) return;
    let row = [...messagesEl.querySelectorAll(".row")].find((el) => el.dataset.msgId === msgId);
    if (!row && (searchInput.value.trim() || filterSelect.value !== "all" || (senderFilterSelect && senderFilterSelect.value))) {
      searchInput.value = "";
      filterSelect.value = "all";
      if (senderFilterSelect) senderFilterSelect.value = "";
      renderMessages(chat);
      row = [...messagesEl.querySelectorAll(".row")].find((el) => el.dataset.msgId === msgId);
    }
    if (row) {
      setMobileSidebarOpen(false);
      row.scrollIntoView({ behavior: "smooth", block: "center" });
      row.classList.add("jump-highlight");
      setTimeout(() => row.classList.remove("jump-highlight"), 1900);
    }
  }

  // =========================================================================
  // All Media Gallery Hub (Photos, Videos, Docs, Links, Voice + Extensions)
  // =========================================================================
  let galleryAllItems = [];
  let galleryFilteredItems = [];
  let galleryVisualItems = [];
  let galleryFilter = "all";
  let galleryLightboxIdx = -1;
  let galleryOpenedFromChat = false;

  const galleryPreviewAudio = new Audio();
  galleryPreviewAudio.preload = "metadata";
  let galleryPlayingId = null;

  function stopGalleryPreviewAudio() {
    if (!galleryPreviewAudio.paused) {
      try { galleryPreviewAudio.pause(); } catch { /* ignore */ }
    }
    galleryPlayingId = null;
    if (galleryGridBody) {
      galleryGridBody.querySelectorAll(".gallery-voice-play.playing").forEach((b) => {
        b.classList.remove("playing");
        b.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
      });
    }
  }
  galleryPreviewAudio.addEventListener("ended", stopGalleryPreviewAudio);

  function getMonthGroupLabel(dateStr, dateOrder) {
    if (!dateStr) return "ARCHIVE";
    const parsed = parseDateParts(dateStr, dateOrder);
    if (parsed && Number.isFinite(parsed.ts)) {
      const d = new Date(parsed.ts);
      const months = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];
      return `${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
    }
    return "RECENT";
  }

  function collectChatGalleryMedia(chat) {
    if (!chat) return [];
    const items = [];
    const seenFiles = new Set();
    const dateOrder = detectDateOrder(chat.messages.map((m) => m.date).filter(Boolean));

    for (let i = 0; i < chat.messages.length; i++) {
      const m = chat.messages[i];
      if (m.system) continue;
      const monthLabel = getMonthGroupLabel(m.date, dateOrder);
      const attName = extractAttachmentName(m.body);

      if (attName) {
        const media = findMedia(chat, attName);
        const fileName = media ? media.name : attName;
        const mime = media ? media.mime : guessMime(fileName);
        const cat = classifyMediaCategory(mime, fileName);
        const ext = extractFileExt(fileName);
        const lowerKey = cleanInvisibleChars(fileName).toLowerCase();

        if (media && cat === "images") {
          seenFiles.add(lowerKey);
          items.push({
            id: `${m.id}_${lowerKey}`,
            msgId: m.id,
            order: items.length,
            type: "photo",
            ext,
            monthLabel,
            name: fileName,
            url: media.url,
            mime,
            size: media.size,
            sender: m.sender || "Unknown",
            date: m.date || "",
            time: m.time || "",
            caption: stripAttachmentMeta(m.body)
          });
        } else if (media && cat === "videos") {
          seenFiles.add(lowerKey);
          items.push({
            id: `${m.id}_${lowerKey}`,
            msgId: m.id,
            order: items.length,
            type: "video",
            ext,
            monthLabel,
            name: fileName,
            url: media.url,
            mime,
            size: media.size,
            sender: m.sender || "Unknown",
            date: m.date || "",
            time: m.time || "",
            caption: stripAttachmentMeta(m.body)
          });
        } else if (media && cat === "voiceNotes") {
          seenFiles.add(lowerKey);
          items.push({
            id: `${m.id}_${lowerKey}`,
            msgId: m.id,
            order: items.length,
            type: "voice",
            ext,
            monthLabel,
            name: fileName,
            url: media.url,
            mime,
            size: media.size,
            sender: m.sender || "Unknown",
            date: m.date || "",
            time: m.time || "",
            caption: stripAttachmentMeta(m.body)
          });
        } else if (cat === "documents") {
          seenFiles.add(lowerKey);
          items.push({
            id: `${m.id}_${lowerKey}`,
            msgId: m.id,
            order: items.length,
            type: "doc",
            ext,
            monthLabel,
            name: fileName,
            url: media ? media.url : null,
            mime,
            size: media ? media.size : 0,
            sender: m.sender || "Unknown",
            date: m.date || "",
            time: m.time || "",
            caption: stripAttachmentMeta(m.body)
          });
        }
      }

      // Extract shared links
      const urls = extractUrlsFromText(m.body);
      for (let uIdx = 0; uIdx < urls.length; uIdx++) {
        const href = urls[uIdx];
        let domain = href;
        try { domain = new URL(href).hostname.replace(/^www\./i, ""); } catch { /* keep href */ }
        const snippet = stripAttachmentMeta(m.body).replace(/\s+/g, " ").trim();
        items.push({
          id: `${m.id}_link_${uIdx}`,
          msgId: m.id,
          order: items.length,
          type: "link",
          ext: "",
          monthLabel,
          name: domain,
          url: href,
          domain,
          mime: "text/uri-list",
          size: 0,
          sender: m.sender || "Unknown",
          date: m.date || "",
          time: m.time || "",
          caption: snippet
        });
      }
    }

    // Also include unreferenced files in ZIP archive
    if (chat.mediaMap) {
      for (const [name, media] of chat.mediaMap.entries()) {
        const lowerKey = cleanInvisibleChars(name).toLowerCase();
        if (seenFiles.has(lowerKey)) continue;
        const cat = classifyMediaCategory(media.mime, media.name);
        const type = cat === "images" ? "photo" : cat === "videos" ? "video" : cat === "voiceNotes" ? "voice" : "doc";
        seenFiles.add(lowerKey);
        items.push({
          id: `archive_${lowerKey}`,
          msgId: null,
          order: items.length,
          type,
          ext: extractFileExt(media.name),
          monthLabel: "ARCHIVE",
          name: media.name,
          url: media.url,
          mime: media.mime,
          size: media.size,
          sender: "Archive",
          date: "",
          time: "",
          caption: ""
        });
      }
    }
    return items;
  }

  function stopLightboxVideo() {
    if (!lightboxMediaFrame) return;
    lightboxMediaFrame.querySelectorAll("video").forEach((v) => {
      try {
        v.pause();
        v.removeAttribute("src");
        v.load();
      } catch {
        // Ignore media teardown errors
      }
    });
  }

  function populateGalleryExtOptions() {
    if (!galleryExtSelect) return;
    const isLinkTab = galleryFilter === "link";
    if (galleryExtWrap) galleryExtWrap.hidden = isLinkTab;
    if (isLinkTab) {
      galleryExtSelect.value = "";
      return;
    }

    const pool = galleryAllItems.filter((item) => {
      if (item.type === "link") return false;
      if (galleryFilter !== "all" && item.type !== galleryFilter) return false;
      return Boolean(item.ext);
    });
    const counts = new Map();
    for (const it of pool) {
      counts.set(it.ext, (counts.get(it.ext) || 0) + 1);
    }
    const prevExt = galleryExtSelect.value;
    const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    galleryExtSelect.innerHTML = `<option value="">All Extensions (${pool.length})</option>` +
      sorted.map(([ext, cnt]) => `<option value="${escapeHtml(ext)}">${escapeHtml(ext.toUpperCase())} (${cnt})</option>`).join("");
    if (prevExt && counts.has(prevExt)) {
      galleryExtSelect.value = prevExt;
    } else {
      galleryExtSelect.value = "";
    }
  }

  function applyGalleryFilters() {
    const sender = gallerySenderSelect ? gallerySenderSelect.value : "";
    const ext = (galleryExtSelect && galleryFilter !== "link") ? galleryExtSelect.value : "";
    const sort = gallerySortSelect ? gallerySortSelect.value : "newest";

    let list = galleryAllItems.filter((item) => {
      if (galleryFilter === "all") {
        // Like WhatsApp's "All media", All tab focuses on files (Photos, Videos, Docs, Voice); Links has its dedicated tab
        if (item.type === "link") return false;
      } else if (item.type !== galleryFilter) {
        return false;
      }
      if (sender && item.sender !== sender) return false;
      if (ext && item.ext !== ext) return false;
      return true;
    });
    list = sort === "newest" ? [...list].reverse() : [...list];
    galleryFilteredItems = list;
    galleryVisualItems = list.filter((i) => (i.type === "photo" || i.type === "video") && i.url);
  }

  function updateGalleryFilterButtons() {
    const photos = galleryAllItems.filter((i) => i.type === "photo").length;
    const videos = galleryAllItems.filter((i) => i.type === "video").length;
    const docs = galleryAllItems.filter((i) => i.type === "doc").length;
    const links = galleryAllItems.filter((i) => i.type === "link").length;
    const voices = galleryAllItems.filter((i) => i.type === "voice").length;
    const allFilesCount = photos + videos + docs + voices;

    const setTab = (btn, key, count) => {
      if (!btn) return;
      const active = galleryFilter === key;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
      const em = btn.querySelector(".gallery-tab-count");
      if (em) em.textContent = String(count);
    };

    setTab(galleryFilterAll, "all", allFilesCount);
    setTab(galleryFilterPhotos, "photo", photos);
    setTab(galleryFilterVideos, "video", videos);
    setTab(galleryFilterDocs, "doc", docs);
    setTab(galleryFilterLinks, "link", links);
    setTab(galleryFilterVoice, "voice", voices);
  }

  function createTileDownloadAnchor(item) {
    const dl = document.createElement("a");
    dl.className = "gallery-tile-dl";
    dl.href = item.url;
    dl.download = item.name;
    dl.title = `Download ${item.name}`;
    dl.setAttribute("aria-label", `Download ${item.name}`);
    dl.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;
    dl.onclick = (e) => {
      e.stopPropagation();
      showToast(`Downloading ${item.name}`, "success");
    };
    return dl;
  }

  function groupItemsByMonth(items) {
    const groups = [];
    const byLabel = new Map();
    for (const item of items) {
      const label = item.monthLabel || "RECENT";
      if (!byLabel.has(label)) {
        const bucket = { label, items: [] };
        byLabel.set(label, bucket);
        groups.push(bucket);
      }
      byLabel.get(label).items.push(item);
    }
    // Always display dated conversation media/docs first, keeping unreferenced ZIP ARCHIVE files at the bottom
    if (groups.length > 1) {
      const archiveIdx = groups.findIndex((g) => g.label === "ARCHIVE");
      if (archiveIdx >= 0 && archiveIdx < groups.length - 1) {
        const [archiveGroup] = groups.splice(archiveIdx, 1);
        groups.push(archiveGroup);
      }
    }
    return groups;
  }

  function renderGalleryGrid() {
    closeReactionPicker();
    closeMessageMenu();
    stopLightboxVideo();
    stopGalleryPreviewAudio();
    resetLightboxTransform();
    galleryLightboxIdx = -1;
    galleryLightbox.hidden = true;
    galleryGridBody.hidden = false;
    galleryToolbar.hidden = false;
    galleryBackToGridBtn.hidden = true;

    populateGalleryExtOptions();
    applyGalleryFilters();
    updateGalleryFilterButtons();
    if (galleryVoiceZipBtn) {
      const showVoiceZip = galleryFilter === "voice" && voiceTracks.length > 0;
      galleryVoiceZipBtn.hidden = !showVoiceZip;
      if (showVoiceZip && galleryVoiceZipLabel && !isBundlingVoiceZip) {
        const opusCount = voiceTracks.filter((t) => /\.(opus|ogg|oga)$/i.test(t.name) || String(t.mime || "").includes("opus")).length;
        galleryVoiceZipLabel.textContent = opusCount > 0
          ? `OPUS ZIP (${voiceTracks.length})`
          : `Voice ZIP (${voiceTracks.length})`;
      }
    }

    if (galleryAllItems.length === 0) {
      galleryGridBody.innerHTML = `
        <div class="filter-empty-state">
          <p>No media, documents, links, or voice notes found in this chat.</p>
          <span>Export your WhatsApp chat with <strong>Include media</strong> as a <code>.zip</code> file to browse everything here.</span>
        </div>
      `;
      return;
    }

    if (galleryFilteredItems.length === 0) {
      galleryGridBody.innerHTML = `
        <div class="filter-empty-state">
          <p>No items match your current filter.</p>
          <span>Try switching tabs, clearing the extension filter, or selecting All Senders.</span>
        </div>
      `;
      return;
    }

    const chat = chats.find((c) => c.id === activeId);
    const monthGroups = groupItemsByMonth(galleryFilteredItems);
    const frag = document.createDocumentFragment();
    const isListMode = galleryFilter === "doc" || galleryFilter === "link" || galleryFilter === "voice";

    for (const group of monthGroups) {
      const sec = document.createElement("section");
      sec.className = "gallery-month-group";

      const title = document.createElement("div");
      title.className = "gallery-month-title";
      title.textContent = group.label;
      sec.appendChild(title);

      if (isListMode) {
        const listEl = document.createElement("div");
        listEl.className = "gallery-list";

        for (const item of group.items) {
          const row = document.createElement("div");
          row.className = "gallery-list-row";

          if (item.type === "doc") {
            const meta = getDocTypeMeta(item.name, item.mime);
            const iconWrap = document.createElement("div");
            iconWrap.className = "doc-type-icon";
            iconWrap.innerHTML = createDocTypeSvg(meta);
            row.appendChild(iconWrap);

            const info = document.createElement("div");
            info.className = "gallery-list-info";
            const t = document.createElement("div");
            t.className = "gallery-list-title";
            t.textContent = item.name;
            t.title = item.name;
            const sub = document.createElement("div");
            sub.className = "gallery-list-sub";
            sub.textContent = [
              item.ext ? item.ext.toUpperCase() : meta.label,
              item.url ? formatBytes(item.size) : "Not in ZIP",
              item.sender,
              item.date
            ].filter(Boolean).join(" · ");
            info.appendChild(t);
            info.appendChild(sub);
            row.appendChild(info);

            const actions = document.createElement("div");
            actions.className = "gallery-list-actions";
            if (item.url && meta.canPreview) {
              const openBtn = document.createElement("button");
              openBtn.type = "button";
              openBtn.className = "btn btn-ghost btn-sm";
              openBtn.textContent = "Open";
              openBtn.onclick = () => openModal(`<iframe src="${item.url}" title="${escapeHtml(item.name)}"></iframe>`);
              actions.appendChild(openBtn);
            }
            if (item.url) {
              const dl = document.createElement("a");
              dl.className = "btn btn-primary btn-sm";
              dl.href = item.url;
              dl.download = item.name;
              dl.textContent = "Download";
              dl.onclick = () => showToast(`Downloading ${item.name}`, "success");
              actions.appendChild(dl);
            }
            if (item.msgId) {
              const jumpBtn = document.createElement("button");
              jumpBtn.type = "button";
              jumpBtn.className = "btn btn-ghost btn-sm";
              jumpBtn.textContent = "Jump";
              jumpBtn.onclick = () => {
                closeGalleryModal();
                jumpToMessage(chat, item.msgId);
              };
              actions.appendChild(jumpBtn);
            }
            row.appendChild(actions);
          } else if (item.type === "link") {
            const iconWrap = document.createElement("div");
            iconWrap.className = "gallery-link-icon";
            iconWrap.innerHTML = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`;
            row.appendChild(iconWrap);

            const info = document.createElement("div");
            info.className = "gallery-list-info";
            const linkA = document.createElement("a");
            linkA.className = "gallery-list-url";
            linkA.href = item.url;
            linkA.target = "_blank";
            linkA.rel = "noopener noreferrer";
            linkA.textContent = item.url;
            linkA.title = item.url;
            const sub = document.createElement("div");
            sub.className = "gallery-list-sub";
            sub.textContent = [item.domain, item.sender, item.date, item.caption].filter(Boolean).join(" · ");
            info.appendChild(linkA);
            info.appendChild(sub);
            row.appendChild(info);

            const actions = document.createElement("div");
            actions.className = "gallery-list-actions";
            const copyBtn = document.createElement("button");
            copyBtn.type = "button";
            copyBtn.className = "btn btn-ghost btn-sm";
            copyBtn.textContent = "Copy";
            copyBtn.onclick = () => copyTextToClipboard(item.url, "Link copied to clipboard");
            actions.appendChild(copyBtn);

            if (item.msgId) {
              const jumpBtn = document.createElement("button");
              jumpBtn.type = "button";
              jumpBtn.className = "btn btn-ghost btn-sm";
              jumpBtn.textContent = "Jump";
              jumpBtn.onclick = () => {
                closeGalleryModal();
                jumpToMessage(chat, item.msgId);
              };
              actions.appendChild(jumpBtn);
            }
            row.appendChild(actions);
          } else if (item.type === "voice") {
            const playBtn = document.createElement("button");
            playBtn.type = "button";
            playBtn.className = "gallery-voice-play";
            playBtn.setAttribute("aria-label", `Play ${item.name}`);
            playBtn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
            playBtn.onclick = () => {
              if (galleryPlayingId === item.id && !galleryPreviewAudio.paused) {
                stopGalleryPreviewAudio();
                return;
              }
              stopGalleryPreviewAudio();
              pauseInlineMedia(null);
              if (!playlistAudio.paused) playlistAudio.pause();
              galleryPlayingId = item.id;
              galleryPreviewAudio.src = item.url;
              playBtn.classList.add("playing");
              playBtn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`;
              const p = galleryPreviewAudio.play();
              if (p && typeof p.catch === "function") {
                p.catch(() => {
                  stopGalleryPreviewAudio();
                  showToast(`Unable to play "${item.name}" — use Download instead.`, "error");
                });
              }
            };
            row.appendChild(playBtn);

            const info = document.createElement("div");
            info.className = "gallery-list-info";
            const t = document.createElement("div");
            t.className = "gallery-list-title";
            t.textContent = item.name;
            t.title = item.name;
            const sub = document.createElement("div");
            sub.className = "gallery-list-sub";
            sub.textContent = [
              item.ext ? item.ext.toUpperCase() : "AUDIO",
              formatBytes(item.size),
              item.sender,
              item.date ? `${item.date}${item.time ? " · " + item.time : ""}` : ""
            ].filter(Boolean).join(" · ");
            info.appendChild(t);
            info.appendChild(sub);
            row.appendChild(info);

            const actions = document.createElement("div");
            actions.className = "gallery-list-actions";
            const plBtn = document.createElement("button");
            plBtn.type = "button";
            plBtn.className = "btn btn-ghost btn-sm";
            plBtn.textContent = "Playlist";
            plBtn.onclick = () => {
              closeGalleryModal();
              setSidebarMode("voice");
              if (window.innerWidth <= 780) setMobileSidebarOpen(true);
              const tIdx = voiceTracks.findIndex((vt) => (item.msgId && vt.msgId === item.msgId) || vt.name.toLowerCase() === item.name.toLowerCase());
              if (tIdx >= 0) playVoiceTrack(tIdx, true);
            };
            actions.appendChild(plBtn);

            const dl = document.createElement("a");
            dl.className = "btn btn-primary btn-sm";
            dl.href = item.url;
            dl.download = item.name;
            dl.textContent = "Download";
            dl.onclick = () => showToast(`Downloading ${item.name}`, "success");
            actions.appendChild(dl);

            if (item.msgId) {
              const jumpBtn = document.createElement("button");
              jumpBtn.type = "button";
              jumpBtn.className = "btn btn-ghost btn-sm";
              jumpBtn.textContent = "Jump";
              jumpBtn.onclick = () => {
                closeGalleryModal();
                jumpToMessage(chat, item.msgId);
              };
              actions.appendChild(jumpBtn);
            }
            row.appendChild(actions);
          }

          listEl.appendChild(row);
        }
        sec.appendChild(listEl);
      } else {
        const grid = document.createElement("div");
        grid.className = "gallery-grid";

        for (const item of group.items) {
          if (item.type === "photo" || item.type === "video") {
            const tile = document.createElement("div");
            tile.className = "gallery-tile";
            tile.setAttribute("role", "button");
            tile.setAttribute("tabindex", "0");
            tile.setAttribute("aria-label", `Open ${item.type} ${item.name} from ${item.sender}`);

            if (item.type === "photo") {
              const img = document.createElement("img");
              img.src = item.url;
              img.alt = item.name;
              img.loading = "lazy";
              img.referrerPolicy = "no-referrer";
              img.onerror = () => img.replaceWith(createGalleryFallback(item.name));
              tile.appendChild(img);
            } else {
              const vid = document.createElement("video");
              vid.src = item.url;
              vid.muted = true;
              vid.playsInline = true;
              vid.preload = "metadata";
              tile.appendChild(vid);

              const badge = document.createElement("span");
              badge.className = "gallery-video-badge";
              badge.setAttribute("aria-hidden", "true");
              badge.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
              tile.appendChild(badge);
            }

            if (item.ext) {
              const extTag = document.createElement("span");
              extTag.className = "gallery-tile-ext";
              extTag.textContent = item.ext.replace(/^\./, "");
              tile.appendChild(extTag);
            }
            if (item.url) tile.appendChild(createTileDownloadAnchor(item));

            const scrim = document.createElement("div");
            scrim.className = "gallery-tile-scrim";
            scrim.innerHTML = `<span class="gallery-tile-sender">${escapeHtml(item.sender)}</span><span class="gallery-tile-date">${escapeHtml(item.date || formatBytes(item.size))}</span>`;
            tile.appendChild(scrim);

            const openVis = () => {
              const vIdx = galleryVisualItems.indexOf(item);
              if (vIdx >= 0) showGalleryLightbox(vIdx);
            };
            tile.onclick = openVis;
            tile.onkeydown = (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openVis();
              }
            };
            grid.appendChild(tile);
          } else if (item.type === "doc") {
            const meta = getDocTypeMeta(item.name, item.mime);
            const tile = document.createElement("div");
            tile.className = "gallery-doc-tile";
            tile.setAttribute("role", "button");
            tile.setAttribute("tabindex", "0");
            tile.setAttribute("aria-label", `Open document ${item.name}`);

            const nameEl = document.createElement("div");
            nameEl.className = "gallery-doc-tile-name";
            nameEl.textContent = item.name;
            nameEl.title = item.name;
            tile.appendChild(nameEl);

            if (item.url) tile.appendChild(createTileDownloadAnchor(item));

            const foot = document.createElement("div");
            foot.className = "gallery-doc-tile-foot";
            const badgeWrap = document.createElement("div");
            badgeWrap.className = "doc-type-icon";
            badgeWrap.innerHTML = createDocTypeSvg(meta);
            const metaTxt = document.createElement("div");
            metaTxt.className = "gallery-doc-tile-meta";
            metaTxt.textContent = item.url ? `${formatBytes(item.size)} · ${item.date || item.sender}` : `Not in ZIP · ${item.date || item.sender}`;
            foot.appendChild(badgeWrap);
            foot.appendChild(metaTxt);
            tile.appendChild(foot);

            const openDoc = () => {
              if (item.url && meta.canPreview) {
                openModal(`<iframe src="${item.url}" title="${escapeHtml(item.name)}"></iframe>`);
              } else if (item.msgId) {
                closeGalleryModal();
                jumpToMessage(chat, item.msgId);
              }
            };
            tile.onclick = openDoc;
            tile.onkeydown = (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openDoc();
              }
            };
            grid.appendChild(tile);
          } else if (item.type === "voice") {
            const tile = document.createElement("div");
            tile.className = "gallery-doc-tile";
            tile.setAttribute("role", "button");
            tile.setAttribute("tabindex", "0");
            tile.setAttribute("aria-label", `Play voice note ${item.name}`);

            const nameEl = document.createElement("div");
            nameEl.className = "gallery-doc-tile-name";
            nameEl.textContent = item.name;
            nameEl.title = item.name;
            tile.appendChild(nameEl);

            if (item.url) tile.appendChild(createTileDownloadAnchor(item));

            const foot = document.createElement("div");
            foot.className = "gallery-doc-tile-foot";
            const micBadge = document.createElement("div");
            micBadge.className = "gallery-link-icon";
            micBadge.innerHTML = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>`;
            const metaTxt = document.createElement("div");
            metaTxt.className = "gallery-doc-tile-meta";
            metaTxt.textContent = `${(item.ext || ".audio").toUpperCase()} · ${formatBytes(item.size)}`;
            foot.appendChild(micBadge);
            foot.appendChild(metaTxt);
            tile.appendChild(foot);

            const openVoice = () => {
              closeGalleryModal();
              setSidebarMode("voice");
              if (window.innerWidth <= 780) setMobileSidebarOpen(true);
              const tIdx = voiceTracks.findIndex((vt) => (item.msgId && vt.msgId === item.msgId) || vt.name.toLowerCase() === item.name.toLowerCase());
              if (tIdx >= 0) playVoiceTrack(tIdx, true);
            };
            tile.onclick = openVoice;
            tile.onkeydown = (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openVoice();
              }
            };
            grid.appendChild(tile);
          }
        }
        sec.appendChild(grid);
      }

      frag.appendChild(sec);
    }

    galleryGridBody.innerHTML = "";
    galleryGridBody.appendChild(frag);
  }

  function createGalleryFallback(filename) {
    const fb = document.createElement("div");
    fb.className = "gallery-tile-fallback";
    fb.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg><span>${escapeHtml(filename)}</span>`;
    return fb;
  }

  // WhatsApp Web Media Viewer Transform State (Zoom, Rotate, Drag-to-Pan)
  let lbZoom = 1;
  let lbRotate = 0;
  let lbPanX = 0;
  let lbPanY = 0;
  let lbDragging = false;
  let lbDragStartX = 0;
  let lbDragStartY = 0;
  let lbOriginX = 0;
  let lbOriginY = 0;

  function applyLightboxTransform() {
    const img = lightboxMediaFrame ? lightboxMediaFrame.querySelector("img") : null;
    if (img) {
      img.style.transform = `translate3d(${lbPanX}px, ${lbPanY}px, 0) scale(${lbZoom}) rotate(${lbRotate}deg)`;
    }
    if (lightboxZoomResetBtn) {
      lightboxZoomResetBtn.textContent = `${Math.round(lbZoom * 100)}%`;
    }
    if (lightboxZoomOutBtn) lightboxZoomOutBtn.disabled = lbZoom <= 1;
    if (lightboxZoomInBtn) lightboxZoomInBtn.disabled = lbZoom >= 4;
    if (lightboxStage) {
      lightboxStage.classList.toggle("zoomed", lbZoom > 1);
      lightboxStage.classList.toggle("dragging", lbDragging);
    }
  }

  function resetLightboxTransform() {
    lbZoom = 1;
    lbRotate = 0;
    lbPanX = 0;
    lbPanY = 0;
    lbDragging = false;
    applyLightboxTransform();
  }

  function syncLightboxReactBtn(chat, msg) {
    if (!lightboxReactBtn) return;
    const actor = (chat && chat.me) || "You";
    const mine = Boolean(msg && (msg.reactions || []).some((r) => r.sender === actor));
    lightboxReactBtn.classList.toggle("active", mine);
    lightboxReactBtn.setAttribute("aria-pressed", String(mine));
  }

  function clampLightboxPan() {
    if (lbZoom <= 1) {
      lbPanX = 0;
      lbPanY = 0;
      return;
    }
    const maxX = Math.max(220, Math.round(((lightboxStage && lightboxStage.clientWidth) || 800) * (lbZoom - 1) * 0.6));
    const maxY = Math.max(180, Math.round(((lightboxStage && lightboxStage.clientHeight) || 500) * (lbZoom - 1) * 0.6));
    lbPanX = Math.max(-maxX, Math.min(maxX, lbPanX));
    lbPanY = Math.max(-maxY, Math.min(maxY, lbPanY));
  }

  function setLightboxZoom(nextZoom) {
    const item = galleryVisualItems[galleryLightboxIdx];
    if (!item || item.type !== "photo") return;
    const clamped = Math.max(1, Math.min(4, Math.round(nextZoom * 100) / 100));
    lbZoom = clamped;
    if (lbZoom <= 1) {
      lbPanX = 0;
      lbPanY = 0;
      lbDragging = false;
    } else {
      clampLightboxPan();
    }
    applyLightboxTransform();
  }

  function rotateLightboxImage() {
    const item = galleryVisualItems[galleryLightboxIdx];
    if (!item || item.type !== "photo") return;
    lbRotate = (lbRotate + 90) % 360;
    applyLightboxTransform();
  }

  function showGalleryLightbox(idx) {
    if (!galleryVisualItems.length) return;
    closeReactionPicker();
    closeMessageMenu();
    stopLightboxVideo();
    stopGalleryPreviewAudio();
    resetLightboxTransform();
    galleryLightboxIdx = Math.max(0, Math.min(galleryVisualItems.length - 1, idx));
    const item = galleryVisualItems[galleryLightboxIdx];
    const chat = chats.find((c) => c.id === activeId);
    const linkedMsg = (chat && item.msgId) ? chat.messages.find((m) => m.id === item.msgId) : null;

    galleryGridBody.hidden = true;
    galleryToolbar.hidden = true;
    galleryLightbox.hidden = false;
    galleryBackToGridBtn.hidden = false;

    if (lightboxAvatar) {
      lightboxAvatar.textContent = (item.sender || "?").trim().charAt(0).toUpperCase() || "?";
      lightboxAvatar.style.background = senderColor(item.sender || "Media");
    }
    if (lightboxSenderName) lightboxSenderName.textContent = item.sender || "Media";
    if (lightboxTimestamp) {
      lightboxTimestamp.textContent = item.date
        ? `${item.date}${item.time ? " at " + item.time : ""}`
        : formatBytes(item.size);
    }
    if (lightboxZoomGroup) {
      lightboxZoomGroup.hidden = item.type !== "photo";
    }

    lightboxMediaFrame.innerHTML = "";
    if (item.type === "photo") {
      const img = document.createElement("img");
      img.src = item.url;
      img.alt = item.name;
      img.draggable = false;
      img.referrerPolicy = "no-referrer";
      img.onerror = () => img.replaceWith(createGalleryFallback(item.name));
      img.ondblclick = (e) => {
        e.preventDefault();
        setLightboxZoom(lbZoom > 1 ? 1 : 2);
      };
      lightboxMediaFrame.appendChild(img);
      applyLightboxTransform();
    } else {
      const vid = document.createElement("video");
      vid.src = item.url;
      vid.controls = true;
      vid.playsInline = true;
      vid.preload = "metadata";
      lightboxMediaFrame.appendChild(vid);
    }

    lightboxPrevBtn.disabled = galleryLightboxIdx <= 0;
    lightboxNextBtn.disabled = galleryLightboxIdx >= galleryVisualItems.length - 1;

    lightboxFileName.textContent = item.name;
    const metaParts = [
      `${galleryLightboxIdx + 1} of ${galleryVisualItems.length}`,
      item.sender,
      item.date ? `${item.date}${item.time ? " · " + item.time : ""}` : "",
      formatBytes(item.size)
    ].filter(Boolean);
    lightboxMetaDetails.textContent = metaParts.join(" · ");

    if (item.caption) {
      lightboxCaption.textContent = item.caption;
      lightboxCaption.hidden = false;
    } else {
      lightboxCaption.hidden = true;
    }

    lightboxDownloadBtn.href = item.url;
    lightboxDownloadBtn.download = item.name;

    if (linkedMsg) {
      if (lightboxReactBtn) {
        lightboxReactBtn.hidden = false;
        syncLightboxReactBtn(chat, linkedMsg);
        lightboxReactBtn.onclick = (e) => {
          e.stopPropagation();
          const rowEl = messagesEl.querySelector(`.row[data-msg-id="${CSS.escape(linkedMsg.id)}"]`);
          openReactionPicker(chat, linkedMsg, rowEl, lightboxReactBtn);
        };
      }
      if (lightboxStarBtn) {
        lightboxStarBtn.hidden = false;
        syncLightboxStarBtn(linkedMsg);
        lightboxStarBtn.onclick = (e) => {
          e.stopPropagation();
          toggleMessageStar(chat, linkedMsg, null);
        };
      }
      lightboxJumpMsgBtn.hidden = false;
      lightboxJumpMsgBtn.onclick = () => {
        closeGalleryModal();
        jumpToMessage(chat, item.msgId);
      };
    } else {
      if (lightboxReactBtn) lightboxReactBtn.hidden = true;
      if (lightboxStarBtn) lightboxStarBtn.hidden = true;
      lightboxJumpMsgBtn.hidden = true;
    }

    // Filmstrip thumbnails (photos & videos only)
    lightboxFilmstrip.innerHTML = "";
    galleryVisualItems.forEach((fItem, fIdx) => {
      const thumb = document.createElement("button");
      thumb.type = "button";
      thumb.className = "filmstrip-thumb" + (fIdx === galleryLightboxIdx ? " active" : "");
      thumb.setAttribute("aria-label", `View ${fItem.name}`);
      if (fItem.type === "photo") {
        const tImg = document.createElement("img");
        tImg.src = fItem.url;
        tImg.alt = "";
        tImg.loading = "lazy";
        thumb.appendChild(tImg);
      } else {
        const tVid = document.createElement("video");
        tVid.src = fItem.url;
        tVid.muted = true;
        tVid.preload = "metadata";
        thumb.appendChild(tVid);
      }
      thumb.onclick = () => showGalleryLightbox(fIdx);
      lightboxFilmstrip.appendChild(thumb);
    });
    const activeThumb = lightboxFilmstrip.querySelector(".filmstrip-thumb.active");
    if (activeThumb && typeof activeThumb.scrollIntoView === "function") {
      activeThumb.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  }

  function refreshGalleryForChat(chat) {
    if (!chat) return;
    galleryAllItems = collectChatGalleryMedia(chat);
    const photos = galleryAllItems.filter((i) => i.type === "photo").length;
    const videos = galleryAllItems.filter((i) => i.type === "video").length;
    const docs = galleryAllItems.filter((i) => i.type === "doc").length;
    const links = galleryAllItems.filter((i) => i.type === "link").length;
    const voices = galleryAllItems.filter((i) => i.type === "voice").length;
    const totalSize = galleryAllItems.reduce((sum, i) => sum + (i.size || 0), 0);

    galleryModalTitle.textContent = `All Media — ${chat.name}`;
    const summaryParts = [
      photos ? `${formatNum(photos)} ${photos === 1 ? "photo" : "photos"}` : "",
      videos ? `${formatNum(videos)} ${videos === 1 ? "video" : "videos"}` : "",
      docs ? `${formatNum(docs)} ${docs === 1 ? "doc" : "docs"}` : "",
      links ? `${formatNum(links)} ${links === 1 ? "link" : "links"}` : "",
      voices ? `${formatNum(voices)} voice` : "",
      totalSize ? formatBytes(totalSize) : ""
    ].filter(Boolean);
    galleryModalSub.textContent = summaryParts.length ? summaryParts.join(" · ") : "No media, docs, links, or voice notes";

    const uniqueSenders = [...new Set(galleryAllItems.map((i) => i.sender))];
    const prevSender = gallerySenderSelect.value;
    gallerySenderSelect.innerHTML = `<option value="">All Senders</option>` +
      uniqueSenders.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join("");
    if (uniqueSenders.includes(prevSender)) gallerySenderSelect.value = prevSender;

    renderGalleryGrid();
  }

  function openGalleryModal(opts = {}) {
    const chat = chats.find((c) => c.id === activeId);
    if (!chat) return;
    closeDateJumper();
    closeReactionPicker();
    closeMessageMenu();
    closeStatsModal();
    closeWordCloudModal();
    closeCompareModal();
    closeStarredExportModal();
    closeExportBackupModal();

    galleryOpenedFromChat = Boolean(opts.fromChat);
    galleryFilter = opts.initialTab || "all";
    if (galleryExtSelect) galleryExtSelect.value = "";
    if (gallerySenderSelect) gallerySenderSelect.value = "";
    if (gallerySortSelect) gallerySortSelect.value = opts.fromChat ? "oldest" : "newest";

    refreshGalleryForChat(chat);
    galleryModal.classList.add("open");
    syncBodyScrollLock();

    if (opts.startMediaName || opts.startMsgId) {
      const targetIdx = galleryVisualItems.findIndex((item) =>
        (opts.startMsgId && item.msgId === opts.startMsgId) ||
        (opts.startMediaName && item.name.toLowerCase() === opts.startMediaName.toLowerCase())
      );
      if (targetIdx >= 0) {
        showGalleryLightbox(targetIdx);
        lightboxNextBtn.focus();
        return;
      }
    }
    $("galleryClose").focus();
  }

  function closeGalleryModal() {
    if (!galleryModal) return;
    closeReactionPicker();
    closeMessageMenu();
    stopLightboxVideo();
    stopGalleryPreviewAudio();
    resetLightboxTransform();
    galleryLightboxIdx = -1;
    galleryModal.classList.remove("open");
    syncBodyScrollLock();
  }

  // =========================================================================
  // Dedicated Voice Note Player Playlist Sidebar Mode
  // =========================================================================
  const VOICE_SPEEDS = [0.75, 1, 1.25, 1.5, 2];
  const playlistAudio = new Audio();
  playlistAudio.preload = "metadata";

  let sidebarMode = "chats";
  let voiceTracks = [];
  let voiceCurrentIdx = -1;
  let isSeekingVoice = false;
  let voiceSpeed = Number(safeGetStorage("wa_viewer_voice_speed", "1")) || 1;
  if (!VOICE_SPEEDS.includes(voiceSpeed)) voiceSpeed = 1;
  let voiceContinuous = safeGetStorage("wa_viewer_voice_continuous", "true") !== "false";

  function pauseInlineMedia(exceptEl) {
    document.querySelectorAll("#messages audio, #messages video, #galleryModal video").forEach((el) => {
      if (el !== exceptEl && !el.paused) {
        try { el.pause(); } catch { /* ignore */ }
      }
    });
  }

  document.addEventListener("play", (e) => {
    const target = e.target;
    if (!(target instanceof HTMLMediaElement)) return;
    pauseInlineMedia(target);
    if (target !== galleryPreviewAudio) {
      stopGalleryPreviewAudio();
    }
    if (target !== playlistAudio && !playlistAudio.paused) {
      playlistAudio.pause();
    }
  }, true);

  function setSidebarMode(mode) {
    sidebarMode = mode === "voice" ? "voice" : "chats";
    const isVoice = sidebarMode === "voice";
    if (sidebarTabChats) {
      sidebarTabChats.classList.toggle("active", !isVoice);
      sidebarTabChats.setAttribute("aria-selected", String(!isVoice));
    }
    if (sidebarTabVoice) {
      sidebarTabVoice.classList.toggle("active", isVoice);
      sidebarTabVoice.setAttribute("aria-selected", String(isVoice));
    }
    if (sidebarChatsView) sidebarChatsView.hidden = isVoice;
    if (sidebarVoiceView) sidebarVoiceView.hidden = !isVoice;
  }

  function collectChatVoiceNotes(chat) {
    if (!chat || !chat.mediaMap) return [];
    const tracks = [];
    const seen = new Set();

    for (const m of chat.messages) {
      if (m.system) continue;
      const attName = extractAttachmentName(m.body);
      if (!attName) continue;
      const media = findMedia(chat, attName);
      if (!media) continue;
      if (classifyMediaCategory(media.mime, media.name) !== "voiceNotes") continue;

      const lowerKey = cleanInvisibleChars(media.name).toLowerCase();
      seen.add(lowerKey);
      tracks.push({
        index: tracks.length,
        msgId: m.id,
        name: media.name,
        url: media.url,
        blob: media.blob || null,
        mime: media.mime,
        size: media.size,
        sender: m.sender || "Unknown",
        date: m.date || "",
        time: m.time || "",
        media
      });
    }

    for (const [name, media] of chat.mediaMap.entries()) {
      const lowerKey = cleanInvisibleChars(name).toLowerCase();
      if (seen.has(lowerKey)) continue;
      if (classifyMediaCategory(media.mime, name) !== "voiceNotes") continue;
      seen.add(lowerKey);
      tracks.push({
        index: tracks.length,
        msgId: null,
        name: media.name,
        url: media.url,
        blob: media.blob || null,
        mime: media.mime,
        size: media.size,
        sender: "Archive",
        date: "",
        time: "",
        media
      });
    }

    return tracks;
  }

  function syncVoicePlayButtonUI() {
    if (!voicePlayPauseBtn) return;
    const playing = !playlistAudio.paused && !playlistAudio.ended && voiceCurrentIdx >= 0;
    const playIcon = voicePlayPauseBtn.querySelector(".icon-play");
    const pauseIcon = voicePlayPauseBtn.querySelector(".icon-pause");
    if (playIcon) playIcon.hidden = playing;
    if (pauseIcon) pauseIcon.hidden = !playing;
    voicePlayPauseBtn.setAttribute("aria-label", playing ? "Pause voice note" : "Play voice note");

    voiceTrackList.querySelectorAll(".voice-track").forEach((el, idx) => {
      const isCurrent = idx === voiceCurrentIdx;
      el.classList.toggle("active", isCurrent);
      const idxEl = el.querySelector(".voice-track-idx");
      if (idxEl) {
        idxEl.innerHTML = isCurrent && playing
          ? `<span class="voice-eq" aria-hidden="true"><i></i><i></i><i></i></span>`
          : String(idx + 1);
      }
    });
  }

  function syncVoiceDeckMeta() {
    if (voiceSpeedBtn) voiceSpeedBtn.textContent = `${voiceSpeed}×`;
    if (voiceContinuousBtn) {
      voiceContinuousBtn.classList.toggle("active", voiceContinuous);
      voiceContinuousBtn.setAttribute("aria-pressed", String(voiceContinuous));
    }
    const track = voiceTracks[voiceCurrentIdx];
    if (!track) {
      if (voiceNowSender) voiceNowSender.textContent = "Ready to play";
      if (voiceNowIndex) voiceNowIndex.textContent = `0 / ${voiceTracks.length}`;
      if (voiceNowFile) voiceNowFile.textContent = "Select a voice note below";
      if (voiceTimeCurrent) voiceTimeCurrent.textContent = "0:00";
      if (voiceTimeTotal) voiceTimeTotal.textContent = "0:00";
      if (voiceSeek) { voiceSeek.value = "0"; voiceSeek.max = "100"; }
      return;
    }
    if (voiceNowSender) {
      voiceNowSender.textContent = track.sender;
      voiceNowSender.style.color = senderColor(track.sender);
    }
    if (voiceNowIndex) voiceNowIndex.textContent = `${voiceCurrentIdx + 1} / ${voiceTracks.length}`;
    if (voiceNowFile) {
      const when = [track.date, track.time].filter(Boolean).join(" · ");
      voiceNowFile.textContent = when ? `${when} · ${track.name}` : track.name;
    }
  }

  function resetVoicePlayer() {
    try {
      playlistAudio.pause();
      playlistAudio.removeAttribute("src");
      playlistAudio.load();
    } catch {
      // Ignore audio reset errors
    }
    voiceCurrentIdx = -1;
    syncVoiceDeckMeta();
    syncVoicePlayButtonUI();
  }

  function playVoiceTrack(idx, autoPlay = true) {
    if (idx < 0 || idx >= voiceTracks.length) return;
    const track = voiceTracks[idx];
    const isSameTrack = idx === voiceCurrentIdx && playlistAudio.src === track.url;
    voiceCurrentIdx = idx;

    if (!isSameTrack) {
      playlistAudio.src = track.url;
      playlistAudio.playbackRate = voiceSpeed;
      if (voiceSeek) voiceSeek.value = "0";
      if (voiceTimeCurrent) voiceTimeCurrent.textContent = "0:00";
      if (voiceTimeTotal) voiceTimeTotal.textContent = track.media.durationSec ? formatDuration(track.media.durationSec) : "0:00";
    }
    syncVoiceDeckMeta();

    if (autoPlay) {
      pauseInlineMedia(null);
      stopGalleryPreviewAudio();
      playlistAudio.playbackRate = voiceSpeed;
      const playPromise = playlistAudio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          syncVoicePlayButtonUI();
          showToast(`Unable to play "${track.name}" in this browser — use Download instead.`, "error");
        });
      }
    }
    syncVoicePlayButtonUI();

    const activeRow = voiceTrackList.querySelectorAll(".voice-track")[idx];
    if (activeRow && typeof activeRow.scrollIntoView === "function") {
      activeRow.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  let voiceProbeToken = 0;

  function probeTrackDurations(tracks) {
    const token = ++voiceProbeToken;
    const queue = tracks.filter((t) => !t.media.durationSec);
    if (!queue.length) return;
    let cursor = 0;
    const concurrency = Math.min(3, queue.length);

    const runNext = () => {
      if (token !== voiceProbeToken || cursor >= queue.length) return;
      const track = queue[cursor++];
      const probe = new Audio();
      probe.preload = "metadata";
      probe.src = track.url;
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        try {
          probe.removeAttribute("src");
          probe.load();
        } catch {
          // Ignore probe teardown errors
        }
        runNext();
      };
      probe.addEventListener("loadedmetadata", () => {
        if (token === voiceProbeToken && Number.isFinite(probe.duration) && probe.duration > 0) {
          track.media.durationSec = probe.duration;
          const durEl = voiceTrackList.querySelector(`.voice-track[data-track-idx="${track.index}"] .voice-track-dur`);
          if (durEl) durEl.textContent = formatDuration(probe.duration);
        }
        finish();
      }, { once: true });
      probe.addEventListener("error", finish, { once: true });
    };

    for (let i = 0; i < concurrency; i++) runNext();
  }

  function renderVoicePlaylist(chat) {
    voiceTracks = chat ? collectChatVoiceNotes(chat) : [];
    if (sidebarVoiceCount) sidebarVoiceCount.textContent = String(voiceTracks.length);

    if (!chat) {
      voicePlaylistTitle.textContent = "Voice Notes";
      voicePlaylistSub.textContent = "Load a chat with audio attachments";
      voiceDownloadAllBtn.disabled = true;
      voiceDeck.hidden = true;
      voiceTrackList.innerHTML = `
        <div class="voice-empty">
          <strong>No active chat</strong>
          <span>Open a WhatsApp backup or load the Sample Chat to play voice notes continuously.</span>
        </div>
      `;
      return;
    }

    const totalSize = voiceTracks.reduce((sum, t) => sum + (t.size || 0), 0);
    const opusCount = voiceTracks.filter((t) => /\.(opus|ogg|oga)$/i.test(t.name) || String(t.mime || "").includes("opus")).length;
    voicePlaylistTitle.textContent = chat.name;
    voicePlaylistSub.textContent = voiceTracks.length
      ? `${formatNum(voiceTracks.length)} ${voiceTracks.length === 1 ? "voice note" : "voice notes"}${opusCount > 0 ? ` (${opusCount} OPUS)` : ""} · ${formatBytes(totalSize)}`
      : "No OPUS / audio voice notes in archive";
    voiceDownloadAllBtn.disabled = voiceTracks.length === 0 || isBundlingVoiceZip;
    if (voiceDownloadAllLabel && !isBundlingVoiceZip) {
      voiceDownloadAllLabel.textContent = opusCount > 0 ? `OPUS ZIP (${voiceTracks.length})` : `Voice ZIP (${voiceTracks.length})`;
    }

    if (voiceTracks.length === 0) {
      voiceDeck.hidden = true;
      voiceTrackList.innerHTML = `
        <div class="voice-empty">
          <strong>No voice notes found</strong>
          <span>Export your WhatsApp chat with <strong>Include media</strong> as a <code>.zip</code> to listen to OPUS, M4A, MP3, or WAV voice notes in sequence.</span>
        </div>
      `;
      return;
    }

    voiceDeck.hidden = false;
    if (voiceCurrentIdx >= voiceTracks.length) voiceCurrentIdx = -1;
    syncVoiceDeckMeta();

    const frag = document.createDocumentFragment();
    voiceTracks.forEach((track, idx) => {
      const row = document.createElement("div");
      row.className = "voice-track" + (idx === voiceCurrentIdx ? " active" : "");
      row.dataset.trackIdx = String(idx);
      row.setAttribute("role", "button");
      row.setAttribute("tabindex", "0");
      row.setAttribute("aria-label", `Play voice note ${idx + 1} from ${track.sender}`);

      const subText = [track.date, track.time, formatBytes(track.size)].filter(Boolean).join(" · ");
      const durText = track.media.durationSec ? formatDuration(track.media.durationSec) : "—";

      row.innerHTML = `
        <span class="voice-track-idx">${idx + 1}</span>
        <div class="voice-track-main">
          <div class="voice-track-top">
            <span class="voice-track-sender" style="color:${senderColor(track.sender)}">${escapeHtml(track.sender)}</span>
            <span class="voice-track-dur">${durText}</span>
          </div>
          <span class="voice-track-sub" title="${escapeHtml(track.name)}">${escapeHtml(subText || track.name)}</span>
        </div>
        <div class="voice-track-actions">
          ${track.msgId ? `<button class="voice-track-action voice-jump-btn" type="button" title="Jump to message in chat" aria-label="Jump to message in chat"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></button>` : ""}
          <a class="voice-track-action" href="${track.url}" download="${escapeHtml(track.name)}" title="Download ${escapeHtml(track.name)}" aria-label="Download ${escapeHtml(track.name)}"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg></a>
        </div>
      `;

      const toggleThisTrack = () => {
        if (voiceCurrentIdx === idx && !playlistAudio.paused) {
          playlistAudio.pause();
        } else {
          playVoiceTrack(idx, true);
        }
      };

      row.onclick = toggleThisTrack;
      row.onkeydown = (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleThisTrack();
        }
      };

      const jumpBtn = row.querySelector(".voice-jump-btn");
      if (jumpBtn) {
        jumpBtn.onclick = (e) => {
          e.stopPropagation();
          jumpToMessage(chat, track.msgId);
        };
      }
      const dlLink = row.querySelector("a.voice-track-action");
      if (dlLink) {
        dlLink.onclick = (e) => e.stopPropagation();
      }

      frag.appendChild(row);
    });

    voiceTrackList.innerHTML = "";
    voiceTrackList.appendChild(frag);
    syncVoicePlayButtonUI();
    probeTrackDurations(voiceTracks);
  }

  let isBundlingVoiceZip = false;

  async function downloadAllVoiceNotes(opts = {}) {
    if (isBundlingVoiceZip) return;
    const chat = chats.find((c) => c.id === activeId);
    if (!chat || voiceTracks.length === 0) return;

    const opusOnly = Boolean(opts && opts.opusOnly);
    isBundlingVoiceZip = true;
    if (voiceDownloadAllBtn) voiceDownloadAllBtn.disabled = true;
    if (galleryVoiceZipBtn) galleryVoiceZipBtn.disabled = true;
    if (voiceDownloadAllLabel) voiceDownloadAllLabel.textContent = "Zipping 0%…";
    if (galleryVoiceZipLabel) galleryVoiceZipLabel.textContent = "Zipping 0%…";

    try {
      const exporter = window.ChatReportExporter;
      if (exporter && typeof exporter.exportVoiceNotesZip === "function") {
        const payloadTracks = voiceTracks.map((t) => ({
          name: t.name,
          url: t.url,
          blob: t.blob || (t.media && t.media.blob) || null,
          mime: t.mime,
          sender: t.sender,
          date: t.date,
          time: t.time,
          durationSec: t.media && Number.isFinite(t.media.durationSec) ? t.media.durationSec : null
        }));
        const result = await exporter.exportVoiceNotesZip(
          { name: chat.name },
          payloadTracks,
          {
            opusOnly,
            onProgress: ({ percent }) => {
              const txt = `Zipping ${Math.min(99, Math.max(0, percent || 0))}%…`;
              if (voiceDownloadAllLabel) voiceDownloadAllLabel.textContent = txt;
              if (galleryVoiceZipLabel) galleryVoiceZipLabel.textContent = txt;
            }
          }
        );
        const opusNote = result.opusCount > 0 ? `, ${result.opusCount} OPUS` : "";
        showToast(
          `Bundled ${result.fileName} (${result.trackCount} ${result.trackCount === 1 ? "voice note" : "voice notes"}${opusNote} · ${formatBytes(result.sizeBytes)})`,
          "success"
        );
      } else {
        const entries = [];
        for (const track of voiceTracks) {
          const res = await fetch(track.url);
          const bytes = new Uint8Array(await res.arrayBuffer());
          entries.push({ name: track.name, bytes });
        }
        const zipBlob = buildStoreZip(entries);
        const zipUrl = URL.createObjectURL(zipBlob);
        const safeChat = (chat.name || "whatsapp-chat")
          .replace(/[^a-z0-9_\-]+/gi, "-")
          .replace(/^-+|-+$/g, "")
          .toLowerCase() || "whatsapp-chat";
        const fileName = `${safeChat}-voice-notes.zip`;

        const a = document.createElement("a");
        a.href = zipUrl;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(zipUrl), 2500);
        showToast(`Downloaded ${fileName} (${entries.length} voice notes)`, "success");
      }
    } catch (err) {
      showToast(`Voice notes ZIP failed: ${err.message || "Unexpected error"}`, "error");
    } finally {
      isBundlingVoiceZip = false;
      const freshOpusCount = voiceTracks.filter((t) => /\.(opus|ogg|oga)$/i.test(t.name) || String(t.mime || "").includes("opus")).length;
      const freshLabel = voiceTracks.length > 0
        ? (freshOpusCount > 0 ? `OPUS ZIP (${voiceTracks.length})` : `Voice ZIP (${voiceTracks.length})`)
        : "OPUS ZIP";
      if (voiceDownloadAllBtn) voiceDownloadAllBtn.disabled = voiceTracks.length === 0;
      if (galleryVoiceZipBtn) galleryVoiceZipBtn.disabled = voiceTracks.length === 0;
      if (voiceDownloadAllLabel) voiceDownloadAllLabel.textContent = freshLabel;
      if (galleryVoiceZipLabel) galleryVoiceZipLabel.textContent = freshLabel;
    }
  }

  playlistAudio.addEventListener("loadedmetadata", () => {
    playlistAudio.playbackRate = voiceSpeed;
    if (Number.isFinite(playlistAudio.duration)) {
      if (voiceSeek) voiceSeek.max = String(playlistAudio.duration);
      if (voiceTimeTotal) voiceTimeTotal.textContent = formatDuration(playlistAudio.duration);
    }
  });
  playlistAudio.addEventListener("timeupdate", () => {
    if (isSeekingVoice) return;
    if (voiceTimeCurrent) voiceTimeCurrent.textContent = formatDuration(playlistAudio.currentTime);
    if (voiceSeek && Number.isFinite(playlistAudio.duration) && playlistAudio.duration > 0) {
      voiceSeek.max = String(playlistAudio.duration);
      voiceSeek.value = String(playlistAudio.currentTime);
    }
  });
  playlistAudio.addEventListener("play", syncVoicePlayButtonUI);
  playlistAudio.addEventListener("pause", syncVoicePlayButtonUI);
  playlistAudio.addEventListener("ended", () => {
    if (voiceContinuous && voiceCurrentIdx + 1 < voiceTracks.length) {
      playVoiceTrack(voiceCurrentIdx + 1, true);
    } else {
      syncVoicePlayButtonUI();
    }
  });
  playlistAudio.addEventListener("error", () => {
    const track = voiceTracks[voiceCurrentIdx];
    syncVoicePlayButtonUI();
    if (track) {
      showToast(`Could not play "${track.name}" in this browser — use Download to open locally.`, "error");
    }
  });

  if (voiceSeek) {
    voiceSeek.addEventListener("input", () => {
      isSeekingVoice = true;
      if (voiceTimeCurrent) voiceTimeCurrent.textContent = formatDuration(Number(voiceSeek.value));
    });
    voiceSeek.addEventListener("change", () => {
      if (Number.isFinite(playlistAudio.duration)) {
        playlistAudio.currentTime = Number(voiceSeek.value);
      }
      isSeekingVoice = false;
    });
  }
  if (voicePlayPauseBtn) {
    voicePlayPauseBtn.onclick = () => {
      if (!voiceTracks.length) return;
      if (voiceCurrentIdx < 0) {
        playVoiceTrack(0, true);
      } else if (playlistAudio.paused || playlistAudio.ended) {
        if (playlistAudio.ended) playlistAudio.currentTime = 0;
        pauseInlineMedia(null);
        playlistAudio.playbackRate = voiceSpeed;
        playlistAudio.play().catch(() => syncVoicePlayButtonUI());
      } else {
        playlistAudio.pause();
      }
    };
  }
  if (voicePrevBtn) {
    voicePrevBtn.onclick = () => {
      if (!voiceTracks.length) return;
      if (playlistAudio.currentTime > 3) {
        playlistAudio.currentTime = 0;
      } else {
        playVoiceTrack(voiceCurrentIdx > 0 ? voiceCurrentIdx - 1 : voiceTracks.length - 1, true);
      }
    };
  }
  if (voiceNextBtn) {
    voiceNextBtn.onclick = () => {
      if (!voiceTracks.length) return;
      playVoiceTrack(voiceCurrentIdx + 1 < voiceTracks.length ? voiceCurrentIdx + 1 : 0, true);
    };
  }
  if (voiceSpeedBtn) {
    voiceSpeedBtn.onclick = () => {
      const nextIdx = (VOICE_SPEEDS.indexOf(voiceSpeed) + 1) % VOICE_SPEEDS.length;
      voiceSpeed = VOICE_SPEEDS[nextIdx];
      safeSetStorage("wa_viewer_voice_speed", String(voiceSpeed));
      playlistAudio.playbackRate = voiceSpeed;
      syncVoiceDeckMeta();
    };
  }
  if (voiceContinuousBtn) {
    voiceContinuousBtn.onclick = () => {
      voiceContinuous = !voiceContinuous;
      safeSetStorage("wa_viewer_voice_continuous", String(voiceContinuous));
      syncVoiceDeckMeta();
    };
  }
  if (voiceDownloadAllBtn) voiceDownloadAllBtn.onclick = downloadAllVoiceNotes;
  if (sidebarTabChats) sidebarTabChats.onclick = () => setSidebarMode("chats");
  if (sidebarTabVoice) sidebarTabVoice.onclick = () => setSidebarMode("voice");
  syncVoiceDeckMeta();
  renderVoicePlaylist(null);

  function openModal(html) {
    modalBody.innerHTML = html;
    modal.classList.add("open");
    syncBodyScrollLock();
  }
  $("modalClose").onclick = () => {
    modal.classList.remove("open");
    modalBody.innerHTML = "";
    syncBodyScrollLock();
  };
  modal.onclick = (e) => { if (e.target === modal) $("modalClose").click(); };

  $("statsBtn").onclick = openStatsModal;
  $("sidebarStatsBtn").onclick = openStatsModal;
  if (analyticsWidgetBtn) analyticsWidgetBtn.onclick = () => toggleAnalyticsWidget();
  if (sidebarAnalyticsBtn) sidebarAnalyticsBtn.onclick = () => toggleAnalyticsWidget();
  if (sidebarExportPdfBtn) {
    sidebarExportPdfBtn.onclick = () => exportStatsPdf(chats.find((c) => c.id === activeId), sidebarExportPdfBtn);
  }
  $("statsModalClose").onclick = closeStatsModal;
  $("statsExportPdfBtn").onclick = (e) => exportStatsPdf(chats.find((c) => c.id === activeId), e.currentTarget);
  $("statsExportCsvBtn").onclick = () => exportStatsCsv(chats.find((c) => c.id === activeId));
  $("statsExportJsonBtn").onclick = () => exportChatJson(chats.find((c) => c.id === activeId));
  $("statsExportTxtBtn").onclick = () => exportChatTxt(chats.find((c) => c.id === activeId));
  const statsExportZipBtn = $("statsExportZipBtn");
  if (statsExportZipBtn) statsExportZipBtn.onclick = (e) => exportAllLoadedChatsZip(e.currentTarget);
  if (exportAllZipBtn) exportAllZipBtn.onclick = (e) => exportAllLoadedChatsZip(e.currentTarget);
  statsModal.onclick = (e) => { if (e.target === statsModal) closeStatsModal(); };

  $("galleryBtn").onclick = () => openGalleryModal({ fromChat: false });
  $("sidebarGalleryBtn").onclick = () => openGalleryModal({ fromChat: false });
  $("galleryClose").onclick = closeGalleryModal;
  galleryModal.onclick = (e) => { if (e.target === galleryModal) closeGalleryModal(); };
  galleryBackToGridBtn.onclick = () => {
    galleryOpenedFromChat = false;
    renderGalleryGrid();
  };
  [galleryFilterAll, galleryFilterPhotos, galleryFilterVideos, galleryFilterDocs, galleryFilterLinks, galleryFilterVoice].forEach((btn) => {
    if (!btn) return;
    btn.onclick = () => {
      galleryFilter = btn.dataset.filter || "all";
      renderGalleryGrid();
    };
  });
  if (galleryExtSelect) galleryExtSelect.onchange = renderGalleryGrid;
  gallerySenderSelect.onchange = renderGalleryGrid;
  gallerySortSelect.onchange = renderGalleryGrid;
  lightboxPrevBtn.onclick = () => { if (galleryLightboxIdx > 0) showGalleryLightbox(galleryLightboxIdx - 1); };
  lightboxNextBtn.onclick = () => { if (galleryLightboxIdx < galleryVisualItems.length - 1) showGalleryLightbox(galleryLightboxIdx + 1); };
  if (lightboxZoomInBtn) lightboxZoomInBtn.onclick = () => setLightboxZoom(lbZoom + 0.5);
  if (lightboxZoomOutBtn) lightboxZoomOutBtn.onclick = () => setLightboxZoom(lbZoom - 0.5);
  if (lightboxZoomResetBtn) lightboxZoomResetBtn.onclick = () => resetLightboxTransform();
  if (lightboxRotateBtn) lightboxRotateBtn.onclick = () => rotateLightboxImage();

  if (lightboxStage) {
    lightboxStage.addEventListener("wheel", (e) => {
      const item = galleryVisualItems[galleryLightboxIdx];
      if (!item || item.type !== "photo") return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.25 : -0.25;
      setLightboxZoom(lbZoom + delta);
    }, { passive: false });

    lightboxStage.addEventListener("pointerdown", (e) => {
      if (lbZoom <= 1 || e.button !== 0) return;
      if (e.target.closest("button")) return;
      e.preventDefault();
      lbDragging = true;
      lbDragStartX = e.clientX;
      lbDragStartY = e.clientY;
      lbOriginX = lbPanX;
      lbOriginY = lbPanY;
      if (typeof lightboxStage.setPointerCapture === "function") {
        try { lightboxStage.setPointerCapture(e.pointerId); } catch {}
      }
      applyLightboxTransform();
    });

    lightboxStage.addEventListener("pointermove", (e) => {
      if (!lbDragging) return;
      lbPanX = lbOriginX + (e.clientX - lbDragStartX);
      lbPanY = lbOriginY + (e.clientY - lbDragStartY);
      clampLightboxPan();
      applyLightboxTransform();
    });

    const endDrag = () => {
      if (!lbDragging) return;
      lbDragging = false;
      applyLightboxTransform();
    };
    lightboxStage.addEventListener("pointerup", endDrag);
    lightboxStage.addEventListener("pointercancel", endDrag);

    // Native mobile swipe left/right between photos & videos (only when unzoomed)
    let lbTouchStartX = 0;
    let lbTouchStartY = 0;
    let lbTouchActive = false;
    lightboxStage.addEventListener("touchstart", (e) => {
      if (lbZoom > 1 || e.touches.length !== 1) {
        lbTouchActive = false;
        return;
      }
      lbTouchStartX = e.touches[0].clientX;
      lbTouchStartY = e.touches[0].clientY;
      lbTouchActive = true;
    }, { passive: true });
    lightboxStage.addEventListener("touchend", (e) => {
      if (!lbTouchActive || lbZoom > 1 || !e.changedTouches || !e.changedTouches.length) return;
      lbTouchActive = false;
      const dx = e.changedTouches[0].clientX - lbTouchStartX;
      const dy = e.changedTouches[0].clientY - lbTouchStartY;
      if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        const nextIdx = galleryLightboxIdx + (dx < 0 ? 1 : -1);
        if (nextIdx >= 0 && nextIdx < galleryVisualItems.length) {
          showGalleryLightbox(nextIdx);
        }
      }
    }, { passive: true });
    lightboxStage.addEventListener("touchcancel", () => { lbTouchActive = false; }, { passive: true });
  }

  if (galleryVoiceZipBtn) {
    galleryVoiceZipBtn.onclick = () => {
      const extVal = galleryExtSelect ? String(galleryExtSelect.value || "").toLowerCase() : "";
      const opusOnly = extVal === ".opus" || extVal === "opus" || extVal === ".ogg" || extVal === "ogg";
      downloadAllVoiceNotes({ opusOnly });
    };
  }

  $("voiceNotesBtn").onclick = () => {
    setSidebarMode("voice");
    if (window.innerWidth <= 780) setMobileSidebarOpen(true);
  };

  if (starredFilterBtn) {
    starredFilterBtn.onclick = () => {
      const c = chats.find((x) => x.id === activeId);
      if (!c) return;
      filterSelect.value = filterSelect.value === "starred" ? "all" : "starred";
      renderMessages(c);
    };
  }

  // =========================================================================
  // Quick Date Jumper Popover (Click any date pill in chat)
  // =========================================================================
  let closeDateJumperCleanup = null;

  function closeDateJumper() {
    if (closeDateJumperCleanup) {
      closeDateJumperCleanup();
      closeDateJumperCleanup = null;
    }
  }

  function openDateJumper(chat, activeDate, anchorEl) {
    closeDateJumper();
    closeReactionPicker();
    closeMessageMenu();
    if (!chat || !anchorEl) return;

    const pills = Array.from(messagesEl.querySelectorAll(".date-pill"));
    if (pills.length <= 1) return;

    const countsByDate = new Map();
    for (const m of chat.messages) {
      if (m.system || !m.date) continue;
      countsByDate.set(m.date, (countsByDate.get(m.date) || 0) + 1);
    }

    const pop = document.createElement("div");
    pop.className = "date-jumper-popover";
    pop.setAttribute("role", "menu");
    pop.setAttribute("aria-label", "Jump to date");
    pop.innerHTML = `<div class="date-jumper-head">Jump to Date (${pills.length})</div><div class="date-jumper-list"></div>`;
    const list = pop.querySelector(".date-jumper-list");

    for (const pill of pills) {
      const d = pill.dataset.date || pill.textContent;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "date-jumper-item" + (d === activeDate ? " active" : "");
      btn.setAttribute("role", "menuitem");
      const cnt = countsByDate.get(d) || 0;
      btn.innerHTML = `<strong>${escapeHtml(d)}</strong><span>${cnt} ${cnt === 1 ? "msg" : "msgs"}</span>`;
      btn.onclick = (e) => {
        e.stopPropagation();
        closeDateJumper();
        pill.scrollIntoView({ behavior: "smooth", block: "center" });
        pill.classList.add("jump-highlight");
        setTimeout(() => pill.classList.remove("jump-highlight"), 1600);
      };
      list.appendChild(btn);
    }

    document.body.appendChild(pop);
    const rect = anchorEl.getBoundingClientRect();
    const pRect = pop.getBoundingClientRect();
    let top = rect.bottom + 6;
    if (top + pRect.height > window.innerHeight - 12) {
      top = Math.max(12, rect.top - pRect.height - 6);
    }
    const left = Math.max(10, Math.min(window.innerWidth - pRect.width - 10, rect.left + (rect.width - pRect.width) / 2));
    pop.style.top = `${Math.round(top)}px`;
    pop.style.left = `${Math.round(left)}px`;

    const onOutside = (e) => {
      if (!pop.contains(e.target) && !anchorEl.contains(e.target)) closeDateJumper();
    };
    const onScroll = () => closeDateJumper();
    setTimeout(() => {
      document.addEventListener("click", onOutside);
      messagesEl.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
    }, 0);

    closeDateJumperCleanup = () => {
      pop.remove();
      document.removeEventListener("click", onOutside);
      messagesEl.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }

  // =========================================================================
  // Starred & Bookmarked Messages Export Modal (Summary List + PDF)
  // =========================================================================
  function collectStarredItems(chat) {
    if (!chat) return [];
    const items = [];
    for (const m of chat.messages) {
      if (m.system || !m.starred) continue;
      const attName = extractAttachmentName(m.body);
      const media = attName ? findMedia(chat, attName) : null;
      const cleanText = attName ? stripAttachmentMeta(m.body) : m.body;
      items.push({
        id: m.id,
        date: m.date,
        time: m.time,
        sender: m.sender,
        text: cleanText,
        rawBody: m.body,
        attachmentName: attName || "",
        attachmentSize: media && media.size ? formatBytes(media.size) : "",
        reactions: (m.reactions || []).map((r) => ({ emoji: r.emoji, sender: r.sender }))
      });
    }
    return items;
  }

  function renderStarredExportModal(chat) {
    if (!starredExportModal || !starredExportBody) return;
    if (!chat) {
      closeStarredExportModal();
      return;
    }
    const items = collectStarredItems(chat);
    const uniqueSenders = new Set(items.map((x) => x.sender).filter(Boolean)).size;
    if (starredExportSub) {
      starredExportSub.textContent = items.length
        ? `${chat.name} · ${formatNum(items.length)} starred ${items.length === 1 ? "message" : "messages"} from ${uniqueSenders} ${uniqueSenders === 1 ? "sender" : "senders"}`
        : `${chat.name} · No starred messages yet`;
    }

    const disableExport = items.length === 0;
    [starredDownloadPresetBtn, starredCopyBtn, starredPresetSelect].forEach((b) => {
      if (b) b.disabled = disableExport;
    });
    syncStarredDownloadBtnLabel();

    starredExportBody.innerHTML = "";
    if (items.length === 0) {
      starredExportBody.innerHTML = `
        <div class="compare-empty-state">
          <h3>No starred messages yet</h3>
          <p>Open any message's dropdown menu (⌄) — or long-press on mobile — and select Star message to bookmark key quotes, receipts, or links. Then come back here to export a clean summary list, CSV, or PDF document.</p>
        </div>
      `;
      return;
    }

    const groups = new Map();
    for (const item of items) {
      const key = item.date || "Undated";
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
    }

    const frag = document.createDocumentFragment();
    for (const [dateStr, groupItems] of groups.entries()) {
      const groupEl = document.createElement("div");
      groupEl.className = "starred-date-group";
      const label = document.createElement("div");
      label.className = "starred-date-label";
      label.textContent = dateStr;
      groupEl.appendChild(label);

      for (const item of groupItems) {
        const card = document.createElement("article");
        card.className = "starred-export-card";

        const head = document.createElement("div");
        head.className = "starred-card-head";

        const senderWrap = document.createElement("div");
        senderWrap.className = "starred-card-sender-wrap";
        senderWrap.innerHTML = `<strong style="color:${senderColor(item.sender)}">${escapeHtml(item.sender)}</strong><span class="starred-card-time">${escapeHtml(item.time)}</span>`;

        const actions = document.createElement("div");
        actions.className = "starred-card-actions";

        const jumpBtn = document.createElement("button");
        jumpBtn.type = "button";
        jumpBtn.className = "btn btn-ghost btn-sm";
        jumpBtn.textContent = "Jump";
        jumpBtn.title = "Jump to message in chat";
        jumpBtn.onclick = () => {
          closeStarredExportModal();
          jumpToMessage(chat, item.id);
        };

        const unstarBtn = document.createElement("button");
        unstarBtn.type = "button";
        unstarBtn.className = "btn btn-ghost btn-sm";
        unstarBtn.textContent = "Unstar";
        unstarBtn.title = "Remove bookmark from this message";
        unstarBtn.onclick = () => {
          const origMsg = chat.messages.find((m) => m.id === item.id);
          if (origMsg) toggleMessageStar(chat, origMsg);
        };

        actions.appendChild(jumpBtn);
        actions.appendChild(unstarBtn);
        head.appendChild(senderWrap);
        head.appendChild(actions);
        card.appendChild(head);

        if (item.attachmentName) {
          const attEl = document.createElement("div");
          attEl.className = "starred-card-att";
          attEl.textContent = `📎 ${item.attachmentName}${item.attachmentSize ? ` (${item.attachmentSize})` : ""}`;
          card.appendChild(attEl);
        }

        if (item.text) {
          const textEl = document.createElement("div");
          textEl.className = "starred-card-text";
          textEl.textContent = item.text;
          card.appendChild(textEl);
        }

        if (item.reactions.length > 0) {
          const rEl = document.createElement("div");
          rEl.className = "starred-card-reacts";
          rEl.textContent = item.reactions.map((r) => `${r.emoji} ${r.sender}`).join("  ·  ");
          card.appendChild(rEl);
        }

        groupEl.appendChild(card);
      }
      frag.appendChild(groupEl);
    }
    starredExportBody.appendChild(frag);
  }

  function openStarredExportModal() {
    const chat = chats.find((c) => c.id === activeId);
    if (!chat) {
      showToast("Load a chat first to export starred messages.", "error");
      return;
    }
    closeDateJumper();
    closeReactionPicker();
    closeMessageMenu();
    closeStatsModal();
    closeWordCloudModal();
    closeGalleryModal();
    closeCompareModal();
    closeExportBackupModal();
    renderStarredExportModal(chat);
    starredExportModal.classList.add("open");
    syncBodyScrollLock();
  }

  function closeStarredExportModal() {
    if (!starredExportModal) return;
    starredExportModal.classList.remove("open");
    syncBodyScrollLock();
  }

  function syncStarredDownloadBtnLabel() {
    if (!starredDownloadPresetBtn || !starredPresetSelect) return;
    const labels = {
      pdf: "Download PDF",
      plain: "Download .txt",
      markdown: "Download .md",
      csv: "Download .csv"
    };
    starredDownloadPresetBtn.textContent = labels[starredPresetSelect.value] || "Download";
  }

  function formatStarredAsCsv(items) {
    const rows = [["Date", "Time", "Sender", "Message", "Attachment", "Attachment_Size", "Reactions"].join(",")];
    for (const item of items) {
      const reactStr = (item.reactions || []).map((r) => `${r.emoji} (${r.sender})`).join("; ");
      rows.push([
        csvSafeCell(item.date || ""),
        csvSafeCell(item.time || ""),
        csvSafeCell(item.sender || ""),
        csvSafeCell(item.text || ""),
        csvSafeCell(item.attachmentName || ""),
        csvSafeCell(item.attachmentSize || ""),
        csvSafeCell(reactStr)
      ].join(","));
    }
    return "\uFEFF" + rows.join("\r\n") + "\r\n";
  }

  function downloadStarredSummary(format) {
    const chat = chats.find((c) => c.id === activeId);
    if (!chat) return;
    const items = collectStarredItems(chat);
    if (!items.length) {
      showToast("No starred messages to export.", "error");
      return;
    }
    try {
      const slug = safeSlug(chat.name);
      let content = "";
      let ext = "txt";
      let mime = "text/plain;charset=utf-8";
      if (format === "csv") {
        content = formatStarredAsCsv(items);
        ext = "csv";
        mime = "text/csv;charset=utf-8";
      } else {
        if (!window.ChatReportExporter || !window.ChatReportExporter.formatStarredSummary) {
          showToast("Exporter is still loading. Please try again.", "error");
          return;
        }
        const fmt = format === "markdown" || format === "md" ? "md" : "txt";
        content = window.ChatReportExporter.formatStarredSummary({ name: chat.name }, items, fmt);
        ext = fmt;
        mime = fmt === "md" ? "text/markdown;charset=utf-8" : "text/plain;charset=utf-8";
      }
      const fileName = `${slug}-starred-summary.${ext}`;
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      showToast(`Exported ${fileName} (${formatNum(items.length)} starred)`, "success");
    } catch (err) {
      showToast(`Export failed: ${err.message || "Unexpected error"}`, "error");
    }
  }

  function downloadStarredPreset() {
    const preset = starredPresetSelect ? starredPresetSelect.value : "pdf";
    if (preset === "pdf") {
      exportStarredAsPdf();
      return;
    }
    downloadStarredSummary(preset);
  }

  function exportStarredAsPdf() {
    const chat = chats.find((c) => c.id === activeId);
    if (!chat) return;
    const items = collectStarredItems(chat);
    if (!items.length) {
      showToast("Star at least one message before exporting PDF.", "error");
      return;
    }
    if (!window.ChatReportExporter || !window.ChatReportExporter.exportStarredPdf) {
      showToast("PDF exporter is still loading. Please try again.", "error");
      return;
    }
    try {
      const res = window.ChatReportExporter.exportStarredPdf({ name: chat.name }, items);
      showToast(`Downloaded ${res.fileName} (${res.itemCount} starred · ${res.pageCount} ${res.pageCount === 1 ? "page" : "pages"})`, "success");
    } catch (err) {
      showToast(`Starred PDF export failed: ${err.message || "Unexpected error"}`, "error");
    }
  }

  async function copyStarredSummaryList() {
    const chat = chats.find((c) => c.id === activeId);
    if (!chat) return;
    const items = collectStarredItems(chat);
    if (!items.length) {
      showToast("No starred messages to copy.", "error");
      return;
    }
    const preset = starredPresetSelect ? starredPresetSelect.value : "plain";
    let text = "";
    if (preset === "csv") {
      text = formatStarredAsCsv(items).replace(/^\uFEFF/, "");
    } else if (window.ChatReportExporter && window.ChatReportExporter.formatStarredSummary) {
      text = window.ChatReportExporter.formatStarredSummary({ name: chat.name }, items, preset === "markdown" ? "md" : "txt");
    }
    if (!text) return;
    await copyTextToClipboard(text, `Copied ${formatNum(items.length)} starred messages to clipboard`);
  }

  // =========================================================================
  // Side-by-Side Chat Comparison Modal (Volume, Participants & Dual-Pane Chat)
  // =========================================================================
  let compareIdA = null;
  let compareIdB = null;
  let compareMode = "stats";
  let compareMsgQuery = "";

  function loadComparisonDemoChat() {
    const existingB = chats.find((c) => c.isCompareDemo);
    if (existingB) {
      compareIdB = existingB.id;
      renderSidebar();
      if (compareModal && compareModal.classList.contains("open")) renderCompareModal();
      return;
    }
    const sampleB = [
      "10/12/2026, 09:15 - Messages and calls are end-to-end encrypted.",
      "10/12/2026, 09:20 - Maya: Morning design crew! Starting our mobile readability audit today.",
      "10/12/2026, 09:24 - Kabir: Checking contrast ratios for light mode message bubbles and timestamps.",
      "10/12/2026, 09:28 - Neha: I ran Lighthouse on the offline build — zero network calls during backup load!",
      "10/12/2026, 09:31 - You: Reacted 🔥 to \"zero network calls during backup load\"",
      "11/12/2026, 10:05 - Priya: Shared updated icon set for PDF, Word, Excel, and ZIP document cards.",
      "11/12/2026, 10:09 - Kabir: Love the crimson PDF badge and navy Word icon. Feels just like WhatsApp Web.",
      "11/12/2026, 10:15 - Maya: Tested zooming and rotating scanned receipt photos with mouse wheel + drag.",
      "11/12/2026, 10:22 - You: Added 0.75x to 2x speed controls right on each voice note bubble.",
      "11/12/2026, 10:25 - Neha: Reacted 👏 to \"0.75x to 2x speed controls\"",
      "12/12/2026, 11:40 - Kabir: Anyone tried comparing two team chats side by side yet?",
      "12/12/2026, 11:42 - Maya: Yes! Seeing participant overlap and daily message volume side by side is huge.",
      "12/12/2026, 11:48 - Priya: Also love exporting only starred messages into a clean PDF summary for stakeholders.",
      "12/12/2026, 11:51 - You: Agreed — keeps review meetings focused on bookmarked decisions only.",
      "13/12/2026, 14:10 - Neha: Stress tested a 25,000-message chat archive — search stepping is instant.",
      "13/12/2026, 14:15 - Kabir: Reacted 👍 to \"search stepping is instant\"",
      "13/12/2026, 14:20 - Maya: Verified keyboard shortcuts modal (?) and Escape layering across all dialogs.",
      "14/12/2026, 16:00 - Priya: Final polish pass complete across desktop and mobile breakpoints.",
      "14/12/2026, 16:05 - You: Shipping v2.0 locally — thanks everyone!",
      "14/12/2026, 16:07 - Maya: Reacted ❤️ to \"Shipping v2.0 locally\"",
      "15/12/2026, 09:10 - Kabir: Post-launch check-in: zero console errors and blazing fast ZIP export!",
      "15/12/2026, 09:14 - Neha: Ready for the next milestone!"
    ].join("\n");
    const parsed = parseWhatsAppText(sampleB);
    const id = "demo_cmp_" + Date.now();
    const mediaMap = new Map();
    const compareDemo = {
      id,
      isDemo: true,
      isCompareDemo: true,
      name: "Product Design Team",
      messages: parsed.msgs,
      senders: parsed.senders,
      me: "You",
      mediaMap,
      mediaLowerMap: buildMediaLowerMap(mediaMap),
      unreadCount: 0
    };
    applySavedStars(compareDemo);
    applySavedTags(compareDemo, { defaultTags: ["work"] });
    applySavedPin(compareDemo);
    chats.push(compareDemo);
    if (!activeId) activeId = id;
    if (!compareIdA) compareIdA = chats[0].id;
    compareIdB = id;
    renderSidebar();
    if (chats.length === 1) renderChat({ isNewLoad: true });
    if (compareModal && compareModal.classList.contains("open")) {
      renderCompareModal();
    }
    showToast(`Loaded "${compareDemo.name}" for side-by-side comparison`, "success");
  }

  function unmountCompareTimeline() {
    const mount = $("compareTimelineMount");
    if (mount && window.ChatTimelineChart && window.ChatTimelineChart.unmountCompare) {
      window.ChatTimelineChart.unmountCompare(mount);
    }
  }

  function mergeComparisonTimelines(statsA, statsB) {
    const byKey = new Map();
    const toDayKey = (d) => {
      if (Number.isFinite(d.ts) && d.ts > 0) {
        const dt = new Date(d.ts);
        return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
      }
      return d.date;
    };
    for (const d of statsA.timeline || []) {
      const key = toDayKey(d);
      const cur = byKey.get(key) || { key, date: d.date, label: d.label || d.date, ts: d.ts || 0, countA: 0, countB: 0 };
      cur.countA += d.count;
      byKey.set(key, cur);
    }
    for (const d of statsB.timeline || []) {
      const key = toDayKey(d);
      const cur = byKey.get(key) || { key, date: d.date, label: d.label || d.date, ts: d.ts || 0, countA: 0, countB: 0 };
      cur.countB += d.count;
      if (!cur.ts && d.ts) cur.ts = d.ts;
      byKey.set(key, cur);
    }
    return [...byKey.values()].sort((a, b) => (a.ts - b.ts) || a.key.localeCompare(b.key));
  }

  function formatDeltaBadge(valA, valB) {
    const a = Number(valA || 0);
    const b = Number(valB || 0);
    if (a === b) return { text: "Equal", cls: "" };
    if (b === 0) return { text: "A only", cls: "pos" };
    if (a === 0) return { text: "B only", cls: "neg" };
    const pct = Math.round(((a - b) / b) * 100);
    return {
      text: pct > 0 ? `+${pct}% A` : `${pct}% A`,
      cls: pct > 0 ? "pos" : "neg"
    };
  }

  function syncCompareModeTabs() {
    const isStats = compareMode === "stats";
    if (compareTabStats) {
      compareTabStats.classList.toggle("active", isStats);
      compareTabStats.setAttribute("aria-selected", String(isStats));
    }
    if (compareTabDualChat) {
      compareTabDualChat.classList.toggle("active", !isStats);
      compareTabDualChat.setAttribute("aria-selected", String(!isStats));
    }
  }

  function renderCompareDualMessagesBody(chatA, chatB) {
    const q = compareMsgQuery.trim().toLowerCase();
    const renderPane = (chat, paneKey) => {
      const filtered = chat.messages.filter((m) => {
        if (m.system) return false;
        if (!q) return true;
        return m.body.toLowerCase().includes(q) || (m.sender || "").toLowerCase().includes(q);
      });
      const limit = 400;
      const truncated = filtered.length > limit;
      const slice = truncated ? filtered.slice(-limit) : filtered;
      let lastDate = "";
      const itemsHtml = slice.length === 0
        ? `<p class="stats-empty">${q ? `No messages matching "${escapeHtml(compareMsgQuery.trim())}"` : "No messages in this chat."}</p>`
        : slice.map((m) => {
            let dateSep = "";
            if (m.date !== lastDate) {
              lastDate = m.date;
              dateSep = `<div class="compare-msg-date-sep">${escapeHtml(m.date)}</div>`;
            }
            const attName = extractAttachmentName(m.body);
            const cleanText = attName ? stripAttachmentMeta(m.body) : m.body;
            const isMe = Boolean(chat.me && m.sender === chat.me);
            const senderHtml = q ? highlightPlainText(m.sender, q) : escapeHtml(m.sender);
            const bodyHtml = cleanText ? (q ? highlightPlainText(cleanText, q) : escapeHtml(cleanText)) : "";
            return `${dateSep}<div class="compare-msg-item${isMe ? " is-me" : ""}">
              <div class="compare-msg-meta">
                <strong style="color:${senderColor(m.sender)}">${senderHtml}</strong>
                <span>${escapeHtml(m.time)}</span>
              </div>
              ${attName ? `<div class="starred-card-att">📎 ${escapeHtml(attName)}</div>` : ""}
              ${bodyHtml ? `<div class="compare-msg-text">${bodyHtml}</div>` : ""}
            </div>`;
          }).join("");

      return `
        <div class="compare-chat-pane">
          <div class="compare-chat-pane-head pane-${paneKey}">
            <strong title="${escapeHtml(chat.name)}">${escapeHtml(chat.name)}</strong>
            <span>${formatNum(filtered.length)}${truncated ? ` (latest ${limit})` : ""} ${filtered.length === 1 ? "msg" : "msgs"}</span>
          </div>
          <div class="compare-chat-scroll">${itemsHtml}</div>
        </div>
      `;
    };

    const gridEl = $("compareDualChatGrid");
    if (gridEl) {
      gridEl.innerHTML = renderPane(chatA, "a") + renderPane(chatB, "b");
    }
  }

  function renderCompareModal() {
    if (!compareModal || !compareBody) return;
    unmountCompareTimeline();
    syncCompareModeTabs();

    if (chats.length < 2) {
      if (compareToolbar) compareToolbar.hidden = true;
      if (compareModalSub) {
        compareModalSub.textContent = chats.length === 1
          ? `1 chat loaded (${chats[0].name}) — load a second chat to compare side by side`
          : "Load two WhatsApp .zip or .txt backups to compare side by side";
      }
      compareBody.innerHTML = `
        <div class="compare-empty-state">
          <h3>Load Two Chats to Compare Side by Side</h3>
          <p>Contrast daily message volume, active participants, shared contacts, media breakdowns, and live dual-pane messages between any two loaded WhatsApp backups.</p>
          <div class="compare-empty-actions">
            <button class="btn btn-primary" id="comparePickFileBtn" type="button">+ Open Another ZIP / TXT</button>
            <button class="btn btn-ghost" id="compareLoadDemoBBtn" type="button">Load 2nd Demo Chat</button>
          </div>
        </div>
      `;
      const pickBtn = $("comparePickFileBtn");
      const demoBBtn = $("compareLoadDemoBBtn");
      if (pickBtn) pickBtn.onclick = () => fileInput.click();
      if (demoBBtn) {
        demoBBtn.onclick = () => {
          if (chats.length === 0) loadDemoChat();
          loadComparisonDemoChat();
        };
      }
      return;
    }

    // Ensure valid distinct default selections
    if (!chats.some((c) => c.id === compareIdA)) {
      compareIdA = chats.some((c) => c.id === activeId) ? activeId : chats[0].id;
    }
    if (!chats.some((c) => c.id === compareIdB) || compareIdB === compareIdA) {
      const other = chats.find((c) => c.id !== compareIdA);
      compareIdB = other ? other.id : chats[0].id;
    }

    if (compareToolbar) compareToolbar.hidden = false;
    const optionsHtml = chats.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`).join("");
    if (compareSelectA) {
      compareSelectA.innerHTML = optionsHtml;
      compareSelectA.value = compareIdA;
    }
    if (compareSelectB) {
      compareSelectB.innerHTML = optionsHtml;
      compareSelectB.value = compareIdB;
    }

    const chatA = chats.find((c) => c.id === compareIdA) || chats[0];
    const chatB = chats.find((c) => c.id === compareIdB) || chats[1] || chats[0];

    if (compareModalSub) {
      compareModalSub.textContent = `${chatA.name}  vs  ${chatB.name}`;
    }

    if (compareMode === "messages") {
      compareBody.innerHTML = `
        <div class="compare-msg-filter-bar">
          <input id="compareMsgSearch" type="search" placeholder="Filter both chats simultaneously by keyword or sender…" value="${escapeHtml(compareMsgQuery)}" aria-label="Filter both comparison chat panes" />
          <span class="stats-section-meta">Scroll each pane independently</span>
        </div>
        <div class="compare-dual-chat-grid" id="compareDualChatGrid"></div>
      `;
      const inp = $("compareMsgSearch");
      if (inp) {
        inp.oninput = () => {
          compareMsgQuery = inp.value;
          renderCompareDualMessagesBody(chatA, chatB);
        };
      }
      renderCompareDualMessagesBody(chatA, chatB);
      return;
    }

    const statsA = computeChatStats(chatA);
    const statsB = computeChatStats(chatB);
    const avgA = statsA.activeDays > 0 ? Number((statsA.totalMessages / statsA.activeDays).toFixed(1)) : 0;
    const avgB = statsB.activeDays > 0 ? Number((statsB.totalMessages / statsB.activeDays).toFixed(1)) : 0;
    const starredA = chatA.messages.filter((m) => !m.system && m.starred).length;
    const starredB = chatB.messages.filter((m) => !m.system && m.starred).length;

    const kpiCards = [
      { label: "Total Messages", a: statsA.totalMessages, b: statsB.totalMessages, fmt: formatNum },
      { label: "Avg Msgs / Day", a: avgA, b: avgB, fmt: (v) => String(v) },
      { label: "Media & Files", a: statsA.media.total, b: statsB.media.total, fmt: formatNum },
      { label: "Reactions", a: statsA.reactionsCount, b: statsB.reactionsCount, fmt: formatNum }
    ];

    const kpiHtml = kpiCards.map((k) => {
      const delta = formatDeltaBadge(k.a, k.b);
      const sum = k.a + k.b;
      const pctA = sum > 0 ? Math.round((k.a / sum) * 100) : 50;
      const pctB = 100 - pctA;
      return `
        <div class="compare-kpi-card">
          <div class="compare-kpi-top">
            <span class="compare-kpi-label">${escapeHtml(k.label)}</span>
            <span class="compare-delta-badge ${delta.cls}">${escapeHtml(delta.text)}</span>
          </div>
          <div class="compare-kpi-values">
            <span class="compare-val-a">${escapeHtml(k.fmt(k.a))}</span>
            <span class="compare-vs-sep">vs</span>
            <span class="compare-val-b">${escapeHtml(k.fmt(k.b))}</span>
          </div>
          <div class="compare-ratio-track" aria-hidden="true">
            <div class="compare-ratio-fill-a" style="width:${pctA}%"></div>
            <div class="compare-ratio-fill-b" style="width:${pctB}%"></div>
          </div>
        </div>
      `;
    }).join("");

    const namesA = new Set(statsA.participants.map((p) => p.name.toLowerCase()));
    const namesB = new Set(statsB.participants.map((p) => p.name.toLowerCase()));
    const sharedNames = new Set([...namesA].filter((n) => namesB.has(n)));

    const renderPaneCard = (chat, stats, starredCount, paneKey) => {
      const topList = stats.participants.slice(0, 10);
      const maxCount = Math.max(1, topList[0] ? topList[0].count : 1);
      const span = stats.firstDate && stats.lastDate
        ? (stats.firstDate === stats.lastDate ? stats.firstDate : `${stats.firstDate} – ${stats.lastDate}`)
        : "No dates";

      const partHtml = topList.length === 0
        ? `<p class="stats-empty">No participant messages found.</p>`
        : `<div class="compare-part-list">${topList.map((p, idx) => {
            const isShared = chatA.id !== chatB.id && sharedNames.has(p.name.toLowerCase());
            const barW = Math.max(4, Math.round((p.count / maxCount) * 100));
            return `
              <div class="compare-part-row">
                <span class="compare-part-rank">#${idx + 1}</span>
                <span class="compare-part-name-wrap">
                  <span class="compare-part-name" style="color:${senderColor(p.name)}" title="${escapeHtml(p.name)}">${escapeHtml(p.name)}</span>
                  ${isShared ? `<span class="compare-shared-badge" title="Appears in both chats">In both</span>` : ""}
                </span>
                <span class="compare-part-bar" aria-hidden="true"><span class="compare-part-fill-${paneKey}" style="width:${barW}%;display:block"></span></span>
                <span class="compare-part-count">${formatNum(p.count)}<small>${p.pct}%</small></span>
              </div>
            `;
          }).join("")}</div>`;

      return `
        <article class="compare-pane-card">
          <div class="compare-pane-head pane-${paneKey}">
            <div class="compare-pane-title">
              <strong title="${escapeHtml(chat.name)}">${escapeHtml(chat.name)}</strong>
              <span>${escapeHtml(span)} · ${stats.activeDays} active ${stats.activeDays === 1 ? "day" : "days"}${starredCount ? ` · ★ ${starredCount}` : ""}</span>
            </div>
            <button class="btn btn-ghost btn-sm compare-open-chat-btn" type="button" data-chat-id="${escapeHtml(chat.id)}">Open</button>
          </div>
          <div class="compare-pane-section">
            <h4><span>Media Breakdown</span><span>${formatNum(stats.media.total)} total</span></h4>
            <div class="compare-media-pills">
              <div class="compare-media-pill"><strong>${formatNum(stats.media.images)}</strong><span>Photos</span></div>
              <div class="compare-media-pill"><strong>${formatNum(stats.media.videos)}</strong><span>Videos</span></div>
              <div class="compare-media-pill"><strong>${formatNum(stats.media.voiceNotes)}</strong><span>Voice</span></div>
              <div class="compare-media-pill"><strong>${formatNum(stats.media.documents)}</strong><span>Docs</span></div>
            </div>
          </div>
          <div class="compare-pane-section">
            <h4><span>Top Participants</span><span>${stats.participants.length} total${sharedNames.size && chatA.id !== chatB.id ? ` · ${sharedNames.size} shared` : ""}</span></h4>
            ${partHtml}
          </div>
        </article>
      `;
    };

    compareBody.innerHTML = `
      <div class="compare-contrast-grid">${kpiHtml}</div>
      <section>
        <div class="stats-section-head">
          <h3>Message Volume Over Time</h3>
          <span class="stats-section-meta">${escapeHtml(chatA.name)} vs ${escapeHtml(chatB.name)}</span>
        </div>
        <div id="compareTimelineMount"></div>
      </section>
      <div class="compare-dual-grid">
        ${renderPaneCard(chatA, statsA, starredA, "a")}
        ${renderPaneCard(chatB, statsB, starredB, "b")}
      </div>
    `;

    const mergedTimeline = mergeComparisonTimelines(statsA, statsB);
    const mountEl = $("compareTimelineMount");
    if (mountEl && window.ChatTimelineChart && window.ChatTimelineChart.mountCompare) {
      window.ChatTimelineChart.mountCompare(mountEl, {
        data: mergedTimeline,
        nameA: chatA.name,
        nameB: chatB.name
      });
    }

    compareBody.querySelectorAll(".compare-open-chat-btn").forEach((btn) => {
      btn.onclick = () => {
        const targetId = btn.getAttribute("data-chat-id");
        if (!targetId) return;
        closeCompareModal();
        if (activeId !== targetId) {
          resetVoicePlayer();
          activeId = targetId;
          searchInput.value = "";
          filterSelect.value = "all";
          if (senderFilterSelect) senderFilterSelect.value = "";
          renderSidebar();
          renderChat();
        }
      };
    });
  }

  let compareUnmountTimer = null;

  function openCompareModal() {
    if (compareUnmountTimer) {
      clearTimeout(compareUnmountTimer);
      compareUnmountTimer = null;
    }
    closeDateJumper();
    closeReactionPicker();
    closeMessageMenu();
    closeStatsModal();
    closeWordCloudModal();
    closeGalleryModal();
    closeStarredExportModal();
    closeExportBackupModal();
    if (chats.length >= 2) {
      compareIdA = chats.some((c) => c.id === activeId) ? activeId : chats[0].id;
      const other = chats.find((c) => c.id !== compareIdA);
      compareIdB = other ? other.id : chats[1].id;
    }
    compareModal.classList.add("open");
    syncBodyScrollLock();
    renderCompareModal();
  }

  function closeCompareModal() {
    if (!compareModal) return;
    compareModal.classList.remove("open");
    syncBodyScrollLock();
    if (compareUnmountTimer) clearTimeout(compareUnmountTimer);
    compareUnmountTimer = setTimeout(() => {
      compareUnmountTimer = null;
      if (!compareModal.classList.contains("open")) {
        unmountCompareTimeline();
      }
    }, 250);
  }

  if (jumpLatestBtn) {
    jumpLatestBtn.onclick = () => scrollToLatest(true);
  }
  messagesEl.addEventListener("scroll", updateJumpLatestVisibility, { passive: true });
  window.addEventListener("resize", updateJumpLatestVisibility, { passive: true });

  const exportStarredBtn = $("exportStarredBtn");
  if (exportStarredBtn) exportStarredBtn.onclick = openStarredExportModal;
  if ($("starredExportClose")) $("starredExportClose").onclick = closeStarredExportModal;
  if (starredExportModal) starredExportModal.onclick = (e) => { if (e.target === starredExportModal) closeStarredExportModal(); };
  if (starredPresetSelect) starredPresetSelect.onchange = syncStarredDownloadBtnLabel;
  if (starredDownloadPresetBtn) starredDownloadPresetBtn.onclick = downloadStarredPreset;
  if (starredCopyBtn) starredCopyBtn.onclick = copyStarredSummaryList;

  if (exportDialogBtn) exportDialogBtn.onclick = () => openExportBackupModal();
  if (exportBackupClose) exportBackupClose.onclick = closeExportBackupModal;
  if (exportBackupModal) exportBackupModal.onclick = (e) => { if (e.target === exportBackupModal) closeExportBackupModal(); };
  if (exportPresetSelect) exportPresetSelect.onchange = renderExportBackupPreview;
  if (exportScopeSelect) exportScopeSelect.onchange = renderExportBackupPreview;
  if (exportIncludeMetaCheck) exportIncludeMetaCheck.onchange = renderExportBackupPreview;
  if (exportDownloadBtn) exportDownloadBtn.onclick = downloadActiveExportPreset;
  if (exportCopyBtn) exportCopyBtn.onclick = copyActiveExportPreset;

  const compareChatsBtn = $("compareChatsBtn");
  if (compareChatsBtn) compareChatsBtn.onclick = openCompareModal;
  if (sidebarCompareBtn) sidebarCompareBtn.onclick = openCompareModal;
  if ($("compareClose")) $("compareClose").onclick = closeCompareModal;
  if (compareModal) compareModal.onclick = (e) => { if (e.target === compareModal) closeCompareModal(); };
  if (compareSelectA) {
    compareSelectA.onchange = () => {
      const nextA = compareSelectA.value;
      if (nextA === compareIdB && compareIdA && compareIdA !== nextA) {
        compareIdB = compareIdA;
      }
      compareIdA = nextA;
      renderCompareModal();
    };
  }
  if (compareSelectB) {
    compareSelectB.onchange = () => {
      const nextB = compareSelectB.value;
      if (nextB === compareIdA && compareIdB && compareIdB !== nextB) {
        compareIdA = compareIdB;
      }
      compareIdB = nextB;
      renderCompareModal();
    };
  }
  if (compareSwapBtn) {
    compareSwapBtn.onclick = () => {
      const tmp = compareIdA;
      compareIdA = compareIdB;
      compareIdB = tmp;
      renderCompareModal();
    };
  }
  if (compareTabStats) {
    compareTabStats.onclick = () => {
      compareMode = "stats";
      renderCompareModal();
    };
  }
  if (compareTabDualChat) {
    compareTabDualChat.onclick = () => {
      compareMode = "messages";
      renderCompareModal();
    };
  }

  $("wordCloudBtn").onclick = openWordCloudModal;
  $("sidebarWordCloudBtn").onclick = openWordCloudModal;
  $("wordCloudClose").onclick = closeWordCloudModal;
  wordCloudModal.onclick = (e) => { if (e.target === wordCloudModal) closeWordCloudModal(); };
  wcParticipantSelect.onchange = () => { const c = chats.find((x) => x.id === activeId); if (c) renderWordCloudModal(c); };
  wcMinLenSelect.onchange = () => { const c = chats.find((x) => x.id === activeId); if (c) renderWordCloudModal(c); };
  wcStopWordsCheck.onchange = () => { const c = chats.find((x) => x.id === activeId); if (c) renderWordCloudModal(c); };

  $("exportJsonBtn").onclick = () => exportChatJson(chats.find((c) => c.id === activeId));
  $("exportTxtBtn").onclick = () => exportChatTxt(chats.find((c) => c.id === activeId));

  const openShortcutsModal = () => {
    if (!shortcutsModal) return;
    closeDateJumper();
    closeReactionPicker();
    closeMessageMenu();
    shortcutsModal.classList.add("open");
    syncBodyScrollLock();
  };
  const closeShortcutsModal = () => {
    if (!shortcutsModal) return;
    shortcutsModal.classList.remove("open");
    syncBodyScrollLock();
  };
  const shortcutsBtn = $("shortcutsBtn");
  const shortcutsClose = $("shortcutsClose");
  if (shortcutsBtn) shortcutsBtn.onclick = openShortcutsModal;
  if (shortcutsClose) shortcutsClose.onclick = closeShortcutsModal;
  if (shortcutsModal) shortcutsModal.onclick = (e) => { if (e.target === shortcutsModal) closeShortcutsModal(); };

  if (searchPrevBtn) {
    searchPrevBtn.onclick = () => {
      const c = chats.find((x) => x.id === activeId);
      if (c && searchInput.value.trim()) addChatSearchHistory(c, searchInput.value.trim());
      closeSearchHistoryDropdown();
      stepSearchMatch(-1);
    };
  }
  if (searchNextBtn) {
    searchNextBtn.onclick = () => {
      const c = chats.find((x) => x.id === activeId);
      if (c && searchInput.value.trim()) addChatSearchHistory(c, searchInput.value.trim());
      closeSearchHistoryDropdown();
      stepSearchMatch(1);
    };
  }
  searchInput.addEventListener("focus", () => {
    renderSearchHistoryDropdown();
  });
  searchInput.addEventListener("keydown", (e) => {
    const isDropdownOpen = Boolean(searchHistoryDropdown && !searchHistoryDropdown.hidden);
    const rows = isDropdownOpen ? Array.from(searchHistoryDropdown.querySelectorAll(".search-history-row")) : [];

    if (e.key === "ArrowDown" && isDropdownOpen && rows.length > 0) {
      e.preventDefault();
      searchHistoryHighlightIdx = (searchHistoryHighlightIdx + 1) % rows.length;
      rows.forEach((r, i) => r.classList.toggle("highlighted", i === searchHistoryHighlightIdx));
      rows[searchHistoryHighlightIdx].scrollIntoView({ block: "nearest" });
      return;
    }
    if (e.key === "ArrowUp" && isDropdownOpen && rows.length > 0) {
      e.preventDefault();
      searchHistoryHighlightIdx = searchHistoryHighlightIdx <= 0 ? rows.length - 1 : searchHistoryHighlightIdx - 1;
      rows.forEach((r, i) => r.classList.toggle("highlighted", i === searchHistoryHighlightIdx));
      rows[searchHistoryHighlightIdx].scrollIntoView({ block: "nearest" });
      return;
    }
    if (e.key === "Enter") {
      if (isDropdownOpen && searchHistoryHighlightIdx >= 0 && rows[searchHistoryHighlightIdx]) {
        e.preventDefault();
        applyRecentSearchQuery(rows[searchHistoryHighlightIdx].dataset.query || "");
        return;
      }
      if (searchInput.value.trim()) {
        e.preventDefault();
        const c = chats.find((x) => x.id === activeId);
        if (c) addChatSearchHistory(c, searchInput.value.trim());
        closeSearchHistoryDropdown();
        stepSearchMatch(e.shiftKey ? -1 : 1);
      }
      return;
    }
    if (e.key === "Escape") {
      if (isDropdownOpen) {
        e.preventDefault();
        e.stopPropagation();
        closeSearchHistoryDropdown();
        return;
      }
      if (searchInput.value) {
        e.preventDefault();
        e.stopPropagation();
        searchInput.value = "";
        const c = chats.find((x) => x.id === activeId);
        if (c) renderMessages(c);
      }
    }
  });
  document.addEventListener("pointerdown", (e) => {
    if (searchHistoryDropdown && !searchHistoryDropdown.hidden && searchBoxWrap && !searchBoxWrap.contains(e.target)) {
      closeSearchHistoryDropdown();
    }
  });

  document.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : "";
    const inEditable = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      if (!chatHeader.hidden) {
        e.preventDefault();
        if (window.innerWidth <= 780) {
          chatHeader.classList.remove("mobile-tools-open");
          chatHeader.classList.add("mobile-search-open");
          if (mobileSearchBtn) {
            mobileSearchBtn.classList.add("active");
            mobileSearchBtn.setAttribute("aria-pressed", "true");
          }
        }
        searchInput.focus();
        searchInput.select();
      }
      return;
    }
    const isAnyModalOpen = () => Boolean(
      modal.classList.contains("open") ||
      statsModal.classList.contains("open") ||
      wordCloudModal.classList.contains("open") ||
      (compareModal && compareModal.classList.contains("open")) ||
      (starredExportModal && starredExportModal.classList.contains("open")) ||
      (exportBackupModal && exportBackupModal.classList.contains("open")) ||
      (galleryModal && galleryModal.classList.contains("open")) ||
      (shortcutsModal && shortcutsModal.classList.contains("open"))
    );
    if (!inEditable && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const lowerKey = e.key.toLowerCase();
      if (lowerKey === "m" && !isAnyModalOpen()) {
        e.preventDefault();
        toggleSoundMute();
        return;
      }
      if (lowerKey === "p" && activeId && !isAnyModalOpen()) {
        const active = chats.find((c) => c.id === activeId);
        if (active) {
          e.preventDefault();
          toggleChatPin(active);
          return;
        }
      }
      if (lowerKey === "a" && activeId && !isAnyModalOpen()) {
        e.preventDefault();
        toggleAnalyticsWidget();
        return;
      }
    }
    if (e.key === "?" && !inEditable && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (shortcutsModal && shortcutsModal.classList.contains("open")) {
        closeShortcutsModal();
      } else if (!isAnyModalOpen()) {
        e.preventDefault();
        openShortcutsModal();
      }
      return;
    }
    if (galleryModal && galleryModal.classList.contains("open") && galleryLightboxIdx >= 0 && !inEditable) {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (galleryLightboxIdx > 0) showGalleryLightbox(galleryLightboxIdx - 1);
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        if (galleryLightboxIdx < galleryVisualItems.length - 1) showGalleryLightbox(galleryLightboxIdx + 1);
        return;
      }
      if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        setLightboxZoom(lbZoom + 0.5);
        return;
      }
      if (e.key === "-") {
        e.preventDefault();
        setLightboxZoom(lbZoom - 0.5);
        return;
      }
      if (e.key === "0") {
        e.preventDefault();
        resetLightboxTransform();
        return;
      }
      if (e.key.toLowerCase() === "r") {
        e.preventDefault();
        rotateLightboxImage();
        return;
      }
    }
    if (e.key === "Escape") {
      if (closeDateJumperCleanup) {
        closeDateJumper();
        return;
      }
      if (openMsgMenuCleanup) {
        closeMessageMenu();
        return;
      }
      if (openPickerCleanup) {
        closeReactionPicker();
        return;
      }
      if (shortcutsModal && shortcutsModal.classList.contains("open")) {
        closeShortcutsModal();
        return;
      }
      if (compareModal && compareModal.classList.contains("open")) {
        closeCompareModal();
        return;
      }
      if (starredExportModal && starredExportModal.classList.contains("open")) {
        closeStarredExportModal();
        return;
      }
      if (exportBackupModal && exportBackupModal.classList.contains("open")) {
        closeExportBackupModal();
        return;
      }
      if (modal.classList.contains("open")) {
        $("modalClose").click();
        return;
      }
      if (galleryModal && galleryModal.classList.contains("open")) {
        if (galleryLightboxIdx >= 0 && !galleryOpenedFromChat) {
          renderGalleryGrid();
        } else {
          closeGalleryModal();
        }
        return;
      }
      if (wordCloudModal.classList.contains("open")) closeWordCloudModal();
      if (statsModal.classList.contains("open")) closeStatsModal();
      closeTagPicker();
      closeMobileHeaderPanels();
      if (window.innerWidth <= 780 && sidebar && sidebar.classList.contains("open")) {
        setMobileSidebarOpen(false);
      }
    }
  });

  $("addTopBtn").onclick = () => fileInput.click();
  $("pickMainBtn").onclick = () => fileInput.click();
  $("dropZone").onclick = () => fileInput.click();
  $("dropZone").onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fileInput.click(); } };
  $("demoBtn").onclick = loadDemoChat;
  $("demoMainBtn").onclick = loadDemoChat;
  $("printBtn").onclick = () => window.print();
  $("menuBtn").onclick = () => setMobileSidebarOpen(!sidebar.classList.contains("open"));

  if (sidebarBackdrop) {
    sidebarBackdrop.onclick = () => setMobileSidebarOpen(false);
  }
  if (mobileToolsBackdrop) {
    mobileToolsBackdrop.onclick = () => closeMobileHeaderPanels();
  }
  if (mobileSheetCloseBtn) {
    mobileSheetCloseBtn.onclick = () => closeMobileHeaderPanels();
  }
  if (mobileSidebarThemeBtn) {
    mobileSidebarThemeBtn.onclick = () => { if (themeBtn) themeBtn.click(); };
  }
  if (mobileSidebarCloseBtn) {
    mobileSidebarCloseBtn.onclick = () => setMobileSidebarOpen(false);
  }
  if (mobileNewChatFab) {
    mobileNewChatFab.onclick = () => fileInput.click();
  }
  if (mobileBackBtn) {
    mobileBackBtn.onclick = () => {
      setSidebarMode("chats");
      setMobileSidebarOpen(true);
    };
  }
  if (mobileSearchBtn) {
    mobileSearchBtn.onclick = () => {
      const opening = !chatHeader.classList.contains("mobile-search-open");
      chatHeader.classList.remove("mobile-tools-open");
      if (mobileToolsBackdrop) mobileToolsBackdrop.classList.remove("visible");
      if (mobileMoreBtn) {
        mobileMoreBtn.classList.remove("active");
        mobileMoreBtn.setAttribute("aria-expanded", "false");
      }
      chatHeader.classList.toggle("mobile-search-open", opening);
      mobileSearchBtn.classList.toggle("active", opening);
      mobileSearchBtn.setAttribute("aria-pressed", String(opening));
      if (opening && searchInput) {
        setTimeout(() => { searchInput.focus(); searchInput.select(); renderSearchHistoryDropdown(); }, 30);
      } else {
        closeSearchHistoryDropdown();
      }
    };
  }
  if (mobileGalleryBtn) {
    mobileGalleryBtn.onclick = () => {
      closeMobileHeaderPanels();
      openGalleryModal();
    };
  }
  if (mobileMoreBtn) {
    mobileMoreBtn.onclick = () => {
      const opening = !chatHeader.classList.contains("mobile-tools-open");
      chatHeader.classList.remove("mobile-search-open");
      closeSearchHistoryDropdown();
      if (mobileSearchBtn) {
        mobileSearchBtn.classList.remove("active");
        mobileSearchBtn.setAttribute("aria-pressed", "false");
      }
      chatHeader.classList.toggle("mobile-tools-open", opening);
      if (mobileToolsBackdrop) mobileToolsBackdrop.classList.toggle("visible", opening);
      mobileMoreBtn.classList.toggle("active", opening);
      mobileMoreBtn.setAttribute("aria-expanded", String(opening));
    };
  }
  if (mobileSheetHead) {
    let shStartY = 0;
    let shStartX = 0;
    let shTracking = false;
    mobileSheetHead.addEventListener("touchstart", (e) => {
      if (e.touches.length !== 1) { shTracking = false; return; }
      shStartY = e.touches[0].clientY;
      shStartX = e.touches[0].clientX;
      shTracking = true;
    }, { passive: true });
    mobileSheetHead.addEventListener("touchend", (e) => {
      if (!shTracking || !e.changedTouches || !e.changedTouches.length) return;
      shTracking = false;
      const dy = e.changedTouches[0].clientY - shStartY;
      const dx = e.changedTouches[0].clientX - shStartX;
      if (dy > 44 && dy > Math.abs(dx) * 1.3) {
        closeMobileHeaderPanels();
      }
    }, { passive: true });
    mobileSheetHead.addEventListener("touchcancel", () => { shTracking = false; }, { passive: true });
  }
  if (chatControls) {
    chatControls.addEventListener("click", (e) => {
      if (window.innerWidth > 780) return;
      const btn = e.target.closest("button");
      if (!btn || btn.classList.contains("search-nav-btn") || btn.classList.contains("search-history-item") || btn.classList.contains("search-history-remove") || btn.classList.contains("search-history-clear")) return;
      // Auto-dismiss mobile tools bottom sheet cleanly after tapping an action button
      if (chatHeader.classList.contains("mobile-tools-open")) {
        setTimeout(() => closeMobileHeaderPanels(), 40);
      }
    });
  }
  if (messagesEl) {
    messagesEl.addEventListener("pointerdown", () => {
      if (window.innerWidth <= 780 && chatHeader && chatHeader.classList.contains("mobile-tools-open")) {
        closeMobileHeaderPanels();
      }
    }, { passive: true });

    // Native iOS/Android WhatsApp left-edge swipe right to return to Chats list
    let edgeStartX = 0;
    let edgeStartY = 0;
    let edgeTracking = false;
    messagesEl.addEventListener("touchstart", (e) => {
      if (window.innerWidth > 780 || e.touches.length !== 1) {
        edgeTracking = false;
        return;
      }
      const x = e.touches[0].clientX;
      if (x <= 34 && !(sidebar && sidebar.classList.contains("open"))) {
        edgeStartX = x;
        edgeStartY = e.touches[0].clientY;
        edgeTracking = true;
      } else {
        edgeTracking = false;
      }
    }, { passive: true });
    messagesEl.addEventListener("touchend", (e) => {
      if (!edgeTracking || !e.changedTouches || !e.changedTouches.length) return;
      edgeTracking = false;
      const dx = e.changedTouches[0].clientX - edgeStartX;
      const dy = e.changedTouches[0].clientY - edgeStartY;
      if (dx > 68 && dx > Math.abs(dy) * 1.5) {
        setSidebarMode("chats");
        setMobileSidebarOpen(true);
      }
    }, { passive: true });
    messagesEl.addEventListener("touchcancel", () => { edgeTracking = false; }, { passive: true });
  }
  if (sidebar) {
    let sbStartX = 0;
    let sbStartY = 0;
    let sbTracking = false;
    sidebar.addEventListener("touchstart", (e) => {
      if (window.innerWidth > 780 || !sidebar.classList.contains("open") || e.touches.length !== 1) {
        sbTracking = false;
        return;
      }
      sbStartX = e.touches[0].clientX;
      sbStartY = e.touches[0].clientY;
      sbTracking = true;
    }, { passive: true });
    sidebar.addEventListener("touchend", (e) => {
      if (!sbTracking || !e.changedTouches || !e.changedTouches.length) return;
      sbTracking = false;
      const dx = e.changedTouches[0].clientX - sbStartX;
      const dy = e.changedTouches[0].clientY - sbStartY;
      if (dx < -64 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        setMobileSidebarOpen(false);
      }
    }, { passive: true });
    sidebar.addEventListener("touchcancel", () => { sbTracking = false; }, { passive: true });
  }
  window.addEventListener("resize", () => {
    if (window.innerWidth > 780) {
      closeMobileHeaderPanels();
      if (sidebar && sidebar.classList.contains("open")) {
        setMobileSidebarOpen(false);
      }
    }
    syncMobileAppChrome();
  });
  syncMobileAppChrome();

  fileInput.onchange = (e) => { if (e.target.files.length) handleFiles(e.target.files); fileInput.value = ""; };
  searchInput.oninput = () => {
    const c = chats.find((x) => x.id === activeId);
    if (c) {
      renderMessages(c);
      renderSearchHistoryDropdown();
      scheduleSearchHistorySave();
    }
  };
  filterSelect.onchange = () => { const c = chats.find((x) => x.id === activeId); if (c) renderMessages(c); };
  if (senderFilterSelect) {
    senderFilterSelect.onchange = () => { const c = chats.find((x) => x.id === activeId); if (c) renderMessages(c); };
  }

  let dragDepth = 0;
  const isFileDrag = (e) => {
    const dt = e.dataTransfer;
    if (!dt || !dt.types) return false;
    return Array.from(dt.types).includes("Files");
  };
  const clearDragOverlay = () => {
    dragDepth = 0;
    $("dropZone").classList.remove("drag");
    if (dropOverlay) dropOverlay.classList.remove("visible");
  };

  document.body.addEventListener("dragenter", (e) => {
    if (!isFileDrag(e)) return;
    e.preventDefault();
    dragDepth++;
    $("dropZone").classList.add("drag");
    if (dropOverlay) dropOverlay.classList.add("visible");
  });
  document.body.addEventListener("dragover", (e) => {
    if (!isFileDrag(e)) return;
    e.preventDefault();
  });
  document.body.addEventListener("dragleave", (e) => {
    if (!isFileDrag(e)) return;
    e.preventDefault();
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0) clearDragOverlay();
  });
  document.body.addEventListener("drop", (e) => {
    if (!isFileDrag(e)) return;
    e.preventDefault();
    clearDragOverlay();
    if (e.dataTransfer && e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
  });
  window.addEventListener("dragend", clearDragOverlay);
  window.addEventListener("blur", clearDragOverlay);
})();
