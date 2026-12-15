(() => {
  const chats = [];
  let activeId = null;

  const $ = (id) => document.getElementById(id);
  const fileInput = $("fileInput");
  const sidebar = $("sidebar");
  const chatList = $("chatList");
  const chatHeader = $("chatHeader");
  const messagesEl = $("messages");
  const emptyState = $("emptyState");
  const chatTitle = $("chatTitle");
  const chatSubtitle = $("chatSubtitle");
  const meSelect = $("meSelect");
  const filterSelect = $("filterSelect");
  const searchInput = $("searchInput");
  const modal = $("modal");
  const modalBody = $("modalBody");

  // Theme toggle (safe against full-origin localStorage quota)
  let savedTheme = "dark";
  try { savedTheme = localStorage.getItem("wa_viewer_theme") || "dark"; } catch {}
  document.documentElement.setAttribute("data-theme", savedTheme);
  $("themeBtn").textContent = savedTheme === "dark" ? "☀ Light" : "🌙 Dark";
  $("themeBtn").onclick = () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    $("themeBtn").textContent = next === "dark" ? "☀ Light" : "🌙 Dark";
    try { localStorage.setItem("wa_viewer_theme", next); } catch {}
  };

  // Pure-JS ZIP Reader (Store + Deflate via native DecompressionStream)
  async function inflateRaw(u8) {
    const ds = new DecompressionStream("deflate-raw");
    const writer = ds.writable.getWriter();
    writer.write(u8);
    writer.close();
    return new Uint8Array(await new Response(ds.readable).arrayBuffer());
  }

  async function readZip(arrayBuffer) {
    const view = new DataView(arrayBuffer);
    const u8 = new Uint8Array(arrayBuffer);
    let eocd = -1;
    for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65558); i--) {
      if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error("Invalid ZIP archive");
    const cdCount = view.getUint16(eocd + 10, true);
    const cdOffset = view.getUint32(eocd + 16, true);

    const files = new Map();
    const dec = new TextDecoder("utf-8");
    let pos = cdOffset;
    for (let i = 0; i < cdCount; i++) {
      if (view.getUint32(pos, true) !== 0x02014b50) break;
      const method = view.getUint16(pos + 10, true);
      const compSize = view.getUint32(pos + 20, true);
      const nameLen = view.getUint16(pos + 28, true);
      const extraLen = view.getUint16(pos + 30, true);
      const commentLen = view.getUint16(pos + 32, true);
      const localOffset = view.getUint32(pos + 42, true);
      const rawName = dec.decode(u8.subarray(pos + 46, pos + 46 + nameLen));
      pos += 46 + nameLen + extraLen + commentLen;
      if (rawName.endsWith("/")) continue;

      const lNameLen = view.getUint16(localOffset + 26, true);
      const lExtraLen = view.getUint16(localOffset + 28, true);
      const dataStart = localOffset + 30 + lNameLen + lExtraLen;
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

  function parseWhatsAppText(text) {
    const clean = text.replace(/^\uFEFF/, "").replace(/\u200e|\u202f/g, " ");
    const lines = clean.split(/\r?\n/);
    const androidRe = /^(\d{1,2}[\/.\-]\d{1,2}[\/.\-]\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[ap]m)?)\s+-\s+(.*)$/i;
    const iosRe = /^\[(\d{1,2}[\/.\-]\d{1,2}[\/.\-]\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[ap]m)?)\]\s+(.*)$/i;

    const msgs = [];
    const senders = new Map();
    for (const rawLine of lines) {
      const m = rawLine.match(androidRe) || rawLine.match(iosRe);
      if (m) {
        const [, date, time, rest] = m;
        const colon = rest.indexOf(": ");
        if (colon > 0 && !/^(Messages and calls|You created group|.*added |.*left$|.*changed the )/i.test(rest)) {
          const sender = rest.slice(0, colon).trim();
          const body = rest.slice(colon + 2);
          senders.set(sender, (senders.get(sender) || 0) + 1);
          msgs.push({ date, time: time.trim(), sender, body, system: false });
        } else {
          msgs.push({ date, time: time.trim(), sender: null, body: rest, system: true });
        }
      } else if (msgs.length > 0) {
        msgs[msgs.length - 1].body += "\n" + rawLine;
      }
    }
    return { msgs, senders: [...senders.entries()].sort((a, b) => b[1] - a[1]).map(x => x[0]) };
  }

  function guessMime(name) {
    const ext = (name.split(".").pop() || "").toLowerCase();
    const map = {
      jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", gif: "image/gif", webp: "image/webp",
      mp4: "video/mp4", webm: "video/webm", mov: "video/quicktime",
      mp3: "audio/mpeg", m4a: "audio/mp4", ogg: "audio/ogg", opus: "audio/ogg", wav: "audio/wav",
      pdf: "application/pdf", txt: "text/plain"
    };
    return map[ext] || "application/octet-stream";
  }

  function extractAttachmentName(body) {
    const m1 = body.match(/<attached:\s*([^>]+)>/i);
    if (m1) return m1[1].trim();
    const m2 = body.match(/^([^\n]+?\.[a-z0-9]{2,5})\s+\(file attached\)/im);
    if (m2) return m2[1].trim();
    return null;
  }

  function senderColor(name) {
    const colors = ["#53bdeb", "#e5a04d", "#a695e7", "#7bc862", "#f07178", "#4dd0e1"];
    let h = 0;
    for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
    return colors[h % colors.length];
  }

  async function handleFiles(fileList) {
    for (const file of fileList) {
      const lower = file.name.toLowerCase();
      if (lower.endsWith(".zip")) {
        const buf = await file.arrayBuffer();
        const zipFiles = await readZip(buf);
        let chatEntry = null;
        for (const [k, v] of zipFiles.entries()) {
          if (k.toLowerCase().endsWith(".txt") && (!chatEntry || /_chat\.txt$|whatsapp chat/i.test(k))) {
            chatEntry = { name: k, bytes: v };
          }
        }
        if (!chatEntry) { alert("No exported chat .txt found inside " + file.name); continue; }
        const text = new TextDecoder("utf-8").decode(chatEntry.bytes);
        const parsed = parseWhatsAppText(text);
        const mediaMap = new Map();
        for (const [k, v] of zipFiles.entries()) {
          if (k === chatEntry.name) continue;
          const base = k.split("/").pop();
          const mime = guessMime(base);
          mediaMap.set(base, { url: URL.createObjectURL(new Blob([v], { type: mime })), size: v.length, mime, name: base });
        }
        const chatName = file.name.replace(/\.zip$/i, "").replace(/^WhatsApp Chat with\s+/i, "");
        const id = "c_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
        chats.push({ id, name: chatName, messages: parsed.msgs, senders: parsed.senders, me: parsed.senders[0] || "", mediaMap });
        activeId = id;
      } else if (lower.endsWith(".txt")) {
        const text = await file.text();
        const parsed = parseWhatsAppText(text);
        const chatName = file.name.replace(/\.txt$/i, "").replace(/^WhatsApp Chat with\s+/i, "");
        const id = "c_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
        chats.push({ id, name: chatName, messages: parsed.msgs, senders: parsed.senders, me: parsed.senders[0] || "", mediaMap: new Map() });
        activeId = id;
      }
    }
    renderSidebar();
    renderChat();
  }

  function loadDemoChat() {
    const sample = [
      "14/12/2026, 09:15 - Messages and calls are end-to-end encrypted. No one outside of this chat, not even WhatsApp, can read or listen to them.",
      "14/12/2026, 09:16 - Aarav: Hey! Did you export the project backup ZIP?",
      "14/12/2026, 09:17 - You: Yes, exported with media! You can view images, videos, voice notes, and PDFs offline right here.",
      "14/12/2026, 09:18 - Aarav: Nice! Does anything get uploaded to a server?",
      "14/12/2026, 09:19 - You: Zero uploads — 100% client-side in your browser. Check https://github.com/oathanrex/whatsapp-chat-viewer"
    ].join("\n");
    const parsed = parseWhatsAppText(sample);
    const id = "demo_" + Date.now();
    chats.push({ id, name: "Sample Demo Chat", messages: parsed.msgs, senders: parsed.senders, me: "You", mediaMap: new Map() });
    activeId = id;
    renderSidebar();
    renderChat();
  }

  function renderSidebar() {
    chatList.innerHTML = "";
    for (const c of chats) {
      const div = document.createElement("div");
      div.className = "chat-item" + (c.id === activeId ? " active" : "");
      div.onclick = () => { activeId = c.id; sidebar.classList.remove("open"); renderSidebar(); renderChat(); };
      const last = c.messages[c.messages.length - 1];
      div.innerHTML = `<div class="chat-name"></div><div class="chat-meta"><span>${c.messages.length} msgs · ${c.mediaMap.size} files</span><span>${last ? escapeHtml(last.date) : ""}</span></div>`;
      div.querySelector(".chat-name").textContent = c.name;
      chatList.appendChild(div);
    }
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (ch) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[ch]));
  }

  function formatBody(body, q) {
    let html = escapeHtml(body).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
    if (q) {
      const escQ = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      html = html.replace(new RegExp(`(${escQ})(?![^<]*>)`, "gi"), "<mark>$1</mark>");
    }
    return html;
  }

  function formatBytes(b) {
    if (b < 1024) return b + " B";
    if (b < 1048576) return (b / 1024).toFixed(1) + " KB";
    return (b / 1048576).toFixed(2) + " MB";
  }

  function renderChat() {
    const chat = chats.find((c) => c.id === activeId);
    if (!chat) {
      chatHeader.hidden = true;
      messagesEl.hidden = true;
      emptyState.hidden = false;
      return;
    }
    emptyState.hidden = true;
    chatHeader.hidden = false;
    messagesEl.hidden = false;
    chatTitle.textContent = chat.name;
    chatSubtitle.textContent = `${chat.messages.length} messages · ${chat.mediaMap.size} media/docs`;

    meSelect.innerHTML = `<option value="">(All Left)</option>` + chat.senders.map(s => `<option value="${escapeHtml(s)}"${s === chat.me ? " selected" : ""}>${escapeHtml(s)}</option>`).join("");
    meSelect.onchange = () => { chat.me = meSelect.value; renderMessages(chat); };

    renderMessages(chat);
  }

  function renderMessages(chat) {
    const q = searchInput.value.trim().toLowerCase();
    const filter = filterSelect.value;
    messagesEl.innerHTML = "";
    let lastDate = "";
    const frag = document.createDocumentFragment();

    for (const m of chat.messages) {
      const attName = extractAttachmentName(m.body);
      if (filter === "media" && !attName) continue;
      if (filter === "links" && !/https?:\/\//i.test(m.body)) continue;
      if (q && !m.body.toLowerCase().includes(q) && !(m.sender || "").toLowerCase().includes(q)) continue;

      if (m.date !== lastDate) {
        lastDate = m.date;
        const dp = document.createElement("div");
        dp.className = "date-pill";
        dp.textContent = m.date;
        frag.appendChild(dp);
      }
      if (m.system) {
        const sp = document.createElement("div");
        sp.className = "sys-pill";
        sp.textContent = m.body;
        frag.appendChild(sp);
        continue;
      }

      const isMe = chat.me && m.sender === chat.me;
      const row = document.createElement("div");
      row.className = "row " + (isMe ? "out" : "in");

      const bubble = document.createElement("div");
      bubble.className = "bubble";

      if (!isMe) {
        const sn = document.createElement("div");
        sn.className = "sender";
        sn.style.color = senderColor(m.sender);
        sn.textContent = m.sender;
        bubble.appendChild(sn);
      }

      const media = attName ? chat.mediaMap.get(attName) : null;
      let cleanText = m.body;
      if (attName) {
        cleanText = cleanText
          .replace(/<attached:\s*[^>]+>/gi, "")
          .replace(/^[^\n]+?\.[a-z0-9]{2,5}\s+\(file attached\)/gim, "")
          .trim();
      }

      if (media) {
        if (media.mime.startsWith("image/")) {
          const box = document.createElement("div");
          box.className = "media-box";
          const img = document.createElement("img");
          img.src = media.url;
          img.alt = media.name;
          img.loading = "lazy";
          img.onclick = () => openModal(`<img src="${media.url}" alt="${escapeHtml(media.name)}" />`);
          box.appendChild(img);
          bubble.appendChild(box);
        } else if (media.mime.startsWith("video/")) {
          const box = document.createElement("div");
          box.className = "media-box";
          const vid = document.createElement("video");
          vid.src = media.url;
          vid.controls = true;
          vid.preload = "metadata";
          box.appendChild(vid);
          bubble.appendChild(box);
        } else if (media.mime.startsWith("audio/")) {
          const box = document.createElement("div");
          box.className = "media-box";
          const aud = document.createElement("audio");
          aud.src = media.url;
          aud.controls = true;
          box.appendChild(aud);
          bubble.appendChild(box);
        } else {
          const card = document.createElement("div");
          card.className = "doc-card";
          card.innerHTML = `
            <div>
              <div class="doc-name"></div>
              <div class="doc-size">${formatBytes(media.size)}</div>
            </div>
            <div class="doc-actions">
              ${media.mime === "application/pdf" || media.mime === "text/plain" ? `<button class="doc-btn preview-btn" type="button">Open</button>` : ""}
              <a class="doc-btn" href="${media.url}" download="${escapeHtml(media.name)}">Save</a>
            </div>
          `;
          card.querySelector(".doc-name").textContent = media.name;
          const prevBtn = card.querySelector(".preview-btn");
          if (prevBtn) prevBtn.onclick = () => openModal(`<iframe src="${media.url}" title="${escapeHtml(media.name)}"></iframe>`);
          bubble.appendChild(card);
        }
      }

      if (cleanText) {
        const span = document.createElement("span");
        span.innerHTML = formatBody(cleanText, q);
        bubble.appendChild(span);
      } else if (!media && attName) {
        const span = document.createElement("span");
        span.style.color = "var(--muted)";
        span.textContent = "📎 " + attName + " (not in ZIP)";
        bubble.appendChild(span);
      }

      const tm = document.createElement("span");
      tm.className = "time";
      tm.textContent = m.time;
      bubble.appendChild(tm);

      row.appendChild(bubble);
      frag.appendChild(row);
    }

    messagesEl.appendChild(frag);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function openModal(html) {
    modalBody.innerHTML = html;
    modal.classList.add("open");
  }
  $("modalClose").onclick = () => { modal.classList.remove("open"); modalBody.innerHTML = ""; };
  modal.onclick = (e) => { if (e.target === modal) $("modalClose").click(); };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") $("modalClose").click(); });

  $("addTopBtn").onclick = () => fileInput.click();
  $("pickMainBtn").onclick = () => fileInput.click();
  $("dropZone").onclick = () => fileInput.click();
  $("dropZone").onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") fileInput.click(); };
  $("demoBtn").onclick = loadDemoChat;
  $("demoMainBtn").onclick = loadDemoChat;
  $("printBtn").onclick = () => window.print();
  $("menuBtn").onclick = () => sidebar.classList.toggle("open");

  fileInput.onchange = (e) => { if (e.target.files.length) handleFiles(e.target.files); fileInput.value = ""; };
  searchInput.oninput = () => { const c = chats.find(x => x.id === activeId); if (c) renderMessages(c); };
  filterSelect.onchange = () => { const c = chats.find(x => x.id === activeId); if (c) renderMessages(c); };

  ["dragover", "dragenter"].forEach(ev => {
    document.body.addEventListener(ev, (e) => { e.preventDefault(); $("dropZone").classList.add("drag"); });
  });
  ["dragleave", "drop"].forEach(ev => {
    document.body.addEventListener(ev, (e) => { e.preventDefault(); $("dropZone").classList.remove("drag"); });
  });
  document.body.addEventListener("drop", (e) => {
    if (e.dataTransfer && e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
  });
})();
