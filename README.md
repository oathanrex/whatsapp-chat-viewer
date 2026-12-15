# WhatsApp Chat Viewer

A fast, **100% offline, client-side** WhatsApp chat backup viewer for exported `.zip` and `.txt` files. Everything runs locally inside your browser — zero server uploads, zero external dependencies.

## Features
- **Zero-Dependency ZIP & TXT Parsing**: Uses browser-native `DecompressionStream('deflate-raw')` to extract WhatsApp exports locally.
- **Inline Media & Documents**: Renders photos (with lightbox zoom), MP4 videos, OPUS/M4A/MP3 voice notes, and PDF/DOCX document cards with preview and download.
- **Android & iOS Support**: Parses both `DD/MM/YYYY, HH:MM - Name: Msg` and `[DD/MM/YYYY, HH:MM:SS] Name: Msg` formats.
- **Multi-Chat Sidebar & Perspective Toggle**: Load multiple chats, choose who appears on the right ("Me"), filter by Media/Links, search text, and export clean PDFs via Print.
- **Dark & Light Themes**: Matches WhatsApp's dark (`#0b141a`) and light (`#efeae2`) palettes.

## Usage
1. Export any chat from WhatsApp (`Menu → More → Export chat → Include media`).
2. Open `index.html` locally or host on GitHub Pages (`https://oathanrex.github.io/whatsapp-chat-viewer/`).
3. Drop your `.zip` or `.txt` file into the viewer.

## License
All Rights Reserved © 2026 Oathan Rex.  
Hosted webpage is free for personal use. Copying, modifying, or redistributing the source code is not permitted without written permission.
