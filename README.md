# WhatsApp Chat Viewer

Reading a 40 MB exported WhatsApp `.txt` file in Notepad is slow, and uploading personal chat backups to random websites puts phone numbers, receipts, and private photos at risk.

WhatsApp Chat Viewer solves that in one static page. Drop an exported `.zip` or `.txt` chat file into your browser and read the full conversation in a WhatsApp-style layout, with inline images, MP4 videos, OPUS voice notes, and PDF previews.

## What Works Out of the Box

- **Local ZIP extraction:** Uses the browser's built-in `DecompressionStream('deflate-raw')` API so archives never leave your device.
- **Android and iOS formats:** Parses both `DD/MM/YYYY, HH:MM - Name: Msg` and `[DD/MM/YYYY, HH:MM:SS] Name: Msg` exports, including multi-line messages.
- **Inline media and documents:** Displays JPG, PNG, and WebP images with click-to-zoom, plays MP4 videos and OPUS/M4A/MP3 audio inside bubbles, and opens PDFs in a modal preview.
- **Multi-chat sidebar and search:** Load multiple exported chats at once, switch which sender appears on the right ("Me"), filter by Media or Links, search text, and print to PDF.
- **Dark and light themes:** Matches WhatsApp's dark (`#0b141a`) and light (`#efeae2`) palettes.

## How to Use

1. In WhatsApp, open any chat and choose **More -> Export chat -> Include media**.
2. Open the live webpage (`https://oathanrex.github.io/whatsapp-chat-viewer/`).
3. Drag and drop the `.zip` or `.txt` file onto the viewer.

## Related Tools & Support

- Straighten skewed document photos or receipts from your chats with [PerspectiveFix](https://perspectivefix.app).
- Support future updates on [Buy Me a Coffee](https://buymeacoffee.com/oathanrex).

## License

All Rights Reserved © 2026 Oathan Rex.  
The hosted webpage is free for personal viewing. Copying, modifying, forking, or redistributing the source code is not permitted without written permission.
