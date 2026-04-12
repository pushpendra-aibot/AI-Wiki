# AI Wiki Clipper

![Demo Video]((link_placeholder))

AI Wiki Clipper is a Chrome extension that clips articles while you read and creates a structured markdown summary to build your AI knowledge wiki. It automatically reads the page content, uses an ultra-fast LLM (gpt-4o-mini) to generate a three-line summary, extracts relevant tags, and saves a clean markdown file you can easily drop into your personal wiki notes.

## Installation

1. Clone or download this repository.
2. Open Chrome and navigate to `chrome://extensions`.
3. Enable "Developer mode" in the top right.
4. Click "Load unpacked" and select the `ai-wiki-clipper` folder.
5. The extension icon will appear in your browser!

## Getting Your OpenAI API Key

1. Go to [platform.openai.com/api-keys](https://platform.openai.com/api-keys).
2. Create a new secret key.
3. Open the extension options in Chrome (Right click extension icon -> Options) and paste your key.

## How to Use

1. Navigate to any article, blog post, or long-read page.
2. Click the AI Wiki Clipper icon.
3. Click "Clip & Analyze". The AI will summarize the key points, connections, and suggested wiki actions.
4. Review the details, and click "Save to Wiki" to download a clean `.md` file containing both the original text and the intelligent summary.

## Project Structure

```
ai-wiki-clipper/
├── manifest.json             # Extension config (Manifest V3)
├── popup.html                # Main UI when you click the extension icon
├── popup.js                  # Popup logic — calls content script + background
├── content.js                # Injected into pages — extracts title, text, URL
├── background.js             # Service worker — makes API calls
├── options.html              # Settings page (API key, save folder preferences)
├── options.js                # Options page logic
├── styles.css                # Popup + options styling
├── icons/                    # Icons for standard Chrome usage
└── README.md
```

## Roadmap

- Batch ingestion
- Obsidian vault sync
- Auto-detect AI articles
- Wiki contradiction detection
- Export to CLAUDE.md schema
