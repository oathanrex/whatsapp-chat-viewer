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
  const sidebarSearchWrap = $("sidebarSearchWrap");
  const sidebarSearchInput = $("sidebarSearchInput");
  const sidebarSearchClearBtn = $("sidebarSearchClearBtn");
  const sidebarSearchStatus = $("sidebarSearchStatus");
  const sidebarStatsToggleBtn = $("sidebarStatsToggleBtn");
  const sidebarStatsCollapse = $("sidebarStatsCollapse");
  const sidebarStatsBody = $("sidebarStatsBody");
  const sidebarStatsMeta = $("sidebarStatsMeta");
  const sidebarStatsMedia = $("sidebarStatsMedia");
  const sidebarStatsParticipants = $("sidebarStatsParticipants");
  const sidebarStatsPeak = $("sidebarStatsPeak");
  const sidebarExportPdfBtn = $("sidebarExportPdfBtn");
  const sidebarFullExportBtn = $("sidebarFullExportBtn");
  const sidebarAnalyticsBtn = $("sidebarAnalyticsBtn");
  const analyticsWidgetBtn = $("analyticsWidgetBtn");
  const chatAnalyticsWidget = $("chatAnalyticsWidget");
  const chatAnalyticsMount = $("chatAnalyticsMount");
  const chatHeader = $("chatHeader");
  const chatControls = $("chatControls");
  const desktopFiltersSlot = $("desktopFiltersSlot");
  const desktopFiltersMenuBtn = $("desktopFiltersMenuBtn");
  const desktopFiltersBadge = $("desktopFiltersBadge");
  const desktopResetFiltersBtn = $("desktopResetFiltersBtn");
  const desktopToolsSlot = $("desktopToolsSlot");
  const desktopToolsMenuBtn = $("desktopToolsMenuBtn");
  const desktopExportSlot = $("desktopExportSlot");
  const desktopExportMenuBtn = $("desktopExportMenuBtn");
  const mobileSheetHead = $("mobileSheetHead");
  const mobileSheetCloseBtn = $("mobileSheetCloseBtn");
  const mobileSidebarDemoBtn = $("mobileSidebarDemoBtn");
  const mobileSidebarGuideBtn = $("mobileSidebarGuideBtn");
  const mobileSidebarSoundBtn = $("mobileSidebarSoundBtn");
  const mobileSidebarThemeBtn = $("mobileSidebarThemeBtn");
  const mobileSidebarCloseBtn = $("mobileSidebarCloseBtn");
  const mobileNewChatFab = $("mobileNewChatFab");
  const chatAvatar = $("chatAvatar");
  const chatHeaderTags = $("chatHeaderTags");
  const autoScrollStatusPill = $("autoScrollStatusPill");
  const mobileBackBtn = $("mobileBackBtn");
  const mobileFullPdfBtn = $("mobileFullPdfBtn");
  const mobileBgPatternBtn = $("mobileBgPatternBtn");
  const mobileChatSoundBtn = $("mobileChatSoundBtn");
  const mobileSearchBtn = $("mobileSearchBtn");
  const mobileMoreBtn = $("mobileMoreBtn");
  const mobileSheetPdfBtn = $("mobileSheetPdfBtn");
  const mobileSheetExportBackupBtn = $("mobileSheetExportBackupBtn");
  const mobileSheetDocxBtn = $("mobileSheetDocxBtn");
  const mobileSheetHtmlBtn = $("mobileSheetHtmlBtn");
  const mobileSheetTxtBtn = $("mobileSheetTxtBtn");
  const mobileSheetJsonBtn = $("mobileSheetJsonBtn");
  const mobileSheetStarredBtn = $("mobileSheetStarredBtn");
  const mobileSheetAnalyticsPdfBtn = $("mobileSheetAnalyticsPdfBtn");
  const mobileSheetTagsBtn = $("mobileSheetTagsBtn");
  const mobileSheetBgBtn = $("mobileSheetBgBtn");
  const bgPatternToggleBtn = $("bgPatternToggleBtn");
  const messagesStage = $("messagesStage");
  const floatingScrollDate = $("floatingScrollDate");
  const messagesEl = $("messages");
  const chatPaginationBar = $("chatPaginationBar");
  const pagePrevBtn = $("pagePrevBtn");
  const pageNextBtn = $("pageNextBtn");
  const pageStatusLabel = $("pageStatusLabel");
  const pageSizeSelect = $("pageSizeSelect");
  const pageJumpForm = $("pageJumpForm");
  const pageJumpInput = $("pageJumpInput");
  const pageCloseBtn = $("pageCloseBtn");
  const paginationToggleBtn = $("paginationToggleBtn");
  const emptyState = $("emptyState");
  const emptyDropCard = $("emptyDropCard");
  const emptyGuideBtn = $("emptyGuideBtn");
  const emptyOpenGuideLink = $("emptyOpenGuideLink");
  const footerGuideBtn = $("footerGuideBtn");
  const chatTitle = $("chatTitle");
  const chatSubtitle = $("chatSubtitle");
  const meSelect = $("meSelect");
  const filterSelect = $("filterSelect");
  const senderFilterSelect = $("senderFilterSelect");
  const dateFilterWrap = $("dateFilterWrap");
  const dateFilterBtn = $("dateFilterBtn");
  const dateFilterBadge = $("dateFilterBadge");
  const dateFilterPanel = $("dateFilterPanel");
  const filterMonthSelect = $("filterMonthSelect");
  const filterStartDate = $("filterStartDate");
  const filterEndDate = $("filterEndDate");
  const clearDateFilterBtn = $("clearDateFilterBtn");
  const pinChatBtn = $("pinChatBtn");
  const starredFilterBtn = $("starredFilterBtn");
  const starredCountBadge = $("starredCountBadge");
  const searchBoxWrap = $("searchBoxWrap");
  const searchInput = $("searchInput");
  const searchClearBtn = $("searchClearBtn");
  const searchHistoryDropdown = $("searchHistoryDropdown");
  const searchNavWrap = $("searchNavWrap");
  const searchMatchCount = $("searchMatchCount");
  const searchPrevBtn = $("searchPrevBtn");
  const searchNextBtn = $("searchNextBtn");
  const autoScrollToggleBtn = $("autoScrollToggleBtn");
  const reactionsToggleBtn = $("reactionsToggleBtn");
  const chatPaneEl = $("chatPane");
  const msgFontSizeControl = $("msgFontSizeControl");
  const msgFontScaleSlider = $("msgFontScaleSlider");
  const msgFontSizeReadout = $("msgFontSizeReadout");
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
  const guideModal = $("guideModal");
  const guideModalClose = $("guideModalClose");
  const guideTopBtn = $("guideTopBtn");
  const compareModal = $("compareModal");
  const compareModalSub = $("compareModalSub");
  const compareToolbar = $("compareToolbar");
  const compareSelectA = $("compareSelectA");
  const compareSelectB = $("compareSelectB");
  const compareSwapBtn = $("compareSwapBtn");
  const compareMergeBtn = $("compareMergeBtn");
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
  const exportAnonymizeCheck = $("exportAnonymizeCheck");
  const exportMaskContactsCheck = $("exportMaskContactsCheck");
  const exportRedactTermsInput = $("exportRedactTermsInput");
  const exportEncryptBar = $("exportEncryptBar");
  const exportEncryptPasswordInput = $("exportEncryptPasswordInput");
  const exportEncryptToggleVisBtn = $("exportEncryptToggleVisBtn");
  const exportEncryptHint = $("exportEncryptHint");
  const exportPresetMeta = $("exportPresetMeta");
  const exportPreviewFileName = $("exportPreviewFileName");
  const exportPreviewBadge = $("exportPreviewBadge");
  const exportPreviewCode = $("exportPreviewCode");
  const exportCopyBtn = $("exportCopyBtn");
  const exportDownloadBtn = $("exportDownloadBtn");
  const exportDocxBtn = $("exportDocxBtn");
  const exportHtmlBtn = $("exportHtmlBtn");
  const printBtn = $("printBtn");
  const appLockBtn = $("appLockBtn");
  const mobileSidebarLockBtn = $("mobileSidebarLockBtn");
  const toolsLockBtn = $("toolsLockBtn");
  const decryptBackupModal = $("decryptBackupModal");
  const decryptBackupSub = $("decryptBackupSub");
  const decryptBackupFileName = $("decryptBackupFileName");
  const decryptBackupForm = $("decryptBackupForm");
  const decryptBackupPasswordInput = $("decryptBackupPasswordInput");
  const decryptBackupError = $("decryptBackupError");
  const decryptBackupCancelBtn = $("decryptBackupCancelBtn");
  const decryptBackupSubmitBtn = $("decryptBackupSubmitBtn");
  const appLockSetupModal = $("appLockSetupModal");
  const appLockSetupSub = $("appLockSetupSub");
  const appLockSetupCloseBtn = $("appLockSetupCloseBtn");
  const appLockSetupForm = $("appLockSetupForm");
  const appLockPassInput = $("appLockPassInput");
  const appLockConfirmInput = $("appLockConfirmInput");
  const appLockAutoBootCheck = $("appLockAutoBootCheck");
  const appLockSetupError = $("appLockSetupError");
  const appLockRemoveBtn = $("appLockRemoveBtn");
  const appLockLockNowBtn = $("appLockLockNowBtn");
  const appLockSaveBtn = $("appLockSaveBtn");
  const appLockScreen = $("appLockScreen");
  const appLockUnlockForm = $("appLockUnlockForm");
  const appLockUnlockInput = $("appLockUnlockInput");
  const appLockUnlockError = $("appLockUnlockError");
  const appLockUnlockBtn = $("appLockUnlockBtn");
  const appLockResetVaultBtn = $("appLockResetVaultBtn");
  const chatReadProgress = $("chatReadProgress");
  const chatReadProgressBar = $("chatReadProgressBar");
  const dropOverlay = $("dropOverlay");
  const workProgressOverlay = $("workProgressOverlay");
  const workProgressTitle = $("workProgressTitle");
  const workProgressSub = $("workProgressSub");
  const workProgressPct = $("workProgressPct");
  const workProgressBarRole = $("workProgressBarRole");
  const workProgressFill = $("workProgressFill");
  const workProgressStage = $("workProgressStage");
  const workProgressStats = $("workProgressStats");
  const workProgressCancelBtn = $("workProgressCancelBtn");
  const headerMonthBar = $("headerMonthBar");
  const headerMonthPrevBtn = $("headerMonthPrevBtn");
  const headerMonthNextBtn = $("headerMonthNextBtn");
  const headerMonthChips = $("headerMonthChips");
  const headerMonthQuickSelect = $("headerMonthQuickSelect");
  const headerMonthClearBtn = $("headerMonthClearBtn");
  const sidebarArchiveBar = $("sidebarArchiveBar");
  const sidebarArchiveMeta = $("sidebarArchiveMeta");
  const sidebarCompareBtn = $("sidebarCompareBtn");
  const exportAllZipBtn = $("exportAllZipBtn");
  const exportAllZipLabel = $("exportAllZipLabel");
  const clearVaultBtn = $("clearVaultBtn");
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
  const gallerySearchInput = $("gallerySearchInput");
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
    scheduleVaultSave(chat);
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
    scheduleVaultSave(chat);
    renderSidebar();
    if (chat.id === activeId) renderChatHeaderMeta(chat);
  }

  function clearChatTags(chat) {
    if (!chat) return;
    chat.tags = [];
    saveChatTags(chat);
    scheduleVaultSave(chat);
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
    syncChatHeaderMetrics();
  }

  let lastMeasuredHeaderHeight = -1;
  function syncChatHeaderMetrics() {
    if (!chatPaneEl) return;
    if (!chatHeader || chatHeader.hidden) {
      if (lastMeasuredHeaderHeight !== 0) {
        lastMeasuredHeaderHeight = 0;
        chatPaneEl.style.setProperty("--chat-header-h", "0px");
      }
      return;
    }
    if (chatHeader.classList.contains("mobile-tools-open")) return;
    const h = Math.ceil(chatHeader.getBoundingClientRect().height || chatHeader.offsetHeight || 0);
    if (h > 0 && h !== lastMeasuredHeaderHeight) {
      lastMeasuredHeaderHeight = h;
      chatPaneEl.style.setProperty("--chat-header-h", `${h}px`);
    }
  }

  if (chatHeader && typeof ResizeObserver === "function") {
    const headerResizeObserver = new ResizeObserver(() => {
      syncChatHeaderMetrics();
    });
    headerResizeObserver.observe(chatHeader);
  }

  function getFloatingMinTop() {
    if (chatHeader && !chatHeader.hidden && !chatHeader.classList.contains("mobile-tools-open")) {
      const hBottom = Math.ceil(chatHeader.getBoundingClientRect().bottom || 0);
      if (hBottom > 0) return hBottom + 8;
    }
    return 12;
  }

  function syncMobileAppChrome() {
    const isMobile = window.innerWidth <= 780;
    const hasChat = Boolean(activeId && chats.some((c) => c.id === activeId));
    document.body.classList.toggle("mobile-chat-active", isMobile && hasChat);
    if (mobileSidebarCloseBtn) {
      mobileSidebarCloseBtn.hidden = false;
      const closeLabel = hasChat ? "Return to chat" : "Close menu";
      mobileSidebarCloseBtn.title = closeLabel;
      mobileSidebarCloseBtn.setAttribute("aria-label", closeLabel);
    }
  }

  function closeDateFilterPanel() {
    if (dateFilterPanel) dateFilterPanel.hidden = true;
    if (dateFilterBtn) dateFilterBtn.setAttribute("aria-expanded", "false");
  }

  function closeDesktopHeaderMenus(exceptSlot = null) {
    const entries = [
      { slot: desktopFiltersSlot, btn: desktopFiltersMenuBtn },
      { slot: desktopToolsSlot, btn: desktopToolsMenuBtn },
      { slot: desktopExportSlot, btn: desktopExportMenuBtn }
    ];
    for (const { slot, btn } of entries) {
      if (!slot || slot === exceptSlot) continue;
      slot.classList.remove("is-open");
      if (btn) btn.setAttribute("aria-expanded", "false");
      const panel = slot.querySelector(".desktop-menu-panel");
      if (panel) {
        panel.style.left = "";
        panel.style.right = "";
      }
    }
    if (exceptSlot !== desktopFiltersSlot) {
      closeDateFilterPanel();
    }
  }

  function positionDesktopMenuPanel(slot) {
    if (!slot || window.innerWidth <= 780) return;
    const panel = slot.querySelector(".desktop-menu-panel");
    if (!panel) return;
    panel.style.left = "";
    panel.style.right = "";
    const rect = panel.getBoundingClientRect();
    const vw = window.innerWidth;
    if (rect.right > vw - 12 || rect.left < 12) {
      const slotRect = slot.getBoundingClientRect();
      const desiredLeft = Math.max(12, Math.min(rect.left, vw - rect.width - 12));
      panel.style.left = `${Math.round(desiredLeft - slotRect.left)}px`;
      panel.style.right = "auto";
    }
  }

  function toggleDesktopHeaderMenu(slot, btn) {
    if (!slot || !btn || window.innerWidth <= 780) return;
    const willOpen = !slot.classList.contains("is-open");
    closeDesktopHeaderMenus(willOpen ? slot : null);
    slot.classList.toggle("is-open", willOpen);
    btn.setAttribute("aria-expanded", String(willOpen));
    if (willOpen) {
      requestAnimationFrame(() => positionDesktopMenuPanel(slot));
    }
  }

  function closeMobileHeaderPanels() {
    closeDesktopHeaderMenus();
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
    closeDateFilterPanel();
    closeSearchHistoryDropdown();
    syncChatHeaderMetrics();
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
      (guideModal && guideModal.classList.contains("open")) ||
      (compareModal && compareModal.classList.contains("open")) ||
      (starredExportModal && starredExportModal.classList.contains("open")) ||
      (exportBackupModal && exportBackupModal.classList.contains("open")) ||
      (decryptBackupModal && decryptBackupModal.classList.contains("open")) ||
      (appLockSetupModal && appLockSetupModal.classList.contains("open")) ||
      (appLockScreen && !appLockScreen.hidden) ||
      (galleryModal && galleryModal.classList.contains("open"));
    document.body.style.overflow = anyOpen ? "hidden" : "";
  }

  let chatHeaderEnterTimer = null;
  function triggerChatHeaderEntrance() {
    if (!chatHeader) return;
    if (chatHeaderEnterTimer) {
      clearTimeout(chatHeaderEnterTimer);
      chatHeaderEnterTimer = null;
    }
    chatHeader.classList.remove("is-entering");
    void chatHeader.offsetWidth;
    chatHeader.classList.add("is-entering");
    chatHeaderEnterTimer = setTimeout(() => {
      chatHeaderEnterTimer = null;
      if (chatHeader) chatHeader.classList.remove("is-entering");
    }, 340);
  }

  if (chatHeader) {
    chatHeader.addEventListener("animationend", (e) => {
      if (e.target === chatHeader && e.animationName === "chatHeaderSlideDown") {
        if (chatHeaderEnterTimer) {
          clearTimeout(chatHeaderEnterTimer);
          chatHeaderEnterTimer = null;
        }
        chatHeader.classList.remove("is-entering");
      }
    });
  }

  function updateReadingProgress(active) {
    if (chatHeader) {
      chatHeader.classList.toggle("is-scrolled", !messagesEl.hidden && Boolean(active) && messagesEl.scrollTop > 8);
    }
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

  function syncSearchClearBtn() {
    if (!searchClearBtn || !searchInput) return;
    searchClearBtn.hidden = searchInput.value.length === 0;
  }

  function syncMobileFilterDot() {
    const dfCount = getActiveDateFilter().activeCount;
    const filterCount =
      ((filterSelect && filterSelect.value !== "all") ? 1 : 0) +
      ((senderFilterSelect && senderFilterSelect.value) ? 1 : 0) +
      dfCount;
    const hasFilter = filterCount > 0;
    const hasSearch = Boolean(searchInput && searchInput.value.trim());

    if (mobileMoreBtn) {
      mobileMoreBtn.classList.toggle("has-active-filters", hasFilter);
    }
    if (desktopFiltersMenuBtn) {
      desktopFiltersMenuBtn.classList.toggle("has-active-filters", hasFilter);
    }
    if (desktopFiltersBadge) {
      desktopFiltersBadge.hidden = !hasFilter;
      desktopFiltersBadge.textContent = String(filterCount);
    }
    if (desktopResetFiltersBtn) {
      desktopResetFiltersBtn.disabled = !hasFilter && !hasSearch;
    }
  }

  let floatingDateHideTimer = null;
  let currentFloatingDate = "";

  function hideFloatingScrollDate(immediate = false) {
    if (floatingDateHideTimer) {
      clearTimeout(floatingDateHideTimer);
      floatingDateHideTimer = null;
    }
    if (!floatingScrollDate) return;
    floatingScrollDate.classList.remove("visible");
    if (immediate) {
      floatingScrollDate.hidden = true;
      currentFloatingDate = "";
    }
  }

  function updateFloatingScrollDate() {
    if (!floatingScrollDate || messagesEl.hidden || !activeId) {
      hideFloatingScrollDate(true);
      return;
    }
    if (messagesEl.scrollHeight <= messagesEl.clientHeight + 80 || messagesEl.scrollTop <= 16) {
      hideFloatingScrollDate(false);
      return;
    }
    const pills = messagesEl.querySelectorAll(".date-pill");
    if (!pills.length) {
      hideFloatingScrollDate(true);
      return;
    }
    const msgTop = messagesEl.getBoundingClientRect().top;
    const thresholdY = msgTop + 76;
    let activePill = pills[0];
    for (let i = 0; i < pills.length; i++) {
      const rect = pills[i].getBoundingClientRect();
      if (rect.top <= thresholdY) {
        activePill = pills[i];
      } else {
        break;
      }
    }
    const dateText = (activePill && (activePill.dataset.date || activePill.textContent)) || "";
    if (!dateText) {
      hideFloatingScrollDate(false);
      return;
    }
    currentFloatingDate = dateText;
    floatingScrollDate.textContent = dateText;
    floatingScrollDate.hidden = false;
    requestAnimationFrame(() => {
      if (floatingScrollDate && !floatingScrollDate.hidden) {
        floatingScrollDate.classList.add("visible");
      }
    });
    if (floatingDateHideTimer) clearTimeout(floatingDateHideTimer);
    floatingDateHideTimer = setTimeout(() => {
      floatingDateHideTimer = null;
      if (floatingScrollDate) floatingScrollDate.classList.remove("visible");
    }, 1150);
  }

  function updateJumpLatestVisibility() {
    const active = chats.find((c) => c.id === activeId);
    updateReadingProgress(active);
    if (!jumpLatestBtn) return;
    if (messagesEl.hidden || !active) {
      jumpLatestBtn.hidden = true;
      jumpLatestBtn.classList.remove("visible", "has-unread");
      if (jumpUnreadBadge) jumpUnreadBadge.hidden = true;
      hideFloatingScrollDate(true);
      return;
    }
    const distanceFromBottom = messagesEl.scrollHeight - messagesEl.scrollTop - messagesEl.clientHeight;
    const hasOverflow = messagesEl.scrollHeight > messagesEl.clientHeight + 80;
    isPinnedToBottom = distanceFromBottom <= 60;
    if (isPinnedToBottom && active.unreadCount) {
      active.unreadCount = 0;
    }
    const isVisible = hasOverflow && (distanceFromBottom > 140 || (!paginationEnabled && streamState.chatId === active.id && streamState.endIdx < streamState.matched.length));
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
    if (smooth && active && !paginationEnabled && streamState.chatId === active.id && streamState.endIdx < streamState.matched.length) {
      renderMessages(active, { forceScrollBottom: true });
      return;
    }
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

  // Message text readability toggle + quick-access scale slider (persisted)
  const MSG_FONT_SIZES = ["sm", "md", "lg", "xl"];
  const MSG_FONT_DESKTOP_PX = { sm: 12, md: 13.5, lg: 15.5, xl: 17.5 };
  const MSG_FONT_MOBILE_PX = { sm: 12.5, md: 14.5, lg: 16.5, xl: 18.5 };
  let msgFontSize = safeGetStorage("wa_msg_font_size", "md");
  if (!MSG_FONT_SIZES.includes(msgFontSize)) msgFontSize = "md";

  function formatFontPx(px) {
    const rounded = Math.round(px * 2) / 2;
    return Number.isInteger(rounded) ? `${rounded}px` : `${rounded.toFixed(1)}px`;
  }

  function getPresetPxMap() {
    const isMobile = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(max-width: 760px)").matches;
    return isMobile ? MSG_FONT_MOBILE_PX : MSG_FONT_DESKTOP_PX;
  }

  function syncFontSizeControls(activePreset, px) {
    if (msgFontSizeControl) {
      msgFontSizeControl.querySelectorAll("[data-font-size]").forEach((btn) => {
        const active = activePreset !== null && btn.getAttribute("data-font-size") === activePreset;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
    }
    const clamped = Math.min(22, Math.max(11, Math.round(px * 2) / 2));
    if (msgFontScaleSlider) {
      msgFontScaleSlider.value = String(clamped);
    }
    if (msgFontSizeReadout) {
      msgFontSizeReadout.textContent = formatFontPx(clamped);
    }
  }

  function applyMsgFontSize(sizeKey, opts = {}) {
    const next = MSG_FONT_SIZES.includes(sizeKey) ? sizeKey : "md";
    msgFontSize = next;
    if (opts.persist !== false) {
      safeSetStorage("wa_msg_font_size", next);
      safeSetStorage("wa_msg_font_scale", "");
    }
    if (chatPaneEl) {
      chatPaneEl.setAttribute("data-msg-size", next);
      chatPaneEl.style.removeProperty("--msg-font-size");
      chatPaneEl.style.removeProperty("--msg-line-height");
      chatPaneEl.style.removeProperty("--msg-sender-size");
      chatPaneEl.style.removeProperty("--msg-time-size");
    }
    const presetPx = getPresetPxMap()[next];
    syncFontSizeControls(next, presetPx);
  }

  function applyMsgFontScale(rawPx, opts = {}) {
    const parsed = Number(rawPx);
    if (!Number.isFinite(parsed)) return;
    const px = Math.min(22, Math.max(11, Math.round(parsed * 2) / 2));
    const lineHeight = px <= 12.5 ? 1.38 : px <= 14.5 ? 1.44 : px <= 16.5 ? 1.48 : 1.52;
    const senderSize = Math.round(Math.max(10.5, px * 0.88) * 10) / 10;
    const timeSize = Math.round(Math.max(9.5, px * 0.76) * 10) / 10;

    if (opts.persist !== false) {
      safeSetStorage("wa_msg_font_scale", String(px));
    }
    if (chatPaneEl) {
      chatPaneEl.style.setProperty("--msg-font-size", `${px}px`);
      chatPaneEl.style.setProperty("--msg-line-height", String(lineHeight));
      chatPaneEl.style.setProperty("--msg-sender-size", `${senderSize}px`);
      chatPaneEl.style.setProperty("--msg-time-size", `${timeSize}px`);
    }
    const presetMap = getPresetPxMap();
    const matchedPreset = MSG_FONT_SIZES.find((k) => Math.abs(presetMap[k] - px) < 0.05) || null;
    if (matchedPreset) {
      msgFontSize = matchedPreset;
      if (chatPaneEl) chatPaneEl.setAttribute("data-msg-size", matchedPreset);
      if (opts.persist !== false) safeSetStorage("wa_msg_font_size", matchedPreset);
    }
    syncFontSizeControls(matchedPreset, px);
  }

  const savedScaleRaw = safeGetStorage("wa_msg_font_scale", "");
  const savedScaleNum = savedScaleRaw ? Number(savedScaleRaw) : NaN;
  if (Number.isFinite(savedScaleNum) && savedScaleNum >= 11 && savedScaleNum <= 22) {
    applyMsgFontScale(savedScaleNum, { persist: false });
  } else {
    applyMsgFontSize(msgFontSize, { persist: false });
  }

  if (msgFontSizeControl) {
    msgFontSizeControl.querySelectorAll("[data-font-size]").forEach((btn) => {
      btn.onclick = () => {
        const chosen = btn.getAttribute("data-font-size") || "md";
        applyMsgFontSize(chosen);
      };
    });
  }
  if (msgFontScaleSlider) {
    msgFontScaleSlider.addEventListener("input", () => {
      applyMsgFontScale(msgFontScaleSlider.value);
    });
  }

  // WhatsApp doodle chat background pattern toggle (enabled vs transparent)
  const CHAT_BG_PATTERN_KEY = "wa_chat_bg_pattern";
  let chatBgPattern = safeGetStorage(CHAT_BG_PATTERN_KEY, "enabled") === "transparent" ? "transparent" : "enabled";

  function applyChatBgPattern(nextMode, opts = {}) {
    const mode = nextMode === "transparent" ? "transparent" : "enabled";
    chatBgPattern = mode;
    const isEnabled = mode === "enabled";
    if (opts.persist !== false) {
      safeSetStorage(CHAT_BG_PATTERN_KEY, mode);
    }
    if (chatPaneEl) {
      chatPaneEl.setAttribute("data-bg-pattern", mode);
    }
    if (bgPatternToggleBtn) {
      bgPatternToggleBtn.classList.toggle("active", isEnabled);
      bgPatternToggleBtn.setAttribute("aria-pressed", String(isEnabled));
      bgPatternToggleBtn.setAttribute("data-bg-state", mode);
      bgPatternToggleBtn.title = isEnabled
        ? "WhatsApp doodle background is enabled — click to make background transparent (B)"
        : "WhatsApp doodle background is transparent — click to enable doodle pattern (B)";
      const lbl = bgPatternToggleBtn.querySelector("[data-bg-label]");
      if (lbl) lbl.textContent = isEnabled ? "Doodle BG: On" : "Doodle BG: Transparent";
    }
    if (mobileBgPatternBtn) {
      mobileBgPatternBtn.classList.toggle("active", isEnabled);
      mobileBgPatternBtn.setAttribute("aria-pressed", String(isEnabled));
      mobileBgPatternBtn.title = isEnabled
        ? "Doodle background: On (tap for transparent)"
        : "Doodle background: Transparent (tap to enable)";
    }
    if (mobileSheetBgBtn) {
      mobileSheetBgBtn.classList.toggle("active", isEnabled);
      mobileSheetBgBtn.setAttribute("aria-pressed", String(isEnabled));
      mobileSheetBgBtn.textContent = isEnabled ? "Doodle BG: On" : "Doodle BG: Transparent";
    }
  }

  function toggleChatBgPattern() {
    const next = chatBgPattern === "enabled" ? "transparent" : "enabled";
    applyChatBgPattern(next);
    showToast(
      next === "enabled" ? "WhatsApp doodle chat background enabled." : "WhatsApp doodle chat background set to transparent.",
      "info"
    );
  }

  applyChatBgPattern(chatBgPattern, { persist: false });
  if (bgPatternToggleBtn) {
    bgPatternToggleBtn.onclick = () => toggleChatBgPattern();
  }
  if (mobileBgPatternBtn) {
    mobileBgPatternBtn.onclick = () => toggleChatBgPattern();
  }

  // =========================================================================
  // Fullscreen Frosted Progress HUD (File Loading & Chat Exports)
  // =========================================================================
  let workProgressState = {
    active: false,
    startTime: 0,
    timerId: null,
    detailPrefix: "",
    onCancel: null,
    cancelled: false
  };

  function createAbortError(message = "Operation cancelled by user.") {
    const err = new Error(message);
    err.name = "AbortError";
    return err;
  }

  function isAbortError(err) {
    return Boolean(err && (err.name === "AbortError" || /cancelled by user/i.test(String(err.message || ""))));
  }

  function throwIfWorkAborted(signal, message) {
    if (signal && signal.aborted) {
      throw createAbortError(message);
    }
  }

  function yieldToUi() {
    return new Promise((resolve) => {
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(() => setTimeout(resolve, 0));
      } else {
        setTimeout(resolve, 0);
      }
    });
  }

  function formatElapsedShort(ms) {
    const sec = Math.max(0, Math.floor((ms || 0) / 1000));
    if (sec < 60) return `${sec}s`;
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}m ${String(s).padStart(2, "0")}s`;
  }

  function renderWorkProgressStats() {
    if (!workProgressStats) return;
    const elapsed = formatElapsedShort(Date.now() - (workProgressState.startTime || Date.now()));
    workProgressStats.textContent = workProgressState.detailPrefix
      ? `${workProgressState.detailPrefix} · ${elapsed}`
      : elapsed;
  }

  function showWorkProgress({ title = "Working…", subtitle = "", stage = "Starting…", percent = 0, indeterminate = false, detail = "", onCancel = null, cancelLabel = "Cancel" } = {}) {
    if (!workProgressOverlay) return;
    if (workProgressState.timerId) {
      clearInterval(workProgressState.timerId);
      workProgressState.timerId = null;
    }
    workProgressState.active = true;
    workProgressState.startTime = Date.now();
    workProgressState.detailPrefix = detail || "";
    workProgressState.onCancel = typeof onCancel === "function" ? onCancel : null;
    workProgressState.cancelled = false;

    if (workProgressCancelBtn) {
      workProgressCancelBtn.hidden = !workProgressState.onCancel;
      workProgressCancelBtn.disabled = false;
      workProgressCancelBtn.textContent = cancelLabel || "Cancel";
    }

    workProgressOverlay.classList.remove("is-complete");
    workProgressOverlay.classList.toggle("is-indeterminate", Boolean(indeterminate));
    workProgressOverlay.setAttribute("aria-hidden", "false");
    workProgressOverlay.classList.add("visible");

    if (workProgressTitle) workProgressTitle.textContent = title;
    if (workProgressSub) {
      workProgressSub.textContent = subtitle;
      workProgressSub.hidden = !subtitle;
    }
    updateWorkProgress({ stage, percent, indeterminate, detail });

    workProgressState.timerId = setInterval(() => {
      if (workProgressState.active) renderWorkProgressStats();
    }, 500);
  }

  function updateWorkProgress({ subtitle, stage, percent, indeterminate, detail } = {}) {
    if (!workProgressOverlay || !workProgressState.active) return;
    if (typeof subtitle === "string" && workProgressSub) {
      workProgressSub.textContent = subtitle;
      workProgressSub.hidden = !subtitle;
    }
    if (typeof stage === "string" && workProgressStage) {
      workProgressStage.textContent = stage;
    }
    if (typeof detail === "string") {
      workProgressState.detailPrefix = detail;
    }
    if (typeof indeterminate === "boolean") {
      workProgressOverlay.classList.toggle("is-indeterminate", indeterminate);
    }
    const isInd = workProgressOverlay.classList.contains("is-indeterminate");
    if (Number.isFinite(percent)) {
      const clamped = Math.max(0, Math.min(100, Math.round(percent)));
      if (!isInd) {
        if (workProgressPct) workProgressPct.textContent = `${clamped}%`;
        if (workProgressFill) workProgressFill.style.transform = `scaleX(${clamped / 100})`;
        if (workProgressBarRole) workProgressBarRole.setAttribute("aria-valuenow", String(clamped));
      } else {
        if (workProgressPct) workProgressPct.textContent = "…";
        if (workProgressFill) workProgressFill.style.transform = "";
      }
    } else if (isInd) {
      if (workProgressPct) workProgressPct.textContent = "…";
      if (workProgressFill) workProgressFill.style.transform = "";
    }
    renderWorkProgressStats();
  }

  async function completeWorkProgress(stage = "Done", detail = "") {
    if (!workProgressOverlay || !workProgressState.active) return;
    if (workProgressState.timerId) {
      clearInterval(workProgressState.timerId);
      workProgressState.timerId = null;
    }
    workProgressState.onCancel = null;
    if (workProgressCancelBtn) workProgressCancelBtn.hidden = true;
    workProgressOverlay.classList.remove("is-indeterminate");
    workProgressOverlay.classList.add("is-complete");
    updateWorkProgress({ percent: 100, stage, indeterminate: false, detail });
    await new Promise((resolve) => setTimeout(resolve, 220));
  }

  function hideWorkProgress() {
    if (workProgressState.timerId) {
      clearInterval(workProgressState.timerId);
      workProgressState.timerId = null;
    }
    workProgressState.active = false;
    workProgressState.detailPrefix = "";
    workProgressState.onCancel = null;
    workProgressState.cancelled = false;
    if (workProgressCancelBtn) {
      workProgressCancelBtn.hidden = true;
      workProgressCancelBtn.disabled = false;
      workProgressCancelBtn.textContent = "Cancel";
    }
    if (!workProgressOverlay) return;
    workProgressOverlay.classList.remove("visible", "is-indeterminate", "is-complete");
    workProgressOverlay.setAttribute("aria-hidden", "true");
    if (workProgressFill) workProgressFill.style.transform = "scaleX(0)";
  }

  if (workProgressCancelBtn) {
    workProgressCancelBtn.onclick = () => {
      if (!workProgressState.active || workProgressState.cancelled || typeof workProgressState.onCancel !== "function") return;
      workProgressState.cancelled = true;
      workProgressCancelBtn.disabled = true;
      workProgressCancelBtn.textContent = "Cancelling…";
      updateWorkProgress({ stage: "Cancelling…" });
      try {
        workProgressState.onCancel();
      } catch {
        // Ignore cancellation callback error
      }
    };
  }

  // Pure-JS ZIP Reader (Store + Deflate via native DecompressionStream, ZIP64 & progress support)
  async function inflateRaw(u8) {
    if (!u8 || u8.length === 0) return new Uint8Array(0);
    if (typeof DecompressionStream === "undefined") {
      throw new Error("Your browser does not support DecompressionStream for local ZIP extraction.");
    }
    const ds = new DecompressionStream("deflate-raw");
    const writer = ds.writable.getWriter();
    const readPromise = new Response(ds.readable).arrayBuffer();
    const writePromise = writer.write(u8).then(() => writer.close());
    // Prevent unhandled rejection when stream aborts on corrupt DEFLATE blocks while still propagating via Promise.all
    readPromise.catch(() => {});
    writePromise.catch(() => {});
    const [buf] = await Promise.all([readPromise, writePromise]);
    return new Uint8Array(buf);
  }

  async function readZip(arrayBuffer, opts = {}) {
    const onProgress = typeof opts.onProgress === "function" ? opts.onProgress : null;
    const signal = opts.signal || null;
    throwIfWorkAborted(signal, "ZIP import cancelled.");
    const view = new DataView(arrayBuffer);
    const u8 = new Uint8Array(arrayBuffer);
    if (u8.length < 22) throw new Error("File is too small to be a valid ZIP archive.");

    const readUint64Num = (offset) => {
      const lo = view.getUint32(offset, true);
      const hi = view.getUint32(offset + 4, true);
      return lo + hi * 4294967296;
    };

    let eocd = -1;
    for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65558); i--) {
      if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error("Invalid or corrupted ZIP archive.");

    let cdCount = view.getUint16(eocd + 10, true);
    let cdOffset = view.getUint32(eocd + 16, true);

    // Handle ZIP64 End of Central Directory Locator if standard fields overflow
    if (cdCount === 0xffff || cdOffset === 0xffffffff) {
      const locPos = eocd - 20;
      if (locPos >= 0 && view.getUint32(locPos, true) === 0x07064b50) {
        const eocd64Pos = readUint64Num(locPos + 8);
        if (eocd64Pos >= 0 && eocd64Pos + 56 <= u8.length && view.getUint32(eocd64Pos, true) === 0x06064b50) {
          cdCount = readUint64Num(eocd64Pos + 32);
          cdOffset = readUint64Num(eocd64Pos + 48);
        }
      }
    }

    const files = new Map();
    const utf8Dec = new TextDecoder("utf-8", { fatal: false });
    let pos = cdOffset;
    let skippedEntries = 0;
    let lastYieldAt = Date.now();

    for (let i = 0; i < cdCount; i++) {
      throwIfWorkAborted(signal, "ZIP import cancelled.");
      if (pos + 46 > u8.length || view.getUint32(pos, true) !== 0x02014b50) break;
      const gpFlag = view.getUint16(pos + 8, true);
      const method = view.getUint16(pos + 10, true);
      let compSize = view.getUint32(pos + 20, true);
      let uncompSize = view.getUint32(pos + 24, true);
      const nameLen = view.getUint16(pos + 28, true);
      const extraLen = view.getUint16(pos + 30, true);
      const commentLen = view.getUint16(pos + 32, true);
      let localOffset = view.getUint32(pos + 42, true);
      const nameBytes = u8.subarray(pos + 46, pos + 46 + nameLen);
      const rawName = utf8Dec.decode(nameBytes);

      if (extraLen > 0 && (compSize === 0xffffffff || uncompSize === 0xffffffff || localOffset === 0xffffffff)) {
        let ep = pos + 46 + nameLen;
        const extraEnd = Math.min(u8.length, ep + extraLen);
        while (ep + 4 <= extraEnd) {
          const headerId = view.getUint16(ep, true);
          const dataSize = view.getUint16(ep + 2, true);
          ep += 4;
          if (headerId === 0x0001 && ep + dataSize <= extraEnd) {
            let z64p = ep;
            if (uncompSize === 0xffffffff && z64p + 8 <= ep + dataSize) {
              uncompSize = readUint64Num(z64p);
              z64p += 8;
            }
            if (compSize === 0xffffffff && z64p + 8 <= ep + dataSize) {
              compSize = readUint64Num(z64p);
              z64p += 8;
            }
            if (localOffset === 0xffffffff && z64p + 8 <= ep + dataSize) {
              localOffset = readUint64Num(z64p);
              z64p += 8;
            }
            break;
          }
          ep += dataSize;
        }
      }

      pos += 46 + nameLen + extraLen + commentLen;
      if (!rawName || rawName.endsWith("/")) continue;

      if (gpFlag & 0x0001) {
        throw new Error("This ZIP archive is password-protected. Please unlock it first.");
      }

      if (localOffset + 30 > u8.length || view.getUint32(localOffset, true) !== 0x04034b50) continue;
      const lNameLen = view.getUint16(localOffset + 26, true);
      const lExtraLen = view.getUint16(localOffset + 28, true);
      const dataStart = localOffset + 30 + lNameLen + lExtraLen;
      if (dataStart + compSize > u8.length) continue;

      const compSlice = u8.subarray(dataStart, dataStart + compSize);
      let content = null;
      try {
        if (method === 0) {
          // Copy slice so the multi-hundred-MB source ArrayBuffer can be garbage-collected after load
          content = compSlice.slice();
        } else if (method === 8) {
          content = compSize === 0 && uncompSize === 0 ? new Uint8Array(0) : await inflateRaw(compSlice);
        } else {
          skippedEntries++;
          continue;
        }
      } catch {
        skippedEntries++;
        continue;
      }
      throwIfWorkAborted(signal, "ZIP import cancelled.");

      const base = rawName.split("/").pop();
      files.set(rawName, content);
      if (base && !files.has(base)) files.set(base, content);

      if (onProgress && (i % 8 === 0 || i === cdCount - 1 || Date.now() - lastYieldAt > 36)) {
        const pct = cdCount > 0 ? Math.round(((i + 1) / cdCount) * 100) : 100;
        onProgress({ processed: i + 1, total: cdCount, percent: pct, entryName: base || rawName, skippedEntries });
      }
      if (i % 14 === 0 || Date.now() - lastYieldAt > 36) {
        await yieldToUi();
        throwIfWorkAborted(signal, "ZIP import cancelled.");
        lastYieldAt = Date.now();
      }
    }

    if (onProgress && cdCount > 0) {
      onProgress({ processed: cdCount, total: cdCount, percent: 100, entryName: "", skippedEntries });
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
        prevBtn.onclick = () => openDocPreviewModal(media);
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
    return String(str || "")
      .replace(/[\u200b\u200c\u200e\u200f\u202a-\u202e\u2060-\u2069\uFEFF]/g, "")
      .replace(/[\u00a0\u202f]/g, " ")
      .trim();
  }

  const ATTACHED_SUFFIX_RE = /^([^\n]+?\.[a-z0-9]{2,6})\s+\((?:file attached|archivo adjunto|Datei angeh[äa]ngt|fichier joint|file allegato|arquivo anexado|bestand bijgevoegd)\)/im;
  const ATTACHED_SUFFIX_STRIP_RE = /^[^\n]+?\.[a-z0-9]{2,6}\s+\((?:file attached|archivo adjunto|Datei angeh[äa]ngt|fichier joint|file allegato|arquivo anexado|bestand bijgevoegd)\)/gim;

  function extractAttachmentName(body) {
    const cleaned = String(body || "")
      .replace(/[\u200b\u200c\u200e\u200f\u202a-\u202e\u2060-\u2069\uFEFF]/g, "")
      .replace(/[\u00a0\u202f]/g, " ");
    const m1 = cleaned.match(/<attached:\s*([^>]+)>/i);
    if (m1) return cleanInvisibleChars(m1[1]);
    const m2 = cleaned.match(ATTACHED_SUFFIX_RE);
    if (m2) return cleanInvisibleChars(m2[1]);
    return null;
  }

  function findMedia(chat, attName) {
    if (!chat || !chat.mediaMap || !attName) return null;
    if (chat.mediaMap.has(attName)) return chat.mediaMap.get(attName);
    const cleaned = cleanInvisibleChars(attName);
    if (chat.mediaMap.has(cleaned)) return chat.mediaMap.get(cleaned);
    const lower = cleaned.toLowerCase();
    if (chat.mediaLowerMap && chat.mediaLowerMap.has(lower)) {
      return chat.mediaLowerMap.get(lower);
    }
    const baseLower = lower.split(/[\\/]/).pop();
    if (baseLower && chat.mediaLowerMap && chat.mediaLowerMap.has(baseLower)) {
      return chat.mediaLowerMap.get(baseLower);
    }
    return null;
  }

  function buildMediaLowerMap(mediaMap) {
    const lowerMap = new Map();
    if (!mediaMap) return lowerMap;
    for (const [k, v] of mediaMap.entries()) {
      const low = cleanInvisibleChars(k).toLowerCase();
      lowerMap.set(low, v);
      const base = low.split(/[\\/]/).pop();
      if (base && !lowerMap.has(base)) lowerMap.set(base, v);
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

  function detectOmittedMediaInfo(body) {
    const text = cleanInvisibleChars(String(body || "")).trim();
    if (!text) return null;
    if (/\b(image|photo)\s+omitted\b/i.test(text)) {
      return { kind: "image", title: "Photo unavailable", sub: "Include media (.zip) to view inline", regex: /\b(?:image|photo)\s+omitted\b/gi };
    }
    if (/\bsticker\s+omitted\b/i.test(text)) {
      return { kind: "image", title: "Sticker unavailable", sub: "Omitted from .txt chat export", regex: /\bsticker\s+omitted\b/gi };
    }
    if (/\bgif\s+omitted\b/i.test(text)) {
      return { kind: "image", title: "GIF unavailable", sub: "Omitted from .txt chat export", regex: /\bgif\s+omitted\b/gi };
    }
    if (/\bvideo\s+omitted\b/i.test(text)) {
      return { kind: "video", title: "Video unavailable", sub: "Include media (.zip) to watch inline", regex: /\bvideo\s+omitted\b/gi };
    }
    if (/\b(audio|voice\s*(note|message)?)\s+omitted\b/i.test(text)) {
      return { kind: "audio", title: "Voice note unavailable", sub: "Include media (.zip) to listen inline", regex: /\b(?:audio|voice\s*(?:note|message)?)\s+omitted\b/gi };
    }
    if (/\bdocument\s+omitted\b/i.test(text)) {
      return { kind: "doc", title: "Document unavailable", sub: "Include media (.zip) to open inline", regex: /\bdocument\s+omitted\b/gi };
    }
    if (/<\s*media\s+omitted\s*>/i.test(text)) {
      return { kind: "generic", title: "Media unavailable", sub: "Omitted from .txt chat export", regex: /<\s*media\s+omitted\s*>/gi };
    }
    return null;
  }

  function buildMediaUnavailableCard(kind, title, sub) {
    const icons = {
      image: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>`,
      video: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>`,
      audio: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>`,
      doc: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`,
      generic: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`
    };
    const card = document.createElement("div");
    card.className = "media-unavailable-card";
    card.innerHTML = `
      <span class="media-unavailable-icon">${icons[kind] || icons.generic}</span>
      <span class="media-unavailable-info">
        <strong>${escapeHtml(title)}</strong>
        <span>${escapeHtml(sub)}</span>
      </span>
    `;
    return card;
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
      .replace(/[\u200b\u200c\u200e\u200f\u202a-\u202e\u2060-\u2069\uFEFF]/g, "")
      .replace(/[\u00a0\u202f]/g, " ")
      .replace(/<attached:\s*[^>]+>/gi, "")
      .replace(ATTACHED_SUFFIX_STRIP_RE, "")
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
      .replace(/[\u200b\u200c\u200e\u200f\u202a-\u202e\u2060-\u2069\uFEFF]/g, "")
      .replace(/[\u00a0\u202f]/g, " ")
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

  const EDITED_MARKER_RE = /\s*(?:<\s*This message was edited\s*>|\(\s*This message was edited\s*\))\s*$/i;

  function parseWhatsAppText(text) {
    const clean = String(text || "")
      .replace(/^\uFEFF/, "")
      .replace(/[\u200b\u200c\u200e\u200f\u202a-\u202e\u2060-\u2069]/g, "")
      .replace(/[\u00a0\u202f]/g, " ");
    const lines = clean.split(/\r?\n/);
    const androidRe = /^\s*(\d{1,4}[\/.\-]\d{1,2}[\/.\-]\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[ap]\.?m\.?)?)\s+[-–]\s+(.*)$/i;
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
        const hasUrlInSender = /https?:\/\//i.test(potentialSender);
        const isSystemPrefix = hasUrlInSender || /^(Messages and calls|You created group|You changed|.* added |.* removed |.* left$|.* changed the |.* changed this group|.* joined using|.* security code changed|.* pinned a message)/i.test(potentialSender);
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

          let edited = false;
          if (EDITED_MARKER_RE.test(body)) {
            edited = true;
            body = body.replace(EDITED_MARKER_RE, "").trimEnd();
          }

          senders.set(sender, (senders.get(sender) || 0) + 1);
          msgs.push({
            id: "m_" + (++msgSeq),
            date,
            time: time.trim(),
            sender,
            body,
            system: false,
            edited,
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
        const prev = msgs[msgs.length - 1];
        if (!prev.system && EDITED_MARKER_RE.test(rawLine)) {
          prev.edited = true;
          const strippedLine = rawLine.replace(EDITED_MARKER_RE, "").trimEnd();
          if (strippedLine) prev.body += "\n" + strippedLine;
        } else {
          prev.body += "\n" + rawLine;
        }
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

  const WA_STYLE_RE = /(^|[\s(\[{"'.,!?])(\*(?!\s)([^\n*]+?)(?<!\s)\*|_(?!\s)([^\n_]+?)(?<!\s)_|~(?!\s)([^\n~]+?)(?<!\s)~)(?=[\s)\]}"'.,!?;:\n]|$)/g;

  function formatInlineStyles(text, q) {
    const raw = String(text || "");
    let out = "";
    let last = 0;
    WA_STYLE_RE.lastIndex = 0;
    let m;
    while ((m = WA_STYLE_RE.exec(raw)) !== null) {
      const lead = m[1] || "";
      const start = m.index + lead.length;
      if (start > last) {
        out += highlightRawText(raw.slice(last, start), q);
      }
      if (m[3] !== undefined) {
        out += `<strong class="wa-bold">${highlightRawText(m[3], q)}</strong>`;
      } else if (m[4] !== undefined) {
        out += `<em class="wa-italic">${highlightRawText(m[4], q)}</em>`;
      } else if (m[5] !== undefined) {
        out += `<del class="wa-strike">${highlightRawText(m[5], q)}</del>`;
      }
      last = m.index + m[0].length;
    }
    if (last < raw.length) {
      out += highlightRawText(raw.slice(last), q);
    }
    return out;
  }

  function formatRichTextSegment(text, q) {
    const raw = String(text || "");
    const codeRe = /```([\s\S]+?)```|`([^`\n]+?)`/g;
    let out = "";
    let last = 0;
    let m;
    while ((m = codeRe.exec(raw)) !== null) {
      if (m.index > last) {
        out += formatInlineStyles(raw.slice(last, m.index), q);
      }
      if (m[1] !== undefined) {
        const blockText = m[1].replace(/^\n+|\n+$/g, "");
        out += `<code class="wa-codeblock">${highlightRawText(blockText, q)}</code>`;
      } else {
        out += `<code class="wa-code">${highlightRawText(m[2], q)}</code>`;
      }
      last = codeRe.lastIndex;
    }
    if (last < raw.length) {
      out += formatInlineStyles(raw.slice(last), q);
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
        out += formatRichTextSegment(raw.slice(lastIdx, match.index), q);
      }
      const token = match[0];
      const trailing = token.match(/[.,!?;:)\]]+$/);
      const cleanUrl = trailing ? token.slice(0, -trailing[0].length) : token;
      const suffix = trailing ? trailing[0] : "";
      if (cleanUrl) {
        out += `<a href="${escapeHtml(cleanUrl)}" target="_blank" rel="noopener noreferrer">${highlightRawText(cleanUrl, q)}</a>`;
      }
      if (suffix) {
        out += formatRichTextSegment(suffix, q);
      }
      lastIdx = urlRe.lastIndex;
    }
    if (lastIdx < raw.length) {
      out += formatRichTextSegment(raw.slice(lastIdx), q);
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

  // Consistent chat-wide date order inference (DMY vs MDY vs YMD) with chronological tie-breaker
  function detectDateOrder(dateStrings) {
    let sawFirstOver12 = false;
    let sawSecondOver12 = false;
    const numericDates = [];
    for (const d of dateStrings) {
      if (/^\d{4}[\/.\-]\d{1,2}[\/.\-]\d{1,2}$/.test(d)) return "YMD";
      const m = String(d).match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})$/);
      if (!m) continue;
      const a = Number(m[1]);
      const b = Number(m[2]);
      let y = Number(m[3]);
      if (y < 100) y += 2000;
      if (a > 12) sawFirstOver12 = true;
      if (b > 12) sawSecondOver12 = true;
      numericDates.push([a, b, y]);
    }
    if (sawSecondOver12 && !sawFirstOver12) return "MDY";
    if (sawFirstOver12 && !sawSecondOver12) return "DMY";
    if (numericDates.length >= 2) {
      const scoreOrder = (order) => {
        let backwards = 0;
        let largeJumps = 0;
        let prevTs = null;
        for (let i = 0; i < numericDates.length; i++) {
          const [a, b, y] = numericDates[i];
          const day = order === "MDY" ? b : a;
          const month = order === "MDY" ? a : b;
          const dt = new Date(Date.UTC(y, month - 1, day));
          if (dt.getUTCMonth() !== month - 1 || dt.getUTCDate() !== day) {
            backwards += 1000;
            continue;
          }
          const ts = dt.getTime();
          if (prevTs !== null) {
            if (ts < prevTs) backwards++;
            else if (ts - prevTs > 20 * 86400000) largeJumps++;
          }
          prevTs = ts;
        }
        return { backwards, largeJumps };
      };
      const dmyScore = scoreOrder("DMY");
      const mdyScore = scoreOrder("MDY");
      if (mdyScore.backwards < dmyScore.backwards) return "MDY";
      if (dmyScore.backwards < mdyScore.backwards) return "DMY";
      if (mdyScore.largeJumps < dmyScore.largeJumps) return "MDY";
    }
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

  let activeHeaderMonthsAsc = [];

  function ensureChatIsoDates(chat) {
    if (!chat || !Array.isArray(chat.messages)) {
      return { minIso: "", maxIso: "", months: [], years: [], monthCounts: {} };
    }
    const dateOrder = detectDateOrder(chat.messages.map((m) => m.date).filter(Boolean));
    const monthsSet = new Set();
    const yearsSet = new Set();
    const monthCounts = {};
    let minIso = "";
    let maxIso = "";
    for (const m of chat.messages) {
      let iso = m._isoDate;
      if (!iso || chat._isoOrder !== dateOrder) {
        const parsed = parseDateParts(m.date, dateOrder);
        if (parsed && Number.isFinite(parsed.ts) && parsed.ts < Number.MAX_SAFE_INTEGER) {
          const d = new Date(parsed.ts);
          const y = d.getUTCFullYear();
          const mo = String(d.getUTCMonth() + 1).padStart(2, "0");
          const da = String(d.getUTCDate()).padStart(2, "0");
          iso = `${y}-${mo}-${da}`;
        } else {
          iso = "";
        }
        m._isoDate = iso;
      }
      if (iso) {
        const ym = iso.slice(0, 7);
        monthsSet.add(ym);
        yearsSet.add(iso.slice(0, 4));
        if (!m.system) {
          monthCounts[ym] = (monthCounts[ym] || 0) + 1;
        } else if (monthCounts[ym] == null) {
          monthCounts[ym] = 0;
        }
        if (!minIso || iso < minIso) minIso = iso;
        if (!maxIso || iso > maxIso) maxIso = iso;
      }
    }
    chat._isoOrder = dateOrder;
    return {
      minIso,
      maxIso,
      months: [...monthsSet].sort().reverse(),
      years: [...yearsSet].sort().reverse(),
      monthCounts
    };
  }

  function formatMonthKeyLabel(ym) {
    const parts = String(ym || "").split("-");
    if (parts.length !== 2) return ym;
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const mIdx = Number(parts[1]) - 1;
    return `${months[mIdx] || parts[1]} ${parts[0]}`;
  }

  function formatShortMonthChipLabel(ym, spanMultipleYears) {
    const parts = String(ym || "").split("-");
    if (parts.length !== 2) return ym;
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const mIdx = Number(parts[1]) - 1;
    const mon = months[mIdx] || parts[1];
    return spanMultipleYears ? `${mon} '${parts[0].slice(-2)}` : mon;
  }

  function syncHeaderMonthUI(opts = {}) {
    if (!headerMonthBar) return;
    const df = getActiveDateFilter();
    if (headerMonthQuickSelect) {
      headerMonthQuickSelect.value = df.monthVal || "";
    }
    if (headerMonthClearBtn) {
      headerMonthClearBtn.hidden = df.activeCount === 0;
    }
    if (headerMonthChips) {
      const chips = headerMonthChips.querySelectorAll(".header-month-chip");
      let activeChip = null;
      chips.forEach((chip) => {
        const val = chip.dataset.month || "";
        const isActive = val === ""
          ? df.activeCount === 0
          : df.monthVal === val;
        chip.classList.toggle("active", isActive);
        chip.setAttribute("aria-pressed", String(isActive));
        if (isActive && val !== "") activeChip = chip;
      });
      if (activeChip && opts.scrollChip) {
        try {
          activeChip.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
        } catch {
          activeChip.scrollIntoView({ block: "nearest", inline: "center" });
        }
      }
    }
    const curIdx = df.monthVal && df.monthVal.length === 7 ? activeHeaderMonthsAsc.indexOf(df.monthVal) : -1;
    if (headerMonthPrevBtn) {
      headerMonthPrevBtn.disabled = activeHeaderMonthsAsc.length === 0 || curIdx === 0;
    }
    if (headerMonthNextBtn) {
      headerMonthNextBtn.disabled = activeHeaderMonthsAsc.length === 0 || (curIdx >= 0 && curIdx === activeHeaderMonthsAsc.length - 1);
    }
  }

  function populateHeaderMonthBar(chat, info) {
    if (!headerMonthBar) return;
    if (!chat || !info || info.months.length === 0) {
      activeHeaderMonthsAsc = [];
      headerMonthBar.hidden = true;
      if (headerMonthChips) headerMonthChips.innerHTML = "";
      if (headerMonthQuickSelect) headerMonthQuickSelect.innerHTML = `<option value="">All Months</option>`;
      return;
    }
    activeHeaderMonthsAsc = [...info.months].sort();
    const multiYear = info.years.length > 1;
    if (headerMonthChips) {
      headerMonthChips.innerHTML = "";
      const allBtn = document.createElement("button");
      allBtn.type = "button";
      allBtn.className = "header-month-chip";
      allBtn.dataset.month = "";
      allBtn.textContent = "All";
      allBtn.title = "Show all months in this chat";
      allBtn.onclick = () => applyHeaderMonthFilter("");
      headerMonthChips.appendChild(allBtn);

      for (const ym of info.months) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "header-month-chip";
        btn.dataset.month = ym;
        const count = Number((info.monthCounts && info.monthCounts[ym]) || 0);
        btn.textContent = formatShortMonthChipLabel(ym, multiYear);
        btn.title = count > 0
          ? `${formatMonthKeyLabel(ym)} · ${formatNum(count)} ${count === 1 ? "message" : "messages"}`
          : formatMonthKeyLabel(ym);
        btn.onclick = () => {
          const cur = getActiveDateFilter();
          applyHeaderMonthFilter(cur.monthVal === ym && !cur.startDate && !cur.endDate ? "" : ym);
        };
        headerMonthChips.appendChild(btn);
      }
    }
    if (headerMonthQuickSelect && filterMonthSelect) {
      headerMonthQuickSelect.innerHTML = filterMonthSelect.innerHTML;
      headerMonthQuickSelect.value = filterMonthSelect.value || "";
    }
    const wasHidden = headerMonthBar.hidden;
    headerMonthBar.hidden = false;
    syncHeaderMonthUI({ scrollChip: false });
    if (wasHidden) requestAnimationFrame(syncChatHeaderMetrics);
  }

  function applyHeaderMonthFilter(monthVal) {
    const activeChat = chats.find((x) => x.id === activeId);
    const info = activeChat ? ensureChatIsoDates(activeChat) : { minIso: "", maxIso: "" };
    if (filterMonthSelect) filterMonthSelect.value = monthVal || "";
    if (filterStartDate) {
      filterStartDate.value = "";
      filterStartDate.min = info.minIso || "";
      filterStartDate.max = info.maxIso || "";
    }
    if (filterEndDate) {
      filterEndDate.value = "";
      filterEndDate.min = info.minIso || "";
      filterEndDate.max = info.maxIso || "";
    }
    syncDateFilterBadge();
    syncHeaderMonthUI({ scrollChip: true });
    if (activeChat) {
      renderMessages(activeChat, { resetPage: true });
    }
  }

  function populateDateFilterOptions(chat) {
    if (!filterMonthSelect) return;
    const info = ensureChatIsoDates(chat);
    const prevMonth = filterMonthSelect.value;
    let html = `<option value="">All Months</option>`;
    if (info.years.length > 0) {
      html += `<optgroup label="Years">` +
        info.years.map((y) => `<option value="${escapeHtml(y)}">Year ${escapeHtml(y)}</option>`).join("") +
        `</optgroup>`;
    }
    if (info.months.length > 0) {
      html += `<optgroup label="Months">` +
        info.months.map((ym) => `<option value="${escapeHtml(ym)}">${escapeHtml(formatMonthKeyLabel(ym))}</option>`).join("") +
        `</optgroup>`;
    }
    filterMonthSelect.innerHTML = html;
    const validSet = new Set([...info.years, ...info.months]);
    filterMonthSelect.value = validSet.has(prevMonth) ? prevMonth : "";
    if (filterStartDate) {
      filterStartDate.min = info.minIso || "";
      filterStartDate.max = info.maxIso || "";
    }
    if (filterEndDate) {
      filterEndDate.min = info.minIso || "";
      filterEndDate.max = info.maxIso || "";
    }
    populateHeaderMonthBar(chat, info);
    syncDateFilterBadge();
  }

  function getActiveDateFilter() {
    const monthVal = filterMonthSelect ? filterMonthSelect.value : "";
    const startDate = filterStartDate ? filterStartDate.value : "";
    const endDate = filterEndDate ? filterEndDate.value : "";
    const count = (monthVal ? 1 : 0) + (startDate ? 1 : 0) + (endDate ? 1 : 0);
    return { monthVal, startDate, endDate, activeCount: count };
  }

  function messageMatchesDateFilter(m, df) {
    if (!df || df.activeCount === 0) return true;
    const iso = m._isoDate || "";
    if (!iso) return false;
    if (df.monthVal) {
      if (df.monthVal.length === 4 && !iso.startsWith(`${df.monthVal}-`)) return false;
      if (df.monthVal.length === 7 && !iso.startsWith(df.monthVal)) return false;
    }
    if (df.startDate && iso < df.startDate) return false;
    if (df.endDate && iso > df.endDate) return false;
    return true;
  }

  function syncDateFilterBadge() {
    const df = getActiveDateFilter();
    if (dateFilterBtn) dateFilterBtn.classList.toggle("has-filter", df.activeCount > 0);
    if (dateFilterBadge) {
      dateFilterBadge.hidden = df.activeCount === 0;
      dateFilterBadge.textContent = String(df.activeCount);
    }
    if (clearDateFilterBtn) clearDateFilterBtn.disabled = df.activeCount === 0;
    syncHeaderMonthUI({ scrollChip: false });
    syncMobileFilterDot();
  }

  const PAGINATION_ENABLED_KEY = "wa_viewer_pagination_enabled_v1";
  const PAGINATION_SIZE_KEY = "wa_viewer_page_size_v1";
  const STREAM_BATCH_SIZE = 250;

  let paginationEnabled = safeGetStorage(PAGINATION_ENABLED_KEY) === "1";
  let msgPageSize = paginationEnabled ? (safeGetStorage(PAGINATION_SIZE_KEY) || "100") : "all";
  let userChosePageSize = false;
  let currentMsgPage = 1;
  let lastRenderedTotalPages = 1;

  const streamState = {
    chatId: null,
    q: "",
    matched: [],
    startIdx: 0,
    endIdx: 0,
    topBanner: null,
    bottomBanner: null,
    loading: false
  };

  function syncPaginationToggleUI() {
    if (!paginationToggleBtn) return;
    paginationToggleBtn.classList.toggle("active", paginationEnabled);
    paginationToggleBtn.setAttribute("aria-pressed", String(paginationEnabled));
    paginationToggleBtn.textContent = paginationEnabled ? "Pagination: On" : "Pagination: Off";
  }

  function setPaginationEnabled(enabled, opts = {}) {
    const next = Boolean(enabled);
    paginationEnabled = next;
    safeSetStorage(PAGINATION_ENABLED_KEY, next ? "1" : "0");
    if (next) {
      const savedSize = safeGetStorage(PAGINATION_SIZE_KEY) || "100";
      msgPageSize = savedSize === "all" ? "100" : savedSize;
      userChosePageSize = true;
    } else {
      msgPageSize = "all";
      currentMsgPage = 1;
    }
    syncPaginationToggleUI();
    const activeChat = chats.find((x) => x.id === activeId);
    if (activeChat) {
      renderMessages(activeChat, { forceScrollBottom: !next && autoScrollEnabled, resetPage: next });
    } else if (chatPaginationBar) {
      chatPaginationBar.hidden = true;
    }
    if (!opts.silent) {
      showToast(
        next ? "Bottom page navigation enabled" : "Continuous WhatsApp stream restored",
        "info"
      );
    }
  }
  syncPaginationToggleUI();

  function resetAllChatFilters() {
    currentMsgPage = 1;
    if (searchInput) searchInput.value = "";
    syncSearchClearBtn();
    if (filterSelect) filterSelect.value = "all";
    if (senderFilterSelect) senderFilterSelect.value = "";
    if (filterMonthSelect) filterMonthSelect.value = "";
    const activeChat = chats.find((x) => x.id === activeId);
    const info = activeChat ? ensureChatIsoDates(activeChat) : { minIso: "", maxIso: "" };
    if (filterStartDate) {
      filterStartDate.value = "";
      filterStartDate.min = info.minIso || "";
      filterStartDate.max = info.maxIso || "";
    }
    if (filterEndDate) {
      filterEndDate.value = "";
      filterEndDate.min = info.minIso || "";
      filterEndDate.max = info.maxIso || "";
    }
    syncDateFilterBadge();
    syncMobileFilterDot();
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

  function parseMessageTimeMs(timeStr) {
    if (!timeStr) return -1;
    const cleaned = cleanInvisibleChars(String(timeStr)).replace(/[\u202f\u00a0]/g, " ").trim();
    const m = cleaned.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)?$/i);
    if (!m) return -1;
    let h = Number(m[1]);
    const min = Number(m[2]);
    const sec = m[3] ? Number(m[3]) : 0;
    if (min < 0 || min > 59 || sec < 0 || sec > 59) return -1;
    const meridiem = (m[4] || "").replace(/\./g, "").toLowerCase();
    if (meridiem === "am") {
      if (h === 12) h = 0;
      else if (h > 12) return -1;
    } else if (meridiem === "pm") {
      if (h >= 1 && h <= 11) h += 12;
      else if (h !== 12) return -1;
    }
    if (h < 0 || h > 23) return -1;
    return ((h * 3600) + (min * 60) + sec) * 1000;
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

  function computeMedianMs(values) {
    if (!Array.isArray(values) || values.length === 0) return null;
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    if (sorted.length % 2 === 1) return sorted[mid];
    return Math.round((sorted[mid - 1] + sorted[mid]) / 2);
  }

  function formatDurationHuman(ms) {
    if (!Number.isFinite(ms) || ms < 0) return "—";
    const totalSec = Math.round(ms / 1000);
    if (totalSec < 60) return `${totalSec}s`;
    const totalMin = Math.round(totalSec / 60);
    if (totalMin < 60) return `${totalMin}m`;
    const totalHours = Math.floor(totalMin / 60);
    const remMin = totalMin % 60;
    if (totalHours < 24) {
      return remMin > 0 ? `${totalHours}h ${remMin}m` : `${totalHours}h`;
    }
    const days = Math.floor(totalHours / 24);
    const remHours = totalHours % 24;
    return remHours > 0 ? `${days}d ${remHours}h` : `${days}d`;
  }

  function extractLinkDomain(rawUrl) {
    try {
      const u = new URL(rawUrl);
      if (u.protocol !== "http:" && u.protocol !== "https:") return "";
      return u.hostname.replace(/^www\./i, "").toLowerCase();
    } catch {
      return "";
    }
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
    const validDayTsSet = new Set();
    const chronoEvents = [];
    const linksDirectory = [];
    const domainCountsMap = new Map();
    let totalMessages = 0;
    let systemMessages = 0;
    let linksCount = 0;
    let reactionsCount = 0;
    let reactedMessagesCount = 0;
    let firstDate = "";
    let lastDate = "";

    const ensureParticipant = (name) => {
      if (!participantMap.has(name)) {
        participantMap.set(name, {
          name,
          count: 0,
          mediaCount: 0,
          reactionsGiven: 0,
          replyMsList: [],
          startersCount: 0
        });
      }
      return participantMap.get(name);
    };

    const allDates = [];
    for (const m of chat.messages) {
      if (m.date) allDates.push(m.date);
    }
    const dateOrder = detectDateOrder(allDates);

    for (let msgIdx = 0; msgIdx < chat.messages.length; msgIdx++) {
      const m = chat.messages[msgIdx];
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
        if (parsedDate && parsedDate.ts < Number.MAX_SAFE_INTEGER) {
          validDayTsSet.add(parsedDate.ts);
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

      if (/https?:\/\//i.test(m.body)) {
        linksCount++;
        const urlMatches = String(m.body || "").match(/https?:\/\/[^\s<]+/gi) || [];
        const snippet = cleanInvisibleChars(stripAttachmentMeta(m.body || "")).replace(/\s+/g, " ").slice(0, 90);
        for (const rawTok of urlMatches) {
          const cleanUrl = rawTok.replace(/[.,!?;:)\]]+$/, "");
          if (!/^https?:\/\//i.test(cleanUrl)) continue;
          const domain = extractLinkDomain(cleanUrl);
          if (!domain) continue;
          domainCountsMap.set(domain, (domainCountsMap.get(domain) || 0) + 1);
          linksDirectory.push({
            url: cleanUrl,
            domain,
            sender: senderName,
            date: m.date || "",
            time: m.time || "",
            msgId: m.id,
            snippet
          });
        }
      }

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
        const timeMs = parseMessageTimeMs(m.time);
        chronoEvents.push({
          idx: msgIdx,
          msgId: m.id,
          ts: msgTs + (timeMs >= 0 ? timeMs : 0),
          date: m.date || "",
          time: m.time || "",
          sender: senderName,
          preview: cleanInvisibleChars(stripAttachmentMeta(m.body || "")).replace(/\s+/g, " ").slice(0, 76)
        });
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

    // Response times, conversation starters & silence gaps (>= 48h)
    const REPLY_WINDOW_MS = 12 * 3600 * 1000;
    const STARTER_GAP_MS = 6 * 3600 * 1000;
    const SILENCE_GAP_MS = 48 * 3600 * 1000;
    const allReplyMs = [];
    const silenceGaps = [];

    if (chronoEvents.length > 0) {
      chronoEvents.sort((a, b) => (a.ts - b.ts) || (a.idx - b.idx));
      const firstPart = participantMap.get(chronoEvents[0].sender);
      if (firstPart) firstPart.startersCount++;

      for (let i = 1; i < chronoEvents.length; i++) {
        const prev = chronoEvents[i - 1];
        const curr = chronoEvents[i];
        const delta = curr.ts - prev.ts;
        if (delta < 0) continue;
        if (delta >= STARTER_GAP_MS) {
          const starterP = participantMap.get(curr.sender);
          if (starterP) starterP.startersCount++;
        }
        if (curr.sender !== prev.sender && delta <= REPLY_WINDOW_MS) {
          allReplyMs.push(delta);
          const responderP = participantMap.get(curr.sender);
          if (responderP) responderP.replyMsList.push(delta);
        }
        if (delta >= SILENCE_GAP_MS) {
          silenceGaps.push({
            gapMs: delta,
            gapLabel: formatDurationHuman(delta),
            fromDate: prev.date,
            toDate: curr.date,
            fromSender: prev.sender,
            toSender: curr.sender,
            resumeMsgId: curr.msgId,
            resumePreview: curr.preview || "(media or attachment)"
          });
        }
      }
    }

    silenceGaps.sort((a, b) => b.gapMs - a.gapMs);
    const topSilenceGaps = silenceGaps.slice(0, 6);

    const sortedDays = [...validDayTsSet].sort((a, b) => a - b);
    let longestStreakDays = sortedDays.length > 0 ? 1 : 0;
    let currentStreak = longestStreakDays;
    for (let i = 1; i < sortedDays.length; i++) {
      const diffDays = Math.round((sortedDays[i] - sortedDays[i - 1]) / 86400000);
      if (diffDays === 1) {
        currentStreak++;
        if (currentStreak > longestStreakDays) longestStreakDays = currentStreak;
      } else if (diffDays > 1) {
        currentStreak = 1;
      }
    }

    const overallMedianReplyMs = computeMedianMs(allReplyMs);
    const overallAvgReplyMs = allReplyMs.length > 0
      ? Math.round(allReplyMs.reduce((acc, v) => acc + v, 0) / allReplyMs.length)
      : null;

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
      .map((p) => {
        const medianReplyMs = computeMedianMs(p.replyMsList);
        return {
          name: p.name,
          count: p.count,
          mediaCount: p.mediaCount,
          reactionsGiven: p.reactionsGiven,
          startersCount: p.startersCount,
          replyCount: p.replyMsList.length,
          medianReplyMs,
          pct: totalMessages > 0 ? Math.round((p.count / totalMessages) * 1000) / 10 : 0
        };
      });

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

    const topDomains = [...domainCountsMap.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([domain, count]) => ({ domain, count }));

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
      busiestDayLabel: busiestDow >= 0 ? dayLabels[busiestDow] : "",
      replyMetrics: {
        medianReplyMs: overallMedianReplyMs,
        avgReplyMs: overallAvgReplyMs,
        totalReplies: allReplyMs.length,
        longestStreakDays
      },
      silenceGaps: topSilenceGaps,
      silenceGapsTotal: silenceGaps.length,
      linksDirectory,
      topDomains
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
      renderMessages(chat, { resetPage: true });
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
    closeGuideModal();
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
      const media = attName ? findMedia(chat, m._mediaLookupName || attName) : null;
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

  function buildStructuredJsonChunks(payload, chunkSize = 250) {
    const safe = payload && typeof payload === "object" ? payload : {};
    const msgs = Array.isArray(safe.messages) ? safe.messages : null;
    if (!msgs || msgs.length <= chunkSize) {
      return [JSON.stringify(safe, null, 2) + "\n"];
    }
    const headerObj = { ...safe, messages: [] };
    const headJson = JSON.stringify(headerObj, null, 2);
    const splitToken = '"messages": []';
    const idx = headJson.lastIndexOf(splitToken);
    if (idx === -1) {
      return [JSON.stringify(safe, null, 2) + "\n"];
    }
    const parts = [headJson.slice(0, idx) + '"messages": [\n'];
    for (let i = 0; i < msgs.length; i += chunkSize) {
      const slice = msgs.slice(i, i + chunkSize);
      parts.push(
        slice
          .map((item) => JSON.stringify(item, null, 2).split("\n").map((ln) => "    " + ln).join("\n"))
          .join(",\n")
      );
      if (i + chunkSize < msgs.length) parts.push(",\n");
    }
    parts.push("\n  ]" + headJson.slice(idx + splitToken.length) + "\n");
    return parts;
  }

  // Structured JSON Export (chunked Blob avoids V8 RangeError on huge histories)
  function exportChatJson(chat) {
    if (!chat) {
      showToast("Load a chat first to export JSON.", "error");
      return;
    }
    try {
      const { stats, payload } = buildStructuredChatPayload(chat);
      const blob = new Blob(buildStructuredJsonChunks(payload), { type: "application/json;charset=utf-8" });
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

    const abortCtrl = new AbortController();

    showWorkProgress({
      title: "Exporting All Chats ZIP",
      subtitle: `${chats.length} ${chats.length === 1 ? "chat" : "chats"} archive`,
      stage: "Preparing transcripts & JSON data…",
      percent: 5,
      onCancel: () => abortCtrl.abort()
    });

    try {
      await yieldToUi();
      throwIfWorkAborted(abortCtrl.signal, "Backup ZIP export cancelled.");
      setProgressLabel(5);
      const entries = [];
      for (let idx = 0; idx < chats.length; idx++) {
        throwIfWorkAborted(abortCtrl.signal, "Backup ZIP export cancelled.");
        const c = chats[idx];
        const { stats, payload } = buildStructuredChatPayload(c);
        entries.push({
          name: c.name,
          txtBlob: new Blob(formatChatAsWhatsAppTxtChunks(c), { type: "text/plain;charset=utf-8" }),
          jsonBlob: new Blob(buildStructuredJsonChunks(payload), { type: "application/json;charset=utf-8" }),
          messageCount: stats.totalMessages,
          starredCount: c.messages.filter((m) => !m.system && m.starred).length,
          participantsCount: stats.participants.length,
          mediaItems: c.mediaMap ? Array.from(c.mediaMap.values()) : []
        });
        const prepPct = 5 + Math.round(((idx + 1) / chats.length) * 15);
        updateWorkProgress({
          percent: prepPct,
          stage: `Prepared ${idx + 1} of ${chats.length} chats…`
        });
        await yieldToUi();
      }

      throwIfWorkAborted(abortCtrl.signal, "Backup ZIP export cancelled.");
      const result = await window.ChatReportExporter.exportAllChatsZip(entries, {
        signal: abortCtrl.signal,
        onProgress: ({ stage, percent }) => {
          const scaled = 20 + Math.round((Math.max(0, Math.min(100, percent || 0)) / 100) * 78);
          setProgressLabel(Math.min(99, percent || 0));
          updateWorkProgress({
            percent: scaled,
            stage: stage === "compress" ? `Compressing ZIP archive (${percent}%)…` : `Packing media & transcripts (${percent}%)…`
          });
        }
      });

      await completeWorkProgress("Combined ZIP saved");
      const sizeText = formatBytes(result.sizeBytes);
      const mediaNote = result.mediaCount > 0 ? `, ${formatNum(result.mediaCount)} media` : "";
      const skipNote = result.skippedMediaCount > 0 ? ` (${result.skippedMediaCount} skipped)` : "";
      showToast(
        `Exported ${result.fileName} (${result.chatCount} ${result.chatCount === 1 ? "chat" : "chats"}${mediaNote} · ${sizeText})${skipNote}`,
        "success"
      );
    } catch (err) {
      if (isAbortError(err)) {
        showToast("Combined ZIP export cancelled", "info");
      } else {
        showToast(`Combined ZIP export failed: ${err.message || "Unexpected error"}`, "error");
      }
    } finally {
      hideWorkProgress();
      isExportingAllZip = false;
      if (exportAllZipLabel) exportAllZipLabel.textContent = prevSidebarLabel;
      if (exportAllZipBtn) exportAllZipBtn.disabled = chats.length === 0;
      if (triggerBtn && triggerBtn !== exportAllZipBtn) {
        triggerBtn.textContent = prevTriggerLabel;
        triggerBtn.disabled = false;
      }
    }
  }

  // Standardized WhatsApp .txt Export (chunked for arbitrary chat length)
  function formatChatAsWhatsAppTxtChunks(chat, chunkSize = 500) {
    const msgs = Array.isArray(chat && chat.messages) ? chat.messages : [];
    const chunks = [];
    let batch = [];
    for (let i = 0; i < msgs.length; i++) {
      const m = msgs[i];
      const dateStr = (m.date || "").trim() || "01/01/2026";
      const timeStr = (m.time || "").trim() || "00:00";
      const bodyStr = String(m.body || "").replace(/\r\n?/g, "\n");
      if (m.system) {
        batch.push(`${dateStr}, ${timeStr} - ${bodyStr}`);
      } else {
        const senderStr = (m.sender || "Unknown").replace(/[\r\n:]+/g, " ").trim() || "Unknown";
        batch.push(`${dateStr}, ${timeStr} - ${senderStr}: ${bodyStr}`);
        for (const r of m.reactions || []) {
          const reactSender = (r.sender || "You").replace(/[\r\n:]+/g, " ").trim() || "You";
          const firstLine = bodyStr.split("\n")[0].replace(/[“”"]/g, "").trim();
          const snippet = firstLine.length > 60 ? firstLine.slice(0, 60).trim() : (firstLine || "message");
          batch.push(`${dateStr}, ${timeStr} - ${reactSender}: Reacted ${r.emoji} to "${snippet}"`);
        }
      }
      if (batch.length >= chunkSize) {
        chunks.push(batch.join("\n") + "\n");
        batch = [];
      }
    }
    if (batch.length > 0) chunks.push(batch.join("\n") + "\n");
    if (chunks.length === 0) chunks.push("");
    return chunks;
  }

  function formatChatAsWhatsAppTxt(chat) {
    return formatChatAsWhatsAppTxtChunks(chat).join("");
  }

  function exportChatTxt(chat) {
    if (!chat) {
      showToast("Load a chat first to export WhatsApp .txt.", "error");
      return;
    }
    try {
      const chunks = formatChatAsWhatsAppTxtChunks(chat);
      const blob = new Blob(chunks, { type: "text/plain;charset=utf-8" });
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
      ensureChatIsoDates(chat);
      const q = (searchInput && searchInput.value ? searchInput.value.trim().toLowerCase() : "");
      const filter = filterSelect ? filterSelect.value : "all";
      const senderFilter = senderFilterSelect ? senderFilterSelect.value : "";
      const df = getActiveDateFilter();
      return all.filter((m) => {
        if (!messageMatchesDateFilter(m, df)) return false;
        if (m.system) return !q && filter === "all" && !senderFilter;
        if (senderFilter && m.sender !== senderFilter) return false;
        const attName = extractAttachmentName(m.body);
        const media = attName ? findMedia(chat, attName) : null;
        const hasOmittedMedia = !attName && Boolean(detectOmittedMediaCategory(m.body) || detectOmittedMediaInfo(m.body));
        if (filter === "starred" && !m.starred) return false;
        if (filter === "media" && !media && !attName && !hasOmittedMedia) return false;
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

  function formatChatCleanPlainTextChunks(chat, msgs, includeMeta, totalMsgsOverride = null, chunkSize = 500) {
    const userCount = totalMsgsOverride != null ? totalMsgsOverride : msgs.filter((m) => !m.system).length;
    const chunks = [];
    let batch = [
      `WhatsApp Chat Export: ${chat.name}`,
      `Messages: ${formatNum(userCount)} | Exported: ${new Date().toLocaleString()}`,
      "=".repeat(56)
    ];
    let lastDate = null;
    for (const m of msgs) {
      const d = (m.date || "").trim() || "Undated";
      if (d !== lastDate) {
        batch.push("");
        batch.push(`--- ${d} ---`);
        lastDate = d;
      }
      if (m.system) {
        batch.push(`[${m.time || ""}] * ${String(m.body || "").replace(/\r\n?/g, "\n")}`);
      } else {
        const attName = extractAttachmentName(m.body);
        const cleanBody = attName ? stripAttachmentMeta(m.body) : m.body;
        const starMark = includeMeta && m.starred ? " ★" : "";
        const attNote = attName ? ` [Attachment: ${attName}]` : "";
        const bodyPart = String(cleanBody || "").replace(/\r\n?/g, "\n").trim();
        batch.push(`[${m.time || ""}] ${m.sender || "Unknown"}${starMark}: ${bodyPart}${attNote}`.trimEnd());
        if (includeMeta && m.reactions && m.reactions.length > 0) {
          const grouped = groupReactions(m.reactions).map((g) => (g.count > 1 ? `${g.emoji}×${g.count}` : g.emoji)).join(" ");
          batch.push(`    Reactions: ${grouped}`);
        }
      }
      if (batch.length >= chunkSize) {
        chunks.push(batch.join("\n") + "\n");
        batch = [];
      }
    }
    if (batch.length > 0) chunks.push(batch.join("\n") + "\n");
    return chunks;
  }

  function formatChatCleanPlainText(chat, msgs, includeMeta) {
    return formatChatCleanPlainTextChunks(chat, msgs, includeMeta).join("");
  }

  function formatChatMarkdownChunks(chat, msgs, includeMeta, totalMsgsOverride = null, chunkSize = 500) {
    const userCount = totalMsgsOverride != null ? totalMsgsOverride : msgs.filter((m) => !m.system).length;
    const chunks = [];
    let batch = [
      `# ${chat.name}`,
      "",
      `> Exported from WhatsApp Chat Viewer · **${formatNum(userCount)}** messages · ${new Date().toLocaleDateString()}`
    ];
    let lastDate = null;
    for (const m of msgs) {
      const d = (m.date || "").trim() || "Undated";
      if (d !== lastDate) {
        batch.push("");
        batch.push(`## ${d}`);
        batch.push("");
        lastDate = d;
      }
      if (m.system) {
        batch.push(`- _${String(m.body || "").replace(/\r\n?/g, " ").trim()}_ (\`${m.time || ""}\`)`);
      } else {
        const attName = extractAttachmentName(m.body);
        const cleanBody = attName ? stripAttachmentMeta(m.body) : m.body;
        const starMark = includeMeta && m.starred ? " ★" : "";
        const textLines = String(cleanBody || "").replace(/\r\n?/g, "\n").trim().split("\n");
        const firstLine = textLines[0] || "";
        const attBadge = attName ? ` _📎 \`${attName}\`_` : "";
        batch.push(`- **${m.sender || "Unknown"}** \`${m.time || ""}\`${starMark}${firstLine ? ` — ${firstLine}` : ""}${attBadge}`);
        for (let i = 1; i < textLines.length; i++) {
          batch.push(`  > ${textLines[i]}`);
        }
        if (includeMeta && m.reactions && m.reactions.length > 0) {
          const grouped = groupReactions(m.reactions).map((g) => (g.count > 1 ? `${g.emoji} ×${g.count}` : g.emoji)).join(" · ");
          batch.push(`  - _Reactions:_ ${grouped}`);
        }
      }
      if (batch.length >= chunkSize) {
        chunks.push(batch.join("\n") + "\n");
        batch = [];
      }
    }
    if (batch.length > 0) chunks.push(batch.join("\n") + "\n");
    return chunks;
  }

  function formatChatMarkdown(chat, msgs, includeMeta) {
    return formatChatMarkdownChunks(chat, msgs, includeMeta).join("");
  }

  function formatChatTimestampedCsvChunks(chat, msgs, includeMeta, chunkSize = 500) {
    const header = includeMeta
      ? ["Date", "Time", "Sender", "Type", "Message", "Attachment", "Starred", "Reactions"]
      : ["Date", "Time", "Sender", "Type", "Message", "Attachment"];
    const chunks = [];
    let batch = ["\uFEFF" + header.join(",")];
    for (const m of msgs) {
      const attName = m.system ? "" : (extractAttachmentName(m.body) || "");
      const media = attName ? findMedia(chat, m._mediaLookupName || attName) : null;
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
      batch.push(baseCols.join(","));
      if (batch.length >= chunkSize) {
        chunks.push(batch.join("\r\n") + "\r\n");
        batch = [];
      }
    }
    if (batch.length > 0) chunks.push(batch.join("\r\n") + "\r\n");
    return chunks;
  }

  function formatChatTimestampedCsv(chat, msgs, includeMeta) {
    return formatChatTimestampedCsvChunks(chat, msgs, includeMeta).join("");
  }

  function getAttachmentKindLabel(attName, media) {
    const mime = media && media.mime ? String(media.mime).toLowerCase() : "";
    const name = String(attName || "").toLowerCase();
    if (mime.startsWith("image/") || /\.(jpe?g|png|webp|gif|avif|heic|heif)$/i.test(name)) return "Photo";
    if (mime.startsWith("video/") || /\.(mp4|m4v|mov|webm|3gp|mkv)$/i.test(name)) return "Video";
    if (mime.startsWith("audio/") || /\.(opus|ogg|oga|m4a|mp3|aac|amr)$/i.test(name)) return "Voice Note";
    return "Document";
  }

  function readBlobAsDataUrl(blob) {
    return new Promise((resolve) => {
      if (!blob) {
        resolve("");
        return;
      }
      try {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
        reader.onerror = () => resolve("");
        reader.readAsDataURL(blob);
      } catch {
        resolve("");
      }
    });
  }

  function buildTranscriptExportItems(chat, msgs) {
    const me = chat ? chat.me : null;
    return (Array.isArray(msgs) ? msgs : []).map((m) => {
      if (m.system) {
        return {
          system: true,
          date: m.date || "",
          time: m.time || "",
          sender: "System",
          text: String(m.body || "").trim(),
          attachmentName: "",
          attachmentKind: "",
          attachmentSize: "",
          isOut: false,
          starred: false,
          reactions: []
        };
      }
      const attName = extractAttachmentName(m.body) || "";
      const media = attName ? findMedia(chat, m._mediaLookupName || attName) : null;
      const cleanBody = attName ? stripAttachmentMeta(m.body) : m.body;
      return {
        system: false,
        date: m.date || "",
        time: m.time || "",
        sender: m.sender || "Unknown",
        text: String(cleanBody || "").trim(),
        attachmentName: attName,
        attachmentKind: attName ? getAttachmentKindLabel(attName, media) : "",
        attachmentSize: media && Number.isFinite(media.size) ? formatBytes(media.size) : "",
        isOut: Boolean(me && m.sender === me),
        starred: Boolean(m.starred),
        edited: Boolean(m.edited),
        reactions: Array.isArray(m.reactions) ? m.reactions : []
      };
    });
  }

  async function compressImageBlobForExport(blob, maxDim = 680, quality = 0.78) {
    if (!blob) return null;
    const yieldFrame = () => new Promise((r) => setTimeout(r, 0));
    try {
      let source = null;
      let srcW = 0;
      let srcH = 0;
      if (typeof createImageBitmap === "function") {
        source = await createImageBitmap(blob);
        srcW = source.width || 0;
        srcH = source.height || 0;
      }
      if (!source || !srcW || !srcH) {
        const tmpUrl = URL.createObjectURL(blob);
        try {
          source = await new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error("Image decode error"));
            img.src = tmpUrl;
          });
          srcW = source.naturalWidth || source.width || 0;
          srcH = source.naturalHeight || source.height || 0;
        } finally {
          URL.revokeObjectURL(tmpUrl);
        }
      }
      if (!srcW || !srcH) return null;

      const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
      const dstW = Math.max(24, Math.round(srcW * scale));
      const dstH = Math.max(24, Math.round(srcH * scale));

      const canvas = document.createElement("canvas");
      canvas.width = dstW;
      canvas.height = dstH;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        if (source && typeof source.close === "function") source.close();
        return null;
      }
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, dstW, dstH);
      ctx.drawImage(source, 0, 0, dstW, dstH);
      if (source && typeof source.close === "function") source.close();

      const dataUrl = canvas.toDataURL("image/jpeg", quality);
      await yieldFrame();
      return {
        dataUrl,
        width: dstW,
        height: dstH,
        byteSize: Math.round(dataUrl.length * 0.75)
      };
    } catch {
      if (blob.size <= 1200 * 1024) {
        const rawUrl = await readBlobAsDataUrl(blob);
        if (rawUrl) {
          return { dataUrl: rawUrl, width: 640, height: 480, byteSize: blob.size };
        }
      }
      return null;
    }
  }

  async function buildRichTranscriptItems(chat, msgs, opts = {}) {
    const signal = opts.signal || null;
    throwIfWorkAborted(signal, "Export cancelled.");
    const items = buildTranscriptExportItems(chat, msgs);
    const mode = opts.mode || "html";
    const onProgress = typeof opts.onProgress === "function" ? opts.onProgress : null;

    if (mode === "zip-bundle") {
      const usedNames = new Set();
      const mediaFileMap = new Map();
      const mediaFiles = [];
      let totalAttachments = 0;
      let matchedMedia = 0;

      for (let i = 0; i < msgs.length; i++) {
        if (i % 16 === 0) throwIfWorkAborted(signal, "Export cancelled.");
        const m = msgs[i];
        const item = items[i];
        if (!m || m.system || !item || !item.attachmentName) continue;
        totalAttachments++;
        const lookupName = m._mediaLookupName || item.attachmentName;
        const media = findMedia(chat, lookupName);
        if (!media || (!media.blob && !media.url)) continue;

        const key = cleanInvisibleChars(media.name || lookupName).toLowerCase();
        let entry = mediaFileMap.get(key);
        if (!entry) {
          const displayName = m._mediaLookupName ? item.attachmentName : (media.name || item.attachmentName);
          const cleanName = String(displayName).replace(/[\\/:*?"<>|\x00-\x1f]/g, "_").trim() || `media-${mediaFiles.length + 1}`;
          let candidate = cleanName;
          let counter = 2;
          const dotIdx = cleanName.lastIndexOf(".");
          const hasExt = dotIdx > 0 && dotIdx < cleanName.length - 1;
          const stem = hasExt ? cleanName.slice(0, dotIdx) : cleanName;
          const ext = hasExt ? cleanName.slice(dotIdx) : "";
          while (usedNames.has(candidate.toLowerCase())) {
            candidate = `${stem}-${counter}${ext}`;
            counter++;
          }
          usedNames.add(candidate.toLowerCase());
          entry = {
            archiveName: candidate,
            relativeUrl: `media/${encodeURIComponent(candidate)}`,
            mime: media.mime || guessMime(candidate),
            blob: media.blob || null,
            url: media.url || ""
          };
          mediaFileMap.set(key, entry);
          mediaFiles.push(entry);
        }

        matchedMedia++;
        item.relativeMediaUrl = entry.relativeUrl;
        item.mediaMime = entry.mime;
        const kind = item.attachmentKind || getAttachmentKindLabel(lookupName, media);
        if (kind === "Photo") item.imageDataUrl = entry.relativeUrl;
        else if (kind === "Voice Note") item.audioDataUrl = entry.relativeUrl;
        else if (kind === "Video") item.videoDataUrl = entry.relativeUrl;

        if (totalAttachments % 40 === 0) {
          throwIfWorkAborted(signal, "Export cancelled.");
          if (onProgress) {
            onProgress({
              processed: matchedMedia,
              total: Math.max(matchedMedia, totalAttachments),
              percent: Math.min(95, Math.round(((i + 1) / Math.max(1, msgs.length)) * 100))
            });
          }
          await yieldToUi();
          throwIfWorkAborted(signal, "Export cancelled.");
        }
      }
      throwIfWorkAborted(signal, "Export cancelled.");
      if (onProgress) {
        onProgress({ processed: matchedMedia, total: totalAttachments, percent: 100 });
      }

      return {
        items,
        mediaFiles,
        mediaStats: {
          embeddedImages: mediaFiles.length,
          embeddedAudio: 0,
          embeddedVideos: 0,
          packedFiles: mediaFiles.length,
          totalAttachments,
          matchedMedia,
          skippedMedia: Math.max(0, totalAttachments - matchedMedia)
        }
      };
    }

    // Count candidate media items first for adaptive thumbnail resolution
    let imageCandidates = 0;
    let totalAttachments = 0;
    for (let i = 0; i < msgs.length; i++) {
      const m = msgs[i];
      const item = items[i];
      if (!m || m.system || !item || !item.attachmentName) continue;
      totalAttachments++;
      const media = findMedia(chat, item.attachmentName);
      if (media && ((media.mime && media.mime.startsWith("image/")) || item.attachmentKind === "Photo")) {
        imageCandidates++;
      }
    }

    const maxDim = mode === "html"
      ? (imageCandidates > 250 ? 640 : 960)
      : (imageCandidates > 300 ? 360 : imageCandidates > 100 ? 480 : 620);
    const jpegQuality = mode === "html" ? 0.80 : (imageCandidates > 150 ? 0.72 : 0.78);
    const maxBudgetBytes = mode === "html" ? 48 * 1024 * 1024 : 30 * 1024 * 1024;
    const maxAudioClipBytes = 1200 * 1024;
    const maxAudioTotalBytes = 14 * 1024 * 1024;
    const maxVideoClipBytes = 2500 * 1024;

    const thumbCache = new Map();
    let embeddedBytes = 0;
    let audioBytes = 0;
    let embeddedImages = 0;
    let embeddedAudio = 0;
    let embeddedVideos = 0;
    let skippedMedia = 0;
    let processedAtt = 0;

    for (let i = 0; i < msgs.length; i++) {
      if (i % 20 === 0) throwIfWorkAborted(signal, "Export cancelled.");
      const m = msgs[i];
      const item = items[i];
      if (!m || m.system || !item || !item.attachmentName) continue;
      throwIfWorkAborted(signal, "Export cancelled.");
      processedAtt++;
      const lookupName = m._mediaLookupName || item.attachmentName;
      const media = findMedia(chat, lookupName);
      if (!media || !media.blob) {
        skippedMedia++;
      } else {
        const kind = item.attachmentKind || getAttachmentKindLabel(lookupName, media);
        item.mediaMime = media.mime || guessMime(lookupName);
        const cacheKey = cleanInvisibleChars(media.name || lookupName).toLowerCase();

        if (kind === "Photo" || (media.mime && media.mime.startsWith("image/"))) {
          let thumb = thumbCache.get(cacheKey);
          if (!thumb && embeddedBytes < maxBudgetBytes) {
            thumb = await compressImageBlobForExport(media.blob, maxDim, jpegQuality);
            throwIfWorkAborted(signal, "Export cancelled.");
            if (thumb) {
              thumbCache.set(cacheKey, thumb);
              embeddedBytes += thumb.byteSize || 0;
            }
          }
          if (thumb && thumb.dataUrl) {
            item.imageDataUrl = thumb.dataUrl;
            item.imageWidth = thumb.width;
            item.imageHeight = thumb.height;
            embeddedImages++;
          } else {
            skippedMedia++;
          }
        } else if (mode === "html" && (kind === "Voice Note" || (media.mime && media.mime.startsWith("audio/")))) {
          if (media.blob.size <= maxAudioClipBytes && audioBytes + media.blob.size <= maxAudioTotalBytes) {
            const audioUrl = await readBlobAsDataUrl(media.blob);
            throwIfWorkAborted(signal, "Export cancelled.");
            if (audioUrl) {
              item.audioDataUrl = audioUrl;
              audioBytes += media.blob.size;
              embeddedAudio++;
            }
          }
        } else if (mode === "html" && (kind === "Video" || (media.mime && media.mime.startsWith("video/")))) {
          if (media.blob.size <= maxVideoClipBytes && embeddedBytes + media.blob.size <= maxBudgetBytes) {
            const vidUrl = await readBlobAsDataUrl(media.blob);
            throwIfWorkAborted(signal, "Export cancelled.");
            if (vidUrl) {
              item.videoDataUrl = vidUrl;
              embeddedBytes += media.blob.size;
              embeddedVideos++;
            }
          }
        }
      }

      if (onProgress && totalAttachments > 0 && (processedAtt % 6 === 0 || processedAtt === totalAttachments)) {
        onProgress({ processed: processedAtt, total: totalAttachments, percent: Math.round((processedAtt / totalAttachments) * 100) });
      }
      if (processedAtt % 20 === 0) {
        await yieldToUi();
        throwIfWorkAborted(signal, "Export cancelled.");
      }
    }
    throwIfWorkAborted(signal, "Export cancelled.");
    if (onProgress) {
      onProgress({ processed: totalAttachments, total: totalAttachments, percent: 100 });
    }

    return {
      items,
      mediaFiles: [],
      mediaStats: {
        embeddedImages,
        embeddedAudio,
        embeddedVideos,
        packedFiles: embeddedImages + embeddedAudio + embeddedVideos,
        totalAttachments,
        matchedMedia: totalAttachments - skippedMedia,
        skippedMedia
      }
    };
  }

  function getExportScopeLabel(scope) {
    if (scope === "filtered") return "Filtered Chat View";
    if (scope === "starred") return "Starred & Bookmarked Messages";
    return "Complete Chat Transcript";
  }

  function getBtnLabelText(btn) {
    if (!btn) return "";
    const span = btn.querySelector("[data-btn-label]");
    return span ? span.textContent : btn.textContent;
  }

  function setBtnLabelText(btn, label) {
    if (!btn) return;
    const span = btn.querySelector("[data-btn-label]");
    if (span) span.textContent = label;
    else btn.textContent = label;
  }

  function getActiveExportPrivacyOptions() {
    const anonymizeNames = Boolean(exportAnonymizeCheck && exportAnonymizeCheck.checked);
    const maskContacts = Boolean(exportMaskContactsCheck && exportMaskContactsCheck.checked);
    const rawTerms = exportRedactTermsInput ? exportRedactTermsInput.value : "";
    const redactTerms = rawTerms
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    return {
      enabled: anonymizeNames || maskContacts || redactTerms.length > 0,
      anonymizeNames,
      maskContacts,
      redactTerms
    };
  }

  function indexToAlphaLabel(idx) {
    let n = Math.max(0, Number(idx) || 0);
    let out = "";
    do {
      out = String.fromCharCode(65 + (n % 26)) + out;
      n = Math.floor(n / 26) - 1;
    } while (n >= 0);
    return out;
  }

  function escapePrivacyRegex(str) {
    return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function buildExportPrivacyContext(chat, msgs, privacy) {
    const redactTerms = Array.isArray(privacy && privacy.redactTerms)
      ? [...new Set(privacy.redactTerms.map((t) => String(t || "").trim()).filter(Boolean))].sort((a, b) => b.length - a.length)
      : [];
    const redactPatterns = redactTerms.map((term) => new RegExp(escapePrivacyRegex(term), "gi"));

    const nameMap = new Map();
    if (privacy && privacy.anonymizeNames) {
      let nextIdx = 0;
      const registerName = (raw) => {
        const clean = String(raw || "").trim();
        if (!clean) return;
        const lower = clean.toLowerCase();
        if (lower === "system" || lower === "unknown") return;
        if (!nameMap.has(clean)) {
          nameMap.set(clean, `Participant ${indexToAlphaLabel(nextIdx++)}`);
        }
      };
      if (chat && Array.isArray(chat.senders)) {
        for (const s of chat.senders) registerName(s);
      }
      if (chat && chat.me) registerName(chat.me);
      for (const m of msgs || []) {
        if (!m) continue;
        if (!m.system) registerName(m.sender);
        if (Array.isArray(m.reactions)) {
          for (const r of m.reactions) registerName(r && r.sender);
        }
      }
    }

    const namePatterns = [...nameMap.entries()]
      .sort((a, b) => b[0].length - a[0].length)
      .map(([orig, alias]) => {
        let re;
        try {
          re = new RegExp(`(?<![\\p{L}\\p{N}_])${escapePrivacyRegex(orig)}(?![\\p{L}\\p{N}_])`, "giu");
        } catch {
          re = new RegExp(`\\b${escapePrivacyRegex(orig)}\\b`, "gi");
        }
        return { re, alias };
      });

    return {
      anonymizeNames: Boolean(privacy && privacy.anonymizeNames),
      maskContacts: Boolean(privacy && privacy.maskContacts),
      redactPatterns,
      nameMap,
      namePatterns
    };
  }

  function sanitizeExportText(value, ctx) {
    let text = String(value == null ? "" : value);
    if (!text) return "";
    if (ctx.redactPatterns.length > 0) {
      for (const re of ctx.redactPatterns) {
        re.lastIndex = 0;
        text = text.replace(re, "[REDACTED]");
      }
    }
    if (ctx.maskContacts) {
      text = text.replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[EMAIL]");
      text = text.replace(
        /(?<![\d.])(?:\+\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)[\s.-]?|\d{2,5}[\s.-])\d{2,5}(?:[\s.-]?\d{2,5}){1,3}|\+\d{7,15}|(?<![\d.])\b\d{10,12}\b(?![\d.])/g,
        (match) => {
          const trimmed = match.trim();
          if (/^\d{1,2}[-./]\d{1,2}[-./]\d{2,4}$/.test(trimmed) || /^\d{4}[-./]\d{1,2}[-./]\d{1,2}$/.test(trimmed)) {
            return match;
          }
          const digits = trimmed.replace(/\D/g, "");
          return (digits.length >= 7 && digits.length <= 16) ? "[PHONE]" : match;
        }
      );
    }
    if (ctx.anonymizeNames && ctx.namePatterns.length > 0) {
      for (const { re, alias } of ctx.namePatterns) {
        re.lastIndex = 0;
        text = text.replace(re, alias);
      }
    }
    return text;
  }

  function sanitizeExportSender(sender, ctx) {
    const clean = String(sender || "").trim();
    if (!clean) return sender || "";
    if (ctx.anonymizeNames && ctx.nameMap.has(clean)) {
      return ctx.nameMap.get(clean);
    }
    return sanitizeExportText(clean, ctx);
  }

  function applyExportPrivacyToChatAndMsgs(chat, msgs, privacy) {
    const list = Array.isArray(msgs) ? msgs : [];
    if (!chat || !privacy || !privacy.enabled) {
      return { chat, msgs: list, applied: false };
    }
    const ctx = buildExportPrivacyContext(chat, list, privacy);
    const clonedMsgs = list.map((m) => {
      if (!m) return m;
      const origAtt = m.system ? "" : (extractAttachmentName(m.body) || "");
      let nextBody = "";
      if (origAtt) {
        const cleanPart = sanitizeExportText(stripAttachmentMeta(m.body), ctx).trim();
        const sanitizedAtt = sanitizeExportText(origAtt, ctx).trim() || "attachment";
        nextBody = cleanPart ? `${cleanPart}\n<attached: ${sanitizedAtt}>` : `<attached: ${sanitizedAtt}>`;
      } else {
        nextBody = sanitizeExportText(m.body || "", ctx);
      }
      const nextReactions = Array.isArray(m.reactions)
        ? m.reactions.map((r) => ({ ...r, sender: sanitizeExportSender(r && r.sender ? r.sender : "You", ctx) }))
        : m.reactions;
      const clone = {
        ...m,
        sender: m.system ? m.sender : sanitizeExportSender(m.sender || "Unknown", ctx),
        body: nextBody,
        reactions: nextReactions
      };
      if (origAtt) {
        clone._mediaLookupName = origAtt;
      }
      return clone;
    });

    const mappedSenders = Array.isArray(chat.senders)
      ? [...new Set(chat.senders.map((s) => sanitizeExportSender(s, ctx)).filter(Boolean))]
      : [];
    const nextMe = chat.me ? sanitizeExportSender(chat.me, ctx) : chat.me;
    const nextName = ctx.anonymizeNames
      ? "Anonymized Chat"
      : (sanitizeExportText(chat.name || "WhatsApp Chat", ctx).trim() || "Redacted Chat");

    const clonedChat = {
      ...chat,
      name: nextName,
      me: nextMe,
      senders: mappedSenders,
      messages: clonedMsgs
    };
    return { chat: clonedChat, msgs: clonedMsgs, applied: true };
  }

  let isRunningRichExport = false;

  async function runFullChatPdfExport(chat, scope = "all", includeMeta = true, triggerBtn = null, opts = {}) {
    if (isRunningRichExport) return;
    if (!chat) {
      showToast("Load a chat first to export PDF.", "error");
      return;
    }
    if (!window.ChatReportExporter || !window.ChatReportExporter.exportFullChatPdf) {
      showToast("PDF exporter is still loading. Please try again.", "error");
      return;
    }
    const rawMsgs = getScopedExportMessages(chat, scope);
    if (!rawMsgs.length) {
      showToast("No messages to export in this scope.", "error");
      return;
    }
    const privacy = opts && opts.privacy ? opts.privacy : null;
    const sanitized = applyExportPrivacyToChatAndMsgs(chat, rawMsgs, privacy);
    const targetChat = sanitized.chat;
    const msgs = sanitized.msgs;
    isRunningRichExport = true;
    const abortCtrl = new AbortController();
    const evidenceLog = Boolean(opts && opts.evidenceLog);
    const prevText = getBtnLabelText(triggerBtn);
    if (triggerBtn) {
      triggerBtn.disabled = true;
      setBtnLabelText(triggerBtn, "Preparing Media…");
    }
    showWorkProgress({
      title: evidenceLog ? "Exporting Evidence PDF" : "Exporting Full Chat PDF",
      subtitle: `${targetChat.name} · ${formatNum(msgs.length)} messages`,
      stage: "Preparing messages & attachments…",
      percent: 4,
      onCancel: () => abortCtrl.abort()
    });
    try {
      await yieldToUi();
      throwIfWorkAborted(abortCtrl.signal, "PDF export cancelled.");
      const prepared = await buildRichTranscriptItems(targetChat, msgs, {
        mode: "pdf",
        signal: abortCtrl.signal,
        onProgress: (p) => {
          const pct = p && Number.isFinite(p.percent) ? p.percent : 0;
          if (triggerBtn) setBtnLabelText(triggerBtn, `Preparing Media ${pct}%`);
          updateWorkProgress({
            percent: 4 + Math.round(pct * 0.4),
            stage: p && p.total > 0
              ? `Preparing media (${formatNum(p.processed)}/${formatNum(p.total)})…`
              : "Preparing transcript items…"
          });
        }
      });
      throwIfWorkAborted(abortCtrl.signal, "PDF export cancelled.");
      if (triggerBtn) {
        setBtnLabelText(triggerBtn, evidenceLog ? "Building Log…" : "Building PDF…");
      }
      updateWorkProgress({
        percent: 46,
        stage: evidenceLog ? "Formatting evidence log pages…" : "Rendering PDF document pages…"
      });
      await yieldToUi();
      throwIfWorkAborted(abortCtrl.signal, "PDF export cancelled.");
      const baseScope = scope === "all" ? "" : scope;
      const scopeSuffix = evidenceLog ? (baseScope ? `${baseScope}-evidence-log` : "evidence-log") : baseScope;
      const res = await window.ChatReportExporter.exportFullChatPdf(
        { name: targetChat.name },
        prepared.items,
        {
          includeMeta,
          evidenceLog,
          scopeLabel: evidenceLog ? `${getExportScopeLabel(scope)} · Evidence Log` : getExportScopeLabel(scope),
          scopeSuffix,
          signal: abortCtrl.signal,
          onProgress: (p) => {
            if (p && Number.isFinite(p.percent)) {
              if (triggerBtn) {
                setBtnLabelText(triggerBtn, p.percent >= 100 ? "Saving PDF…" : `Building PDF ${p.percent}%`);
              }
              updateWorkProgress({
                percent: 46 + Math.round(p.percent * 0.52),
                stage: p.percent >= 100
                  ? "Saving PDF download…"
                  : `Building PDF (${formatNum(p.processed || 0)}/${formatNum(p.total || prepared.items.length)} msgs)…`
              });
            }
          }
        }
      );
      await completeWorkProgress("PDF exported", `${res.pageCount} ${res.pageCount === 1 ? "page" : "pages"}`);
      const volInfo = res.volumeCount > 1 ? ` · ${res.volumeCount} PDF volumes` : "";
      const photoInfo = prepared.mediaStats.embeddedImages > 0 ? ` · ${formatNum(prepared.mediaStats.embeddedImages)} photos` : "";
      showToast(
        `Downloaded ${res.fileName} (${formatNum(res.itemCount)} msgs${photoInfo}${volInfo} · ${res.pageCount} ${res.pageCount === 1 ? "page" : "pages"})`,
        "success"
      );
    } catch (err) {
      if (isAbortError(err)) {
        showToast("PDF export cancelled", "info");
      } else {
        showToast(`Full PDF export failed: ${err.message || "Unexpected error"}`, "error");
      }
    } finally {
      hideWorkProgress();
      isRunningRichExport = false;
      if (triggerBtn) {
        triggerBtn.disabled = false;
        setBtnLabelText(triggerBtn, prevText);
      }
    }
  }

  async function runFullChatDocxExport(chat, scope = "all", includeMeta = true, triggerBtn = null, opts = {}) {
    if (isRunningRichExport) return;
    if (!chat) {
      showToast("Load a chat first to export Word document.", "error");
      return;
    }
    if (!window.ChatReportExporter || !window.ChatReportExporter.exportChatDocx) {
      showToast("Word exporter is still loading. Please try again.", "error");
      return;
    }
    const rawMsgs = getScopedExportMessages(chat, scope);
    if (!rawMsgs.length) {
      showToast("No messages to export in this scope.", "error");
      return;
    }
    const privacy = opts && opts.privacy ? opts.privacy : null;
    const sanitized = applyExportPrivacyToChatAndMsgs(chat, rawMsgs, privacy);
    const targetChat = sanitized.chat;
    const msgs = sanitized.msgs;
    isRunningRichExport = true;
    const abortCtrl = new AbortController();
    const prevText = getBtnLabelText(triggerBtn);
    if (triggerBtn) {
      triggerBtn.disabled = true;
      setBtnLabelText(triggerBtn, "Preparing Media…");
    }
    showWorkProgress({
      title: "Exporting Word Document",
      subtitle: `${targetChat.name} · ${formatNum(msgs.length)} messages`,
      stage: "Preparing messages & photos…",
      percent: 4,
      onCancel: () => abortCtrl.abort()
    });
    try {
      await yieldToUi();
      throwIfWorkAborted(abortCtrl.signal, "Word export cancelled.");
      const prepared = await buildRichTranscriptItems(targetChat, msgs, {
        mode: "docx",
        signal: abortCtrl.signal,
        onProgress: (p) => {
          const pct = p && Number.isFinite(p.percent) ? p.percent : 0;
          if (triggerBtn) setBtnLabelText(triggerBtn, `Preparing Media ${pct}%`);
          updateWorkProgress({
            percent: 4 + Math.round(pct * 0.4),
            stage: p && p.total > 0
              ? `Preparing media (${formatNum(p.processed)}/${formatNum(p.total)})…`
              : "Preparing transcript items…"
          });
        }
      });
      throwIfWorkAborted(abortCtrl.signal, "Word export cancelled.");
      if (triggerBtn) {
        setBtnLabelText(triggerBtn, "Building Word…");
      }
      updateWorkProgress({ percent: 46, stage: "Generating Word (.docx) XML…" });
      await yieldToUi();
      throwIfWorkAborted(abortCtrl.signal, "Word export cancelled.");
      const res = await window.ChatReportExporter.exportChatDocx(
        { name: targetChat.name },
        prepared.items,
        {
          includeMeta,
          scopeLabel: getExportScopeLabel(scope),
          scopeSuffix: scope === "all" ? "" : scope,
          signal: abortCtrl.signal,
          onProgress: (p) => {
            if (p && Number.isFinite(p.percent)) {
              if (triggerBtn) {
                setBtnLabelText(triggerBtn, p.percent >= 100 ? "Saving .docx…" : `Building Word ${p.percent}%`);
              }
              updateWorkProgress({
                percent: 46 + Math.round(p.percent * 0.52),
                stage: p.percent >= 100 ? "Saving .docx file…" : `Packing Word document (${p.percent}%)…`
              });
            }
          }
        }
      );
      await completeWorkProgress("Word document saved", formatBytes(res.sizeBytes));
      const photoInfo = prepared.mediaStats.embeddedImages > 0 ? ` · ${formatNum(prepared.mediaStats.embeddedImages)} photos` : "";
      showToast(
        `Downloaded ${res.fileName} (${formatNum(res.itemCount)} msgs${photoInfo} · ${formatBytes(res.sizeBytes)})`,
        "success"
      );
    } catch (err) {
      if (isAbortError(err)) {
        showToast("Word export cancelled", "info");
      } else {
        showToast(`Word export failed: ${err.message || "Unexpected error"}`, "error");
      }
    } finally {
      hideWorkProgress();
      isRunningRichExport = false;
      if (triggerBtn) {
        triggerBtn.disabled = false;
        setBtnLabelText(triggerBtn, prevText);
      }
    }
  }

  async function runFullChatHtmlExport(chat, scope = "all", includeMeta = true, triggerBtn = null, opts = {}) {
    if (isRunningRichExport) return;
    if (!chat) {
      showToast("Load a chat first to export HTML archive.", "error");
      return;
    }
    if (!window.ChatReportExporter || !window.ChatReportExporter.exportChatHtml) {
      showToast("HTML exporter is still loading. Please try again.", "error");
      return;
    }
    const rawMsgs = getScopedExportMessages(chat, scope);
    if (!rawMsgs.length) {
      showToast("No messages to export in this scope.", "error");
      return;
    }
    const privacy = opts && opts.privacy ? opts.privacy : null;
    const sanitized = applyExportPrivacyToChatAndMsgs(chat, rawMsgs, privacy);
    const targetChat = sanitized.chat;
    const msgs = sanitized.msgs;
    isRunningRichExport = true;
    const abortCtrl = new AbortController();
    const prevText = getBtnLabelText(triggerBtn);
    if (triggerBtn) {
      triggerBtn.disabled = true;
      setBtnLabelText(triggerBtn, "Preparing Media…");
    }
    showWorkProgress({
      title: "Exporting Interactive HTML",
      subtitle: `${targetChat.name} · ${formatNum(msgs.length)} messages`,
      stage: "Preparing embedded media…",
      percent: 5,
      onCancel: () => abortCtrl.abort()
    });
    try {
      await yieldToUi();
      throwIfWorkAborted(abortCtrl.signal, "HTML export cancelled.");
      const prepared = await buildRichTranscriptItems(targetChat, msgs, {
        mode: "html",
        signal: abortCtrl.signal,
        onProgress: (p) => {
          const pct = p && Number.isFinite(p.percent) ? p.percent : 0;
          if (triggerBtn) setBtnLabelText(triggerBtn, `Preparing Media ${pct}%`);
          updateWorkProgress({
            percent: 5 + Math.round(pct * 0.65),
            stage: p && p.total > 0
              ? `Embedding media (${formatNum(p.processed)}/${formatNum(p.total)})…`
              : "Preparing HTML transcript…"
          });
        }
      });
      throwIfWorkAborted(abortCtrl.signal, "HTML export cancelled.");
      if (triggerBtn) {
        setBtnLabelText(triggerBtn, "Building HTML…");
      }
      updateWorkProgress({ percent: 78, stage: "Assembling standalone HTML page…" });
      await yieldToUi();
      throwIfWorkAborted(abortCtrl.signal, "HTML export cancelled.");
      const isDark = document.documentElement.dataset.theme !== "light";
      const res = window.ChatReportExporter.exportChatHtml(
        { name: targetChat.name, isDark },
        prepared.items,
        {
          includeMeta,
          isDark,
          showBgPattern: chatBgPattern !== "transparent",
          scopeLabel: getExportScopeLabel(scope),
          scopeSuffix: scope === "all" ? "" : scope,
          signal: abortCtrl.signal
        }
      );
      await completeWorkProgress("HTML archive saved", formatBytes(res.sizeBytes));
      const mediaCount = prepared.mediaStats.embeddedImages + prepared.mediaStats.embeddedAudio + prepared.mediaStats.embeddedVideos;
      const mediaNote = mediaCount > 0 ? ` · ${formatNum(mediaCount)} media embedded` : "";
      showToast(
        `Downloaded ${res.fileName} (${formatNum(res.itemCount)} msgs${mediaNote} · ${formatBytes(res.sizeBytes)})`,
        "success"
      );
    } catch (err) {
      if (isAbortError(err)) {
        showToast("HTML export cancelled", "info");
      } else {
        showToast(`HTML export failed: ${err.message || "Unexpected error"}`, "error");
      }
    } finally {
      hideWorkProgress();
      isRunningRichExport = false;
      if (triggerBtn) {
        triggerBtn.disabled = false;
        setBtnLabelText(triggerBtn, prevText);
      }
    }
  }

  async function runFullChatHtmlMediaZipExport(chat, scope = "all", includeMeta = true, triggerBtn = null, opts = {}) {
    if (isRunningRichExport) return;
    if (!chat) {
      showToast("Load a chat first to export WhatsApp media archive.", "error");
      return;
    }
    if (!window.ChatReportExporter || !window.ChatReportExporter.exportChatHtmlMediaZip) {
      showToast("Archive exporter is still loading. Please try again.", "error");
      return;
    }
    const rawMsgs = getScopedExportMessages(chat, scope);
    if (!rawMsgs.length) {
      showToast("No messages to export in this scope.", "error");
      return;
    }
    const privacy = opts && opts.privacy ? opts.privacy : null;
    const sanitized = applyExportPrivacyToChatAndMsgs(chat, rawMsgs, privacy);
    const targetChat = sanitized.chat;
    const msgs = sanitized.msgs;
    isRunningRichExport = true;
    const abortCtrl = new AbortController();
    const prevText = getBtnLabelText(triggerBtn);
    if (triggerBtn) {
      triggerBtn.disabled = true;
      setBtnLabelText(triggerBtn, "Packing Media…");
    }
    showWorkProgress({
      title: "Exporting HTML + Media ZIP",
      subtitle: `${targetChat.name} · ${formatNum(msgs.length)} messages`,
      stage: "Indexing chat attachments…",
      percent: 4,
      onCancel: () => abortCtrl.abort()
    });
    try {
      await yieldToUi();
      throwIfWorkAborted(abortCtrl.signal, "HTML + Media ZIP export cancelled.");
      const prepared = await buildRichTranscriptItems(targetChat, msgs, {
        mode: "zip-bundle",
        signal: abortCtrl.signal,
        onProgress: (p) => {
          const pct = p && Number.isFinite(p.percent) ? p.percent : 0;
          updateWorkProgress({
            percent: 4 + Math.round(pct * 0.22),
            stage: `Indexing attachments (${formatNum(p.processed || 0)} files)…`
          });
        }
      });
      throwIfWorkAborted(abortCtrl.signal, "HTML + Media ZIP export cancelled.");
      updateWorkProgress({ percent: 28, stage: "Packing HTML & media files into ZIP…" });
      await yieldToUi();
      throwIfWorkAborted(abortCtrl.signal, "HTML + Media ZIP export cancelled.");
      const isDark = document.documentElement.dataset.theme !== "light";
      const res = await window.ChatReportExporter.exportChatHtmlMediaZip(
        { name: targetChat.name, isDark },
        prepared.items,
        prepared.mediaFiles,
        {
          includeMeta,
          isDark,
          showBgPattern: chatBgPattern !== "transparent",
          scopeLabel: getExportScopeLabel(scope),
          scopeSuffix: scope === "all" ? "" : scope,
          signal: abortCtrl.signal,
          onProgress: (p) => {
            if (p && Number.isFinite(p.percent)) {
              if (triggerBtn) {
                setBtnLabelText(triggerBtn, p.percent >= 100 ? "Saving .zip…" : `Packing ZIP ${p.percent}%`);
              }
              updateWorkProgress({
                percent: 28 + Math.round(p.percent * 0.7),
                stage: p.percent >= 100 ? "Finalizing .zip download…" : `Packing ZIP archive (${p.percent}%)…`
              });
            }
          }
        }
      );
      await completeWorkProgress("Media archive saved", formatBytes(res.sizeBytes));
      showToast(
        `Downloaded ${res.fileName} (${formatNum(res.itemCount)} msgs · ${formatNum(res.mediaFilesCount)} media files · ${formatBytes(res.sizeBytes)})`,
        "success"
      );
    } catch (err) {
      if (isAbortError(err)) {
        showToast("Media ZIP export cancelled", "info");
      } else {
        showToast(`Media Archive ZIP failed: ${err.message || "Unexpected error"}`, "error");
      }
    } finally {
      hideWorkProgress();
      isRunningRichExport = false;
      if (triggerBtn) {
        triggerBtn.disabled = false;
        setBtnLabelText(triggerBtn, prevText);
      }
    }
  }

  function buildDocumentOutlinePreview(chat, msgs, formatLabel, includeMeta, totalCountOverride = null) {
    const userMsgsAllCount = totalCountOverride != null ? totalCountOverride : msgs.filter((m) => !m.system).length;
    const sampleMsgs = msgs.length > 240 ? msgs.slice(0, 120) : msgs;
    const cleanText = formatChatCleanPlainTextChunks(chat, sampleMsgs, includeMeta, userMsgsAllCount).join("");
    const lines = cleanText.split(/\r?\n/);
    const senders = new Set(sampleMsgs.filter((m) => !m.system).map((m) => m.sender).filter(Boolean)).size;
    const attachCount = msgs.filter((m) => !m.system && Boolean(extractAttachmentName(m.body))).length;
    const starredCount = msgs.filter((m) => !m.system && Boolean(m.starred)).length;
    const header = [
      `[${formatLabel} Document Layout]`,
      `• Cover Header: ${chat.name} · ${formatNum(userMsgsAllCount)} messages · ${senders}+ participants`,
      `• Metadata Strip: ${formatNum(attachCount)} attachments · ${formatNum(starredCount)} starred · Offline Unicode & Emoji support`,
      `• Body: Date section banners, sender accents, timestamps${includeMeta ? ", stars & reactions" : ""}`,
      "─".repeat(52),
      ""
    ];
    return {
      previewContent: header.concat(lines.slice(4)).join("\n"),
      copyContent: cleanText
    };
  }

  function buildBackupExportData(rawChat, preset, scope, includeMeta, opts = {}) {
    const rawMsgs = getScopedExportMessages(rawChat, scope);
    const privacy = opts && opts.privacy ? opts.privacy : null;
    const sanitized = applyExportPrivacyToChatAndMsgs(rawChat, rawMsgs, privacy);
    const chat = sanitized.chat;
    const msgs = sanitized.msgs;
    const slug = safeSlug(chat.name);
    const scopeSuffix = scope === "all" ? "" : `-${scope}`;
    const userCount = msgs.filter((m) => !m.system).length;
    const previewOnly = Boolean(opts && opts.previewOnly);
    const sampleMsgs = previewOnly && msgs.length > 400 ? msgs.slice(0, 120) : msgs;
    const scaleRatio = sampleMsgs.length > 0 && sampleMsgs.length < msgs.length
      ? msgs.length / sampleMsgs.length
      : 1;

    if (preset === "pdf" || preset === "pdf-evidence") {
      const isEv = preset === "pdf-evidence";
      const outline = buildDocumentOutlinePreview(
        chat,
        msgs,
        isEv ? "Evidence / Court Log PDF (.pdf)" : "Full Chat PDF (.pdf)",
        includeMeta,
        userCount
      );
      return {
        content: outline.previewContent,
        copyText: outline.copyContent,
        ext: "pdf",
        mime: "application/pdf",
        fileName: `${slug}${scopeSuffix}${isEv ? "-evidence-log" : "-full-chat"}.pdf`,
        label: isEv ? "Evidence / Court Log PDF (.pdf)" : "Full Chat PDF (.pdf)",
        isDocumentPreset: true,
        scaleRatio,
        msgCount: userCount,
        rowCount: msgs.length
      };
    }
    if (preset === "docx") {
      const outline = buildDocumentOutlinePreview(chat, msgs, "Microsoft Word (.docx)", includeMeta, userCount);
      return {
        content: outline.previewContent,
        copyText: outline.copyContent,
        ext: "docx",
        mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        fileName: `${slug}${scopeSuffix}-full-chat.docx`,
        label: "Word Document (.docx)",
        isDocumentPreset: true,
        scaleRatio,
        msgCount: userCount,
        rowCount: msgs.length
      };
    }
    if (preset === "html") {
      const outline = buildDocumentOutlinePreview(chat, msgs, "Standalone Interactive HTML (.html)", includeMeta, userCount);
      return {
        content: outline.previewContent,
        copyText: outline.copyContent,
        ext: "html",
        mime: "text/html;charset=utf-8",
        fileName: `${slug}${scopeSuffix}-interactive.html`,
        label: "Standalone Interactive HTML (.html)",
        isDocumentPreset: true,
        scaleRatio,
        msgCount: userCount,
        rowCount: msgs.length
      };
    }
    if (preset === "html-media-zip") {
      const outline = buildDocumentOutlinePreview(chat, msgs, "WhatsApp Style HTML + All Media (.zip)", includeMeta, userCount);
      return {
        content: outline.previewContent,
        copyText: outline.copyContent,
        ext: "zip",
        mime: "application/zip",
        fileName: `${slug}${scopeSuffix}-whatsapp-archive.zip`,
        label: "WhatsApp Style + All Media (.zip)",
        isDocumentPreset: true,
        scaleRatio,
        msgCount: userCount,
        rowCount: msgs.length
      };
    }
    if (preset === "markdown") {
      const chunks = formatChatMarkdownChunks(chat, sampleMsgs, includeMeta, userCount);
      return {
        chunks,
        content: previewOnly ? chunks[0] || "" : chunks.join(""),
        ext: "md",
        mime: "text/markdown;charset=utf-8",
        fileName: `${slug}${scopeSuffix}.md`,
        label: "Markdown (.md)",
        scaleRatio,
        msgCount: userCount,
        rowCount: msgs.length
      };
    }
    if (preset === "csv") {
      const chunks = formatChatTimestampedCsvChunks(chat, sampleMsgs, includeMeta);
      return {
        chunks,
        content: previewOnly ? chunks[0] || "" : chunks.join(""),
        ext: "csv",
        mime: "text/csv;charset=utf-8",
        fileName: `${slug}${scopeSuffix}-timestamped.csv`,
        label: "Timestamped CSV (.csv)",
        scaleRatio,
        msgCount: userCount,
        rowCount: msgs.length
      };
    }
    if (preset === "whatsapp") {
      const subChat = { ...chat, messages: sampleMsgs };
      const chunks = formatChatAsWhatsAppTxtChunks(subChat);
      return {
        chunks,
        content: previewOnly ? chunks[0] || "" : chunks.join(""),
        ext: "txt",
        mime: "text/plain;charset=utf-8",
        fileName: `WhatsApp Chat with ${slug}${scopeSuffix}.txt`,
        label: "WhatsApp Standard (.txt)",
        scaleRatio,
        msgCount: userCount,
        rowCount: msgs.length
      };
    }
    if (preset === "json") {
      const subChat = { ...chat, messages: sampleMsgs };
      const { payload } = buildStructuredChatPayload(subChat);
      const chunks = buildStructuredJsonChunks(payload);
      return {
        chunks,
        content: previewOnly ? chunks[0] || "" : chunks.join(""),
        ext: "json",
        mime: "application/json;charset=utf-8",
        fileName: `${slug}${scopeSuffix}-backup.json`,
        label: "Structured JSON (.json)",
        scaleRatio,
        msgCount: userCount,
        rowCount: msgs.length
      };
    }
    if (preset === "json-markdown") {
      const subChat = { ...chat, messages: sampleMsgs };
      const { payload } = buildStructuredChatPayload(subChat);
      const jsonBlob = new Blob(buildStructuredJsonChunks(payload), { type: "application/json;charset=utf-8" });
      const mdChunks = formatChatMarkdownChunks(chat, sampleMsgs, includeMeta, userCount);
      const mdBlob = new Blob(mdChunks, { type: "text/markdown;charset=utf-8" });
      const mdSample = mdChunks[0] || "";
      const jsonFile = `${slug}${scopeSuffix}-backup.json`;
      const mdFile = `${slug}${scopeSuffix}.md`;
      const estMdLines = Math.round(mdSample.split(/\r?\n/).length * scaleRatio);
      const previewHeader = [
        `[JSON + Markdown Dual Bundle (.zip)]`,
        `• Included File 1: ${mdFile} (~${formatNum(estMdLines)} lines · formatted transcript)`,
        `• Included File 2: ${jsonFile} (${formatBytes(Math.round(jsonBlob.size * scaleRatio))} · structured schema)`,
        "─".repeat(52),
        ""
      ].join("\n");
      return {
        content: previewHeader + mdSample,
        copyText: previewOnly ? mdSample : (mdChunks.join("") + "\n\n---\n\n" + buildStructuredJsonChunks(payload).join("")),
        ext: "zip",
        mime: "application/zip",
        fileName: `${slug}${scopeSuffix}-json-markdown.zip`,
        label: "JSON + Markdown Bundle (.zip)",
        isBundlePreset: true,
        scaleRatio,
        bundleSizeBytes: jsonBlob.size + mdBlob.size,
        bundleEntries: [
          { name: mdFile, content: mdBlob },
          { name: jsonFile, content: jsonBlob }
        ],
        msgCount: userCount,
        rowCount: msgs.length
      };
    }
    if (preset === "aes-encrypted") {
      const attSet = new Set();
      for (const m of msgs) {
        if (!m || m.system) continue;
        const att = m._mediaLookupName || extractAttachmentName(m.body);
        if (att) attSet.add(att);
      }
      const mediaCountEst = scope === "all" && rawChat.mediaMap ? rawChat.mediaMap.size : attSet.size;
      const previewManifest = [
        "[AES-256-GCM Portable Encrypted Archive (.wabackup)]",
        `• Cipher: AES-256-GCM · Key Derivation: PBKDF2-SHA256 (${formatNum(WABACKUP_PBKDF2_ITERS)} iterations)`,
        `• Chat: ${chat.name}`,
        `• Messages included: ${formatNum(userCount)} user (${formatNum(msgs.length)} total rows)`,
        `• Attached media bundled: up to ${formatNum(mediaCountEst)} files (24 MB embedded cap)`,
        `• Includes metadata: ${includeMeta ? "Stars, reactions, edited flags & tags" : "Messages & media only"}`,
        `• Privacy shield: ${privacy && privacy.enabled ? "Active before encryption" : "Standard (unmodified)"}`,
        "─".repeat(52),
        JSON.stringify({
          format: WABACKUP_FORMAT,
          version: WABACKUP_VERSION,
          kdf: "PBKDF2-SHA256",
          iterations: WABACKUP_PBKDF2_ITERS,
          cipher: "AES-256-GCM",
          salt: "<random 16-byte base64>",
          iv: "<random 12-byte base64>",
          ciphertext: "<authenticated encrypted payload>"
        }, null, 2)
      ].join("\n");
      return {
        content: previewManifest,
        copyText: "",
        ext: "wabackup",
        mime: "application/json;charset=utf-8",
        fileName: `${slug}${scopeSuffix}.wabackup`,
        label: "Encrypted Archive (.wabackup · AES-256)",
        isEncryptedPreset: true,
        scaleRatio: 1,
        msgCount: userCount,
        rowCount: msgs.length
      };
    }
    const plainChunks = formatChatCleanPlainTextChunks(chat, sampleMsgs, includeMeta, userCount);
    return {
      chunks: plainChunks,
      content: previewOnly ? plainChunks[0] || "" : plainChunks.join(""),
      ext: "txt",
      mime: "text/plain;charset=utf-8",
      fileName: `${slug}${scopeSuffix}-clean.txt`,
      label: "Clean Plain-Text (.txt)",
      scaleRatio,
      msgCount: userCount,
      rowCount: msgs.length
    };
  }

  const WABACKUP_FORMAT = "wa-viewer-encrypted-backup";
  const WABACKUP_VERSION = 1;
  const WABACKUP_PBKDF2_ITERS = 150000;
  const WABACKUP_MAX_MEDIA_BYTES = 24 * 1024 * 1024;

  function bytesToBase64(bytes) {
    const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    const chunk = 0x8000;
    let bin = "";
    for (let i = 0; i < arr.length; i += chunk) {
      bin += String.fromCharCode.apply(null, arr.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  function base64ToBytes(b64) {
    const bin = atob(String(b64 || "").trim());
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      out[i] = bin.charCodeAt(i);
    }
    return out;
  }

  async function deriveAesKeyFromPassphrase(passphrase, saltBytes, iterations = WABACKUP_PBKDF2_ITERS, usages = ["encrypt", "decrypt"]) {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error("Web Crypto API is unavailable in this browser context (HTTPS or localhost required).");
    }
    const enc = new TextEncoder();
    const keyMaterial = await window.crypto.subtle.importKey(
      "raw",
      enc.encode(String(passphrase || "")),
      "PBKDF2",
      false,
      ["deriveKey"]
    );
    return window.crypto.subtle.deriveKey(
      {
        name: "PBKDF2",
        salt: saltBytes,
        iterations: Number(iterations) || WABACKUP_PBKDF2_ITERS,
        hash: "SHA-256"
      },
      keyMaterial,
      { name: "AES-GCM", length: 256 },
      false,
      usages
    );
  }

  async function encryptArchiveWithPassphrase(archiveObj, passphrase) {
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveAesKeyFromPassphrase(passphrase, salt, WABACKUP_PBKDF2_ITERS, ["encrypt"]);
    const plainBytes = new TextEncoder().encode(JSON.stringify(archiveObj));
    const cipherBuf = await window.crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      key,
      plainBytes
    );
    return {
      format: WABACKUP_FORMAT,
      version: WABACKUP_VERSION,
      kdf: "PBKDF2-SHA256",
      iterations: WABACKUP_PBKDF2_ITERS,
      cipher: "AES-256-GCM",
      salt: bytesToBase64(salt),
      iv: bytesToBase64(iv),
      ciphertext: bytesToBase64(new Uint8Array(cipherBuf)),
      createdAt: new Date().toISOString()
    };
  }

  async function decryptArchiveWithPassphrase(envelope, passphrase) {
    if (!envelope || envelope.format !== WABACKUP_FORMAT || !envelope.salt || !envelope.iv || !envelope.ciphertext) {
      throw new Error("Unrecognized or corrupted .wabackup archive header.");
    }
    const salt = base64ToBytes(envelope.salt);
    const iv = base64ToBytes(envelope.iv);
    const ct = base64ToBytes(envelope.ciphertext);
    const key = await deriveAesKeyFromPassphrase(passphrase, salt, envelope.iterations || WABACKUP_PBKDF2_ITERS, ["decrypt"]);
    let plainBuf;
    try {
      plainBuf = await window.crypto.subtle.decrypt(
        { name: "AES-GCM", iv },
        key,
        ct
      );
    } catch {
      throw new Error("Incorrect passphrase or tampered archive.");
    }
    const decoded = new TextDecoder("utf-8").decode(plainBuf);
    const payload = JSON.parse(decoded);
    if (!payload || !Array.isArray(payload.messages)) {
      throw new Error("Decrypted archive does not contain valid messages.");
    }
    return payload;
  }

  async function buildEncryptedArchivePayload(rawChat, scope, includeMeta, privacy, signal) {
    const rawMsgs = getScopedExportMessages(rawChat, scope);
    const sanitized = applyExportPrivacyToChatAndMsgs(rawChat, rawMsgs, privacy);
    const chat = sanitized.chat;
    const msgs = sanitized.msgs;

    const cleanMessages = msgs.map((m) => ({
      id: m.id,
      date: m.date || "",
      time: m.time || "",
      sender: m.system ? null : (m.sender || "Unknown"),
      body: m.body || "",
      system: Boolean(m.system),
      edited: Boolean(m.edited),
      starred: includeMeta ? Boolean(m.starred) : false,
      reactions: includeMeta && Array.isArray(m.reactions) ? m.reactions : []
    }));

    const mediaEntries = [];
    let embeddedBytes = 0;
    let skippedMediaCount = 0;
    if (rawChat.mediaMap && rawChat.mediaMap.size > 0) {
      const seenKeys = new Set();
      const addMediaItem = async (lookupName, storeName) => {
        const item = findMedia(rawChat, lookupName);
        if (!item) return;
        const canonKey = cleanInvisibleChars(item.name || storeName || lookupName).toLowerCase();
        if (seenKeys.has(canonKey)) return;
        seenKeys.add(canonKey);

        let blob = item.blob || null;
        if (!blob && item.url) {
          try {
            const res = await fetch(item.url);
            blob = await res.blob();
          } catch {
            blob = null;
          }
        }
        if (!blob) return;
        if (embeddedBytes + blob.size > WABACKUP_MAX_MEDIA_BYTES) {
          skippedMediaCount++;
          return;
        }
        const buf = new Uint8Array(await blob.arrayBuffer());
        if (signal && signal.aborted) throw createAbortError("Export cancelled.");
        embeddedBytes += buf.length;
        mediaEntries.push({
          name: storeName || item.name || lookupName,
          mime: item.mime || blob.type || guessMime(storeName || item.name || ""),
          size: buf.length,
          dataBase64: bytesToBase64(buf)
        });
      };

      for (const m of msgs) {
        if (!m || m.system) continue;
        const lookupAtt = m._mediaLookupName || extractAttachmentName(m.body);
        const sanitizedAtt = extractAttachmentName(m.body) || lookupAtt;
        if (lookupAtt) {
          await addMediaItem(lookupAtt, sanitizedAtt);
        }
      }
      if (scope === "all" && !(privacy && privacy.enabled)) {
        for (const [k, item] of rawChat.mediaMap.entries()) {
          await addMediaItem(k, (item && item.name) || k);
        }
      }
    }

    return {
      chatName: chat.name || "WhatsApp Chat",
      me: chat.me || "",
      senders: Array.isArray(chat.senders) ? chat.senders : [],
      tags: includeMeta && Array.isArray(rawChat.tags) ? rawChat.tags : [],
      messages: cleanMessages,
      mediaEntries,
      skippedMediaCount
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
    const privacy = getActiveExportPrivacyOptions();
    safeSetStorage(EXPORT_PRESET_STORAGE_KEY, preset);

    if (exportIncludeMetaCheck) {
      const metaApplicable = ["pdf", "pdf-evidence", "docx", "html", "html-media-zip", "plain", "markdown", "csv", "json-markdown", "aes-encrypted"].includes(preset);
      exportIncludeMetaCheck.disabled = !metaApplicable;
    }
    if (exportEncryptBar) {
      exportEncryptBar.hidden = preset !== "aes-encrypted";
    }

    const result = buildBackupExportData(chat, preset, scope, includeMeta, { previewOnly: true, privacy });
    const ratio = result.scaleRatio || 1;
    const rawSampleBytes = result.isBundlePreset
      ? Number(result.bundleSizeBytes || 0)
      : new Blob([result.copyText || result.content || ""]).size;
    const bytes = Math.round(rawSampleBytes * ratio);
    const allLines = String(result.content || "").replace(/^\uFEFF/, "").split(/\r?\n/);
    const estLineCount = ratio > 1 ? Math.round(allLines.length * ratio) : allLines.length;
    const maxPreviewLines = 90;
    const truncated = allLines.length > maxPreviewLines || ratio > 1;

    if (exportBackupSub) {
      exportBackupSub.textContent = `${chat.name} · ${result.label}`;
    }
    if (exportPresetMeta) {
      const mediaTotalBytes = (preset === "html-media-zip" || preset === "aes-encrypted") && chat.mediaMap
        ? Array.from(chat.mediaMap.values()).reduce((acc, m) => acc + (Number(m.size) || 0), 0)
        : 0;
      const estSize = result.isEncryptedPreset
        ? `~${formatBytes(Math.max(1200, Math.round(bytes * 1.15 + Math.min(WABACKUP_MAX_MEDIA_BYTES, mediaTotalBytes) * 1.35)))}`
        : result.isDocumentPreset
        ? (preset === "html-media-zip"
            ? `~${formatBytes(Math.max(15000, Math.round(bytes * 1.6 + mediaTotalBytes)))}`
            : preset === "docx" ? `~${formatBytes(Math.max(5200, Math.round(bytes * 0.45)))}` : preset === "html" ? `~${formatBytes(Math.max(12000, Math.round(bytes * 1.9)))}` : `~${formatBytes(Math.max(8500, Math.round(bytes * 1.45)))}`)
        : (result.isBundlePreset ? `~${formatBytes(Math.max(600, Math.round(bytes * 0.38)))} ZIP` : (ratio > 1 ? `~${formatBytes(bytes)}` : formatBytes(bytes)));
      const privacyLabels = [];
      if (privacy.anonymizeNames) privacyLabels.push("Names anonymized");
      if (privacy.maskContacts) privacyLabels.push("Contacts masked");
      if (privacy.redactTerms.length > 0) privacyLabels.push(`${privacy.redactTerms.length} ${privacy.redactTerms.length === 1 ? "term" : "terms"} redacted`);
      const privacyChipHtml = privacyLabels.length > 0
        ? `<span><strong>Privacy:</strong> ${escapeHtml(privacyLabels.join(" · "))}</span>`
        : "";
      exportPresetMeta.innerHTML = `
        <span><strong>${formatNum(result.msgCount)}</strong> ${result.msgCount === 1 ? "message" : "messages"}</span>
        <span><strong>${ratio > 1 ? "~" : ""}${formatNum(estLineCount)}</strong> lines</span>
        <span>Est. size: <strong>${estSize}</strong></span>
        ${privacyChipHtml}
      `;
    }
    if (exportPreviewFileName) {
      exportPreviewFileName.textContent = result.fileName;
    }
    if (exportPreviewBadge) {
      if (result.rowCount === 0) {
        exportPreviewBadge.textContent = "No matching messages";
      } else if (result.isEncryptedPreset) {
        exportPreviewBadge.textContent = "PBKDF2-SHA256 + AES-256-GCM";
      } else if (result.isBundlePreset) {
        exportPreviewBadge.textContent = "2 files bundled (.json + .md)";
      } else if (result.isDocumentPreset) {
        exportPreviewBadge.textContent = preset === "html-media-zip"
          ? "WhatsApp HTML + media/ folder"
          : (preset === "html" ? "WhatsApp interactive HTML preview" : "WhatsApp bubble document preview");
      } else {
        exportPreviewBadge.textContent = truncated ? `Preview: first ${Math.min(maxPreviewLines, allLines.length)} of ${ratio > 1 ? "~" : ""}${formatNum(estLineCount)} lines` : "Full preview";
      }
    }
    exportPreviewCode.textContent = result.rowCount === 0
      ? "No messages match this scope. Try switching Message scope to \"All messages in chat\"."
      : (truncated
          ? allLines.slice(0, maxPreviewLines).join("\n") + `\n\n… (${formatNum(Math.max(1, estLineCount - maxPreviewLines))} more lines included in download)`
          : String(result.content || "").replace(/^\uFEFF/, ""));

    const disabled = result.rowCount === 0;
    const passVal = exportEncryptPasswordInput ? exportEncryptPasswordInput.value : "";
    const missingPass = preset === "aes-encrypted" && passVal.length < 4;
    if (exportEncryptHint && preset === "aes-encrypted") {
      exportEncryptHint.textContent = missingPass
        ? "Enter a passphrase of at least 4 characters to unlock AES-256 encrypted export."
        : "Passphrase ready — archive will be encrypted locally with PBKDF2-SHA256 + AES-256-GCM.";
    }
    if (exportDownloadBtn) {
      exportDownloadBtn.disabled = disabled || missingPass;
      exportDownloadBtn.textContent = `Download .${result.ext}`;
    }
    if (exportCopyBtn) {
      exportCopyBtn.disabled = disabled || Boolean(result.isEncryptedPreset);
      exportCopyBtn.textContent = result.isEncryptedPreset
        ? "Encrypted Archive"
        : (result.isBundlePreset ? "Copy Bundle Text" : (result.isDocumentPreset ? "Copy Text" : "Copy Output"));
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
    closeGuideModal();
    closeStatsModal();
    closeWordCloudModal();
    closeGalleryModal();
    closeCompareModal();
    closeStarredExportModal();

    if (exportEncryptPasswordInput) {
      exportEncryptPasswordInput.value = "";
      exportEncryptPasswordInput.type = "password";
    }
    if (exportEncryptToggleVisBtn) {
      exportEncryptToggleVisBtn.textContent = "Show";
    }

    if (exportPresetSelect) {
      const saved = defaultPreset || safeGetStorage(EXPORT_PRESET_STORAGE_KEY, "pdf");
      if (["pdf", "pdf-evidence", "docx", "html", "html-media-zip", "plain", "markdown", "csv", "whatsapp", "json", "json-markdown", "aes-encrypted"].includes(saved)) {
        exportPresetSelect.value = saved;
      }
    }
    if (exportScopeSelect) {
      const hasActiveFilter = Boolean(
        (searchInput && searchInput.value.trim()) ||
        (filterSelect && filterSelect.value !== "all") ||
        (senderFilterSelect && senderFilterSelect.value) ||
        getActiveDateFilter().activeCount > 0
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

  async function downloadActiveExportPreset() {
    const chat = chats.find((c) => c.id === activeId);
    if (!chat) return;
    const preset = exportPresetSelect ? exportPresetSelect.value : "plain";
    const scope = exportScopeSelect ? exportScopeSelect.value : "all";
    const includeMeta = exportIncludeMetaCheck ? exportIncludeMetaCheck.checked : true;
    const privacy = getActiveExportPrivacyOptions();

    if (preset === "pdf") {
      await runFullChatPdfExport(chat, scope, includeMeta, exportDownloadBtn, { privacy });
      return;
    }
    if (preset === "pdf-evidence") {
      await runFullChatPdfExport(chat, scope, includeMeta, exportDownloadBtn, { evidenceLog: true, privacy });
      return;
    }
    if (preset === "docx") {
      await runFullChatDocxExport(chat, scope, includeMeta, exportDownloadBtn, { privacy });
      return;
    }
    if (preset === "html") {
      await runFullChatHtmlExport(chat, scope, includeMeta, exportDownloadBtn, { privacy });
      return;
    }
    if (preset === "html-media-zip") {
      await runFullChatHtmlMediaZipExport(chat, scope, includeMeta, exportDownloadBtn, { privacy });
      return;
    }

    if (preset === "aes-encrypted") {
      const pass = exportEncryptPasswordInput ? exportEncryptPasswordInput.value : "";
      if (pass.length < 4) {
        showToast("Enter a passphrase of at least 4 characters to encrypt.", "error");
        if (exportEncryptPasswordInput) exportEncryptPasswordInput.focus();
        return;
      }
      const abortCtrl = new AbortController();
      showWorkProgress({
        title: "Encrypting Archive (AES-256-GCM)",
        subtitle: `${privacy.anonymizeNames ? "Anonymized Chat" : chat.name} · PBKDF2-SHA256`,
        stage: "Packing messages & media…",
        indeterminate: true,
        onCancel: () => abortCtrl.abort()
      });
      try {
        await yieldToUi();
        throwIfWorkAborted(abortCtrl.signal, "Encryption cancelled.");
        const archivePayload = await buildEncryptedArchivePayload(chat, scope, includeMeta, privacy, abortCtrl.signal);
        throwIfWorkAborted(abortCtrl.signal, "Encryption cancelled.");
        if (!archivePayload.messages.length) {
          showToast("No messages to encrypt in this scope.", "error");
          return;
        }
        updateWorkProgress({ stage: "Deriving key & encrypting payload (AES-256-GCM)…", indeterminate: true });
        await yieldToUi();
        const envelope = await encryptArchiveWithPassphrase(archivePayload, pass);
        throwIfWorkAborted(abortCtrl.signal, "Encryption cancelled.");
        const slug = safeSlug(archivePayload.chatName || chat.name);
        const scopeSuffix = scope === "all" ? "" : `-${scope}`;
        const fileName = `${slug}${scopeSuffix}.wabackup`;
        const blob = new Blob([JSON.stringify(envelope)], { type: "application/json;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        await completeWorkProgress("Encrypted archive saved", formatBytes(blob.size));
        const mediaNote = archivePayload.mediaEntries.length > 0 ? ` · ${archivePayload.mediaEntries.length} media` : "";
        showToast(`Saved AES-256 backup ${fileName}${mediaNote}`, "success");
      } catch (err) {
        if (isAbortError(err)) {
          showToast("Encrypted backup cancelled", "info");
        } else {
          showToast(`Encryption failed: ${err.message || "Unexpected error"}`, "error");
        }
      } finally {
        hideWorkProgress();
      }
      return;
    }

    const abortCtrl = new AbortController();
    showWorkProgress({
      title: "Exporting Chat Backup",
      subtitle: `${privacy.anonymizeNames ? "Anonymized Chat" : chat.name} · ${formatNum(getScopedExportMessages(chat, scope).length)} messages`,
      stage: "Formatting backup output…",
      indeterminate: true,
      onCancel: () => abortCtrl.abort()
    });
    try {
      await yieldToUi();
      throwIfWorkAborted(abortCtrl.signal, "Export cancelled.");
      const result = buildBackupExportData(chat, preset, scope, includeMeta, { privacy });
      throwIfWorkAborted(abortCtrl.signal, "Export cancelled.");
      if (!result.rowCount) {
        showToast("No messages to export in this scope.", "error");
        return;
      }
      updateWorkProgress({
        subtitle: `${privacy.anonymizeNames ? "Anonymized Chat" : chat.name} · ${result.label}`,
        stage: result.isBundlePreset ? "Packing JSON + Markdown ZIP…" : "Generating downloadable file…",
        indeterminate: true
      });
      await yieldToUi();
      throwIfWorkAborted(abortCtrl.signal, "Export cancelled.");
      if (result.isBundlePreset && Array.isArray(result.bundleEntries)) {
        if (!window.ChatReportExporter || !window.ChatReportExporter.exportFilesAsZip) {
          showToast("ZIP bundler is still loading. Please try again.", "error");
          return;
        }
        const res = await window.ChatReportExporter.exportFilesAsZip(result.bundleEntries, result.fileName, {
          signal: abortCtrl.signal
        });
        await completeWorkProgress("Backup ZIP saved", formatBytes(res.sizeBytes));
        showToast(`Exported ${res.fileName} (JSON + Markdown · ${formatNum(result.msgCount)} msgs · ${formatBytes(res.sizeBytes)})`, "success");
        return;
      }
      const blobParts = Array.isArray(result.chunks) ? result.chunks : [result.content || ""];
      const blob = new Blob(blobParts, { type: result.mime });
      throwIfWorkAborted(abortCtrl.signal, "Export cancelled.");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = result.fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      await completeWorkProgress("Backup saved", formatBytes(blob.size));
      showToast(`Exported ${result.fileName} (${formatNum(result.msgCount)} messages)`, "success");
    } catch (err) {
      if (isAbortError(err)) {
        showToast("Export cancelled", "info");
      } else {
        showToast(`Export failed: ${err.message || "Unexpected error"}`, "error");
      }
    } finally {
      hideWorkProgress();
    }
  }

  async function copyActiveExportPreset() {
    const chat = chats.find((c) => c.id === activeId);
    if (!chat) return;
    const preset = exportPresetSelect ? exportPresetSelect.value : "plain";
    const scope = exportScopeSelect ? exportScopeSelect.value : "all";
    const includeMeta = exportIncludeMetaCheck ? exportIncludeMetaCheck.checked : true;
    const privacy = getActiveExportPrivacyOptions();
    const result = buildBackupExportData(chat, preset, scope, includeMeta, { privacy });
    if (!result.rowCount) {
      showToast("No messages to copy in this scope.", "error");
      return;
    }
    const textToCopy = (result.copyText || result.content).replace(/^\uFEFF/, "");
    await copyTextToClipboard(textToCopy, `Copied ${result.label} (${formatNum(result.msgCount)} messages)`);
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
    const abortCtrl = new AbortController();
    const labelTarget = triggerBtn ? (triggerBtn.querySelector("[data-btn-label]") || triggerBtn) : null;
    const prevLabel = labelTarget ? labelTarget.textContent : "";
    if (triggerBtn) triggerBtn.disabled = true;
    if (labelTarget) labelTarget.textContent = "Generating PDF…";
    showWorkProgress({
      title: "Exporting Analytics PDF",
      subtitle: `${chat.name} · Charts & participant breakdown`,
      stage: "Computing chat insights & word frequencies…",
      percent: 25,
      onCancel: () => abortCtrl.abort()
    });
    try {
      await yieldToUi();
      throwIfWorkAborted(abortCtrl.signal, "Analytics PDF export cancelled.");
      const stats = computeChatStats(chat);
      const topWords = computeWordFrequencies(chat, { minLen: 3, filterStopWords: true, limit: 20 }).words;
      throwIfWorkAborted(abortCtrl.signal, "Analytics PDF export cancelled.");
      updateWorkProgress({ percent: 62, stage: "Rendering timeline chart & PDF pages…" });
      await yieldToUi();
      throwIfWorkAborted(abortCtrl.signal, "Analytics PDF export cancelled.");
      const chartHost = (statsModal && statsModal.classList.contains("open")) ? $("statsTimelineMount") : null;
      const fileName = await window.ChatReportExporter.exportPdfReport(stats, chat, topWords, chartHost, {
        signal: abortCtrl.signal
      });
      await completeWorkProgress("Analytics PDF saved");
      showToast(`Downloaded ${fileName} with analytics & participant charts`, "success");
    } catch (err) {
      if (isAbortError(err)) {
        showToast("Analytics PDF export cancelled", "info");
      } else {
        showToast(`PDF export failed: ${err.message || "Unexpected error"}`, "error");
      }
    } finally {
      hideWorkProgress();
      isExportingStatsPdf = false;
      if (triggerBtn) triggerBtn.disabled = false;
      if (labelTarget) labelTarget.textContent = prevLabel || "Export PDF";
    }
  }

  let sidebarOverviewCollapsed = safeGetStorage("wa_sidebar_overview_collapsed") === "1";

  function applySidebarOverviewCollapseState() {
    if (sidebarStatsCollapse) {
      sidebarStatsCollapse.hidden = sidebarOverviewCollapsed;
    }
    if (sidebarStatsToggleBtn) {
      sidebarStatsToggleBtn.setAttribute("aria-expanded", String(!sidebarOverviewCollapsed));
    }
  }

  function renderSidebarStats(chat) {
    if (!chat) {
      sidebarStats.hidden = true;
      return;
    }
    const stats = computeChatStats(chat);
    sidebarStats.hidden = false;
    applySidebarOverviewCollapseState();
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
        <span class="sidebar-stat-lbl">People</span>
      </div>
      <div class="sidebar-stat-cell">
        <span class="sidebar-stat-val">${formatNum(stats.activeDays)}</span>
        <span class="sidebar-stat-lbl">Days</span>
      </div>
    `;
    if (sidebarStatsMeta) {
      const dateRangeStr = stats.firstDate && stats.lastDate
        ? (stats.firstDate === stats.lastDate ? stats.firstDate : `${stats.firstDate} – ${stats.lastDate}`)
        : "";
      const topSender = stats.participants[0] ? stats.participants[0].name : "";
      if (dateRangeStr || topSender) {
        sidebarStatsMeta.innerHTML = `
          ${dateRangeStr ? `<div class="sidebar-overview-meta-row"><span>Date range</span><strong>${escapeHtml(dateRangeStr)}</strong></div>` : ""}
          ${topSender ? `<div class="sidebar-overview-meta-row"><span>Most active</span><strong style="color:${senderColor(topSender)}">${escapeHtml(topSender)}</strong></div>` : ""}
        `;
        sidebarStatsMeta.hidden = false;
      } else {
        sidebarStatsMeta.innerHTML = "";
        sidebarStatsMeta.hidden = true;
      }
    }
    const mediaLine = sidebarStatsMedia || sidebarStats.querySelector(".sidebar-stats-media");
    if (mediaLine) {
      mediaLine.textContent = `${stats.media.images} images · ${stats.media.videos} videos · ${stats.media.voiceNotes} voice notes`;
    }
    if (sidebarStatsParticipants) {
      const topThree = stats.participants.slice(0, 3);
      if (topThree.length > 0) {
        const topMax = Math.max(1, topThree[0].count);
        sidebarStatsParticipants.innerHTML = `
          <div class="sidebar-top-part-head">Top Participants</div>
          ${topThree.map((p) => {
            const pct = Math.max(6, Math.round((p.count / topMax) * 100));
            return `
              <button class="sidebar-participant-row" type="button" data-sender="${escapeHtml(p.name)}" title="Filter chat by ${escapeHtml(p.name)}">
                <span class="sidebar-part-name" style="color:${senderColor(p.name)}">${escapeHtml(p.name)}</span>
                <span class="sidebar-part-track" aria-hidden="true"><span class="sidebar-part-fill" style="width:${pct}%;background:${senderColor(p.name)};display:block"></span></span>
                <span class="sidebar-part-count">${formatNum(p.count)}</span>
              </button>
            `;
          }).join("")}
        `;
        sidebarStatsParticipants.hidden = false;
        sidebarStatsParticipants.querySelectorAll(".sidebar-participant-row").forEach((btn) => {
          btn.onclick = () => {
            const sender = btn.getAttribute("data-sender") || "";
            resetAllChatFilters();
            if (senderFilterSelect) senderFilterSelect.value = sender;
            setMobileSidebarOpen(false);
            renderMessages(chat, { resetPage: true });
            showToast(`Filtered by ${sender}`, "info");
          };
        });
      } else {
        sidebarStatsParticipants.innerHTML = "";
        sidebarStatsParticipants.hidden = true;
      }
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
    if (chatPaneEl) {
      chatPaneEl.classList.toggle("has-analytics-open", analyticsWidgetOpen && Boolean(activeId));
    }
    syncChatHeaderMetrics();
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
    if (!pill) {
      const hasFilters = Boolean(searchInput.value.trim() || filterSelect.value !== "all" || (senderFilterSelect && senderFilterSelect.value) || getActiveDateFilter().activeCount > 0);
      if (hasFilters) {
        resetAllChatFilters();
      }
      renderMessages(chat, { jumpToDate: dateStr });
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

    const medianReplyStr = stats.replyMetrics && stats.replyMetrics.medianReplyMs != null
      ? formatDurationHuman(stats.replyMetrics.medianReplyMs)
      : "—";
    const streakDays = stats.replyMetrics ? stats.replyMetrics.longestStreakDays : 0;
    const replyPaceHtml = stats.participants.length === 0
      ? `<p class="stats-empty">No participant reply data.</p>`
      : `<div class="reply-pace-list">${stats.participants.slice(0, 6).map((p) => {
          const paceStr = p.medianReplyMs != null ? formatDurationHuman(p.medianReplyMs) : "—";
          return `
            <div class="reply-pace-row">
              <span class="reply-pace-name" style="color:${senderColor(p.name)}">${escapeHtml(p.name)}</span>
              <span class="reply-pace-metrics">Median <strong>${escapeHtml(paceStr)}</strong> · ${formatNum(p.startersCount)} ${p.startersCount === 1 ? "start" : "starts"}</span>
            </div>
          `;
        }).join("")}</div>`;

    const silenceGapsHtml = !stats.silenceGaps || stats.silenceGaps.length === 0
      ? `<p class="stats-empty">No multi-day silence gaps (48h+) found in this conversation.</p>`
      : `<div class="silence-gap-list">${stats.silenceGaps.map((g, idx) => `
          <button class="silence-gap-btn" type="button" data-gap-idx="${idx}" title="Jump to message resuming conversation">
            <span class="silence-gap-top">
              <strong>${escapeHtml(g.gapLabel)} silence</strong>
              <span class="silence-gap-dates">${escapeHtml(g.fromDate)} → ${escapeHtml(g.toDate)}</span>
            </span>
            <span class="silence-gap-preview">${escapeHtml(g.toSender)}: ${escapeHtml(g.resumePreview)}</span>
          </button>
        `).join("")}</div>`;

    const linkDomainChipsHtml = stats.topDomains && stats.topDomains.length > 0
      ? `<button class="link-domain-chip active" type="button" data-domain="">All (${formatNum(stats.linksDirectory.length)})</button>${stats.topDomains.slice(0, 8).map((d) => `
          <button class="link-domain-chip" type="button" data-domain="${escapeHtml(d.domain)}">${escapeHtml(d.domain)} (${formatNum(d.count)})</button>
        `).join("")}`
      : "";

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
          <h3>Conversation Intelligence</h3>
          <span class="stats-section-meta">Response speed, active streaks &amp; silence gaps</span>
        </div>
        <div class="intel-kpi-grid">
          <div class="intel-kpi-card">
            <strong>${escapeHtml(medianReplyStr)}</strong>
            <span>Median Reply Speed</span>
          </div>
          <div class="intel-kpi-card">
            <strong>${formatNum(streakDays)} ${streakDays === 1 ? "day" : "days"}</strong>
            <span>Longest Active Streak</span>
          </div>
          <div class="intel-kpi-card">
            <strong>${formatNum(stats.silenceGapsTotal || 0)}</strong>
            <span>Silence Gaps (48h+)</span>
          </div>
          <div class="intel-kpi-card">
            <strong>${formatNum(stats.linksDirectory.length)}</strong>
            <span>Shared Links · ${formatNum(stats.topDomains.length)} domains</span>
          </div>
        </div>
        <div class="intel-split-grid">
          <div class="intel-subcard">
            <h4 class="intel-subcard-title">Reply Pace &amp; Starters</h4>
            ${replyPaceHtml}
          </div>
          <div class="intel-subcard">
            <h4 class="intel-subcard-title">Longest Silence Gaps (Click to Jump)</h4>
            ${silenceGapsHtml}
          </div>
        </div>
      </section>

      <section>
        <div class="stats-section-head">
          <h3>Shared Links Directory</h3>
          <span class="stats-section-meta" id="statsLinksDirCount">${formatNum(stats.linksDirectory.length)} links across ${formatNum(stats.topDomains.length)} domains</span>
        </div>
        ${stats.linksDirectory.length === 0
          ? `<p class="stats-empty">No web links shared in this conversation.</p>`
          : `
            <div class="links-dir-controls">
              <input class="links-dir-search" id="statsLinksSearchInput" type="search" placeholder="Search URLs, domains, or sender…" aria-label="Filter shared links" />
              <div class="links-dir-domains" id="statsLinksDomainChips">${linkDomainChipsHtml}</div>
            </div>
            <div class="links-dir-list" id="statsLinksList"></div>
          `}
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

    statsModalBody.querySelectorAll(".silence-gap-btn").forEach((btn) => {
      btn.onclick = () => {
        const gIdx = Number(btn.getAttribute("data-gap-idx"));
        const gap = stats.silenceGaps[gIdx];
        if (!gap || !gap.resumeMsgId) return;
        closeStatsModal();
        jumpToMessage(chat, gap.resumeMsgId);
        showToast(`Jumped past ${gap.gapLabel} silence gap`, "info");
      };
    });

    if (stats.linksDirectory.length > 0) {
      let activeLinkDomain = "";
      let activeLinkQuery = "";
      const linksListEl = $("statsLinksList");
      const linksCountEl = $("statsLinksDirCount");
      const linksSearchEl = $("statsLinksSearchInput");
      const domainChipsWrap = $("statsLinksDomainChips");

      const renderFilteredLinksDir = () => {
        if (!linksListEl) return;
        const q = activeLinkQuery.trim().toLowerCase();
        const filtered = stats.linksDirectory.filter((item) => {
          if (activeLinkDomain && item.domain !== activeLinkDomain) return false;
          if (!q) return true;
          return (
            item.url.toLowerCase().includes(q) ||
            item.domain.toLowerCase().includes(q) ||
            item.sender.toLowerCase().includes(q) ||
            item.snippet.toLowerCase().includes(q)
          );
        });
        if (linksCountEl) {
          linksCountEl.textContent = `${formatNum(filtered.length)} of ${formatNum(stats.linksDirectory.length)} links`;
        }
        if (filtered.length === 0) {
          linksListEl.innerHTML = `<p class="stats-empty">No links match this filter.</p>`;
          return;
        }
        const capped = filtered.slice(0, 120);
        linksListEl.innerHTML = capped.map((item) => {
          const safeHref = /^https?:\/\//i.test(item.url) ? escapeHtml(item.url) : "#";
          return `
            <div class="links-dir-row">
              <div class="links-dir-main">
                <a class="links-dir-url" href="${safeHref}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(item.url)}">${escapeHtml(item.url)}</a>
                <span class="links-dir-meta">${escapeHtml(item.domain)} · ${escapeHtml(item.sender)}${item.date ? ` · ${escapeHtml(item.date)}` : ""}${item.time ? ` ${escapeHtml(item.time)}` : ""}</span>
              </div>
              <button class="btn btn-ghost btn-sm links-dir-jump" type="button" data-msg-id="${escapeHtml(item.msgId)}">Jump</button>
            </div>
          `;
        }).join("") + (filtered.length > capped.length ? `<p class="stats-empty">Showing first ${capped.length} of ${formatNum(filtered.length)} links — refine search to narrow down.</p>` : "");

        linksListEl.querySelectorAll(".links-dir-jump").forEach((btn) => {
          btn.onclick = () => {
            const msgId = btn.getAttribute("data-msg-id");
            if (!msgId) return;
            closeStatsModal();
            jumpToMessage(chat, msgId);
          };
        });
      };

      if (linksSearchEl) {
        linksSearchEl.addEventListener("input", () => {
          activeLinkQuery = linksSearchEl.value || "";
          renderFilteredLinksDir();
        });
      }
      if (domainChipsWrap) {
        domainChipsWrap.querySelectorAll(".link-domain-chip").forEach((chip) => {
          chip.onclick = () => {
            activeLinkDomain = chip.getAttribute("data-domain") || "";
            domainChipsWrap.querySelectorAll(".link-domain-chip").forEach((c) => {
              c.classList.toggle("active", c === chip);
            });
            renderFilteredLinksDir();
          };
        });
      }
      renderFilteredLinksDir();
    }

    statsModalBody.querySelectorAll(".participant-row").forEach((btn) => {
      btn.onclick = () => {
        const sender = btn.getAttribute("data-sender") || "";
        resetAllChatFilters();
        if (senderFilterSelect) senderFilterSelect.value = sender;
        closeStatsModal();
        renderMessages(chat, { resetPage: true });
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
    closeGuideModal();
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
    scheduleVaultSave(chat);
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
    const minTop = getFloatingMinTop();
    let top = rect.top - pRect.height - 8;
    if (top < minTop) top = rect.bottom + 8;
    top = Math.max(minTop, Math.min(window.innerHeight - pRect.height - 12, top));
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
    const minTop = getFloatingMinTop();
    let openedAbove = false;
    let top = rect.bottom + 6;
    if (top + mRect.height > window.innerHeight - 12) {
      top = Math.max(minTop, rect.top - mRect.height - 6);
      openedAbove = true;
    }
    top = Math.max(minTop, Math.min(window.innerHeight - mRect.height - 12, top));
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
    scheduleVaultSave(chat);
  }

  function removeChat(chatId) {
    closeTagPicker();
    const idx = chats.findIndex((c) => c.id === chatId);
    if (idx < 0) return;
    if (activeId === chatId) {
      pauseInlineMedia(null);
      stopGalleryPreviewAudio();
      resetVoicePlayer();
      hideFloatingScrollDate(true);
      closeGalleryModal();
      closeStatsModal();
      closeWordCloudModal();
      closeStarredExportModal();
      closeExportBackupModal();
    }
    const prevOrder = getOrderedChats(chats).ordered;
    const visualIdx = prevOrder.findIndex((c) => c.id === chatId);
    const [removed] = chats.splice(idx, 1);
    if (removed && !removed.isDemo && !removed.isCompareDemo) {
      vaultDeleteChat(removed.id);
    }
    if (removed && removed.mediaMap) {
      for (const item of removed.mediaMap.values()) {
        if (item && item.url) URL.revokeObjectURL(item.url);
      }
    }
    if (activeId === chatId) {
      const nextOrder = getOrderedChats(chats).ordered;
      const fallback = nextOrder[visualIdx] || nextOrder[visualIdx - 1] || nextOrder[0] || null;
      activeId = fallback ? fallback.id : null;
      resetAllChatFilters();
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

  function normalizeChatNameForMerge(name) {
    let s = cleanInvisibleChars(String(name || ""))
      .replace(/^WhatsApp Chat with\s+/i, "")
      .replace(/\.(?:zip|txt|wabackup)$/i, "");
    const suffixRe = /\s*(?:\(\d{1,4}(?:-\d{2}){0,2}\)|\[\d{1,4}\]|[-–]\s*copy(?:\s*\d*)?|\bcopy(?:\s*\d*)?|\bbackup\b|\bexport\b|\b\d{4}[-_]\d{2}(?:[-_]\d{2})?\b)\s*$/i;
    let prev = "";
    while (s !== prev) {
      prev = s;
      s = s.replace(suffixRe, "");
    }
    return s.replace(/\s+/g, " ").trim().toLowerCase();
  }

  function findMatchingExistingChat(chatName) {
    const rawLower = cleanInvisibleChars(String(chatName || "")).toLowerCase();
    const norm = normalizeChatNameForMerge(chatName);
    const nonDemo = chats.filter((c) => c && !c.isDemo && !c.isCompareDemo);
    const exact = nonDemo.find((c) => cleanInvisibleChars(c.name || "").toLowerCase() === rawLower);
    if (exact) return exact;
    if (!norm) return null;
    return nonDemo.find((c) => normalizeChatNameForMerge(c.name) === norm) || null;
  }

  function buildNormalizedDedupKey(m, dateOrder) {
    let dateKey = cleanInvisibleChars(m.date || "").toLowerCase();
    if (m.date) {
      const parsedDate = parseDateParts(m.date, dateOrder);
      if (parsedDate && Number.isFinite(parsedDate.ts) && parsedDate.ts < Number.MAX_SAFE_INTEGER) {
        const d = new Date(parsedDate.ts);
        dateKey = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
      }
    }
    const timeMs = parseMessageTimeMs(m.time);
    const timeKey = timeMs >= 0
      ? String(Math.floor(timeMs / 60000))
      : cleanInvisibleChars(m.time || "").toLowerCase();
    const senderKey = m.system ? "__system__" : cleanInvisibleChars(m.sender || "").toLowerCase();
    let bodyNorm = String(m.body || "").replace(/\r\n/g, "\n");
    const attName = !m.system ? extractAttachmentName(bodyNorm) : null;
    if (attName) {
      bodyNorm = stripAttachmentMeta(bodyNorm).trim();
      const attToken = `[att:${cleanInvisibleChars(attName).toLowerCase()}]`;
      bodyNorm = bodyNorm ? `${bodyNorm}\n${attToken}` : attToken;
    }
    bodyNorm = bodyNorm.trim();
    return `${dateKey}|${timeKey}|${senderKey}|${bodyNorm}`;
  }

  function mergeReactionsUnique(targetMsg, incomingReactions) {
    if (!Array.isArray(incomingReactions) || incomingReactions.length === 0) return;
    if (!Array.isArray(targetMsg.reactions)) targetMsg.reactions = [];
    for (const r of incomingReactions) {
      if (!r || !r.emoji) continue;
      const rSender = r.sender || "";
      if (!targetMsg.reactions.some((x) => x.emoji === r.emoji && (x.sender || "") === rSender)) {
        targetMsg.reactions.push({ ...r });
      }
    }
  }

  function mergeUpdatedChat(existing, parsed, mediaMap, opts = {}) {
    const existingMsgs = Array.isArray(existing.messages) ? existing.messages : [];
    const incomingMsgs = Array.isArray(parsed && parsed.msgs) ? parsed.msgs : [];
    const cloneMedia = Boolean(opts && opts.cloneMedia);

    const unionDates = [];
    for (const m of existingMsgs) { if (m && m.date) unionDates.push(m.date); }
    for (const m of incomingMsgs) { if (m && m.date) unionDates.push(m.date); }
    const dateOrder = detectDateOrder(unionDates);

    const existingOccMap = new Map();
    const existingBaseCounts = new Map();
    let maxNumericId = 0;

    for (let i = 0; i < existingMsgs.length; i++) {
      const m = existingMsgs[i];
      if (!m) continue;
      const numMatch = String(m.id || "").match(/(\d+)$/);
      if (numMatch) {
        const num = Number(numMatch[1]);
        if (num > maxNumericId) maxNumericId = num;
      }
      const baseKey = buildNormalizedDedupKey(m, dateOrder);
      const count = (existingBaseCounts.get(baseKey) || 0) + 1;
      existingBaseCounts.set(baseKey, count);
      existingOccMap.set(`${baseKey}#${count}`, m);
    }

    const incomingBaseCounts = new Map();
    const uniqueIncoming = [];
    let addedCount = 0;
    let addedTotal = 0;
    let skippedDuplicates = 0;

    for (let i = 0; i < incomingMsgs.length; i++) {
      const inc = incomingMsgs[i];
      if (!inc) continue;
      const baseKey = buildNormalizedDedupKey(inc, dateOrder);
      const count = (incomingBaseCounts.get(baseKey) || 0) + 1;
      incomingBaseCounts.set(baseKey, count);
      const occKey = `${baseKey}#${count}`;
      const matchedExisting = existingOccMap.get(occKey);

      if (matchedExisting) {
        if (inc.starred) matchedExisting.starred = true;
        if (inc.edited) matchedExisting.edited = true;
        mergeReactionsUnique(matchedExisting, inc.reactions);
        skippedDuplicates++;
        continue;
      }

      const cloned = {
        id: `m_${++maxNumericId}`,
        date: inc.date || "",
        time: inc.time || "",
        sender: inc.system ? null : (inc.sender || "Unknown"),
        body: inc.body || "",
        system: Boolean(inc.system),
        edited: Boolean(inc.edited),
        starred: Boolean(inc.starred),
        reactions: Array.isArray(inc.reactions) ? inc.reactions.map((r) => ({ ...r })) : []
      };
      existingOccMap.set(occKey, cloned);
      uniqueIncoming.push(cloned);
      addedTotal++;
      if (!cloned.system) addedCount++;
    }

    const computeMsgSortTs = (m) => {
      if (!m || !m.date) return Number.MAX_SAFE_INTEGER;
      const pd = parseDateParts(m.date, dateOrder);
      if (!pd || !Number.isFinite(pd.ts) || pd.ts >= Number.MAX_SAFE_INTEGER) return Number.MAX_SAFE_INTEGER;
      const tms = parseMessageTimeMs(m.time);
      return pd.ts + (tms >= 0 ? tms : 0);
    };

    const sortable = [];
    for (let i = 0; i < existingMsgs.length; i++) {
      const m = existingMsgs[i];
      delete m._isoDate;
      sortable.push({ msg: m, ts: computeMsgSortTs(m), batch: 0, idx: i });
    }
    for (let i = 0; i < uniqueIncoming.length; i++) {
      const m = uniqueIncoming[i];
      sortable.push({ msg: m, ts: computeMsgSortTs(m), batch: 1, idx: i });
    }

    sortable.sort((a, b) => {
      const aValid = a.ts < Number.MAX_SAFE_INTEGER;
      const bValid = b.ts < Number.MAX_SAFE_INTEGER;
      if (aValid && bValid && a.ts !== b.ts) return a.ts - b.ts;
      if (aValid !== bValid) return aValid ? -1 : 1;
      if (a.batch !== b.batch) return a.batch - b.batch;
      return a.idx - b.idx;
    });

    existing.messages = sortable.map((s) => s.msg);
    delete existing._isoOrder;

    const senderCounts = new Map();
    for (const m of existing.messages) {
      if (m && !m.system && m.sender) {
        senderCounts.set(m.sender, (senderCounts.get(m.sender) || 0) + 1);
      }
    }
    existing.senders = [...senderCounts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map((x) => x[0]);
    if (!existing.senders.includes(existing.me)) {
      existing.me = existing.senders[0] || "";
    }

    if (!existing.mediaMap || typeof existing.mediaMap.get !== "function") {
      existing.mediaMap = new Map();
    }
    let mediaAdded = 0;
    if (mediaMap && mediaMap.size > 0) {
      const existingLowerKeys = new Set(
        Array.from(existing.mediaMap.keys()).map((k) => cleanInvisibleChars(k).toLowerCase())
      );
      for (const [k, item] of mediaMap.entries()) {
        if (!item) continue;
        const low = cleanInvisibleChars(k).toLowerCase();
        if (!existing.mediaMap.has(k) && !existingLowerKeys.has(low)) {
          if (cloneMedia) {
            const blob = item.blob || null;
            const url = blob ? URL.createObjectURL(blob) : item.url;
            existing.mediaMap.set(k, { ...item, blob, url });
          } else {
            existing.mediaMap.set(k, item);
          }
          existingLowerKeys.add(low);
          mediaAdded++;
        } else if (!cloneMedia && item.url) {
          URL.revokeObjectURL(item.url);
        }
      }
    }

    existing.mediaLowerMap = buildMediaLowerMap(existing.mediaMap);
    applySavedStars(existing);

    return { addedCount, addedTotal, skippedDuplicates, mediaAdded };
  }

  let isLoadingFiles = false;
  const pendingEncryptedQueue = [];
  let activeDecryptJob = null;

  function closeDecryptBackupModal() {
    if (!decryptBackupModal) return;
    decryptBackupModal.classList.remove("open");
    activeDecryptJob = null;
    if (decryptBackupPasswordInput) decryptBackupPasswordInput.value = "";
    if (decryptBackupError) {
      decryptBackupError.textContent = "";
      decryptBackupError.hidden = true;
    }
    syncBodyScrollLock();
  }

  function openNextDecryptBackupModal() {
    if (pendingEncryptedQueue.length === 0 || !decryptBackupModal) return;
    const job = pendingEncryptedQueue.shift();
    activeDecryptJob = job;
    closeDateJumper();
    closeReactionPicker();
    closeMessageMenu();
    closeGuideModal();
    closeStatsModal();
    closeWordCloudModal();
    closeGalleryModal();
    closeCompareModal();
    closeStarredExportModal();
    closeExportBackupModal();
    if (decryptBackupFileName) {
      decryptBackupFileName.textContent = `${job.fileName}${job.fileSize ? ` · ${formatBytes(job.fileSize)}` : ""}`;
    }
    if (decryptBackupSub) {
      decryptBackupSub.textContent = `AES-256-GCM · PBKDF2-SHA256 (${formatNum(job.envelope.iterations || WABACKUP_PBKDF2_ITERS)} rounds)`;
    }
    if (decryptBackupPasswordInput) decryptBackupPasswordInput.value = "";
    if (decryptBackupError) {
      decryptBackupError.textContent = "";
      decryptBackupError.hidden = true;
    }
    decryptBackupModal.classList.add("open");
    syncBodyScrollLock();
    requestAnimationFrame(() => {
      if (decryptBackupPasswordInput) decryptBackupPasswordInput.focus();
    });
  }

  async function importDecryptedArchivePayload(payload, fallbackName) {
    const rawName = payload.chatName || fallbackName || "Restored Encrypted Chat";
    const chatName = rawName.replace(/\.wabackup$/i, "").trim() || "Restored Encrypted Chat";
    const mediaMap = new Map();
    if (Array.isArray(payload.mediaEntries)) {
      for (const entry of payload.mediaEntries) {
        if (!entry || !entry.name || !entry.dataBase64) continue;
        const bytes = base64ToBytes(entry.dataBase64);
        const mime = entry.mime || guessMime(entry.name);
        const blob = new Blob([bytes], { type: mime });
        mediaMap.set(entry.name, {
          url: URL.createObjectURL(blob),
          blob,
          size: bytes.length,
          mime,
          name: entry.name
        });
      }
    }
    const msgs = payload.messages.map((m, i) => ({
      id: m.id || `m_${i + 1}`,
      date: m.date || "",
      time: m.time || "",
      sender: m.system ? null : (m.sender || "Unknown"),
      body: m.body || "",
      system: Boolean(m.system),
      edited: Boolean(m.edited),
      starred: Boolean(m.starred),
      reactions: Array.isArray(m.reactions) ? m.reactions : []
    }));
    const senders = Array.isArray(payload.senders) && payload.senders.length > 0
      ? payload.senders
      : [...new Set(msgs.filter((m) => !m.system && m.sender).map((m) => m.sender))];

    const existing = findMatchingExistingChat(chatName);
    if (existing) {
      resetVoicePlayer();
      const mergeRes = mergeUpdatedChat(existing, { msgs, senders }, mediaMap);
      if (Array.isArray(payload.tags) && payload.tags.length > 0) {
        existing.tags = [...new Set([...(existing.tags || []), ...payload.tags])];
        saveChatTags(existing);
      }
      saveChatStars(existing);
      vaultSaveChat(existing);
      activeId = existing.id;
      setMobileSidebarOpen(false);
      resetAllChatFilters();
      renderSidebar();
      renderChat({ isNewLoad: true });
      const dupNote = mergeRes.skippedDuplicates > 0 ? `, ${formatNum(mergeRes.skippedDuplicates)} duplicates skipped` : "";
      showToast(`Decrypted & smart-merged "${existing.name}" (+${formatNum(mergeRes.addedCount)} new${dupNote})`, "success");
      return;
    }

    const id = "c_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
    const newChat = {
      id,
      name: chatName,
      messages: msgs,
      senders,
      me: payload.me && senders.includes(payload.me) ? payload.me : (senders[0] || ""),
      mediaMap,
      mediaLowerMap: buildMediaLowerMap(mediaMap),
      unreadCount: 0
    };
    applySavedStars(newChat);
    applySavedTags(newChat, { defaultTags: Array.isArray(payload.tags) ? payload.tags : [] });
    applySavedPin(newChat);
    chats.push(newChat);
    activeId = id;
    vaultSaveChat(newChat);
    setMobileSidebarOpen(false);
    resetAllChatFilters();
    renderSidebar();
    renderChat({ isNewLoad: true });
    playLatestMessageDirectionSound(newChat);
    showToast(`Decrypted "${newChat.name}" (${formatNum(msgs.filter((m) => !m.system).length)} messages)`, "success");
  }

  async function handleFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    if (isLoadingFiles) {
      showToast("Still loading the previous backup…", "info");
      return;
    }

    isLoadingFiles = true;
    setSidebarCompanionBusy(true);
    let loadedCount = 0;
    let queuedEncryptedCount = 0;
    let updatedInfo = null;
    const prevActiveId = activeId;
    const prevScrollTop = messagesEl.scrollTop;
    const wasPinned = isPinnedToBottom;
    const dzSpan = dropZone ? dropZone.querySelector("span") : null;
    const prevDzText = dzSpan ? dzSpan.textContent : "";

    const totalBytes = files.reduce((acc, f) => acc + (Number(f && f.size) || 0), 0);
    const firstFile = files[0];
    const headlineSub = files.length === 1
      ? `${firstFile.name}${firstFile.size ? ` · ${formatBytes(firstFile.size)}` : ""}`
      : `${files.length} files${totalBytes ? ` · ${formatBytes(totalBytes)}` : ""}`;

    const abortCtrl = new AbortController();
    let importCancelled = false;

    if (dropZone) dropZone.classList.add("loading");
    if (dzSpan) dzSpan.textContent = "Extracting backup locally…";

    showWorkProgress({
      title: "Importing WhatsApp Backup",
      subtitle: headlineSub,
      stage: "Reading file from device…",
      indeterminate: true,
      detail: files.length > 1 ? `File 1 of ${files.length}` : "",
      onCancel: () => abortCtrl.abort()
    });

    try {
      await yieldToUi();
      throwIfWorkAborted(abortCtrl.signal, "File import cancelled.");

      for (let fIdx = 0; fIdx < files.length; fIdx++) {
        throwIfWorkAborted(abortCtrl.signal, "File import cancelled.");
        const file = files[fIdx];
        const lower = String(file.name || "").toLowerCase();
        const fileTag = files.length > 1 ? `File ${fIdx + 1}/${files.length}` : "";
        const fileSliceStart = Math.round((fIdx / files.length) * 90);
        const fileSliceSpan = Math.max(10, Math.round(90 / files.length));
        const mapPct = (localPct) => Math.min(92, fileSliceStart + Math.round((localPct / 100) * fileSliceSpan));

        updateWorkProgress({
          subtitle: files.length > 1
            ? `${file.name}${file.size ? ` · ${formatBytes(file.size)}` : ""}`
            : headlineSub,
          stage: `Reading ${file.name}…`,
          indeterminate: true,
          detail: fileTag
        });
        await yieldToUi();
        throwIfWorkAborted(abortCtrl.signal, "File import cancelled.");

        let mediaMap = null;
        try {
          let parsed = null;
          let chatName = "";

          if (lower.endsWith(".zip")) {
            const buf = await file.arrayBuffer();
            throwIfWorkAborted(abortCtrl.signal, "File import cancelled.");
            updateWorkProgress({
              indeterminate: false,
              percent: mapPct(6),
              stage: "Inspecting ZIP directory…"
            });
            await yieldToUi();
            throwIfWorkAborted(abortCtrl.signal, "File import cancelled.");

            const zipFiles = await readZip(buf, {
              signal: abortCtrl.signal,
              onProgress: ({ processed, total, percent, entryName }) => {
                updateWorkProgress({
                  indeterminate: false,
                  percent: mapPct(6 + Math.round(percent * 0.56)),
                  stage: entryName
                    ? `Extracting ${entryName} (${formatNum(processed)}/${formatNum(total)})…`
                    : `Extracting ${formatNum(processed)}/${formatNum(total)} files…`
                });
              }
            });
            throwIfWorkAborted(abortCtrl.signal, "File import cancelled.");

            const isIgnoredZipEntry = (entryPath) => {
              const norm = String(entryPath || "").replace(/\\/g, "/");
              if (!norm || norm.endsWith("/")) return true;
              if (/^(?:__MACOSX\/|.*\/__MACOSX\/)/i.test(norm)) return true;
              const base = norm.split("/").pop() || "";
              return !base || base.startsWith("._") || base === ".DS_Store" || base.toLowerCase() === "thumbs.db";
            };
            const scoreChatTxtEntry = (entryPath) => {
              const norm = String(entryPath || "").replace(/\\/g, "/");
              const base = (norm.split("/").pop() || "").toLowerCase();
              const depth = norm.split("/").length;
              let score = 10 - Math.min(8, depth);
              if (base === "_chat.txt") score += 100;
              else if (/^whatsapp chat/i.test(base)) score += 60;
              return score;
            };

            let chatEntry = null;
            let bestChatScore = -1;
            for (const [k, v] of zipFiles.entries()) {
              if (isIgnoredZipEntry(k)) continue;
              if (k.toLowerCase().endsWith(".txt")) {
                const score = scoreChatTxtEntry(k);
                if (!chatEntry || score > bestChatScore) {
                  chatEntry = { name: k, bytes: v };
                  bestChatScore = score;
                }
              }
            }
            if (!chatEntry) {
              zipFiles.clear();
              showToast(`No exported chat .txt found inside ${file.name}`, "error");
              continue;
            }

            updateWorkProgress({
              indeterminate: false,
              percent: mapPct(65),
              stage: "Parsing conversation messages…"
            });
            await yieldToUi();
            throwIfWorkAborted(abortCtrl.signal, "File import cancelled.");

            const text = new TextDecoder("utf-8").decode(chatEntry.bytes);
            parsed = parseWhatsAppText(text);
            throwIfWorkAborted(abortCtrl.signal, "File import cancelled.");
            if (parsed.msgs.length === 0) {
              zipFiles.clear();
              showToast(`No recognizable WhatsApp messages found in ${file.name}`, "error");
              continue;
            }

            mediaMap = new Map();
            const zipEntries = Array.from(zipFiles.entries());
            let mediaIndexed = 0;
            let lastMediaYield = Date.now();
            for (let zi = 0; zi < zipEntries.length; zi++) {
              throwIfWorkAborted(abortCtrl.signal, "File import cancelled.");
              const [k, v] = zipEntries[zi];
              if (k === chatEntry.name || isIgnoredZipEntry(k)) continue;
              const base = k.replace(/\\/g, "/").split("/").pop();
              if (!base) continue;
              const mime = guessMime(base);
              if (mediaMap.has(base)) {
                const prev = mediaMap.get(base);
                if (prev && prev.url) URL.revokeObjectURL(prev.url);
              }
              const blob = new Blob([v], { type: mime });
              mediaMap.set(base, { url: URL.createObjectURL(blob), blob, size: v.length, mime, name: base });
              mediaIndexed++;

              if (zi % 32 === 0 || Date.now() - lastMediaYield > 36) {
                const ratio = zipEntries.length > 0 ? (zi + 1) / zipEntries.length : 1;
                updateWorkProgress({
                  indeterminate: false,
                  percent: mapPct(68 + Math.round(ratio * 26)),
                  stage: `Indexing attachments (${formatNum(mediaIndexed)} media files)…`
                });
                await yieldToUi();
                throwIfWorkAborted(abortCtrl.signal, "File import cancelled.");
                lastMediaYield = Date.now();
              }
            }
            zipFiles.clear();
            chatName = file.name.replace(/\.zip$/i, "").replace(/^WhatsApp Chat with\s+/i, "");
          } else if (lower.endsWith(".txt")) {
            const text = await file.text();
            throwIfWorkAborted(abortCtrl.signal, "File import cancelled.");
            updateWorkProgress({
              indeterminate: false,
              percent: mapPct(48),
              stage: "Parsing conversation messages…"
            });
            await yieldToUi();
            throwIfWorkAborted(abortCtrl.signal, "File import cancelled.");

            parsed = parseWhatsAppText(text);
            throwIfWorkAborted(abortCtrl.signal, "File import cancelled.");
            if (parsed.msgs.length === 0) {
              showToast(`No recognizable WhatsApp messages found in ${file.name}`, "error");
              continue;
            }
            updateWorkProgress({
              indeterminate: false,
              percent: mapPct(85),
              stage: `Organizing ${formatNum(parsed.msgs.length)} messages…`
            });
            mediaMap = new Map();
            chatName = file.name.replace(/\.txt$/i, "").replace(/^WhatsApp Chat with\s+/i, "");
          } else if (lower.endsWith(".wabackup")) {
            const rawText = await file.text();
            throwIfWorkAborted(abortCtrl.signal, "File import cancelled.");
            let envelope = null;
            try {
              envelope = JSON.parse(rawText);
            } catch {
              envelope = null;
            }
            if (!envelope || envelope.format !== WABACKUP_FORMAT) {
              showToast(`"${file.name}" is not a valid AES-256 .wabackup archive.`, "error");
              continue;
            }
            pendingEncryptedQueue.push({
              fileName: file.name,
              fileSize: file.size || 0,
              envelope
            });
            queuedEncryptedCount++;
            continue;
          } else {
            showToast(`Unsupported file "${file.name}". Please select a .zip, .txt, or .wabackup archive.`, "error");
            continue;
          }

          throwIfWorkAborted(abortCtrl.signal, "File import cancelled.");
          const existing = findMatchingExistingChat(chatName);
          if (existing) {
            const isSameActive = existing.id === prevActiveId;
            if (isSameActive) resetVoicePlayer();
            const mergeRes = mergeUpdatedChat(existing, parsed, mediaMap);
            const delta = mergeRes.addedCount || 0;
            if (delta > 0) {
              if (isSameActive && (!autoScrollEnabled || !wasPinned)) {
                existing.unreadCount = (existing.unreadCount || 0) + delta;
                updatedInfo = { chat: existing, delta, skipped: mergeRes.skippedDuplicates, mediaAdded: mergeRes.mediaAdded, preserveReadingPos: true };
              } else if (!autoScrollEnabled) {
                existing.unreadCount = (existing.unreadCount || 0) + delta;
                updatedInfo = { chat: existing, delta, skipped: mergeRes.skippedDuplicates, mediaAdded: mergeRes.mediaAdded, preserveReadingPos: false };
              } else {
                existing.unreadCount = 0;
                updatedInfo = { chat: existing, delta, skipped: mergeRes.skippedDuplicates, mediaAdded: mergeRes.mediaAdded, preserveReadingPos: false };
              }
            } else {
              updatedInfo = { chat: existing, delta: 0, skipped: mergeRes.skippedDuplicates, mediaAdded: mergeRes.mediaAdded, preserveReadingPos: isSameActive && !wasPinned };
            }
            activeId = existing.id;
            vaultSaveChat(existing);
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
            vaultSaveChat(newChat);
            loadedCount++;
          }
        } catch (err) {
          if (mediaMap && isAbortError(err)) {
            for (const entry of mediaMap.values()) {
              if (entry && entry.url) URL.revokeObjectURL(entry.url);
            }
            mediaMap.clear();
          }
          if (isAbortError(err)) {
            importCancelled = true;
            break;
          }
          showToast(`Could not open ${file.name}: ${err.message || "Parse error"}`, "error");
        }
      }

      if (importCancelled && loadedCount === 0) {
        showToast("File import cancelled", "info");
        return;
      }

      if (loadedCount > 0) {
        updateWorkProgress({
          indeterminate: false,
          percent: 95,
          stage: "Rendering chat timeline…"
        });
        await yieldToUi();

        const newlyActive = chats.find((c) => c.id === activeId);
        if (activeTagFilter !== "all" && newlyActive && !(Array.isArray(newlyActive.tags) && newlyActive.tags.includes(activeTagFilter))) {
          activeTagFilter = "all";
        }
        setMobileSidebarOpen(false);
        resetAllChatFilters();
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
        const activeUserMsgs = newlyActive ? newlyActive.messages.filter((m) => !m.system).length : 0;
        await completeWorkProgress(
          loadedCount === 1 ? "Chat ready" : `${loadedCount} chats ready`,
          activeUserMsgs ? `${formatNum(activeUserMsgs)} msgs` : ""
        );
        if (updatedInfo) {
          playLatestMessageDirectionSound(newlyActive);
          if (updatedInfo.delta > 0) {
            const dupNote = updatedInfo.skipped > 0 ? `, ${formatNum(updatedInfo.skipped)} duplicates skipped` : "";
            showToast(
              `Smart-merged "${updatedInfo.chat.name}" (+${formatNum(updatedInfo.delta)} new${dupNote})`,
              "success"
            );
          } else {
            showToast(
              `No new messages for "${updatedInfo.chat.name}" (${formatNum(updatedInfo.skipped || 0)} duplicates skipped)`,
              "info"
            );
          }
        } else {
          if (newlyActive) playLatestMessageDirectionSound(newlyActive);
          showToast(`Loaded ${loadedCount} ${loadedCount === 1 ? "chat backup" : "chat backups"} locally`, "success");
        }
      }
    } finally {
      isLoadingFiles = false;
      setSidebarCompanionBusy(false);
      hideWorkProgress();
      if (dropZone) dropZone.classList.remove("loading");
      if (dzSpan) dzSpan.textContent = prevDzText || "Load one or more exported chats";
    }
    if (queuedEncryptedCount > 0 && pendingEncryptedQueue.length > 0 && !activeDecryptJob) {
      openNextDecryptBackupModal();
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
      resetAllChatFilters();
      renderSidebar();
      renderChat();
      return;
    }

    const sample = [
      "09/12/2026, 10:05 - Messages and calls are end-to-end encrypted. No one outside of this chat, not even WhatsApp, can read or listen to them.",
      "09/12/2026, 10:06 - Lucas: Kicking off Sprint 4 prep! Let's collect all exported backup files in one workspace.",
      "09/12/2026, 10:09 - You: Sounds good. I'll verify both Android and iOS ZIP backup exports locally in the browser.",
      "09/12/2026, 10:14 - Sofia: Count me in — I'll review dark theme and light theme contrast across every panel.",
      "10/12/2026, 11:20 - Sofia: Tested a 45 MB backup archive in Chrome. DecompressionStream parsed the backup in under a second.",
      "10/12/2026, 11:22 - Lucas: Reacted 🔥 to \"DecompressionStream parsed\"",
      "10/12/2026, 11:24 - Kenji: Nice! Did OPUS voice notes and audio clips play smoothly offline?",
      "10/12/2026, 11:26 - Sofia: Yep, inline audio controls and the continuous voice note playlist work smoothly.",
      "10/12/2026, 11:30 - You: Let's also verify search highlighting and filter speed on large backup exports.",
      "10/12/2026, 11:35 - Lucas: Logged and verified across all test archives.",
      "11/12/2026, 14:40 - Kenji: Quick update: PDF preview modal handles multi-page receipts and documents cleanly.",
      "11/12/2026, 14:42 - Kenji: Sprint4-Report.pdf (file attached)\nUpdated PDF release summary for review.",
      "11/12/2026, 14:44 - You: Awesome, zero uploads confirmed in the browser network panel — complete offline privacy.",
      "12/12/2026, 16:05 - Lucas: Started working on emoji reaction parsing for Android and iOS chat exports.",
      "12/12/2026, 16:08 - Sofia: Make sure reaction tags can also be toggled cleanly inside the chat view.",
      "12/12/2026, 16:10 - Sofia: IMG-20261214-WA0002.svg (file attached)\nDrafting the Photo & Video Grid Gallery + Lightbox layout.",
      "12/12/2026, 16:12 - You: Good call — adding a per-message emoji picker plus a global Reactions toggle.",
      "12/12/2026, 16:15 - Kenji: And a summary stats modal with media breakdown, word cloud, and activity timeline!",
      "12/12/2026, 16:17 - You: Reacted 👍 to \"summary stats modal\"",
      "13/12/2026, 18:10 - Sofia: Recorded a quick status voice note before wrapping today's design pass.",
      "13/12/2026, 18:11 - Sofia: PTT-20261213-WA0001.wav (file attached)",
      "13/12/2026, 18:12 - Lucas: Hey team! Did you export the project backup ZIP with media?",
      "13/12/2026, 18:13 - Sofia: Yes! Dropping the sprint snapshot here so everyone can verify offline.",
      "13/12/2026, 18:14 - Sofia: IMG-20261214-WA0001.svg (file attached)\nHere is the Sprint 4 checklist progress.",
      "13/12/2026, 18:15 - Lucas: Reacted 🔥 to \"IMG-20261214-WA0001.svg\"",
      "13/12/2026, 18:15 - You: Reacted 👍 to \"IMG-20261214-WA0001.svg\"",
      "13/12/2026, 18:16 - Kenji: Looks super clean! I recorded a quick voice note summarizing the deployment steps.",
      "13/12/2026, 18:17 - Kenji: PTT-20261214-WA0003.wav (file attached)",
      "13/12/2026, 18:18 - Sofia: Reacted ❤️ to a voice message",
      "14/12/2026, 09:12 - Lucas: IMG-20261214-WA0004.svg (file attached)\nWeekly activity benchmark across our global test archives.",
      "14/12/2026, 09:14 - Sofia: Project-Brief.docx (file attached)\nWord brief with viewer shortcuts and checklist.",
      "14/12/2026, 09:16 - Lucas: Also attached the walkthrough video clip from QA.",
      "14/12/2026, 09:16 - Lucas: VID-20261214-WA0005.mp4 (file attached)\nDemo recording of mobile filter view",
      "14/12/2026, 09:17 - You: Yes, exported with media! You can browse everything in the Media Gallery or listen to voice notes back-to-back.",
      "14/12/2026, 09:18 - Lucas: PTT-20261214-WA0006.wav (file attached)",
      "14/12/2026, 09:18 - Lucas: Nice! Can we also export structured JSON or Markdown + JSON bundles?",
      "14/12/2026, 09:19 - You: Zero uploads — 100% client-side in your browser, including JSON & Markdown export and word cloud analysis. Check https://github.com/oathanrex/whatsapp-chat-viewer",
      "14/12/2026, 09:20 - Sofia: Reacted 👏 to \"Zero uploads — 100% client-side\"",
      "14/12/2026, 09:20 - Kenji: Reacted 👍 to \"Zero uploads — 100% client-side\"",
      "14/12/2026, 09:21 - You: Release-Notes.txt (file attached)\nFull checklist for today's global release review."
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
    resetAllChatFilters();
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

  let sidebarSearchQuery = "";
  let sidebarSearchDebounceTimer = null;

  function buildGlobalHitSnippet(text, query) {
    const clean = String(text || "").replace(/\s+/g, " ").trim();
    if (!clean) return "";
    const lower = clean.toLowerCase();
    const qLower = String(query || "").toLowerCase();
    const idx = qLower ? lower.indexOf(qLower) : -1;
    if (idx < 0 || clean.length <= 105) {
      return clean.length > 105 ? `${clean.slice(0, 102).trimEnd()}…` : clean;
    }
    const radius = 38;
    const start = Math.max(0, idx - radius);
    const end = Math.min(clean.length, idx + qLower.length + radius + 16);
    const prefix = start > 0 ? "…" : "";
    const suffix = end < clean.length ? "…" : "";
    return `${prefix}${clean.slice(start, end).trim()}${suffix}`;
  }

  function collectGlobalMessageHits(chatListSource, rawQuery, maxHits = 60, maxPerChat = 10) {
    const q = String(rawQuery || "").trim().toLowerCase();
    if (!q || !Array.isArray(chatListSource) || chatListSource.length === 0) {
      return { hits: [], totalHits: 0, matchingChatIds: new Set(), capped: false };
    }
    const { pinned, regular } = getOrderedChats(chatListSource);
    const ordered = pinned.concat(regular);
    const hits = [];
    const matchingChatIds = new Set();
    let totalHits = 0;

    for (const c of ordered) {
      const msgs = Array.isArray(c.messages) ? c.messages : [];
      let chatHitCount = 0;
      for (let i = msgs.length - 1; i >= 0; i--) {
        const m = msgs[i];
        if (!m || m.system) continue;
        const sender = String(m.sender || "");
        const body = String(m.body || "");
        const hay = `${sender} ${body}`.toLowerCase();
        if (!hay.includes(q)) continue;
        matchingChatIds.add(c.id);
        totalHits++;
        if (chatHitCount < maxPerChat && hits.length < maxHits) {
          hits.push({
            chat: c,
            msg: m,
            snippet: buildGlobalHitSnippet(body || sender, q)
          });
          chatHitCount++;
        }
      }
    }

    return {
      hits,
      totalHits,
      matchingChatIds,
      capped: totalHits > hits.length
    };
  }

  function jumpToGlobalSearchHit(chat, msgId, queryText) {
    if (!chat) return;
    if (activeId !== chat.id) {
      resetVoicePlayer();
      closeGalleryModal();
    }
    activeId = chat.id;
    setMobileSidebarOpen(false);
    resetAllChatFilters();
    const cleanQ = String(queryText || "").trim();
    if (searchInput && cleanQ) {
      searchInput.value = cleanQ;
      syncSearchClearBtn();
    }
    renderSidebar();
    renderChat({ jumpToMsgId: msgId });
    const highlightTarget = () => {
      const row = [...messagesEl.querySelectorAll(".row")].find((el) => el.dataset.msgId === msgId);
      if (row) {
        const rowMark = row.querySelector("mark");
        if (rowMark && searchMatchNodes.length > 0) {
          const matchIdx = searchMatchNodes.indexOf(rowMark);
          if (matchIdx >= 0) activateSearchMatch(matchIdx, false);
        }
        row.scrollIntoView({ behavior: "smooth", block: "center" });
        row.classList.add("jump-highlight");
        setTimeout(() => row.classList.remove("jump-highlight"), 1900);
      }
    };
    requestAnimationFrame(highlightTarget);
  }

  function renderSidebar() {
    if (sidebarChatsCount) sidebarChatsCount.textContent = String(chats.length);
    if (sidebarSearchWrap) {
      sidebarSearchWrap.hidden = chats.length === 0;
    }
    if (sidebarSearchClearBtn) {
      sidebarSearchClearBtn.hidden = !sidebarSearchQuery;
    }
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
    const tagFilteredChats = activeTagFilter === "all"
      ? chats
      : chats.filter((c) => Array.isArray(c.tags) && c.tags.includes(activeTagFilter));

    const trimmedQuery = sidebarSearchQuery.trim();
    const qLower = trimmedQuery.toLowerCase();
    const globalResult = trimmedQuery
      ? collectGlobalMessageHits(tagFilteredChats, trimmedQuery)
      : { hits: [], totalHits: 0, matchingChatIds: new Set(), capped: false };

    const filteredChats = trimmedQuery
      ? tagFilteredChats.filter((c) => {
          const nameMatch = String(c.name || "").toLowerCase().includes(qLower);
          const senderMatch = Array.isArray(c.senders) && c.senders.some((s) => String(s || "").toLowerCase().includes(qLower));
          return nameMatch || senderMatch || globalResult.matchingChatIds.has(c.id);
        })
      : tagFilteredChats;

    if (sidebarSearchStatus) {
      if (!trimmedQuery || chats.length === 0) {
        sidebarSearchStatus.hidden = true;
        sidebarSearchStatus.textContent = "";
      } else {
        sidebarSearchStatus.hidden = false;
        const msgPart = `${formatNum(globalResult.totalHits)} ${globalResult.totalHits === 1 ? "message" : "messages"}`;
        const chatPart = `${formatNum(filteredChats.length)} ${filteredChats.length === 1 ? "chat" : "chats"}`;
        sidebarSearchStatus.textContent = filteredChats.length === 0 && globalResult.totalHits === 0
          ? "No chats or messages match"
          : `${msgPart} across ${chatPart}`;
      }
    }

    if (chats.length > 0 && filteredChats.length === 0 && globalResult.hits.length === 0) {
      const emptyEl = document.createElement("div");
      emptyEl.className = "voice-empty";
      if (trimmedQuery) {
        emptyEl.innerHTML = `
          <strong>No matches for "${escapeHtml(trimmedQuery)}"</strong>
          <span>Try a shorter word, participant name, or switch tag filters above.</span>
        `;
        const clearBtn = document.createElement("button");
        clearBtn.type = "button";
        clearBtn.className = "btn btn-ghost btn-sm";
        clearBtn.style.marginTop = "8px";
        clearBtn.textContent = "Clear search";
        clearBtn.onclick = () => {
          sidebarSearchQuery = "";
          if (sidebarSearchInput) {
            sidebarSearchInput.value = "";
            sidebarSearchInput.focus();
          }
          renderSidebar();
        };
        emptyEl.appendChild(clearBtn);
      } else {
        const tagDef = CHAT_TAG_MAP.get(activeTagFilter);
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
      }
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
        resetAllChatFilters();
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
      const chatTags = Array.isArray(c.tags) ? c.tags : [];
      const tagTitleList = chatTags.map((tid) => (CHAT_TAG_MAP.get(tid) ? CHAT_TAG_MAP.get(tid).label : tid)).join(", ");
      const tagCountBadgeHtml = chatTags.length > 0
        ? `<span class="chat-tag-count-badge" title="${escapeHtml(tagTitleList)} (${chatTags.length} ${chatTags.length === 1 ? "tag" : "tags"})" aria-label="${chatTags.length} active ${chatTags.length === 1 ? "tag" : "tags"}"><svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/></svg><span>${chatTags.length}</span></span>`
        : "";
      main.innerHTML = `<div class="chat-name-row"><div class="chat-name"></div>${isPinned ? `<span class="chat-pin-indicator" title="Pinned chat" aria-label="Pinned">${buildPinSvg(true)}</span>` : ""}</div><div class="chat-meta"><span class="chat-meta-stats">${formatNum(msgCount)} msgs · ${formatNum(c.mediaMap.size)} files</span><span class="chat-meta-right">${tagCountBadgeHtml}<span class="chat-meta-date">${last ? escapeHtml(last.date) : ""}</span></span></div>`;
      main.querySelector(".chat-name").textContent = c.name;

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

    if (trimmedQuery) {
      appendSectionHeader("Matching Chats", filteredChats.length);
      for (const c of pinnedChats) appendChatRow(c);
      for (const c of regularChats) appendChatRow(c);

      if (globalResult.hits.length > 0) {
        const hitHeaderLabel = globalResult.capped
          ? `Message Matches (Top ${globalResult.hits.length} of ${formatNum(globalResult.totalHits)})`
          : "Message Matches";
        appendSectionHeader(hitHeaderLabel, globalResult.hits.length);
        for (const hit of globalResult.hits) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "global-hit-card" + (hit.chat.id === activeId ? " is-active-chat" : "");
          const timePart = [hit.msg.date, hit.msg.time].filter(Boolean).join(" · ");
          btn.innerHTML = `
            <div class="global-hit-top">
              <span class="global-hit-chat">${escapeHtml(hit.chat.name)}</span>
              <span class="global-hit-date">${escapeHtml(timePart)}</span>
            </div>
            <div class="global-hit-sender">${highlightPlainText(hit.msg.sender || "Unknown", trimmedQuery)}</div>
            <div class="global-hit-snippet">${highlightPlainText(hit.snippet, trimmedQuery)}</div>
          `;
          btn.onclick = () => jumpToGlobalSearchHit(hit.chat, hit.msg.id, trimmedQuery);
          chatList.appendChild(btn);
        }
      }
      return;
    }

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

  let lastRenderedHeaderChatId = null;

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
      lastRenderedHeaderChatId = null;
      pauseInlineMedia(null);
      messagesEl.innerHTML = "";
      refreshSearchMatches("");
      chatHeader.hidden = true;
      chatHeader.classList.remove("is-scrolled", "is-entering");
      populateHeaderMonthBar(null, null);
      syncChatHeaderMetrics();
      if (messagesStage) messagesStage.hidden = true;
      messagesEl.hidden = true;
      if (chatPaginationBar) chatPaginationBar.hidden = true;
      emptyState.hidden = false;
      renderSidebarStats(null);
      renderInlineAnalyticsWidget(null);
      renderVoicePlaylist(null);
      syncStarredFilterUI(null);
      updateJumpLatestVisibility();
      syncMobileAppChrome();
      return;
    }
    const wasHeaderHidden = chatHeader.hidden;
    const chatChanged = lastRenderedHeaderChatId !== chat.id;
    lastRenderedHeaderChatId = chat.id;
    emptyState.hidden = true;
    chatHeader.hidden = false;
    if (wasHeaderHidden || chatChanged) {
      triggerChatHeaderEntrance();
    }
    if (messagesStage) messagesStage.hidden = false;
    messagesEl.hidden = false;
    chatTitle.textContent = chat.name;
    renderChatHeaderMeta(chat);
    syncMobileAppChrome();
    requestAnimationFrame(syncChatHeaderMetrics);

    if (!paginationEnabled) {
      msgPageSize = "all";
    }

    meSelect.innerHTML = `<option value="">(All Left)</option>` + chat.senders.map((s) => `<option value="${escapeHtml(s)}"${s === chat.me ? " selected" : ""}>${escapeHtml(s)}</option>`).join("");
    meSelect.onchange = () => {
      chat.me = meSelect.value;
      if (!chat.isDemo && !chat.isCompareDemo) vaultSaveChat(chat);
      renderMessages(chat, { preserveScroll: true, scrollTop: messagesEl.scrollTop });
    };

    if (senderFilterSelect) {
      const prevSender = senderFilterSelect.value;
      senderFilterSelect.innerHTML = `<option value="">All Senders</option>` + chat.senders.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join("");
      senderFilterSelect.value = chat.senders.includes(prevSender) ? prevSender : "";
    }
    populateDateFilterOptions(chat);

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

  function hasMoreStreamSearchBatches() {
    return Boolean(
      !paginationEnabled &&
      streamState.chatId === activeId &&
      (streamState.startIdx > 0 || streamState.endIdx < streamState.matched.length)
    );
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
    const moreSuffix = hasMoreStreamSearchBatches() ? "+" : "";
    if (searchMatchCount) searchMatchCount.textContent = `${searchMatchIdx + 1} / ${total}${moreSuffix}`;
    const canStep = total > 1 || hasMoreStreamSearchBatches();
    if (searchPrevBtn) searchPrevBtn.disabled = !canStep;
    if (searchNextBtn) searchNextBtn.disabled = !canStep;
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
    const activeChat = chats.find((c) => c.id === activeId);
    if (!searchMatchNodes.length) {
      if (activeChat && paginationEnabled && msgPageSize !== "all" && lastRenderedTotalPages > 1) {
        const nextPage = delta >= 0
          ? (currentMsgPage >= lastRenderedTotalPages ? 1 : currentMsgPage + 1)
          : (currentMsgPage <= 1 ? lastRenderedTotalPages : currentMsgPage - 1);
        renderMessages(activeChat, { targetPage: nextPage });
        if (searchMatchNodes.length) {
          activateSearchMatch(delta >= 0 ? 0 : searchMatchNodes.length - 1, true);
        }
      }
      return;
    }
    let nextIdx = searchMatchIdx + delta;
    if (activeChat && paginationEnabled && msgPageSize !== "all" && lastRenderedTotalPages > 1 && (nextIdx >= searchMatchNodes.length || nextIdx < 0)) {
      const targetPage = nextIdx >= searchMatchNodes.length
        ? (currentMsgPage >= lastRenderedTotalPages ? 1 : currentMsgPage + 1)
        : (currentMsgPage <= 1 ? lastRenderedTotalPages : currentMsgPage - 1);
      renderMessages(activeChat, { targetPage });
      if (searchMatchNodes.length) {
        activateSearchMatch(nextIdx >= 0 ? 0 : searchMatchNodes.length - 1, true);
      }
      return;
    }
    if (activeChat && !paginationEnabled && streamState.chatId === activeChat.id && streamState.matched.length > (streamState.endIdx - streamState.startIdx)) {
      if (nextIdx >= searchMatchNodes.length && streamState.endIdx < streamState.matched.length) {
        const prevLen = searchMatchNodes.length;
        loadNewerStreamBatch(false);
        nextIdx = Math.min(searchMatchNodes.length - 1, prevLen);
      } else if (nextIdx < 0 && streamState.startIdx > 0) {
        const prevLen = searchMatchNodes.length;
        loadEarlierStreamBatch(false);
        const prependedCount = Math.max(0, searchMatchNodes.length - prevLen);
        nextIdx = prependedCount > 0 ? prependedCount - 1 : 0;
      }
    }
    activateSearchMatch(nextIdx, true);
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
        pauseInlineMedia(aud);
        stopGalleryPreviewAudio();
        if (!playlistAudio.paused) playlistAudio.pause();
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

  function updatePaginationBar(totalFiltered, totalPages, pageSizeNum) {
    if (!chatPaginationBar) return;
    if (!activeId || !paginationEnabled) {
      chatPaginationBar.hidden = true;
      return;
    }
    chatPaginationBar.hidden = false;
    if (pageSizeSelect && pageSizeSelect.value !== msgPageSize) {
      pageSizeSelect.value = msgPageSize;
    }
    const isPaged = pageSizeNum > 0;
    if (pageStatusLabel) {
      pageStatusLabel.textContent = isPaged
        ? `Page ${formatNum(currentMsgPage)} of ${formatNum(totalPages)}`
        : `${formatNum(totalFiltered)} messages`;
    }
    if (pagePrevBtn) pagePrevBtn.disabled = !isPaged || currentMsgPage <= 1;
    if (pageNextBtn) pageNextBtn.disabled = !isPaged || currentMsgPage >= totalPages;
    if (pageJumpForm) {
      pageJumpForm.hidden = !isPaged || totalPages <= 1;
    }
    if (pageJumpInput) {
      pageJumpInput.max = String(totalPages);
      pageJumpInput.value = String(currentMsgPage);
    }
  }

  function createDateDividerNode(chat, dateStr) {
    const dp = document.createElement("div");
    dp.className = "date-pill clickable";
    dp.dataset.date = dateStr;
    dp.textContent = dateStr;
    dp.title = "Click to jump to any date in this chat";
    dp.setAttribute("role", "button");
    dp.setAttribute("tabindex", "0");
    dp.onclick = (e) => {
      e.stopPropagation();
      openDateJumper(chat, dateStr, dp);
    };
    dp.onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openDateJumper(chat, dateStr, dp);
      }
    };
    return dp;
  }

  function buildMessageChunkFragment(chat, slice, q, initialLastDate = "") {
    let lastDate = initialLastDate;
    let firstDate = "";
    let renderedAny = 0;
    const frag = document.createDocumentFragment();

    for (const { m, attName } of slice) {
      if (!firstDate && m.date) firstDate = m.date;
      if (m.date !== lastDate) {
        lastDate = m.date;
        frag.appendChild(createDateDividerNode(chat, m.date));
      }
      if (m.system) {
        renderedAny++;
        const sp = document.createElement("div");
        sp.className = "sys-pill";
        sp.textContent = m.body;
        frag.appendChild(sp);
        continue;
      }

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
      const omittedInfo = !attName ? detectOmittedMediaInfo(m.body) : null;
      let cleanText = attName ? stripAttachmentMeta(m.body) : m.body;
      let mediaMenuHost = null;

      if (media) {
        if (media.mime.startsWith("image/")) {
          const box = document.createElement("div");
          box.className = "media-box";
          const img = document.createElement("img");
          img.src = media.url;
          img.alt = media.name;
          img.loading = "lazy";
          img.decoding = "async";
          img.referrerPolicy = "no-referrer";
          img.addEventListener("load", () => {
            if (autoScrollEnabled && isPinnedToBottom) scrollToLatest(false);
            else updateJumpLatestVisibility();
          });
          img.onerror = () => {
            const card = document.createElement("div");
            card.className = "media-unavailable-card";
            card.innerHTML = `<span class="media-unavailable-icon" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg></span><span class="media-unavailable-info"><strong>${escapeHtml(media.name)}</strong><span>Preview unsupported in browser (${formatBytes(media.size)})</span></span><a class="doc-btn doc-btn-circle" href="${escapeHtml(media.url)}" download="${escapeHtml(media.name)}" title="Download ${escapeHtml(media.name)}" aria-label="Download ${escapeHtml(media.name)}"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg></a>`;
            img.replaceWith(card);
          };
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
      } else if (attName) {
        const guessed = guessMime(attName);
        if (!guessed.startsWith("image/") && !guessed.startsWith("video/") && !guessed.startsWith("audio/")) {
          bubble.appendChild(renderWhatsAppDocCard({ name: attName, mime: guessed, size: 0, url: null }));
        } else {
          const kind = guessed.startsWith("image/") ? "image" : guessed.startsWith("video/") ? "video" : "audio";
          bubble.appendChild(buildMediaUnavailableCard(kind, "Media unavailable", `${attName} · Not in archive`));
        }
      } else if (omittedInfo) {
        bubble.appendChild(buildMediaUnavailableCard(omittedInfo.kind, omittedInfo.title, omittedInfo.sub));
        cleanText = cleanInvisibleChars(cleanText).replace(omittedInfo.regex, "").trim();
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
      let lpFeedbackTimer = null;
      let lpStartX = 0;
      let lpStartY = 0;
      let lpSuppressContextMenuUntil = 0;
      const cancelLongPress = () => {
        if (lpFeedbackTimer) {
          clearTimeout(lpFeedbackTimer);
          lpFeedbackTimer = null;
        }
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
        lpFeedbackTimer = setTimeout(() => {
          lpFeedbackTimer = null;
          bubble.classList.add("pressing");
        }, 110);
        lpTimer = setTimeout(() => {
          lpTimer = null;
          lpSuppressContextMenuUntil = Date.now() + 650;
          bubble.classList.remove("pressing");
          try { if (navigator.vibrate) navigator.vibrate(10); } catch {}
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
      if (m.edited) {
        const editedBadge = document.createElement("span");
        editedBadge.className = "msg-edited-tag";
        editedBadge.title = "This message was edited";
        editedBadge.textContent = "Edited";
        timeMeta.appendChild(editedBadge);
      }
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

    return { frag, renderedAny, firstDate, lastDate };
  }

  function createStreamWindowBanner(direction, remainingCount, onActivate) {
    const wrap = document.createElement("div");
    wrap.className = "stream-window-banner";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "stream-window-btn";
    const step = Math.min(STREAM_BATCH_SIZE, remainingCount);
    const label = direction === "earlier" ? `Load ${formatNum(step)} earlier messages` : `Load ${formatNum(step)} newer messages`;
    btn.innerHTML = `<span>${label}</span><span class="stream-window-sub">(${formatNum(remainingCount)} more)</span>`;
    btn.onclick = onActivate;
    wrap.appendChild(btn);
    return wrap;
  }

  function refreshStreamBanners(chat) {
    if (streamState.topBanner) {
      streamState.topBanner.remove();
      streamState.topBanner = null;
    }
    if (streamState.bottomBanner) {
      streamState.bottomBanner.remove();
      streamState.bottomBanner = null;
    }
    if (!chat || paginationEnabled || streamState.chatId !== chat.id) return;
    if (streamState.startIdx > 0) {
      const banner = createStreamWindowBanner("earlier", streamState.startIdx, () => loadEarlierStreamBatch(true));
      messagesEl.prepend(banner);
      streamState.topBanner = banner;
    }
    if (streamState.endIdx < streamState.matched.length) {
      const remaining = streamState.matched.length - streamState.endIdx;
      const banner = createStreamWindowBanner("newer", remaining, () => loadNewerStreamBatch(true));
      messagesEl.appendChild(banner);
      streamState.bottomBanner = banner;
    }
  }

  function loadEarlierStreamBatch(preserveScroll = true) {
    if (paginationEnabled || streamState.loading || streamState.startIdx <= 0) return false;
    const chat = chats.find((c) => c.id === streamState.chatId && c.id === activeId);
    if (!chat) return false;
    streamState.loading = true;
    const prevScrollHeight = messagesEl.scrollHeight;
    const prevScrollTop = messagesEl.scrollTop;
    const nextStart = Math.max(0, streamState.startIdx - STREAM_BATCH_SIZE);
    const slice = streamState.matched.slice(nextStart, streamState.startIdx);
    const built = buildMessageChunkFragment(chat, slice, streamState.q, "");
    const firstExistingPill = messagesEl.querySelector(".date-pill");
    if (firstExistingPill && built.lastDate && firstExistingPill.dataset.date === built.lastDate) {
      firstExistingPill.remove();
    }
    if (streamState.topBanner) {
      streamState.topBanner.after(built.frag);
    } else {
      messagesEl.prepend(built.frag);
    }
    streamState.startIdx = nextStart;
    refreshStreamBanners(chat);
    refreshSearchMatches(streamState.q);
    if (preserveScroll) {
      messagesEl.scrollTop = prevScrollTop + (messagesEl.scrollHeight - prevScrollHeight);
    }
    streamState.loading = false;
    updateJumpLatestVisibility();
    return true;
  }

  function loadNewerStreamBatch(preserveScroll = true) {
    if (paginationEnabled || streamState.loading || streamState.endIdx >= streamState.matched.length) return false;
    const chat = chats.find((c) => c.id === streamState.chatId && c.id === activeId);
    if (!chat) return false;
    streamState.loading = true;
    const prevScrollTop = messagesEl.scrollTop;
    const nextEnd = Math.min(streamState.matched.length, streamState.endIdx + STREAM_BATCH_SIZE);
    const slice = streamState.matched.slice(streamState.endIdx, nextEnd);
    const lastExistingItem = streamState.matched[streamState.endIdx - 1];
    const prevDate = lastExistingItem && lastExistingItem.m ? lastExistingItem.m.date : "";
    const built = buildMessageChunkFragment(chat, slice, streamState.q, prevDate);
    if (streamState.bottomBanner) {
      streamState.bottomBanner.before(built.frag);
    } else {
      messagesEl.appendChild(built.frag);
    }
    streamState.endIdx = nextEnd;
    refreshStreamBanners(chat);
    refreshSearchMatches(streamState.q);
    if (preserveScroll) {
      messagesEl.scrollTop = prevScrollTop;
    }
    streamState.loading = false;
    updateJumpLatestVisibility();
    return true;
  }

  function handleStreamScrollLoad() {
    if (paginationEnabled || streamState.loading || !activeId || messagesEl.hidden) return;
    if (streamState.chatId !== activeId) return;
    if (streamState.startIdx > 0 && messagesEl.scrollTop <= 140) {
      loadEarlierStreamBatch(true);
    } else if (streamState.endIdx < streamState.matched.length) {
      const distBottom = messagesEl.scrollHeight - messagesEl.scrollTop - messagesEl.clientHeight;
      if (distBottom <= 140) {
        loadNewerStreamBatch(true);
      }
    }
  }

  function renderMessages(chat, opts = {}) {
    closeDateJumper();
    closeReactionPicker();
    closeMessageMenu();
    syncStarredFilterUI(chat);
    ensureChatIsoDates(chat);
    const q = searchInput.value.trim().toLowerCase();
    const filter = filterSelect.value;
    const senderFilter = senderFilterSelect ? senderFilterSelect.value : "";
    const df = getActiveDateFilter();
    syncDateFilterBadge();
    syncSearchClearBtn();
    syncMobileFilterDot();
    const isFiltered = Boolean(q || filter !== "all" || senderFilter || df.activeCount > 0);
    hideFloatingScrollDate(true);
    pauseInlineMedia(null);
    messagesEl.innerHTML = "";
    streamState.topBanner = null;
    streamState.bottomBanner = null;

    const matched = [];
    let totalUserMsgs = 0;
    for (const m of chat.messages) {
      if (!messageMatchesDateFilter(m, df)) continue;
      const attName = extractAttachmentName(m.body);
      const hasOmittedMedia = !attName && Boolean(detectOmittedMediaCategory(m.body) || detectOmittedMediaInfo(m.body));
      if (senderFilter && (m.system || m.sender !== senderFilter)) continue;
      if (filter === "media" && !attName && !hasOmittedMedia) continue;
      if (filter === "links" && !/https?:\/\//i.test(m.body)) continue;
      if (filter === "reactions" && (!m.reactions || m.reactions.length === 0)) continue;
      if (filter === "starred" && !m.starred) continue;
      if (q && !m.body.toLowerCase().includes(q) && !(m.sender || "").toLowerCase().includes(q)) continue;
      matched.push({ m, attName });
      if (!m.system) totalUserMsgs++;
    }

    let pageSlice = matched;
    if (paginationEnabled) {
      const pageSizeNum = msgPageSize === "all" ? 0 : Math.max(10, Number(msgPageSize) || 100);
      const totalPages = pageSizeNum > 0 ? Math.max(1, Math.ceil(matched.length / pageSizeNum)) : 1;
      lastRenderedTotalPages = totalPages;

      if (pageSizeNum > 0) {
        if (opts.jumpToMsgId) {
          const idx = matched.findIndex((item) => item.m.id === opts.jumpToMsgId);
          if (idx >= 0) currentMsgPage = Math.floor(idx / pageSizeNum) + 1;
        } else if (opts.jumpToDate) {
          const idx = matched.findIndex((item) => item.m.date === opts.jumpToDate);
          if (idx >= 0) currentMsgPage = Math.floor(idx / pageSizeNum) + 1;
        } else if (typeof opts.targetPage === "number") {
          currentMsgPage = opts.targetPage;
        } else if (opts.isNewLoad && autoScrollEnabled) {
          currentMsgPage = totalPages;
        } else if (opts.resetPage) {
          currentMsgPage = 1;
        }
        currentMsgPage = Math.max(1, Math.min(totalPages, currentMsgPage));
      } else {
        currentMsgPage = 1;
      }

      pageSlice = pageSizeNum > 0
        ? matched.slice((currentMsgPage - 1) * pageSizeNum, currentMsgPage * pageSizeNum)
        : matched;

      streamState.chatId = chat.id;
      streamState.q = q;
      streamState.matched = matched;
      streamState.startIdx = 0;
      streamState.endIdx = matched.length;
      updatePaginationBar(totalUserMsgs, totalPages, pageSizeNum);
    } else {
      currentMsgPage = 1;
      lastRenderedTotalPages = 1;
      updatePaginationBar(totalUserMsgs, 1, 0);

      let startIdx = 0;
      let endIdx = matched.length;
      if (matched.length > STREAM_BATCH_SIZE && !(q && matched.length <= 800)) {
        if (opts.jumpToMsgId) {
          const idx = matched.findIndex((item) => item.m.id === opts.jumpToMsgId);
          if (idx >= 0) {
            startIdx = Math.max(0, idx - 100);
            endIdx = Math.min(matched.length, startIdx + STREAM_BATCH_SIZE);
          }
        } else if (opts.jumpToDate) {
          const idx = matched.findIndex((item) => item.m.date === opts.jumpToDate);
          if (idx >= 0) {
            startIdx = Math.max(0, idx - 40);
            endIdx = Math.min(matched.length, startIdx + STREAM_BATCH_SIZE);
          }
        } else if (isFiltered || (!autoScrollEnabled && !opts.forceScrollBottom)) {
          startIdx = 0;
          endIdx = Math.min(matched.length, STREAM_BATCH_SIZE);
        } else {
          endIdx = matched.length;
          startIdx = Math.max(0, endIdx - STREAM_BATCH_SIZE);
        }
      }
      streamState.chatId = chat.id;
      streamState.q = q;
      streamState.matched = matched;
      streamState.startIdx = startIdx;
      streamState.endIdx = endIdx;
      pageSlice = matched.slice(startIdx, endIdx);
    }

    const built = buildMessageChunkFragment(chat, pageSlice, q, "");
    const renderedAny = built.renderedAny;

    updateChatSubtitle(chat, totalUserMsgs, isFiltered);

    if (renderedAny === 0 && isFiltered) {
      const emptyBox = document.createElement("div");
      emptyBox.className = "filter-empty-state";
      const filterDescParts = [];
      if (senderFilter) filterDescParts.push(`Sender: ${senderFilter}`);
      if (df.monthVal) filterDescParts.push(`Period: ${df.monthVal}`);
      if (df.startDate || df.endDate) filterDescParts.push(`Dates: ${df.startDate || "…"} → ${df.endDate || "…"}`);
      if (filter !== "all") filterDescParts.push(`Filter: ${filterSelect.options[filterSelect.selectedIndex].text}`);
      if (q) filterDescParts.push(`Search: "${searchInput.value.trim()}"`);
      emptyBox.innerHTML = `
        <p>${filter === "starred" && !q && !senderFilter && df.activeCount === 0 ? "No starred messages yet." : "No messages match your current filter."}</p>
        <span>${filter === "starred" && !q && !senderFilter && df.activeCount === 0 ? "Open any message's dropdown menu (⌄) or long-press on mobile and select Star message." : escapeHtml(filterDescParts.join(" · "))}</span>
        <button class="btn btn-ghost btn-sm" type="button">Reset filters</button>
      `;
      emptyBox.querySelector("button").onclick = () => {
        resetAllChatFilters();
        renderMessages(chat);
      };
      messagesEl.appendChild(emptyBox);
      refreshSearchMatches(q);
      updateJumpLatestVisibility();
      return;
    }

    messagesEl.appendChild(built.frag);
    refreshStreamBanners(chat);
    refreshSearchMatches(q);
    if (opts.preserveScroll && typeof opts.scrollTop === "number") {
      messagesEl.scrollTop = opts.scrollTop;
      updateJumpLatestVisibility();
    } else if (opts.jumpToMsgId || opts.jumpToDate) {
      updateJumpLatestVisibility();
    } else if (typeof opts.targetPage === "number" || opts.resetPage) {
      messagesEl.scrollTop = 0;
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
        if (opts.isNewLoad && overflows && !chat.unreadCount && totalUserMsgs > 0) {
          chat.unreadCount = totalUserMsgs;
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
    if (!row) {
      const hasFilters = Boolean(searchInput.value.trim() || filterSelect.value !== "all" || (senderFilterSelect && senderFilterSelect.value) || getActiveDateFilter().activeCount > 0);
      if (hasFilters) {
        resetAllChatFilters();
      }
      renderMessages(chat, { jumpToMsgId: msgId });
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
    const gq = gallerySearchInput ? gallerySearchInput.value.trim().toLowerCase() : "";

    let list = galleryAllItems.filter((item) => {
      if (galleryFilter === "all") {
        // Like WhatsApp's "All media", All tab focuses on files (Photos, Videos, Docs, Voice); Links has its dedicated tab
        if (item.type === "link") return false;
      } else if (item.type !== galleryFilter) {
        return false;
      }
      if (sender && item.sender !== sender) return false;
      if (ext && item.ext !== ext) return false;
      if (gq) {
        const hay = `${item.name || ""} ${item.sender || ""} ${item.caption || ""} ${item.url || ""} ${item.domain || ""} ${item.date || ""}`.toLowerCase();
        if (!hay.includes(gq)) return false;
      }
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
          <span>Try switching tabs, clearing the search or extension filter, or selecting All Senders.</span>
          <button type="button" class="btn btn-ghost btn-sm" id="galleryResetFilterBtn" style="margin-top:8px;">Reset gallery filters</button>
        </div>
      `;
      const resetGalleryBtn = $("galleryResetFilterBtn");
      if (resetGalleryBtn) {
        resetGalleryBtn.onclick = () => {
          galleryFilter = "all";
          if (gallerySearchInput) gallerySearchInput.value = "";
          if (gallerySenderSelect) gallerySenderSelect.value = "";
          if (galleryExtSelect) galleryExtSelect.value = "";
          filterGalleryItems();
          updateGalleryFilterButtons();
          renderGalleryGrid();
        };
      }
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
                openDocPreviewModal(item);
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
        tImg.decoding = "async";
        tImg.referrerPolicy = "no-referrer";
        tImg.onerror = () => {
          const fb = document.createElement("span");
          fb.className = "filmstrip-fallback";
          fb.textContent = "IMG";
          tImg.replaceWith(fb);
        };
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
    closeGuideModal();
    closeStatsModal();
    closeWordCloudModal();
    closeCompareModal();
    closeStarredExportModal();
    closeExportBackupModal();

    galleryOpenedFromChat = Boolean(opts.fromChat);
    galleryFilter = opts.initialTab || "all";
    if (gallerySearchInput) gallerySearchInput.value = "";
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
    const abortCtrl = new AbortController();
    if (voiceDownloadAllBtn) voiceDownloadAllBtn.disabled = true;
    if (galleryVoiceZipBtn) galleryVoiceZipBtn.disabled = true;
    if (voiceDownloadAllLabel) voiceDownloadAllLabel.textContent = "Zipping 0%…";
    if (galleryVoiceZipLabel) galleryVoiceZipLabel.textContent = "Zipping 0%…";

    showWorkProgress({
      title: opusOnly ? "Packing OPUS Voice ZIP" : "Packing Voice Notes ZIP",
      subtitle: `${chat.name} · ${formatNum(voiceTracks.length)} audio clips`,
      stage: "Collecting voice notes…",
      percent: 6,
      onCancel: () => abortCtrl.abort()
    });

    try {
      await yieldToUi();
      throwIfWorkAborted(abortCtrl.signal, "Voice notes export cancelled.");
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
            signal: abortCtrl.signal,
            onProgress: ({ percent }) => {
              const p = Math.min(99, Math.max(0, percent || 0));
              const txt = `Zipping ${p}%…`;
              if (voiceDownloadAllLabel) voiceDownloadAllLabel.textContent = txt;
              if (galleryVoiceZipLabel) galleryVoiceZipLabel.textContent = txt;
              updateWorkProgress({
                percent: Math.max(8, p),
                stage: `Packing voice notes (${p}%)…`
              });
            }
          }
        );
        await completeWorkProgress("Voice notes ZIP saved", formatBytes(result.sizeBytes));
        const opusNote = result.opusCount > 0 ? `, ${result.opusCount} OPUS` : "";
        showToast(
          `Bundled ${result.fileName} (${result.trackCount} ${result.trackCount === 1 ? "voice note" : "voice notes"}${opusNote} · ${formatBytes(result.sizeBytes)})`,
          "success"
        );
      } else {
        const entries = [];
        for (let i = 0; i < voiceTracks.length; i++) {
          throwIfWorkAborted(abortCtrl.signal, "Voice notes export cancelled.");
          const track = voiceTracks[i];
          const res = await fetch(track.url);
          const bytes = new Uint8Array(await res.arrayBuffer());
          throwIfWorkAborted(abortCtrl.signal, "Voice notes export cancelled.");
          entries.push({ name: track.name, bytes });
          updateWorkProgress({
            percent: 10 + Math.round(((i + 1) / voiceTracks.length) * 80),
            stage: `Collecting clip ${i + 1} of ${voiceTracks.length}…`
          });
        }
        throwIfWorkAborted(abortCtrl.signal, "Voice notes export cancelled.");
        const zipBlob = buildStoreZip(entries);
        throwIfWorkAborted(abortCtrl.signal, "Voice notes export cancelled.");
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
        await completeWorkProgress("Voice notes ZIP saved", formatBytes(zipBlob.size));
        showToast(`Downloaded ${fileName} (${entries.length} voice notes)`, "success");
      }
    } catch (err) {
      if (isAbortError(err)) {
        showToast("Voice notes export cancelled", "info");
      } else {
        showToast(`Voice notes ZIP failed: ${err.message || "Unexpected error"}`, "error");
      }
    } finally {
      hideWorkProgress();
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
  function openDocPreviewModal(media) {
    if (!media || !media.url) return;
    const safeName = escapeHtml(media.name || "Document");
    const safeUrl = escapeHtml(media.url);
    const sizeText = media.size ? formatBytes(media.size) : "Local file";
    openModal(`
      <div class="modal-doc-shell">
        <div class="modal-doc-bar">
          <div class="modal-doc-info">
            <strong title="${safeName}">${safeName}</strong>
            <span>${escapeHtml(sizeText)} · Local offline preview</span>
          </div>
          <div class="modal-doc-actions">
            <a class="btn btn-primary btn-sm" href="${safeUrl}" download="${safeName}">Download</a>
          </div>
        </div>
        <iframe src="${safeUrl}" title="${safeName}"></iframe>
      </div>
    `);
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
  if (sidebarFullExportBtn) {
    sidebarFullExportBtn.onclick = () => openExportBackupModal();
  }
  if (sidebarStatsToggleBtn) {
    sidebarStatsToggleBtn.onclick = () => {
      sidebarOverviewCollapsed = !sidebarOverviewCollapsed;
      safeSetStorage("wa_sidebar_overview_collapsed", sidebarOverviewCollapsed ? "1" : "0");
      applySidebarOverviewCollapseState();
    };
  }

  function setGuideModalTab(tabKey) {
    if (!guideModal) return;
    const target = tabKey || "export";
    guideModal.querySelectorAll("[data-guide-tab]").forEach((btn) => {
      const isMatch = btn.getAttribute("data-guide-tab") === target;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-selected", String(isMatch));
    });
    guideModal.querySelectorAll("[data-guide-panel]").forEach((panel) => {
      panel.hidden = panel.getAttribute("data-guide-panel") !== target;
    });
  }

  function openGuideModal(initialTab = "export") {
    if (!guideModal) return;
    closeDateJumper();
    closeReactionPicker();
    closeMessageMenu();
    closeTagPicker();
    closeMobileHeaderPanels();
    closeShortcutsModal();
    closeStatsModal();
    closeWordCloudModal();
    closeGalleryModal();
    closeCompareModal();
    closeStarredExportModal();
    closeExportBackupModal();
    setMobileSidebarOpen(false);
    setGuideModalTab(initialTab);
    guideModal.classList.add("open");
    syncBodyScrollLock();
    if (guideModalClose) guideModalClose.focus();
  }

  function closeGuideModal() {
    if (!guideModal) return;
    guideModal.classList.remove("open");
    syncBodyScrollLock();
  }

  if (guideModal) {
    guideModal.querySelectorAll("[data-guide-tab]").forEach((btn) => {
      btn.onclick = () => setGuideModalTab(btn.getAttribute("data-guide-tab") || "export");
    });
    guideModal.onclick = (e) => { if (e.target === guideModal) closeGuideModal(); };
  }
  if (guideModalClose) guideModalClose.onclick = closeGuideModal;
  if (guideTopBtn) guideTopBtn.onclick = () => openGuideModal("export");
  if (mobileSidebarGuideBtn) mobileSidebarGuideBtn.onclick = () => openGuideModal("export");
  if (emptyGuideBtn) emptyGuideBtn.onclick = () => openGuideModal("export");
  if (emptyOpenGuideLink) emptyOpenGuideLink.onclick = () => openGuideModal("export");
  if (footerGuideBtn) footerGuideBtn.onclick = () => openGuideModal("faq");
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
  if (gallerySearchInput) gallerySearchInput.oninput = renderGalleryGrid;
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

    // Native mobile swipe left/right between photos & videos (when unzoomed) + double-tap zoom
    let lbTouchStartX = 0;
    let lbTouchStartY = 0;
    let lbTouchActive = false;
    let lbLastTapAt = 0;
    lightboxStage.addEventListener("touchstart", (e) => {
      if (e.touches.length !== 1) {
        lbTouchActive = false;
        return;
      }
      lbTouchStartX = e.touches[0].clientX;
      lbTouchStartY = e.touches[0].clientY;
      lbTouchActive = true;
    }, { passive: true });
    lightboxStage.addEventListener("touchend", (e) => {
      if (!lbTouchActive || !e.changedTouches || !e.changedTouches.length) return;
      lbTouchActive = false;
      const dx = e.changedTouches[0].clientX - lbTouchStartX;
      const dy = e.changedTouches[0].clientY - lbTouchStartY;
      if (lbZoom <= 1 && Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        const nextIdx = galleryLightboxIdx + (dx < 0 ? 1 : -1);
        if (nextIdx >= 0 && nextIdx < galleryVisualItems.length) {
          showGalleryLightbox(nextIdx);
        }
        return;
      }
      if (Math.abs(dx) < 12 && Math.abs(dy) < 12 && !(e.target && e.target.closest("button"))) {
        const item = galleryVisualItems[galleryLightboxIdx];
        if (item && item.type === "photo") {
          const now = Date.now();
          if (now - lbLastTapAt < 280) {
            lbLastTapAt = 0;
            setLightboxZoom(lbZoom > 1 ? 1 : 2);
          } else {
            lbLastTapAt = now;
          }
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
    const minTop = getFloatingMinTop();
    let top = rect.bottom + 6;
    if (top + pRect.height > window.innerHeight - 12) {
      top = Math.max(minTop, rect.top - pRect.height - 6);
    }
    top = Math.max(minTop, Math.min(window.innerHeight - pRect.height - 12, top));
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
    closeGuideModal();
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
      docx: "Download .docx",
      html: "Download .html",
      plain: "Download .txt",
      markdown: "Download .md",
      csv: "Download .csv",
      json: "Download .json",
      "json-markdown": "Download .zip"
    };
    starredDownloadPresetBtn.textContent = labels[starredPresetSelect.value] || "Download";
  }

  function buildStarredJsonContent(chat, items) {
    const payload = {
      schemaVersion: "1.0",
      generator: "WhatsApp Chat Viewer (Offline Client-Side)",
      chatName: chat ? chat.name : "WhatsApp Chat",
      exportedAt: new Date().toISOString(),
      totalStarred: items.length,
      messages: items.map((item, idx) => ({
        index: idx + 1,
        date: item.date || "",
        time: item.time || "",
        sender: item.sender || "",
        text: item.text || "",
        attachmentName: item.attachmentName || null,
        attachmentSize: item.attachmentSize || null,
        reactions: Array.isArray(item.reactions) ? item.reactions : []
      }))
    };
    return JSON.stringify(payload, null, 2) + "\n";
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

  async function downloadStarredSummary(format) {
    const chat = chats.find((c) => c.id === activeId);
    if (!chat) return;
    const items = collectStarredItems(chat);
    if (!items.length) {
      showToast("No starred messages to export.", "error");
      return;
    }
    try {
      const slug = safeSlug(chat.name);
      if (format === "json-markdown") {
        if (!window.ChatReportExporter || !window.ChatReportExporter.exportFilesAsZip || !window.ChatReportExporter.formatStarredSummary) {
          showToast("Bundle exporter is still loading. Please try again.", "error");
          return;
        }
        const abortCtrl = new AbortController();
        showWorkProgress({
          title: "Exporting Starred Bundle ZIP",
          subtitle: `${chat.name} · ${formatNum(items.length)} starred messages`,
          stage: "Packing JSON + Markdown ZIP…",
          indeterminate: true,
          onCancel: () => abortCtrl.abort()
        });
        await yieldToUi();
        throwIfWorkAborted(abortCtrl.signal, "Starred ZIP export cancelled.");
        const mdContent = window.ChatReportExporter.formatStarredSummary({ name: chat.name }, items, "md");
        const jsonContent = buildStarredJsonContent(chat, items);
        const res = await window.ChatReportExporter.exportFilesAsZip(
          [
            { name: `${slug}-starred-summary.md`, content: mdContent },
            { name: `${slug}-starred-summary.json`, content: jsonContent }
          ],
          `${slug}-starred-json-markdown.zip`,
          { signal: abortCtrl.signal }
        );
        await completeWorkProgress("Starred ZIP saved", formatBytes(res.sizeBytes));
        showToast(`Exported ${res.fileName} (${formatNum(items.length)} starred · ${formatBytes(res.sizeBytes)})`, "success");
        return;
      }

      let content = "";
      let ext = "txt";
      let mime = "text/plain;charset=utf-8";
      if (format === "json") {
        content = buildStarredJsonContent(chat, items);
        ext = "json";
        mime = "application/json;charset=utf-8";
      } else if (format === "csv") {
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
      if (isAbortError(err)) {
        showToast("Starred export cancelled", "info");
      } else {
        showToast(`Export failed: ${err.message || "Unexpected error"}`, "error");
      }
    } finally {
      hideWorkProgress();
    }
  }

  function downloadStarredPreset() {
    const preset = starredPresetSelect ? starredPresetSelect.value : "pdf";
    if (preset === "pdf") {
      exportStarredAsPdf();
      return;
    }
    if (preset === "docx") {
      exportStarredAsDocx();
      return;
    }
    if (preset === "html") {
      exportStarredAsHtml();
      return;
    }
    downloadStarredSummary(preset);
  }

  async function exportStarredAsHtml() {
    const chat = chats.find((c) => c.id === activeId);
    if (!chat) return;
    const starredMsgs = (chat.messages || []).filter((m) => !m.system && m.starred);
    if (!starredMsgs.length) {
      showToast("Star at least one message before exporting HTML.", "error");
      return;
    }
    if (!window.ChatReportExporter || !window.ChatReportExporter.exportChatHtml) {
      showToast("HTML exporter is still loading. Please try again.", "error");
      return;
    }
    const abortCtrl = new AbortController();
    const btn = starredDownloadPresetBtn;
    const prevText = btn ? btn.textContent : "";
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Building HTML…";
    }
    showWorkProgress({
      title: "Exporting Starred HTML",
      subtitle: `${chat.name} · ${formatNum(starredMsgs.length)} starred`,
      stage: "Preparing starred messages & media…",
      percent: 8,
      onCancel: () => abortCtrl.abort()
    });
    try {
      await yieldToUi();
      throwIfWorkAborted(abortCtrl.signal, "Starred HTML export cancelled.");
      const prepared = await buildRichTranscriptItems(chat, starredMsgs, {
        mode: "html",
        signal: abortCtrl.signal,
        onProgress: (p) => {
          const pct = p && Number.isFinite(p.percent) ? p.percent : 0;
          updateWorkProgress({
            percent: 8 + Math.round(pct * 0.68),
            stage: p && p.total > 0 ? `Embedding media (${p.processed}/${p.total})…` : "Formatting starred HTML…"
          });
        }
      });
      throwIfWorkAborted(abortCtrl.signal, "Starred HTML export cancelled.");
      updateWorkProgress({ percent: 84, stage: "Saving standalone HTML…" });
      await yieldToUi();
      throwIfWorkAborted(abortCtrl.signal, "Starred HTML export cancelled.");
      const isDark = document.documentElement.dataset.theme !== "light";
      const res = window.ChatReportExporter.exportChatHtml(
        { name: chat.name, isDark },
        prepared.items,
        {
          isDark,
          scopeLabel: "Starred & Bookmarked Messages",
          scopeSuffix: "starred",
          signal: abortCtrl.signal
        }
      );
      await completeWorkProgress("Starred HTML saved", formatBytes(res.sizeBytes));
      showToast(`Downloaded ${res.fileName} (${res.itemCount} starred · ${formatBytes(res.sizeBytes)})`, "success");
    } catch (err) {
      if (isAbortError(err)) {
        showToast("Starred HTML export cancelled", "info");
      } else {
        showToast(`Starred HTML export failed: ${err.message || "Unexpected error"}`, "error");
      }
    } finally {
      hideWorkProgress();
      if (btn) {
        btn.disabled = false;
        btn.textContent = prevText;
      }
    }
  }

  async function exportStarredAsDocx() {
    const chat = chats.find((c) => c.id === activeId);
    if (!chat) return;
    const starredMsgs = (chat.messages || []).filter((m) => !m.system && m.starred);
    if (!starredMsgs.length) {
      showToast("Star at least one message before exporting Word.", "error");
      return;
    }
    if (!window.ChatReportExporter || !window.ChatReportExporter.exportChatDocx) {
      showToast("Word exporter is still loading. Please try again.", "error");
      return;
    }
    const abortCtrl = new AbortController();
    const btn = starredDownloadPresetBtn;
    const prevText = btn ? btn.textContent : "";
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Building Word…";
    }
    showWorkProgress({
      title: "Exporting Starred Word (.docx)",
      subtitle: `${chat.name} · ${formatNum(starredMsgs.length)} starred`,
      stage: "Preparing starred messages & photos…",
      percent: 6,
      onCancel: () => abortCtrl.abort()
    });
    try {
      await yieldToUi();
      throwIfWorkAborted(abortCtrl.signal, "Starred Word export cancelled.");
      const prepared = await buildRichTranscriptItems(chat, starredMsgs, {
        mode: "docx",
        signal: abortCtrl.signal,
        onProgress: (p) => {
          const pct = p && Number.isFinite(p.percent) ? p.percent : 0;
          updateWorkProgress({
            percent: 6 + Math.round(pct * 0.42),
            stage: p && p.total > 0 ? `Preparing media (${p.processed}/${p.total})…` : "Building transcript…"
          });
        }
      });
      throwIfWorkAborted(abortCtrl.signal, "Starred Word export cancelled.");
      const res = await window.ChatReportExporter.exportChatDocx(
        { name: chat.name },
        prepared.items,
        {
          mode: "starred",
          scopeLabel: "Starred & Bookmarked Messages",
          signal: abortCtrl.signal,
          onProgress: (p) => {
            if (p && Number.isFinite(p.percent)) {
              updateWorkProgress({
                percent: 48 + Math.round(p.percent * 0.5),
                stage: `Building Word (.docx) ${p.percent}%…`
              });
            }
          }
        }
      );
      await completeWorkProgress("Starred Word saved", formatBytes(res.sizeBytes));
      showToast(`Downloaded ${res.fileName} (${res.itemCount} starred · ${formatBytes(res.sizeBytes)})`, "success");
    } catch (err) {
      if (isAbortError(err)) {
        showToast("Starred Word export cancelled", "info");
      } else {
        showToast(`Starred Word export failed: ${err.message || "Unexpected error"}`, "error");
      }
    } finally {
      hideWorkProgress();
      if (btn) {
        btn.disabled = false;
        btn.textContent = prevText;
      }
    }
  }

  async function exportStarredAsPdf() {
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
    const abortCtrl = new AbortController();
    showWorkProgress({
      title: "Exporting Starred PDF",
      subtitle: `${chat.name} · ${formatNum(items.length)} starred`,
      stage: "Generating PDF digest…",
      percent: 35,
      onCancel: () => abortCtrl.abort()
    });
    try {
      await yieldToUi();
      throwIfWorkAborted(abortCtrl.signal, "Starred PDF export cancelled.");
      const res = await window.ChatReportExporter.exportStarredPdf({ name: chat.name }, items, {
        signal: abortCtrl.signal,
        onProgress: (p) => {
          updateWorkProgress({
            percent: p && Number.isFinite(p.percent) ? p.percent : 50,
            stage: p && p.total ? `Rendering ${formatNum(p.processed)} / ${formatNum(p.total)} starred messages…` : "Generating PDF digest…"
          });
        }
      });
      await completeWorkProgress("Starred PDF saved", `${res.pageCount} ${res.pageCount === 1 ? "page" : "pages"}`);
      showToast(`Downloaded ${res.fileName} (${res.itemCount} starred · ${res.pageCount} ${res.pageCount === 1 ? "page" : "pages"})`, "success");
    } catch (err) {
      if (isAbortError(err)) {
        showToast("Starred PDF export cancelled", "info");
      } else {
        showToast(`Starred PDF export failed: ${err.message || "Unexpected error"}`, "error");
      }
    } finally {
      hideWorkProgress();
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
    } else if (preset === "json") {
      text = buildStarredJsonContent(chat, items);
    } else if (preset === "json-markdown") {
      const mdPart = window.ChatReportExporter && window.ChatReportExporter.formatStarredSummary
        ? window.ChatReportExporter.formatStarredSummary({ name: chat.name }, items, "md")
        : "";
      text = `${mdPart}\n\n---\n\n${buildStarredJsonContent(chat, items)}`;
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
      "10/12/2026, 09:20 - Sofia: Morning design crew! Starting our mobile readability audit today.",
      "10/12/2026, 09:24 - Mateo: Checking contrast ratios for light mode message bubbles and timestamps.",
      "10/12/2026, 09:28 - Amara: I ran Lighthouse on the offline build — zero network calls during backup load!",
      "10/12/2026, 09:31 - You: Reacted 🔥 to \"zero network calls during backup load\"",
      "11/12/2026, 10:05 - Chloe: Shared updated icon set for PDF, Word, Excel, and ZIP document cards.",
      "11/12/2026, 10:09 - Mateo: Love the crimson PDF badge and navy Word icon. Feels just like WhatsApp Web.",
      "11/12/2026, 10:15 - Sofia: Tested zooming and rotating scanned receipt photos with mouse wheel + drag.",
      "11/12/2026, 10:22 - You: Added 0.75x to 2x speed controls right on each voice note bubble.",
      "11/12/2026, 10:25 - Amara: Reacted 👏 to \"0.75x to 2x speed controls\"",
      "12/12/2026, 11:40 - Mateo: Anyone tried comparing two team chats side by side yet?",
      "12/12/2026, 11:42 - Sofia: Yes! Seeing participant overlap and daily message volume side by side is huge.",
      "12/12/2026, 11:48 - Chloe: Also love exporting only starred messages into a clean PDF summary for stakeholders.",
      "12/12/2026, 11:51 - You: Agreed — keeps review meetings focused on bookmarked decisions only.",
      "13/12/2026, 14:10 - Amara: Stress tested a 25,000-message chat archive — search stepping is instant.",
      "13/12/2026, 14:15 - Mateo: Reacted 👍 to \"search stepping is instant\"",
      "13/12/2026, 14:20 - Sofia: Verified keyboard shortcuts modal (?) and Escape layering across all dialogs.",
      "14/12/2026, 16:00 - Chloe: Final polish pass complete across desktop and mobile breakpoints.",
      "14/12/2026, 16:05 - You: Shipping v2.0 globally — thanks everyone!",
      "14/12/2026, 16:07 - Sofia: Reacted ❤️ to \"Shipping v2.0 globally\"",
      "15/12/2026, 09:10 - Mateo: Post-launch check-in: zero console errors and blazing fast ZIP export!",
      "15/12/2026, 09:14 - Amara: Ready for the next milestone!"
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

    if (compareMergeBtn) {
      compareMergeBtn.disabled = !chatA || !chatB || chatA.id === chatB.id;
      compareMergeBtn.title = chatA && chatB && chatA.id !== chatB.id
        ? `Smart-merge "${chatB.name}" into "${chatA.name}" with automatic duplicate removal`
        : "Select two distinct chats to merge";
    }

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
    closeGuideModal();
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

  if (floatingScrollDate) {
    floatingScrollDate.onclick = (e) => {
      e.stopPropagation();
      const activeChat = chats.find((c) => c.id === activeId);
      if (activeChat) openDateJumper(activeChat, currentFloatingDate, floatingScrollDate);
    };
  }
  if (jumpLatestBtn) {
    jumpLatestBtn.onclick = () => scrollToLatest(true);
  }
  messagesEl.addEventListener("scroll", () => {
    updateJumpLatestVisibility();
    updateFloatingScrollDate();
    handleStreamScrollLoad();
  }, { passive: true });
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
  if (exportAnonymizeCheck) exportAnonymizeCheck.onchange = renderExportBackupPreview;
  if (exportMaskContactsCheck) exportMaskContactsCheck.onchange = renderExportBackupPreview;
  if (exportRedactTermsInput) {
    let redactDebounceTimer = null;
    exportRedactTermsInput.addEventListener("input", () => {
      if (redactDebounceTimer) clearTimeout(redactDebounceTimer);
      redactDebounceTimer = setTimeout(() => {
        redactDebounceTimer = null;
        renderExportBackupPreview();
      }, 110);
    });
  }
  if (exportEncryptPasswordInput) {
    exportEncryptPasswordInput.addEventListener("input", () => {
      renderExportBackupPreview();
    });
  }
  if (exportEncryptToggleVisBtn && exportEncryptPasswordInput) {
    exportEncryptToggleVisBtn.onclick = () => {
      const nextIsText = exportEncryptPasswordInput.type === "password";
      exportEncryptPasswordInput.type = nextIsText ? "text" : "password";
      exportEncryptToggleVisBtn.textContent = nextIsText ? "Hide" : "Show";
    };
  }
  if (decryptBackupCancelBtn) {
    decryptBackupCancelBtn.onclick = () => {
      closeDecryptBackupModal();
      if (pendingEncryptedQueue.length > 0) openNextDecryptBackupModal();
    };
  }
  if (decryptBackupModal) {
    decryptBackupModal.onclick = (e) => {
      if (e.target === decryptBackupModal) {
        closeDecryptBackupModal();
        if (pendingEncryptedQueue.length > 0) openNextDecryptBackupModal();
      }
    };
  }
  if (decryptBackupForm) {
    decryptBackupForm.onsubmit = async (e) => {
      e.preventDefault();
      if (!activeDecryptJob) return;
      const pass = decryptBackupPasswordInput ? decryptBackupPasswordInput.value : "";
      if (!pass) {
        if (decryptBackupError) {
          decryptBackupError.textContent = "Enter your decryption passphrase.";
          decryptBackupError.hidden = false;
        }
        return;
      }
      if (decryptBackupSubmitBtn) {
        decryptBackupSubmitBtn.disabled = true;
        decryptBackupSubmitBtn.textContent = "Decrypting…";
      }
      setSidebarCompanionBusy(true);
      try {
        const payload = await decryptArchiveWithPassphrase(activeDecryptJob.envelope, pass);
        const fallbackName = activeDecryptJob.fileName;
        closeDecryptBackupModal();
        await importDecryptedArchivePayload(payload, fallbackName);
        if (pendingEncryptedQueue.length > 0) openNextDecryptBackupModal();
      } catch (err) {
        if (decryptBackupError) {
          decryptBackupError.textContent = (err && err.message) || "Incorrect passphrase.";
          decryptBackupError.hidden = false;
        }
        if (decryptBackupPasswordInput) {
          decryptBackupPasswordInput.focus();
          decryptBackupPasswordInput.select();
        }
      } finally {
        setSidebarCompanionBusy(false);
        if (decryptBackupSubmitBtn) {
          decryptBackupSubmitBtn.disabled = false;
          decryptBackupSubmitBtn.textContent = "Decrypt & Import";
        }
      }
    };
  }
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
  if (compareMergeBtn) {
    compareMergeBtn.onclick = () => {
      const chatA = chats.find((c) => c.id === compareIdA);
      const chatB = chats.find((c) => c.id === compareIdB);
      if (!chatA || !chatB || chatA.id === chatB.id) {
        showToast("Select two distinct chats to merge.", "error");
        return;
      }
      const res = mergeUpdatedChat(
        chatA,
        { msgs: chatB.messages, senders: chatB.senders },
        chatB.mediaMap,
        { cloneMedia: true }
      );
      const combinedTags = [...new Set([...(chatA.tags || []), ...(chatB.tags || [])])];
      chatA.tags = combinedTags;
      saveChatTags(chatA);
      saveChatStars(chatA);
      vaultSaveChat(chatA);
      activeId = chatA.id;
      resetAllChatFilters();
      closeCompareModal();
      renderSidebar();
      renderChat({ isNewLoad: true });
      const parts = [`+${formatNum(res.addedCount)} new`];
      if (res.skippedDuplicates > 0) parts.push(`${formatNum(res.skippedDuplicates)} duplicates skipped`);
      if (res.mediaAdded > 0) parts.push(`${formatNum(res.mediaAdded)} media merged`);
      showToast(`Merged "${chatB.name}" → "${chatA.name}" (${parts.join(", ")})`, "success");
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
    closeGuideModal();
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
        syncSearchClearBtn();
        const c = chats.find((x) => x.id === activeId);
        if (c) renderMessages(c);
      }
    }
  });
  if (sidebarSearchInput) {
    sidebarSearchInput.addEventListener("input", () => {
      sidebarSearchQuery = sidebarSearchInput.value || "";
      if (sidebarSearchClearBtn) sidebarSearchClearBtn.hidden = !sidebarSearchQuery;
      if (sidebarSearchDebounceTimer) {
        clearTimeout(sidebarSearchDebounceTimer);
        sidebarSearchDebounceTimer = null;
      }
      if (!sidebarSearchQuery.trim()) {
        renderSidebar();
        return;
      }
      sidebarSearchDebounceTimer = setTimeout(() => {
        sidebarSearchDebounceTimer = null;
        renderSidebar();
      }, 90);
    });
    sidebarSearchInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && sidebarSearchInput.value) {
        e.preventDefault();
        e.stopPropagation();
        sidebarSearchInput.value = "";
        sidebarSearchQuery = "";
        renderSidebar();
      }
    });
  }
  if (sidebarSearchClearBtn) {
    sidebarSearchClearBtn.onclick = () => {
      if (sidebarSearchDebounceTimer) {
        clearTimeout(sidebarSearchDebounceTimer);
        sidebarSearchDebounceTimer = null;
      }
      sidebarSearchQuery = "";
      if (sidebarSearchInput) {
        sidebarSearchInput.value = "";
        sidebarSearchInput.focus();
      }
      renderSidebar();
    };
  }

  if (desktopFiltersMenuBtn && desktopFiltersSlot) {
    desktopFiltersMenuBtn.onclick = (e) => {
      e.stopPropagation();
      toggleDesktopHeaderMenu(desktopFiltersSlot, desktopFiltersMenuBtn);
    };
  }
  if (desktopToolsMenuBtn && desktopToolsSlot) {
    desktopToolsMenuBtn.onclick = (e) => {
      e.stopPropagation();
      toggleDesktopHeaderMenu(desktopToolsSlot, desktopToolsMenuBtn);
    };
  }
  if (desktopExportMenuBtn && desktopExportSlot) {
    desktopExportMenuBtn.onclick = (e) => {
      e.stopPropagation();
      toggleDesktopHeaderMenu(desktopExportSlot, desktopExportMenuBtn);
    };
  }
  if (desktopResetFiltersBtn) {
    desktopResetFiltersBtn.onclick = () => {
      resetAllChatFilters();
      const c = chats.find((x) => x.id === activeId);
      if (c) renderMessages(c, { resetPage: true });
    };
  }

  document.addEventListener("pointerdown", (e) => {
    if (searchHistoryDropdown && !searchHistoryDropdown.hidden && searchBoxWrap && !searchBoxWrap.contains(e.target)) {
      closeSearchHistoryDropdown();
    }
    if (dateFilterPanel && !dateFilterPanel.hidden && dateFilterWrap && !dateFilterWrap.contains(e.target)) {
      closeDateFilterPanel();
    }
    if (window.innerWidth > 780 && e.target && !e.target.closest(".desktop-menu-slot.is-open")) {
      closeDesktopHeaderMenus();
    }
  });

  document.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : "";
    const inEditable = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

    if (appLockScreen && !appLockScreen.hidden) {
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      const cfg = typeof loadAppLockConfig === "function" ? loadAppLockConfig() : null;
      if (cfg) {
        lockAppNow();
      } else {
        openAppLockSetupModal();
      }
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "f") {
      if (chats.length > 0 && sidebarSearchInput) {
        e.preventDefault();
        setSidebarMode("chats");
        if (window.innerWidth <= 780) {
          setMobileSidebarOpen(true);
        }
        requestAnimationFrame(() => {
          sidebarSearchInput.focus();
          sidebarSearchInput.select();
        });
      }
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      if (!chatHeader.hidden) {
        e.preventDefault();
        closeDesktopHeaderMenus();
        if (window.innerWidth <= 780) {
          chatHeader.classList.remove("mobile-tools-open");
          chatHeader.classList.add("mobile-search-open");
          if (mobileSearchBtn) {
            mobileSearchBtn.classList.add("active");
            mobileSearchBtn.setAttribute("aria-pressed", "true");
          }
          syncChatHeaderMetrics();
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
      (decryptBackupModal && decryptBackupModal.classList.contains("open")) ||
      (appLockSetupModal && appLockSetupModal.classList.contains("open")) ||
      (appLockScreen && !appLockScreen.hidden) ||
      (galleryModal && galleryModal.classList.contains("open")) ||
      (guideModal && guideModal.classList.contains("open")) ||
      (shortcutsModal && shortcutsModal.classList.contains("open"))
    );
    if (!inEditable && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (e.key === "/" && !chatHeader.hidden && !isAnyModalOpen()) {
        e.preventDefault();
        if (window.innerWidth <= 780) {
          chatHeader.classList.remove("mobile-tools-open");
          chatHeader.classList.add("mobile-search-open");
          if (mobileSearchBtn) {
            mobileSearchBtn.classList.add("active");
            mobileSearchBtn.setAttribute("aria-pressed", "true");
          }
          syncChatHeaderMetrics();
        }
        searchInput.focus();
        searchInput.select();
        return;
      }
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
      if (lowerKey === "b" && activeId && !isAnyModalOpen()) {
        e.preventDefault();
        toggleChatBgPattern();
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
      if (workProgressOverlay && workProgressOverlay.classList.contains("visible")) {
        e.preventDefault();
        if (workProgressCancelBtn && !workProgressCancelBtn.hidden && !workProgressCancelBtn.disabled) {
          workProgressCancelBtn.click();
        }
        return;
      }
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
      if (guideModal && guideModal.classList.contains("open")) {
        closeGuideModal();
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
      if (decryptBackupModal && decryptBackupModal.classList.contains("open")) {
        closeDecryptBackupModal();
        if (pendingEncryptedQueue.length > 0) openNextDecryptBackupModal();
        return;
      }
      if (appLockSetupModal && appLockSetupModal.classList.contains("open")) {
        closeAppLockSetupModal();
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
      if (dateFilterPanel && !dateFilterPanel.hidden) {
        closeDateFilterPanel();
        return;
      }
      if (window.innerWidth > 780 && chatControls && chatControls.querySelector(".desktop-menu-slot.is-open")) {
        closeDesktopHeaderMenus();
        return;
      }
      closeTagPicker();
      closeMobileHeaderPanels();
      if (window.innerWidth <= 780 && sidebar && sidebar.classList.contains("open")) {
        setMobileSidebarOpen(false);
      }
    }
  });

  $("addTopBtn").onclick = () => fileInput.click();
  $("pickMainBtn").onclick = (e) => { e.stopPropagation(); fileInput.click(); };
  if (emptyDropCard) {
    emptyDropCard.onclick = (e) => {
      if (e.target && e.target.closest("button")) return;
      fileInput.click();
    };
    emptyDropCard.onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        fileInput.click();
      }
    };
  }
  $("dropZone").onclick = () => fileInput.click();
  $("dropZone").onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fileInput.click(); } };
  $("demoBtn").onclick = loadDemoChat;
  $("demoMainBtn").onclick = loadDemoChat;

  if (paginationToggleBtn) {
    paginationToggleBtn.onclick = () => {
      setPaginationEnabled(!paginationEnabled);
    };
  }
  if (pageCloseBtn) {
    pageCloseBtn.onclick = () => {
      setPaginationEnabled(false);
    };
  }
  if (pagePrevBtn) {
    pagePrevBtn.onclick = () => {
      const c = chats.find((x) => x.id === activeId);
      if (c && currentMsgPage > 1) renderMessages(c, { targetPage: currentMsgPage - 1 });
    };
  }
  if (pageNextBtn) {
    pageNextBtn.onclick = () => {
      const c = chats.find((x) => x.id === activeId);
      if (c && currentMsgPage < lastRenderedTotalPages) renderMessages(c, { targetPage: currentMsgPage + 1 });
    };
  }
  if (pageSizeSelect) {
    pageSizeSelect.onchange = () => {
      userChosePageSize = true;
      msgPageSize = pageSizeSelect.value || "all";
      safeSetStorage(PAGINATION_SIZE_KEY, msgPageSize);
      currentMsgPage = 1;
      const c = chats.find((x) => x.id === activeId);
      if (c) renderMessages(c, { resetPage: true });
    };
  }
  if (pageJumpForm) {
    pageJumpForm.onsubmit = (e) => {
      e.preventDefault();
      const c = chats.find((x) => x.id === activeId);
      if (!c || !pageJumpInput) return;
      const raw = Number.parseInt(pageJumpInput.value, 10);
      if (!Number.isFinite(raw)) return;
      const clamped = Math.max(1, Math.min(lastRenderedTotalPages, raw));
      renderMessages(c, { targetPage: clamped });
    };
  }
  if (exportDocxBtn) {
    exportDocxBtn.onclick = () => {
      const c = chats.find((x) => x.id === activeId);
      runFullChatDocxExport(c, "all", true, exportDocxBtn);
    };
  }
  if (exportHtmlBtn) {
    exportHtmlBtn.onclick = () => {
      const c = chats.find((x) => x.id === activeId);
      runFullChatHtmlExport(c, "all", true, exportHtmlBtn);
    };
  }
  if (printBtn) {
    printBtn.onclick = (e) => {
      if (e && e.shiftKey) {
        window.print();
        return;
      }
      const c = chats.find((x) => x.id === activeId);
      runFullChatPdfExport(c, "all", true, printBtn);
    };
  }
  if (mobileFullPdfBtn) {
    mobileFullPdfBtn.onclick = () => {
      closeMobileHeaderPanels();
      const c = chats.find((x) => x.id === activeId);
      runFullChatPdfExport(c, "all", true, mobileFullPdfBtn);
    };
  }
  if (mobileSheetPdfBtn) {
    mobileSheetPdfBtn.onclick = () => {
      closeMobileHeaderPanels();
      const c = chats.find((x) => x.id === activeId);
      runFullChatPdfExport(c, "all", true, mobileSheetPdfBtn);
    };
  }
  if (mobileSheetExportBackupBtn) {
    mobileSheetExportBackupBtn.onclick = () => {
      closeMobileHeaderPanels();
      if (exportDialogBtn) exportDialogBtn.click();
    };
  }
  if (mobileSheetDocxBtn) {
    mobileSheetDocxBtn.onclick = () => {
      closeMobileHeaderPanels();
      const c = chats.find((x) => x.id === activeId);
      runFullChatDocxExport(c, "all", true, mobileSheetDocxBtn);
    };
  }
  if (mobileSheetHtmlBtn) {
    mobileSheetHtmlBtn.onclick = () => {
      closeMobileHeaderPanels();
      const c = chats.find((x) => x.id === activeId);
      runFullChatHtmlExport(c, "all", true, mobileSheetHtmlBtn);
    };
  }
  if (mobileSheetTxtBtn) {
    mobileSheetTxtBtn.onclick = () => {
      closeMobileHeaderPanels();
      const btn = $("exportTxtBtn");
      if (btn) btn.click();
    };
  }
  if (mobileSheetJsonBtn) {
    mobileSheetJsonBtn.onclick = () => {
      closeMobileHeaderPanels();
      const btn = $("exportJsonBtn");
      if (btn) btn.click();
    };
  }
  if (mobileSheetStarredBtn) {
    mobileSheetStarredBtn.onclick = () => {
      closeMobileHeaderPanels();
      const btn = $("exportStarredBtn");
      if (btn) btn.click();
    };
  }
  if (mobileSheetAnalyticsPdfBtn) {
    mobileSheetAnalyticsPdfBtn.onclick = () => {
      closeMobileHeaderPanels();
      const c = chats.find((x) => x.id === activeId);
      exportStatsPdf(c, mobileSheetAnalyticsPdfBtn);
    };
  }
  if (mobileSheetTagsBtn) {
    mobileSheetTagsBtn.onclick = () => {
      const c = chats.find((x) => x.id === activeId);
      closeMobileHeaderPanels();
      if (c) openChatTagPicker(c, chatAvatar || chatTitle || mobileMoreBtn);
    };
  }
  if (mobileSheetBgBtn) {
    mobileSheetBgBtn.onclick = () => toggleChatBgPattern();
  }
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
  if (mobileSidebarDemoBtn) {
    mobileSidebarDemoBtn.onclick = () => {
      setMobileSidebarOpen(false);
      loadDemoChat();
    };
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
      syncChatHeaderMetrics();
      if (opening && searchInput) {
        setTimeout(() => { searchInput.focus(); searchInput.select(); renderSearchHistoryDropdown(); }, 30);
      } else {
        closeSearchHistoryDropdown();
      }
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
      const btn = e.target.closest("button");
      if (!btn) return;
      if (window.innerWidth > 780) {
        const openSlot = btn.closest(".desktop-menu-slot.is-open");
        if (!openSlot || btn.classList.contains("desktop-menu-trigger")) return;
        if (
          openSlot === desktopExportSlot ||
          ["compareChatsBtn", "galleryBtn", "voiceNotesBtn", "statsBtn", "wordCloudBtn"].includes(btn.id)
        ) {
          setTimeout(() => closeDesktopHeaderMenus(), 0);
        }
        return;
      }
      if (
        btn.id === "dateFilterBtn" ||
        btn.id === "clearDateFilterBtn" ||
        btn.id === "mobileChatSoundBtn" ||
        btn.id === "mobileSheetBgBtn" ||
        btn.closest("#dateFilterPanel") ||
        btn.classList.contains("font-size-btn") ||
        btn.classList.contains("search-nav-btn") ||
        btn.classList.contains("search-history-item") ||
        btn.classList.contains("search-history-remove") ||
        btn.classList.contains("search-history-clear")
      ) return;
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
    closeDesktopHeaderMenus();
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
  let searchDebounceTimer = null;
  const runSearchInputRender = () => {
    const c = chats.find((x) => x.id === activeId);
    if (c) {
      renderMessages(c, { resetPage: true });
      renderSearchHistoryDropdown();
      scheduleSearchHistorySave();
    }
  };
  searchInput.oninput = () => {
    syncSearchClearBtn();
    if (searchDebounceTimer) {
      clearTimeout(searchDebounceTimer);
      searchDebounceTimer = null;
    }
    if (!searchInput.value) {
      runSearchInputRender();
      return;
    }
    searchDebounceTimer = setTimeout(() => {
      searchDebounceTimer = null;
      runSearchInputRender();
    }, 140);
  };
  if (searchClearBtn) {
    searchClearBtn.onclick = () => {
      if (searchDebounceTimer) {
        clearTimeout(searchDebounceTimer);
        searchDebounceTimer = null;
      }
      searchInput.value = "";
      syncSearchClearBtn();
      const c = chats.find((x) => x.id === activeId);
      if (c) renderMessages(c, { resetPage: true });
      searchInput.focus();
    };
  }
  filterSelect.onchange = () => { const c = chats.find((x) => x.id === activeId); if (c) renderMessages(c, { resetPage: true }); };
  if (senderFilterSelect) {
    senderFilterSelect.onchange = () => { const c = chats.find((x) => x.id === activeId); if (c) renderMessages(c, { resetPage: true }); };
  }
  if (dateFilterBtn && dateFilterPanel) {
    dateFilterBtn.onclick = (e) => {
      e.stopPropagation();
      const willOpen = dateFilterPanel.hidden;
      dateFilterPanel.hidden = !willOpen;
      dateFilterBtn.setAttribute("aria-expanded", String(willOpen));
    };
  }
  const onDateFilterInput = (e) => {
    const activeChat = chats.find((x) => x.id === activeId);
    const info = activeChat ? ensureChatIsoDates(activeChat) : { minIso: "", maxIso: "" };
    if (filterStartDate && filterEndDate) {
      const sVal = filterStartDate.value;
      const eVal = filterEndDate.value;
      if (sVal && eVal && sVal > eVal) {
        if (e && e.target === filterStartDate) {
          filterEndDate.value = sVal;
        } else {
          filterStartDate.value = eVal;
        }
        showToast("Adjusted date range so Start is on or before End.", "info");
      }
      filterEndDate.min = filterStartDate.value || info.minIso || "";
      filterStartDate.max = filterEndDate.value || info.maxIso || "";
    }
    syncDateFilterBadge();
    if (activeChat) renderMessages(activeChat, { resetPage: true });
  };
  if (filterMonthSelect) filterMonthSelect.onchange = onDateFilterInput;
  if (filterStartDate) filterStartDate.onchange = onDateFilterInput;
  if (filterEndDate) filterEndDate.onchange = onDateFilterInput;
  if (clearDateFilterBtn) {
    clearDateFilterBtn.onclick = () => {
      if (filterMonthSelect) filterMonthSelect.value = "";
      if (filterStartDate) filterStartDate.value = "";
      if (filterEndDate) filterEndDate.value = "";
      onDateFilterInput();
    };
  }
  if (headerMonthQuickSelect) {
    headerMonthQuickSelect.onchange = () => {
      applyHeaderMonthFilter(headerMonthQuickSelect.value || "");
    };
  }
  if (headerMonthClearBtn) {
    headerMonthClearBtn.onclick = () => {
      applyHeaderMonthFilter("");
    };
  }
  const stepHeaderMonth = (delta) => {
    if (!activeHeaderMonthsAsc.length) return;
    const df = getActiveDateFilter();
    const curIdx = df.monthVal && df.monthVal.length === 7 ? activeHeaderMonthsAsc.indexOf(df.monthVal) : -1;
    let nextIdx;
    if (curIdx === -1) {
      if (df.monthVal && df.monthVal.length === 4) {
        const yearMatches = activeHeaderMonthsAsc
          .map((m, i) => (m.startsWith(`${df.monthVal}-`) ? i : -1))
          .filter((i) => i !== -1);
        if (yearMatches.length > 0) {
          nextIdx = delta < 0 ? yearMatches[yearMatches.length - 1] : yearMatches[0];
        } else {
          nextIdx = delta < 0 ? activeHeaderMonthsAsc.length - 1 : 0;
        }
      } else {
        nextIdx = delta < 0 ? activeHeaderMonthsAsc.length - 1 : 0;
      }
    } else {
      nextIdx = Math.max(0, Math.min(activeHeaderMonthsAsc.length - 1, curIdx + delta));
    }
    applyHeaderMonthFilter(activeHeaderMonthsAsc[nextIdx]);
  };
  if (headerMonthPrevBtn) {
    headerMonthPrevBtn.onclick = () => stepHeaderMonth(-1);
  }
  if (headerMonthNextBtn) {
    headerMonthNextBtn.onclick = () => stepHeaderMonth(1);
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
    if (appLockScreen && !appLockScreen.hidden) return;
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
    if (appLockScreen && !appLockScreen.hidden) return;
    if (e.dataTransfer && e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
  });
  window.addEventListener("dragend", clearDragOverlay);
  window.addEventListener("blur", clearDragOverlay);

  // =========================================================================
  // Offline IndexedDB Persistence Vault (Zero Uploads, Auto-Restore Across Reloads)
  // =========================================================================
  const VAULT_DB_NAME = "wa_chat_vault_db";
  const VAULT_DB_VERSION = 1;
  const VAULT_STORE = "chats";
  let vaultDbPromise = null;

  function openVaultDb() {
    if (typeof indexedDB === "undefined") return Promise.resolve(null);
    if (vaultDbPromise) return vaultDbPromise;
    vaultDbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(VAULT_DB_NAME, VAULT_DB_VERSION);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(VAULT_STORE)) {
            db.createObjectStore(VAULT_STORE, { keyPath: "id" });
          }
        };
        req.onsuccess = (e) => resolve(e.target.result);
        req.onerror = () => resolve(null);
        req.onblocked = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    return vaultDbPromise;
  }

  async function refreshVaultUiStatus() {
    if (!clearVaultBtn) return;
    try {
      const db = await openVaultDb();
      if (!db) {
        clearVaultBtn.hidden = true;
        return;
      }
      const count = await new Promise((resolve) => {
        try {
          const tx = db.transaction(VAULT_STORE, "readonly");
          const req = tx.objectStore(VAULT_STORE).count();
          req.onsuccess = () => resolve(Number(req.result) || 0);
          req.onerror = () => resolve(0);
        } catch {
          resolve(0);
        }
      });
      clearVaultBtn.hidden = count === 0;
      if (count > 0) {
        clearVaultBtn.title = `Clear ${count} locally cached offline backup${count === 1 ? "" : "s"} from browser IndexedDB vault`;
      }
    } catch {
      clearVaultBtn.hidden = true;
    }
  }

  const vaultSaveTimers = new Map();
  function scheduleVaultSave(chat) {
    if (!chat || chat.isDemo || chat.isCompareDemo) return;
    const prev = vaultSaveTimers.get(chat.id);
    if (prev) clearTimeout(prev);
    const tid = setTimeout(() => {
      vaultSaveTimers.delete(chat.id);
      vaultSaveChat(chat);
    }, 350);
    vaultSaveTimers.set(chat.id, tid);
  }

  let vaultQuotaToastShown = false;

  async function putVaultRecord(db, record) {
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(VAULT_STORE, "readwrite");
        const req = tx.objectStore(VAULT_STORE).put(record);
        let errName = "";
        req.onerror = () => {
          errName = (req.error && req.error.name) || "";
        };
        tx.oncomplete = () => resolve({ ok: true, error: "" });
        tx.onabort = () => resolve({ ok: false, error: errName || (tx.error && tx.error.name) || "AbortError" });
        tx.onerror = () => resolve({ ok: false, error: errName || (tx.error && tx.error.name) || "UnknownError" });
      } catch (err) {
        resolve({ ok: false, error: (err && err.name) || "Exception" });
      }
    });
  }

  async function vaultSaveChat(chat) {
    if (!chat || chat.isDemo || chat.isCompareDemo) return;
    try {
      const db = await openVaultDb();
      if (!db) return;
      const cleanMessages = (chat.messages || []).map((m) => ({
        id: m.id,
        date: m.date || "",
        time: m.time || "",
        sender: m.sender || "",
        body: m.body || "",
        system: Boolean(m.system),
        edited: Boolean(m.edited),
        starred: Boolean(m.starred),
        reactions: Array.isArray(m.reactions) ? m.reactions : []
      }));
      const mediaEntries = [];
      if (chat.mediaMap) {
        for (const item of chat.mediaMap.values()) {
          if (item && item.blob) {
            mediaEntries.push({
              name: item.name,
              mime: item.mime,
              size: item.size,
              blob: item.blob
            });
          }
        }
      }
      const baseRecord = {
        id: chat.id,
        name: chat.name,
        me: chat.me || "",
        senders: Array.isArray(chat.senders) ? chat.senders : [],
        tags: Array.isArray(chat.tags) ? chat.tags.filter((id) => CHAT_TAG_MAP.has(id)) : [],
        pinned: Boolean(chat.pinned),
        pinnedAt: Number(chat.pinnedAt) || 0,
        messages: cleanMessages,
        mediaEntries,
        savedAt: Date.now()
      };
      let res = await putVaultRecord(db, baseRecord);
      if (!res.ok) {
        const smallerMedia = mediaEntries.filter((e) => (e.size || (e.blob && e.blob.size) || 0) <= 4 * 1024 * 1024);
        if (smallerMedia.length < mediaEntries.length) {
          res = await putVaultRecord(db, { ...baseRecord, mediaEntries: smallerMedia });
        }
        if (!res.ok && mediaEntries.length > 0) {
          res = await putVaultRecord(db, { ...baseRecord, mediaEntries: [] });
        }
        if (res.ok && !vaultQuotaToastShown) {
          vaultQuotaToastShown = true;
          showToast("Saved chat messages offline (oversized media skipped due to browser storage limit).", "info");
        }
      }
      refreshVaultUiStatus();
    } catch {
      // Ignore IndexedDB quota or private-mode restrictions
    }
  }

  async function vaultDeleteChat(chatId) {
    if (!chatId) return;
    const pendingTimer = vaultSaveTimers.get(chatId);
    if (pendingTimer) {
      clearTimeout(pendingTimer);
      vaultSaveTimers.delete(chatId);
    }
    try {
      const db = await openVaultDb();
      if (!db) return;
      await new Promise((resolve) => {
        try {
          const tx = db.transaction(VAULT_STORE, "readwrite");
          tx.objectStore(VAULT_STORE).delete(chatId);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch {
          resolve(false);
        }
      });
      refreshVaultUiStatus();
    } catch {
      // Ignore errors
    }
  }

  async function vaultClearAll() {
    for (const tid of vaultSaveTimers.values()) {
      clearTimeout(tid);
    }
    vaultSaveTimers.clear();
    try {
      const db = await openVaultDb();
      if (!db) return;
      await new Promise((resolve) => {
        try {
          const tx = db.transaction(VAULT_STORE, "readwrite");
          tx.objectStore(VAULT_STORE).clear();
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch {
          resolve(false);
        }
      });
      await refreshVaultUiStatus();
      showToast("Cleared offline IndexedDB chat vault.", "info");
    } catch {
      showToast("Could not clear offline vault.", "error");
    }
  }

  let vaultRestorePromise = null;
  async function vaultRestoreOnBoot() {
    if (appLockScreen && !appLockScreen.hidden) return;
    if (vaultRestorePromise) return vaultRestorePromise;
    vaultRestorePromise = (async () => {
    try {
      const db = await openVaultDb();
      if (!db) return;
      const records = await new Promise((resolve) => {
        try {
          const tx = db.transaction(VAULT_STORE, "readonly");
          const req = tx.objectStore(VAULT_STORE).getAll();
          req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
          req.onerror = () => resolve([]);
        } catch {
          resolve([]);
        }
      });
      if (!records.length || chats.length > 0) {
        refreshVaultUiStatus();
        return;
      }
      records.sort((a, b) => (a.savedAt || 0) - (b.savedAt || 0));
      const totalMsgs = records.reduce((acc, r) => acc + (Array.isArray(r && r.messages) ? r.messages.length : 0), 0);
      const totalMedia = records.reduce((acc, r) => acc + (Array.isArray(r && r.mediaEntries) ? r.mediaEntries.length : 0), 0);
      const showBootOverlay = totalMsgs >= 2000 || totalMedia >= 35 || records.length >= 4;
      if (showBootOverlay) {
        showWorkProgress({
          title: "Restoring Saved Chats",
          subtitle: `${records.length} ${records.length === 1 ? "chat" : "chats"} · ${formatNum(totalMsgs)} messages`,
          stage: "Reopening offline vault…",
          percent: 6
        });
        await yieldToUi();
      }
      let restoredCount = 0;
      for (let rIdx = 0; rIdx < records.length; rIdx++) {
        const rec = records[rIdx];
        if (!rec || !rec.id || !Array.isArray(rec.messages) || rec.messages.length === 0) continue;
        const mediaMap = new Map();
        if (Array.isArray(rec.mediaEntries)) {
          for (let mi = 0; mi < rec.mediaEntries.length; mi++) {
            const entry = rec.mediaEntries[mi];
            if (!entry || !entry.name || !entry.blob) continue;
            mediaMap.set(entry.name, {
              url: URL.createObjectURL(entry.blob),
              blob: entry.blob,
              size: Number(entry.size) || entry.blob.size || 0,
              mime: entry.mime || guessMime(entry.name),
              name: entry.name
            });
            if (showBootOverlay && mi > 0 && mi % 50 === 0) {
              await yieldToUi();
            }
          }
        }
        const restoredChat = {
          id: rec.id,
          name: rec.name || "Restored Chat",
          messages: rec.messages,
          senders: Array.isArray(rec.senders) ? rec.senders : [],
          me: rec.me || "",
          mediaMap,
          mediaLowerMap: buildMediaLowerMap(mediaMap),
          unreadCount: 0
        };
        applySavedStars(restoredChat);
        applySavedTags(restoredChat);
        if ((!restoredChat.tags || !restoredChat.tags.length) && Array.isArray(rec.tags) && rec.tags.length) {
          restoredChat.tags = rec.tags.filter((id) => CHAT_TAG_MAP.has(id));
        }
        applySavedPin(restoredChat);
        if (!restoredChat.pinned && rec.pinned) {
          restoredChat.pinned = true;
          restoredChat.pinnedAt = Number(rec.pinnedAt) || Date.now();
        }
        chats.push(restoredChat);
        activeId = restoredChat.id;
        restoredCount++;
        if (showBootOverlay) {
          updateWorkProgress({
            percent: 10 + Math.round(((rIdx + 1) / records.length) * 82),
            stage: `Restoring "${restoredChat.name}" (${rIdx + 1}/${records.length})…`
          });
          await yieldToUi();
        }
      }
      if (restoredCount > 0) {
        if (showBootOverlay) {
          updateWorkProgress({ percent: 96, stage: "Rendering chat timeline…" });
          await yieldToUi();
        }
        renderSidebar();
        renderChat({ isNewLoad: true });
        if (showBootOverlay) {
          await completeWorkProgress("Vault restored");
        }
        showToast(
          `Restored ${restoredCount} ${restoredCount === 1 ? "chat" : "chats"} from local offline vault`,
          "info"
        );
      }
      refreshVaultUiStatus();
    } catch {
      // Fail gracefully in restricted contexts
    } finally {
      hideWorkProgress();
      vaultRestorePromise = null;
    }
    })();
    return vaultRestorePromise;
  }

  // =========================================================================
  // Optional Local App Passcode Lock (PBKDF2-SHA256 Salted Verifier)
  // =========================================================================
  const APP_LOCK_CONFIG_KEY = "wa_viewer_applock_v1";
  const APP_LOCK_LOCKED_KEY = "wa_viewer_applock_locked_v1";
  const APP_LOCK_ITERS = 150000;
  let appLockResetArmed = false;
  let appLockResetTimer = null;

  function loadAppLockConfig() {
    try {
      const raw = safeGetStorage(APP_LOCK_CONFIG_KEY, "");
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.salt || !parsed.hash) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  function saveAppLockConfig(cfg) {
    if (!cfg) {
      try { localStorage.removeItem(APP_LOCK_CONFIG_KEY); } catch { /* ignore */ }
      return;
    }
    safeSetStorage(APP_LOCK_CONFIG_KEY, JSON.stringify(cfg));
  }

  function safeConstantEqual(a, b) {
    const sA = String(a || "");
    const sB = String(b || "");
    if (sA.length !== sB.length) return false;
    let diff = 0;
    for (let i = 0; i < sA.length; i++) {
      diff |= sA.charCodeAt(i) ^ sB.charCodeAt(i);
    }
    return diff === 0;
  }

  async function hashAppLockPasscode(passcode, saltBytes, iterations = APP_LOCK_ITERS) {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error("Web Crypto API is unavailable in this browser context.");
    }
    const keyMaterial = await window.crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(String(passcode || "")),
      "PBKDF2",
      false,
      ["deriveBits"]
    );
    const bits = await window.crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        salt: saltBytes,
        iterations: Number(iterations) || APP_LOCK_ITERS,
        hash: "SHA-256"
      },
      keyMaterial,
      256
    );
    return bytesToBase64(new Uint8Array(bits));
  }

  function syncAppLockUi() {
    const cfg = loadAppLockConfig();
    const configured = Boolean(cfg);
    [appLockBtn, mobileSidebarLockBtn, toolsLockBtn].forEach((btn) => {
      if (!btn) return;
      btn.classList.toggle("is-locked-configured", configured);
      btn.setAttribute("aria-pressed", String(configured));
      btn.title = configured
        ? "Vault Lock active — manage passcode or lock now (Ctrl+Shift+L)"
        : "Set up optional local passcode lock (Ctrl+Shift+L)";
      const lbl = btn.querySelector("[data-lock-label]");
      if (lbl) lbl.textContent = configured ? "Lock On" : "App Lock";
    });
  }

  function closeAppLockSetupModal() {
    if (!appLockSetupModal) return;
    appLockSetupModal.classList.remove("open");
    if (appLockPassInput) appLockPassInput.value = "";
    if (appLockConfirmInput) appLockConfirmInput.value = "";
    if (appLockSetupError) {
      appLockSetupError.textContent = "";
      appLockSetupError.hidden = true;
    }
    syncBodyScrollLock();
  }

  function openAppLockSetupModal() {
    if (!appLockSetupModal) return;
    closeDateJumper();
    closeReactionPicker();
    closeMessageMenu();
    closeGuideModal();
    closeStatsModal();
    closeWordCloudModal();
    closeGalleryModal();
    closeCompareModal();
    closeStarredExportModal();
    closeExportBackupModal();
    closeDesktopHeaderMenus();
    setMobileSidebarOpen(false);

    const cfg = loadAppLockConfig();
    if (appLockPassInput) appLockPassInput.value = "";
    if (appLockConfirmInput) appLockConfirmInput.value = "";
    if (appLockAutoBootCheck) appLockAutoBootCheck.checked = cfg ? cfg.autoLockOnBoot !== false : true;
    if (appLockSetupError) {
      appLockSetupError.textContent = "";
      appLockSetupError.hidden = true;
    }
    if (appLockRemoveBtn) appLockRemoveBtn.hidden = !cfg;
    if (appLockLockNowBtn) appLockLockNowBtn.hidden = !cfg;
    if (appLockSaveBtn) appLockSaveBtn.textContent = cfg ? "Update Lock" : "Enable Lock";
    if (appLockSetupSub) {
      appLockSetupSub.textContent = cfg
        ? "Passcode active — update passcode, toggle auto-lock, or lock immediately"
        : "Protect your locally cached WhatsApp chats with a passcode";
    }
    appLockSetupModal.classList.add("open");
    syncBodyScrollLock();
    requestAnimationFrame(() => {
      if (appLockPassInput) appLockPassInput.focus();
    });
  }

  function resetLockVaultButtonState() {
    appLockResetArmed = false;
    if (appLockResetTimer) {
      clearTimeout(appLockResetTimer);
      appLockResetTimer = null;
    }
    if (appLockResetVaultBtn) {
      appLockResetVaultBtn.textContent = "Forgot passcode? Reset & clear local vault";
    }
  }

  // =========================================================================
  // Desktop Sidebar Companion Mini-Story Strip (Pip, Momo & Bramble)
  // - Purely decorative idle (10s) & busy-parsing indicator
  // - Hidden below 768px (CSS + viewport check), gated behind vault unlock
  // =========================================================================
  const sidebarCompanionEl = $("sidebarCompanion");
  const COMPANION_IDLE_MS = 10000;
  let companionIdleTimer = null;
  let companionResetTimer = null;
  let companionBusyCount = 0;
  let companionIdleActive = false;
  let companionVisible = false;

  const isCompanionAllowed = () => Boolean(
    sidebarCompanionEl &&
    window.innerWidth >= 768 &&
    (!appLockScreen || appLockScreen.hidden)
  );

  function showSidebarCompanion() {
    if (!sidebarCompanionEl || !isCompanionAllowed()) return;
    if (companionResetTimer) {
      clearTimeout(companionResetTimer);
      companionResetTimer = null;
    }
    if (!companionVisible) {
      companionVisible = true;
      sidebarCompanionEl.classList.remove("is-playing");
      // Force one synchronous reflow only on hidden -> visible transition to restart at Scene 1 cleanly
      void sidebarCompanionEl.offsetWidth;
      sidebarCompanionEl.classList.add("is-playing", "is-active");
    } else if (!sidebarCompanionEl.classList.contains("is-active")) {
      sidebarCompanionEl.classList.add("is-active");
    }
  }

  function hideSidebarCompanion() {
    if (!sidebarCompanionEl) return;
    if (!companionVisible && !sidebarCompanionEl.classList.contains("is-active")) return;
    companionVisible = false;
    sidebarCompanionEl.classList.remove("is-active");
    if (companionResetTimer) clearTimeout(companionResetTimer);
    // Keep animation-name frozen in place during the fade-out, then clear so next reveal starts at Scene 1
    companionResetTimer = setTimeout(() => {
      companionResetTimer = null;
      if (!companionVisible && sidebarCompanionEl) {
        sidebarCompanionEl.classList.remove("is-playing");
      }
    }, 450);
  }

  function scheduleSidebarCompanionIdle() {
    if (companionIdleTimer) {
      clearTimeout(companionIdleTimer);
      companionIdleTimer = null;
    }
    if (!isCompanionAllowed() || companionBusyCount > 0) return;
    companionIdleTimer = setTimeout(() => {
      companionIdleTimer = null;
      if (!isCompanionAllowed() || companionBusyCount > 0) return;
      companionIdleActive = true;
      showSidebarCompanion();
    }, COMPANION_IDLE_MS);
  }

  function syncSidebarCompanionState() {
    if (!isCompanionAllowed()) {
      companionIdleActive = false;
      if (companionIdleTimer) {
        clearTimeout(companionIdleTimer);
        companionIdleTimer = null;
      }
      hideSidebarCompanion();
      return;
    }
    if (companionBusyCount > 0 || companionIdleActive) {
      showSidebarCompanion();
    } else {
      hideSidebarCompanion();
      if (!companionIdleTimer) scheduleSidebarCompanionIdle();
    }
  }

  function setSidebarCompanionBusy(isBusy) {
    if (isBusy) {
      companionBusyCount++;
      if (companionIdleTimer) {
        clearTimeout(companionIdleTimer);
        companionIdleTimer = null;
      }
      if (isCompanionAllowed()) showSidebarCompanion();
    } else {
      companionBusyCount = Math.max(0, companionBusyCount - 1);
      if (companionBusyCount === 0) {
        companionIdleActive = false;
        hideSidebarCompanion();
        scheduleSidebarCompanionIdle();
      }
    }
  }

  function resetSidebarCompanionIdle() {
    if (!isCompanionAllowed()) {
      companionIdleActive = false;
      if (companionIdleTimer) {
        clearTimeout(companionIdleTimer);
        companionIdleTimer = null;
      }
      hideSidebarCompanion();
      return;
    }
    companionIdleActive = false;
    if (companionBusyCount === 0) {
      hideSidebarCompanion();
      scheduleSidebarCompanionIdle();
    }
  }

  function showAppLockScreen() {
    if (!appLockScreen) return;
    closeDateJumper();
    closeReactionPicker();
    closeMessageMenu();
    closeTagPicker();
    closeMobileHeaderPanels();
    closeDesktopHeaderMenus();
    closeGuideModal();
    closeStatsModal();
    closeWordCloudModal();
    closeGalleryModal();
    closeCompareModal();
    closeStarredExportModal();
    closeExportBackupModal();
    closeDecryptBackupModal();
    closeAppLockSetupModal();
    if (shortcutsModal) shortcutsModal.classList.remove("open");
    setMobileSidebarOpen(false);
    hideWorkProgress();

    try {
      if (!playlistAudio.paused) playlistAudio.pause();
      pauseInlineMedia(null);
    } catch {
      // Ignore audio pause errors
    }

    resetLockVaultButtonState();
    if (appLockUnlockInput) appLockUnlockInput.value = "";
    if (appLockUnlockError) {
      appLockUnlockError.textContent = "";
      appLockUnlockError.hidden = true;
    }
    appLockScreen.hidden = false;
    syncSidebarCompanionState();
    syncBodyScrollLock();
    requestAnimationFrame(() => {
      if (appLockUnlockInput) appLockUnlockInput.focus();
    });
  }

  function lockAppNow() {
    const cfg = loadAppLockConfig();
    if (!cfg) {
      openAppLockSetupModal();
      return;
    }
    safeSetStorage(APP_LOCK_LOCKED_KEY, "1");
    showAppLockScreen();
  }

  function initAppLockOnBoot() {
    syncAppLockUi();
    const cfg = loadAppLockConfig();
    const wasLocked = safeGetStorage(APP_LOCK_LOCKED_KEY, "") === "1";
    if (cfg && (cfg.autoLockOnBoot !== false || wasLocked)) {
      safeSetStorage(APP_LOCK_LOCKED_KEY, "1");
      showAppLockScreen();
    }
  }

  [appLockBtn, mobileSidebarLockBtn, toolsLockBtn].forEach((btn) => {
    if (btn) btn.onclick = openAppLockSetupModal;
  });
  if (appLockSetupCloseBtn) appLockSetupCloseBtn.onclick = closeAppLockSetupModal;
  if (appLockSetupModal) {
    appLockSetupModal.onclick = (e) => {
      if (e.target === appLockSetupModal) closeAppLockSetupModal();
    };
  }
  if (appLockLockNowBtn) {
    appLockLockNowBtn.onclick = lockAppNow;
  }
  if (appLockRemoveBtn) {
    appLockRemoveBtn.onclick = () => {
      saveAppLockConfig(null);
      try { localStorage.removeItem(APP_LOCK_LOCKED_KEY); } catch { /* ignore */ }
      syncAppLockUi();
      closeAppLockSetupModal();
      showToast("Removed local vault passcode lock", "info");
    };
  }
  if (appLockSetupForm) {
    appLockSetupForm.onsubmit = async (e) => {
      e.preventDefault();
      const existingCfg = loadAppLockConfig();
      const p1 = appLockPassInput ? appLockPassInput.value : "";
      const p2 = appLockConfirmInput ? appLockConfirmInput.value : "";
      const autoBoot = appLockAutoBootCheck ? appLockAutoBootCheck.checked : true;

      const showSetupErr = (msg) => {
        if (!appLockSetupError) return;
        appLockSetupError.textContent = msg;
        appLockSetupError.hidden = false;
      };

      // Allow updating autoLockOnBoot without retyping passcode if already configured and both inputs empty
      if (existingCfg && !p1 && !p2) {
        saveAppLockConfig({ ...existingCfg, autoLockOnBoot: autoBoot });
        syncAppLockUi();
        closeAppLockSetupModal();
        showToast("Updated lock preferences", "success");
        return;
      }

      if (p1.length < 4) {
        showSetupErr("Passcode must be at least 4 characters.");
        if (appLockPassInput) appLockPassInput.focus();
        return;
      }
      if (p1 !== p2) {
        showSetupErr("Passcodes do not match.");
        if (appLockConfirmInput) appLockConfirmInput.focus();
        return;
      }

      if (appLockSaveBtn) appLockSaveBtn.disabled = true;
      try {
        const salt = window.crypto.getRandomValues(new Uint8Array(16));
        const hash = await hashAppLockPasscode(p1, salt, APP_LOCK_ITERS);
        saveAppLockConfig({
          salt: bytesToBase64(salt),
          hash,
          iterations: APP_LOCK_ITERS,
          autoLockOnBoot: autoBoot
        });
        syncAppLockUi();
        closeAppLockSetupModal();
        showToast("Vault passcode lock saved (Ctrl+Shift+L to lock anytime)", "success");
      } catch (err) {
        showSetupErr((err && err.message) || "Could not set passcode.");
      } finally {
        if (appLockSaveBtn) appLockSaveBtn.disabled = false;
      }
    };
  }
  if (appLockUnlockForm) {
    appLockUnlockForm.onsubmit = async (e) => {
      e.preventDefault();
      const cfg = loadAppLockConfig();
      if (!cfg) {
        if (appLockScreen) appLockScreen.hidden = true;
        syncBodyScrollLock();
        return;
      }
      const pass = appLockUnlockInput ? appLockUnlockInput.value : "";
      if (!pass) return;
      if (appLockUnlockBtn) {
        appLockUnlockBtn.disabled = true;
        appLockUnlockBtn.textContent = "Verifying…";
      }
      try {
        const candidateHash = await hashAppLockPasscode(pass, base64ToBytes(cfg.salt), cfg.iterations || APP_LOCK_ITERS);
        if (!safeConstantEqual(candidateHash, cfg.hash)) {
          if (appLockUnlockError) {
            appLockUnlockError.textContent = "Incorrect passcode. Please try again.";
            appLockUnlockError.hidden = false;
          }
          if (appLockUnlockInput) {
            appLockUnlockInput.focus();
            appLockUnlockInput.select();
          }
          return;
        }
        try { localStorage.removeItem(APP_LOCK_LOCKED_KEY); } catch { /* ignore */ }
        if (appLockUnlockInput) appLockUnlockInput.value = "";
        if (appLockUnlockError) {
          appLockUnlockError.textContent = "";
          appLockUnlockError.hidden = true;
        }
        if (appLockScreen) appLockScreen.hidden = true;
        syncBodyScrollLock();
        resetSidebarCompanionIdle();
        showToast("Vault unlocked", "success");
        if (chats.length === 0) {
          await vaultRestoreOnBoot();
        }
      } catch (err) {
        if (appLockUnlockError) {
          appLockUnlockError.textContent = (err && err.message) || "Unlock failed.";
          appLockUnlockError.hidden = false;
        }
      } finally {
        if (appLockUnlockBtn) {
          appLockUnlockBtn.disabled = false;
          appLockUnlockBtn.textContent = "Unlock Vault";
        }
      }
    };
  }
  if (appLockResetVaultBtn) {
    appLockResetVaultBtn.onclick = async () => {
      if (!appLockResetArmed) {
        appLockResetArmed = true;
        appLockResetVaultBtn.textContent = "Click again to permanently clear local vault & reset lock";
        if (appLockResetTimer) clearTimeout(appLockResetTimer);
        appLockResetTimer = setTimeout(resetLockVaultButtonState, 5000);
        return;
      }
      resetLockVaultButtonState();
      saveAppLockConfig(null);
      try { localStorage.removeItem(APP_LOCK_LOCKED_KEY); } catch { /* ignore */ }
      for (const c of chats) {
        if (c && c.mediaMap) {
          for (const item of c.mediaMap.values()) {
            if (item && item.url) URL.revokeObjectURL(item.url);
          }
        }
      }
      chats.length = 0;
      activeId = null;
      await vaultClearAll();
      syncAppLockUi();
      if (appLockScreen) appLockScreen.hidden = true;
      syncBodyScrollLock();
      resetSidebarCompanionIdle();
      renderSidebar();
      renderChat();
      showToast("Local vault & passcode cleared", "info");
    };
  }

  if (sidebarCompanionEl) {
    const activityEvents = ["mousemove", "keydown", "scroll", "touchstart", "click"];
    for (const evtName of activityEvents) {
      window.addEventListener(evtName, resetSidebarCompanionIdle, { passive: true, capture: evtName === "scroll" });
    }
    window.addEventListener("resize", syncSidebarCompanionState, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        if (companionIdleTimer) {
          clearTimeout(companionIdleTimer);
          companionIdleTimer = null;
        }
        hideSidebarCompanion();
      } else {
        resetSidebarCompanionIdle();
      }
    });
  }

  if (clearVaultBtn) {
    clearVaultBtn.onclick = vaultClearAll;
  }
  initAppLockOnBoot();
  syncSidebarCompanionState();
  if (!appLockScreen || appLockScreen.hidden) {
    vaultRestoreOnBoot();
  }
})();
