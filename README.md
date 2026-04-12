# 🧠 AI Personal Wiki & Custom Web Clipper

An intelligent, self-organizing "Second Brain" designed to help you capture, connect, and categorize web content entirely in plain text.

[![Watch the Demo](https://img.youtube.com/vi/cT01fu4cGhI/maxresdefault.jpg)](https://youtu.be/cT01fu4cGhI)

*(Click the image above to watch the full walkthrough on YouTube: https://youtu.be/cT01fu4cGhI)*

---

## 💡 Inspiration

This project was heavily inspired by **Andrej Karpathy's "LLM Knowledge Base Pattern."** His core philosophy is simple yet powerful: rather than locking your personal data inside complex, proprietary databases, knowledge should be stored in plain, human-readable Markdown files. This transparent structure allows both humans and AI models to seamlessly read, write, and version-control (via Git) your data over time, treating the AI as an active collaborator instead of just a conversational bot.

To operationalize this, I built a custom **Chrome Web Clipper extension** to funnel context-rich clippings straight into this markdown-native environment.

## 🚀 Key Features

*   **Custom Web Clipper (`ai-wiki-clipper`)**: A locally-run Chrome extension built with vanilla JS that instantly grabs context, highlights, and meta-data from any web page and formats it perfectly.
*   **AI Markdown Generation (`ai-wiki`)**: A backend intelligence layer that auto-tags, organizes, and writes the clipped data into a neatly structured Markdown knowledge base.
*   **Git-Backed, Future-Proof**: Because everything is Markdown, your data is 100% portable, searchable, and version-controllable. No vendor lock-in.

## 📂 Project Structure

This repository is split into two primary components:

1.  **`ai-wiki-clipper/`**: The frontend Chrome Extension. It allows one-click saving of web context without leaving the browser tab.
2.  **`ai-wiki/`**: The core wiki server and intelligence engine. It ingests the data from the clipper, applies LLM processing to infer tags/categories, and renders out standard `.md` files.
3.  **Documentation**: See the `Personal_AI_Wiki_Plan.md` and `System_Design_and_Architecture.md` files for deep dives into the technical specifications and data flow.

## 🛠️ How to Setup

### 1. Install the Custom Web Clipper
1. Open Google Chrome or any Chromium-based browser.
2. Navigate to `chrome://extensions/`.
3. Enable **Developer mode** in the top right corner.
4. Click **Load unpacked** and select the `ai-wiki-clipper` folder from this repository.
5. The AI Wiki Clipper icon will now appear in your browser toolbar!

### 2. Coming Soon
*(Add instructions here detailing how to boot up the python/node backend server in `ai-wiki`)*

---

### Links
- **Video Walkthrough**: [YouTube Demo](https://youtu.be/cT01fu4cGhI)

---
*Built as part of Assignment 1. "I Built an AI That Remembers EVERYTHING For Me."*
