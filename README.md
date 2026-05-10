<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=6,11,20&height=160&section=header&text=AI-Wiki&fontSize=48&fontColor=fff&fontAlignY=38&desc=Your%20Personal%20Second%20Brain%2C%20LLM-Powered&descAlignY=58&descSize=16&descColor=c9b8ff&animation=fadeIn" />

</div>

<div align="center">

![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-4285F4?style=for-the-badge&logo=google-chrome&logoColor=white)
![GPT-4o-mini](https://img.shields.io/badge/GPT--4o--mini-412991?style=for-the-badge&logo=openai&logoColor=white)
![Local First](https://img.shields.io/badge/Local--First-Markdown%20Native-22C55E?style=for-the-badge)
![MV3](https://img.shields.io/badge/Manifest-V3-orange?style=for-the-badge)

</div>

---

## What This Is

Most bookmarking tools save URLs. This saves **understanding**.

AI-Wiki is a local-first, markdown-native personal knowledge base with an intelligent Chrome clipper. Clip any webpage → GPT-4o-mini extracts insights, tags, and topic connections → saved as structured, queryable markdown on your own machine. No SaaS. No lock-in. Just your knowledge, organised by AI, owned by you.

> Inspired by [Andrej Karpathy's LLM knowledge base pattern](https://twitter.com/karpathy) — adapted into a full production system with a browser extension frontend.

---

## Architecture

```
┌─────────────────────────────────┐
│      AI Wiki Clipper            │  Chrome Extension (MV3)
│  ┌──────────┐  ┌─────────────┐  │  • Content extraction (up to 15K chars)
│  │ popup.js │  │background.js│  │  • GPT-4o-mini analysis (~$0.0002/clip)
│  └──────────┘  └─────────────┘  │  • Markdown generation with frontmatter
└──────────────┬──────────────────┘
               │ downloads structured .md
               ▼
┌─────────────────────────────────┐
│         raw/                    │  Layer 1 — Immutable Source Store
│  article-slug.md                │  • Verbatim clipped content
│  paper-title.md                 │  • Never edited after ingestion
│  ...                            │
└──────────────┬──────────────────┘
               │ LLM ingest workflow
               ▼
┌─────────────────────────────────┐
│         wiki/                   │  Layer 2 — Living Knowledge Base
│  rag-systems.md                 │  • LLM-synthesised pages
│  agent-architectures.md         │  • Cross-linked concepts
│  llm-evaluation.md              │  • Tagged, versioned, queryable
│  ...                            │
└─────────────────────────────────┘
               │
               ▼
         CLAUDE.md                   Layer 3 — LLM Configuration
                                     • System schema for the LLM
                                     • Ingest / query / lint workflows
```

---

## Chrome Extension — AI Wiki Clipper

### What It Does

| Step | Action |
|:---|:---|
| **1. Clip** | Click the extension on any page — extracts title, URL, meta, and up to 15K chars of clean text |
| **2. Analyse** | GPT-4o-mini identifies key insights, topic connections, tags, and a suggested filename |
| **3. Review** | Preview the analysis in the popup before saving |
| **4. Save** | One click generates a structured `.md` file with YAML frontmatter, downloaded to your wiki folder |

### Cost
~**$0.0002 per clip** using GPT-4o-mini. Clip 100 articles = $0.02.

### Setup

1. Clone the repo
2. Go to `chrome://extensions` → Enable Developer Mode → Load Unpacked → select `ai-wiki-clipper/`
3. Open the extension options → paste your OpenAI API key → set your save folder
4. Start clipping

---

## Knowledge Base Structure

```
ai-wiki/
├── CLAUDE.md          # LLM system schema — rules, workflows, metadata spec
├── raw/               # Immutable clipped sources (never edited)
│   ├── article-1.md
│   └── paper-1.md
└── wiki/              # LLM-synthesised knowledge pages (living documents)
    ├── topic-1.md
    └── topic-2.md
```

### Three Workflows

```python
workflows = {
    "ingest" : "raw/ → LLM reads source → creates/updates wiki/ page → logs entry",
    "query"  : "natural language question → LLM searches wiki/ → synthesises answer with citations",
    "lint"   : "LLM sweeps wiki/ → flags stale pages, broken links, missing metadata, contradictions",
}
```

### Metadata Schema (every wiki page)

```yaml
---
title: "RAG Evaluation Frameworks"
tags: [rag, evaluation, llmops, ragas]
sources: [raw/ragas-paper.md, raw/langsmith-blog.md]
created: 2026-05-10
updated: 2026-05-10
status: active   # active | stale | deprecated
---
```

---

## Sacred Rules (from CLAUDE.md)

```
raw/  is immutable — sources are never edited after ingestion.
Pages are deprecated, not deleted — knowledge has provenance.
Every wiki page must cite its raw/ sources.
The LLM maintains the wiki; the human curates what gets clipped.
```

---

## Stack

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Chrome MV3](https://img.shields.io/badge/Chrome%20MV3-4285F4?style=flat-square&logo=google-chrome&logoColor=white)
![OpenAI](https://img.shields.io/badge/GPT--4o--mini-412991?style=flat-square&logo=openai&logoColor=white)
![Markdown](https://img.shields.io/badge/Markdown%20Native-000000?style=flat-square&logo=markdown&logoColor=white)
![Claude](https://img.shields.io/badge/Claude%20Compatible-CC785C?style=flat-square&logo=anthropic&logoColor=white)

---

## Roadmap

- [ ] Batch processing — clip multiple tabs at once
- [ ] Obsidian vault integration
- [ ] Contradiction detection across wiki pages
- [ ] Local LLM support (Ollama) for fully offline operation
- [ ] Query CLI — ask questions against the wiki from terminal

---

## Why Markdown-Native?

> "Your knowledge base should outlive every tool you use to build it."

Markdown files are readable by any editor, searchable by any tool, version-controllable by git, and ingestible by any LLM — today and in ten years. No proprietary format. No export problem. No vendor.

---

<div align="center">

Built by [Pushpendra Kumar Sharma](https://github.com/pushpendra-aibot) · [LinkedIn](https://www.linkedin.com/in/pushpendra/)

<img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=6,11,20&height=80&section=footer&animation=fadeIn" />

</div>
