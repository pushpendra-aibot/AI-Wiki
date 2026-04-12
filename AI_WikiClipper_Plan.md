# AI Wiki Clipper — Chrome Extension
## Complete Implementation Plan for Claude Code

---

## What You're Building

A Chrome extension called **AI Wiki Clipper** that:
1. Reads the current webpage you're on
2. Sends the content to Claude API
3. Generates a **3-line "what this adds to your knowledge base" preview**
4. Saves the article as a clean markdown file to your wiki's `raw/` folder
5. Suggests which existing wiki pages this source would update

---

## Project Structure

```
ai-wiki-clipper/
├── manifest.json             # Extension config (Manifest V3)
├── popup.html                # Main UI when you click the extension icon
├── popup.js                  # Popup logic — calls content script + background
├── content.js                # Injected into pages — extracts title, text, URL
├── background.js             # Service worker — makes Claude API calls
├── options.html              # Settings page (API key, save folder preferences)
├── options.js                # Options page logic
├── styles.css                # Popup + options styling
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```

---

## Phase 1 — Manifest & Basic Extension Shell

### File: `manifest.json`

```json
{
  "manifest_version": 3,
  "name": "AI Wiki Clipper",
  "version": "1.0",
  "description": "Clip articles to your AI knowledge wiki with LLM-powered previews",
  "permissions": [
    "activeTab",
    "storage",
    "scripting",
    "downloads"
  ],
  "host_permissions": [
    "https://api.openai.com/*"
  ],
  "action": {
    "default_popup": "popup.html",
    "default_icon": {
      "16": "icons/icon16.png",
      "48": "icons/icon48.png",
      "128": "icons/icon128.png"
    }
  },
  "background": {
    "service_worker": "background.js"
  },
  "content_scripts": [
    {
      "matches": ["<all_urls>"],
      "js": ["content.js"],
      "run_at": "document_idle"
    }
  ],
  "options_ui": {
    "page": "options.html",
    "open_in_tab": true
  }
}
```

**Claude Code Prompt for Phase 1:**
> "Create a Chrome Extension Manifest V3 project called 'AI Wiki Clipper'. Set up the full folder structure as listed above. Create placeholder files for all JS/HTML files. Create simple placeholder PNG icons (16x16, 48x48, 128x128) using canvas in a setup script. Use the manifest.json I provided."

---

## Phase 2 — Content Script (Page Reader)

### File: `content.js`

This script runs on every page and extracts clean content.

**What it must do:**
- Extract `document.title`
- Extract `window.location.href`
- Extract the main article text (use `document.body.innerText`, but try `article` tag first, then `main`, then fallback to body)
- Extract meta description if available
- Trim content to first 3000 characters to stay within API limits
- Listen for a message from `popup.js` asking for page data and respond with a structured object

**Expected message response shape:**
```js
{
  title: "GPT-5 Released by OpenAI — What's New",
  url: "https://openai.com/blog/gpt-5",
  description: "Meta description text here",
  excerpt: "First 3000 chars of main article text...",
  domain: "openai.com",
  clippedAt: "2026-04-11T10:30:00Z"
}
```

**Claude Code Prompt for Phase 2:**
> "Write `content.js` for a Chrome MV3 extension. It should listen for a chrome.runtime.onMessage event with type `GET_PAGE_CONTENT`. When triggered, it extracts the page title, URL, meta description, and main article text (prefer article > main > body). Trim the text to 3000 characters. Return a structured object with title, url, description, excerpt, domain, and clippedAt (ISO timestamp). Handle edge cases where article content may not exist."

---

## Phase 3 — Background Service Worker (Claude API Caller)

### File: `background.js`

This is the brain — it takes page content and calls Claude API.

**What it must do:**
- Listen for message type `ANALYZE_CONTENT` with page data payload
- Retrieve the OpenAI API key from `chrome.storage.sync`
- Make a `fetch()` POST call to `https://api.openai.com/v1/chat/completions`
- Use model `gpt-4o-mini` (fast + cheap, ideal for this — ~$0.0002 per clip)
- Return structured JSON with the 3-line analysis

**The exact API call format:**
```js
fetch("https://api.openai.com/v1/chat/completions", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${apiKey}`
  },
  body: JSON.stringify({
    model: "gpt-4o-mini",
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: "You are a knowledge wiki assistant. Always respond with valid JSON only."
      },
      {
        role: "user",
        content: `You are maintaining a personal AI knowledge wiki. A new article has been clipped.

Article Title: {{title}}
Source: {{domain}}
URL: {{url}}
Excerpt: {{excerpt}}

Respond ONLY with valid JSON in this exact format:
{
  "line1": "Key insight: what new idea or fact this article introduces",
  "line2": "Connections: which AI topics, people, or concepts this links to",
  "line3": "Wiki action: which pages to update or create (e.g. 'Update: openai.md, gpt-models.md | Create: gpt-5.md')",
  "tags": ["tag1", "tag2", "tag3"],
  "suggestedFilename": "gpt-5-openai-release.md"
}`
      }
    ]
  })
})
```

**Claude Code Prompt for Phase 3:**
> "Write `background.js` for a Chrome MV3 extension service worker. It listens for messages with type `ANALYZE_CONTENT`. It fetches the OpenAI API key from chrome.storage.sync (key name: 'openaiApiKey'). It calls the OpenAI Chat Completions API (https://api.openai.com/v1/chat/completions) using gpt-4o-mini with response_format json_object and the system + user message structure I've provided, substituting title, domain, url, excerpt from the message payload. Parse the JSON from choices[0].message.content and send it back to the caller. Handle API errors gracefully and return an error object if the call fails."

---

## Phase 4 — Popup UI

### File: `popup.html` + `popup.js` + `styles.css`

**UI States:**

**State 1 — Initial (no API key set):**
```
┌─────────────────────────────┐
│  🧠 AI Wiki Clipper         │
│                             │
│  ⚠️  Add your API key first  │
│  [Open Settings]            │
└─────────────────────────────┘
```

**State 2 — Ready to clip:**
```
┌─────────────────────────────┐
│  🧠 AI Wiki Clipper         │
│  openai.com                 │
│  GPT-5 Released by OpenAI   │
│                             │
│  [✂️  Clip & Analyze]        │
│                             │
│  ⚙️ Settings                │
└─────────────────────────────┘
```

**State 3 — Loading:**
```
┌─────────────────────────────┐
│  🧠 AI Wiki Clipper         │
│                             │
│  ⏳ Analyzing with Claude...│
└─────────────────────────────┘
```

**State 4 — Analysis result:**
```
┌─────────────────────────────────┐
│  🧠 AI Wiki Clipper             │
│                                 │
│  💡 GPT-5 introduces native     │
│     multimodal reasoning...     │
│                                 │
│  🔗 Links to: openai.md,        │
│     reasoning-models.md         │
│                                 │
│  📝 Update: openai.md           │
│     Create: gpt-5.md            │
│                                 │
│  Tags: #openai #gpt #reasoning  │
│                                 │
│  [💾 Save to Wiki]  [✕ Dismiss] │
└─────────────────────────────────┘
```

**What `popup.js` must do:**
1. On load: check if API key exists in `chrome.storage.sync`
2. Send `GET_PAGE_CONTENT` message to content script to get page data
3. Display domain + title in ready state
4. On "Clip & Analyze" click: send `ANALYZE_CONTENT` to background.js
5. Show loading state during API call
6. Render the 3-line analysis result with tags
7. On "Save to Wiki" click: trigger a file download of the markdown file

**The saved markdown file format:**
```markdown
---
title: "GPT-5 Released by OpenAI"
source: "https://openai.com/blog/gpt-5"
domain: "openai.com"
clipped: "2026-04-11"
tags: [openai, gpt, reasoning]
wiki_update: "openai.md, gpt-models.md"
wiki_create: "gpt-5.md"
---

# GPT-5 Released by OpenAI

> **Wiki Note:** GPT-5 introduces native multimodal reasoning...
> **Connects to:** openai.md, reasoning-models.md
> **Action:** Update openai.md | Create gpt-5.md

---

[Full article excerpt follows]

{{full excerpt text}}
```

**Claude Code Prompt for Phase 4:**
> "Write popup.html, popup.js, and styles.css for a Chrome extension popup. The popup has 4 states: no-api-key, ready, loading, and result. popup.js should: (1) check chrome.storage.sync for 'anthropicApiKey', (2) message the active tab's content script with GET_PAGE_CONTENT to get page data, (3) on button click send ANALYZE_CONTENT to background.js via chrome.runtime.sendMessage, (4) render the returned JSON as a 3-line analysis UI, (5) on 'Save to Wiki' generate a markdown string with YAML frontmatter and trigger chrome.downloads.download with a blob URL. Style it cleanly — dark background (#1a1a2e), accent color (#7c3aed), width 340px, modern sans-serif font."

---

## Phase 5 — Options/Settings Page

### File: `options.html` + `options.js`

**Settings to expose:**
- OpenAI API Key (password input, stored in `chrome.storage.sync` as `openaiApiKey`)
- Default save folder name (e.g. `wiki-raw`) — used as subfolder in Downloads
- Wiki context: a text area where user can paste a short description of their wiki topics so the model gives more targeted suggestions (stored and prepended to every API call)

**Claude Code Prompt for Phase 5:**
> "Write options.html and options.js for a Chrome extension settings page. It should have: (1) an OpenAI API Key field (type=password) with a placeholder 'sk-...' saved to chrome.storage.sync as 'openaiApiKey', (2) a Save Folder field saved as 'saveFolder' defaulting to 'wiki-raw', (3) a textarea for 'Wiki Context' (max 500 chars) saved as 'wikiContext' — this will be prepended to LLM prompts, (4) a Save button that shows a success toast. Style it cleanly matching the popup's dark purple theme."

---

## Phase 6 — README + GitHub Setup

### `README.md` must include:

1. What it does (1 paragraph)
2. Demo video (embed link at top)
3. Installation steps (Load unpacked in Chrome)
4. How to get an Anthropic API key
5. Usage walkthrough
6. Project structure explanation
7. Future roadmap

**Claude Code Prompt for Phase 6:**
> "Write a README.md for the AI Wiki Clipper Chrome extension. Include sections: Overview, Demo (placeholder for video link), Installation, Getting Your API Key, How to Use, Project Structure, and Roadmap. The roadmap should include: batch ingestion, Obsidian vault sync, auto-detect AI articles, wiki contradiction detection, and export to CLAUDE.md schema."

---

## Full Build Sequence for Claude Code

Run these prompts **in order** in a single Claude Code session:

```
1. "Initialize a Chrome Extension project called ai-wiki-clipper with Manifest V3. Create the full folder structure."

2. "Now implement content.js to extract page content and respond to GET_PAGE_CONTENT messages."

3. "Now implement background.js as a service worker that calls the Anthropic API with the prompt template and returns structured JSON."

4. "Now implement popup.html, popup.js, and styles.css with the 4 UI states and Save to Wiki download functionality."

5. "Now implement options.html and options.js for the settings page."

6. "Now write README.md with all sections."

7. "Do a final review — check all chrome.runtime.sendMessage calls have matching listeners, ensure manifest permissions match all APIs used, and confirm downloads permission is declared."
```

---

## Testing Checklist

Before recording your demo video, verify:

- [ ] Extension loads in Chrome without errors (`chrome://extensions` → Load unpacked)
- [ ] Options page saves API key correctly
- [ ] Popup shows page title and domain on a real article
- [ ] "Clip & Analyze" button triggers loading state
- [ ] API call returns and renders 3-line analysis
- [ ] Tags display correctly
- [ ] "Save to Wiki" downloads a `.md` file with correct YAML frontmatter
- [ ] Works on: a blog post, a tweet thread, an arxiv paper page

---

## Key Technical Notes

- **API Cost:** Using `gpt-4o-mini` costs ~$0.0002 per clip. 1000 clips = $0.20. Extremely cheap.
- **No backend needed:** API calls go directly from the extension's service worker to OpenAI. No server.
- **File saving:** Chrome extensions can't write to arbitrary folders — files go to Downloads. User moves them to their wiki manually (or you add a folder picker in Phase 2).
- **Content limit:** 3000 char excerpt keeps API calls fast and cheap. gpt-4o-mini processes this in ~1-2 seconds.
- **Storage:** `chrome.storage.sync` syncs settings across devices if user is signed into Chrome.
- **Get your OpenAI key:** Go to https://platform.openai.com/api-keys → Create new secret key → paste it in the extension's Options page.

---

## Estimated Build Time with Claude Code

| Phase | Time |
|-------|------|
| Phase 1-2 (Shell + Content Script) | 15 min |
| Phase 3 (Background + API) | 20 min |
| Phase 4 (Popup UI) | 25 min |
| Phase 5 (Options) | 15 min |
| Phase 6 (README) | 10 min |
| Testing & Fixes | 30 min |
| **Total** | **~2 hours** |
