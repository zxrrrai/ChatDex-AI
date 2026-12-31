# ChatDex AI v2

> **Fork of [selvin-paul-raj/ChatDex-AI](https://github.com/selvin-paul-raj/ChatDex-AI)**, created by [Selvin PaulRaj K (@selvin-paul-raj)](https://github.com/selvin-paul-raj). The extension is his work; this fork only fixes the Notion connection.

## What v2 fixes

In v1, **Login with Notion** never finishes. The login relies on a hosted server that passes the Notion token to the extension through a Supabase project, and that project's address no longer exists (checked 31 December 2026). The extension keeps waiting until it times out.

v2 connects directly to Notion with your own token, so no server is involved. It also creates the "AI Chats" database on its own private page instead of the first page it finds.

> Capture, search, export, and sync your AI chats to Notion — right from ChatGPT & Gemini.

A Chrome Extension that indexes every prompt and AI response in real time, lets you search and navigate conversations, export as Markdown/JSON, and one-click sync to your own Notion database with clean study-notes formatting.

---

## Features

- **Real-Time Indexing** — Captures every prompt and AI response as you chat
- **Search & Navigate** — Filter prompts by keyword, click to scroll to any turn
- **Notion Sync** — Sync selected prompts or full conversations to Notion (code blocks, lists, headings, bold, italic, links)
- **Export** — Download as Markdown (.md) or JSON with full metadata
- **Multi-Platform** — ChatGPT and Gemini
- **Draggable Panel** — Collapsible dark sidebar, fully draggable, select-all controls
- **Study Notes Format** — Your question as a highlighted callout, AI answer as native Notion blocks

---

## Quick Start (3 Steps)

No backend needed. Clone, load, and connect with your own Notion token.

### 1. Clone

```bash
git clone https://github.com/zxrrrai/ChatDex-AI.git
```

### 2. Load in Chrome

1. Open `chrome://extensions/`
2. Enable **Developer mode** (top right)
3. Click **Load unpacked** → select the `ChatDex-AI/` folder inside the cloned repo

### 3. Connect Notion

1. Click the ChatDex AI extension icon → **Open Settings**
2. Click **Open Notion token page**, then **New token**. Choose the **Notion API** capability, create the token and copy it
3. Paste the token and click **Connect to Notion**
4. The extension creates a private **"ChatDex AI"** page with an **"AI Chats"** database in it (or reuses an existing one)
5. Go to [chatgpt.com](https://chatgpt.com) or [gemini.google.com](https://gemini.google.com) and start syncing!

The token is stored in this browser only and is sent only to `api.notion.com`. Tokens expire after at most 1 year; when yours does, create a new one and reconnect.

---

## How Notion Sync Looks

Your synced chats are formatted as clean study notes:

```
📝 Page: "How to use async/await in JavaScript"

┌─────────────────────────────────────────────┐
│ 💬  Explain async/await with examples        │  ← Your prompt (blue callout)
└─────────────────────────────────────────────┘

   ChatGPT Response                              ← Gray heading

   **async/await** is syntactic sugar over       ← Native paragraph with bold
   Promises that makes asynchronous code
   look synchronous.

   ### Basic Example                             ← Native heading

   ┌─ javascript ─────────────────────────┐
   │ async function fetchData() {          │     ← Native code block
   │   const res = await fetch('/api');    │
   │   return res.json();                  │
   │ }                                     │
   └──────────────────────────────────────┘

   - Cleaner than .then() chains                 ← Native bullet list
   - Easier error handling with try/catch

   ─────────────────────────────────────────     ← Divider between turns
```

Each page has database properties: **Name**, **Platform** (chatgpt/gemini), **Tags**, **Date**.

---

## Project Structure

```
ChatDex-AI/                       # Load this folder in Chrome
├── manifest.json                 # Permissions, content scripts, service worker
├── config.js                     # Pre-configured (no editing needed)
├── notionSetup.js                # Finds or creates the "AI Chats" database
├── background.js                 # Service worker — Notion API proxy, badge
├── content.js                    # Panel injection, indexing, MutationObserver
├── platformDetector.js           # Platform detection + CSS selectors
├── notionSync.js                 # Notion API — page creation, block formatting
├── exporter.js                   # Markdown / JSON export
├── utils.js                      # Utilities — extractText, debounce, storage
├── options.html/js/css           # Options page — Notion token + settings
├── popup.html/js/css             # Popup — quick stats + export
├── panel.css                     # Dark sidebar theme
└── icons/                        # Extension icons (16, 48, 128)
```

---

## How It Works

```
                  ┌──────────────┐
                  │   ChatGPT /  │
                  │   Gemini     │
                  └──────┬───────┘
                         │ Content Script
                         ▼
               ┌─────────────────────┐
               │  ChatDex AI Panel   │
               │  (index, search,    │
               │   select, export)   │
               └────────┬────────────┘
                        │ Sync
          ┌─────────────┼────────────────┐
          ▼             ▼                ▼
    ┌──────────┐  ┌───────────┐  ┌────────────┐
    │ Download │  │ Background│  │  Options   │
    │ MD/JSON  │  │  Worker   │  │  (token)   │
    └──────────┘  │ (CORS     │  └─────┬──────┘
                  │  proxy)   │        │
                  └─────┬─────┘        │
                        ▼              │
                  ┌───────────┐        │
                  │ Notion API│◄───────┘
                  └───────────┘
```

1. **Content Script** injects panel on ChatGPT/Gemini, indexes messages via MutationObserver
2. **Background Worker** proxies Notion API calls to bypass CORS
3. **Connecting**: Options page checks your Notion token and finds or creates the database
4. **Notion Sync**: Conversations converted to native Notion blocks and uploaded in chunks of 100

---

## Tech Stack

| Layer | Technology |
|---|---|
| Extension | Chrome Manifest V3, Vanilla JS, CSS |
| PDF export | Next.js on Vercel (serverless) |
| Integration | Notion API (personal access token) |
| Styling | GitHub-inspired dark theme |

---

## Contributing

1. Fork the repo
2. Create a branch: `git checkout -b feature/your-feature`
3. Commit: `git commit -m "Add your feature"`
4. Push: `git push origin feature/your-feature`
5. Open a Pull Request

---

## Credits

Original author: [Selvin PaulRaj K (@selvin-paul-raj)](https://github.com/selvin-paul-raj)
Original repository: [selvin-paul-raj/ChatDex-AI](https://github.com/selvin-paul-raj/ChatDex-AI)

---

## License

MIT, as stated by the original project
