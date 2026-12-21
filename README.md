# WhatsApp Chat Viewer

Reading a 40 MB exported WhatsApp `.txt` file in Notepad is slow, and uploading personal chat backups to random websites puts phone numbers, receipts, voice notes, and private photos at risk.

**WhatsApp Chat Viewer** solves that in one fast, offline-first web app. Drop any exported `.zip` or `.txt` chat backup into your browser and read, search, analyze, redact, and export everything locally with **zero server uploads**.

Live app: **https://oathanrex.github.io/whatsapp-chat-viewer/**

## Why It Beats Typical Online Viewers

| Feature | WhatsApp Chat Viewer | Typical Online Viewers |
| :--- | :---: | :---: |
| **100% Local Processing (`DecompressionStream`)** | Yes | Often server-uploaded |
| **Voice Notes Playlist Deck + OPUS ZIP Export** | Yes | Rare |
| **Privacy Redaction (Anonymize, Mask Contacts, Custom `[REDACTED]`)** | Yes | Rare |
| **Vault Passcode Lock** | Yes | No |
| **Multi-Chat Sidebar + Side-by-Side Chat Compare** | Yes | No |
| **PDF, Analytics PDF, HTML, JSON, CSV & Full ZIP Backup Export** | Yes | Basic PDF only |
| **Response Time, Conversation Starters & 48h+ Silence Gaps** | Yes | Basic message counts |
| **Starred / Bookmarked Messages (Exportable)** | Yes | Rare |

## Core Features

- **Local ZIP and TXT extraction:** Parses Android and iOS exports (`DD/MM/YYYY, HH:MM - Name: Msg` and `[DD/MM/YYYY, HH:MM:SS] Name: Msg`), including multi-line messages, using the browser's built-in `DecompressionStream('deflate-raw')` API.
- **Inline media and documents:** Previews JPG, PNG, and WebP images with click-to-zoom, plays MP4 videos and OPUS/M4A/MP3 audio inside chat bubbles, and opens PDFs in a modal viewer.
- **Dedicated Voice Notes deck:** Continuous playback, seek bar, speed toggle, sender index, and one-click **OPUS ZIP** download for all voice notes.
- **Deep chat analytics:** Total message counts, participant leaderboards, peak hours, word cloud, response times, conversation starters, and silence gaps (48h+).
- **Privacy-first redaction & exports:** Anonymize names, mask phone numbers/contacts, or redact custom sensitive terms as `[REDACTED]` before exporting to **PDF**, **Analytics PDF**, **HTML**, **JSON**, **CSV**, or **ZIP**.
- **Multi-chat workspace & bookmarks:** Load multiple chats, compare two chats, star/bookmark key messages, filter by Media/Links/Tags, search across messages, switch "Me" alignment, and lock the vault with a local passcode.
- **Keyboard shortcuts & Dark/Light themes:** Matches WhatsApp's dark (`#0b141a`) and light (`#efeae2`) palettes.

## How to Use

1. In WhatsApp, open any chat and choose **More -> Export chat -> Include media** (or **Without media** for `.txt` only).
2. Open [WhatsApp Chat Viewer](https://oathanrex.github.io/whatsapp-chat-viewer/).
3. Drag and drop the `.zip` or `.txt` file onto the viewer (or click **Sample Chat** to try the interactive demo instantly).

> Note: Encrypted database files (`msgstore.db.crypt14` / `crypt15`) require your 64-digit backup key and offline decryption first. Use WhatsApp's built-in Export Chat option for instant viewing.

## Related Tools & Support

- Straighten skewed document photos or receipts from your chats with [PerspectiveFix](https://perspectivefix.app).
- Support future updates on [Buy Me a Coffee](https://buymeacoffee.com/oathanrex).

## License

All Rights Reserved © 2026 Oathan Rex.  
The hosted webpage is free for personal viewing. Copying, modifying, forking, or redistributing the source code is not permitted without written permission.
