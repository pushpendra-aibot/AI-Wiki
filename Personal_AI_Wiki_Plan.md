# 🧠 Personal AI Knowledge Wiki — Implementation Plan
> Based on Andrej Karpathy's LLM Knowledge Base Pattern

---

## What You're Building

A living, compounding knowledge base about the AI world — maintained almost entirely by an LLM. You source articles, tweets, papers, and podcast notes; the LLM reads each one, extracts key insights, and weaves them into a structured wiki of interlinked markdown files.

Over weeks and months, the wiki grows richer with every source you add. Nothing is re-discovered from scratch on every question — the synthesis is already there.

> **The key difference vs. RAG (ChatGPT uploads, NotebookLM):**
> RAG re-derives answers from raw files every time. This wiki compiles knowledge once and keeps it current. Cross-references are already drawn. Contradictions are already flagged. The more you add, the better it gets.

---

## Architecture: The Three Layers

| Layer | Name | Description |
|-------|------|-------------|
| Layer 1 | Raw Sources | Your curated collection: articles, papers, PDFs, tweets, podcast transcripts. **Immutable** — the LLM reads from them, never modifies them. Source of truth. |
| Layer 2 | The Wiki | LLM-generated and LLM-maintained markdown files: entity pages, concept pages, summaries, comparisons, an index, a log. **You read it; the LLM writes it.** |
| Layer 3 | The Schema (CLAUDE.md) | A configuration document that tells the LLM how the wiki is structured, what conventions to follow, and what workflows to run. You and the LLM co-evolve this over time. |

---

## Folder Structure

Create this directory on your computer. The wiki is just plain markdown files — open in VS Code, Typora, or any editor you prefer.

```
ai-wiki/
├── CLAUDE.md              ← Schema file (instructions for the LLM)
├── raw/                   ← Layer 1: all source documents (immutable)
│   ├── articles/
│   ├── papers/
│   ├── tweets/
│   ├── podcasts/
│   └── assets/            ← Downloaded images
└── wiki/                  ← Layer 2: LLM-maintained markdown files
    ├── index.md           ← Master catalog of all wiki pages
    ├── log.md             ← Append-only operation log
    ├── overview.md        ← High-level synthesis of everything
    ├── entities/          ← Pages for companies, people, models
    │   ├── openai.md
    │   ├── anthropic.md
    │   ├── gpt-5.md
    │   └── andrej-karpathy.md
    ├── concepts/          ← Pages for ideas, techniques, trends
    │   ├── reasoning-models.md
    │   ├── rlhf.md
    │   └── agentic-systems.md
    └── sources/           ← One summary page per ingested article
        ├── gpt5-openai-2026-04.md
        └── karpathy-wiki-pattern.md
```

---

## The Schema — CLAUDE.md Template

This is the most important file. Create `CLAUDE.md` at the root of your `ai-wiki/` folder with the following content. The LLM reads this at the start of every session to understand how to behave.

```markdown
# CLAUDE.md — AI Wiki Schema

## Purpose
This is a personal wiki tracking the AI world: companies, models,
research, people, and trends. The LLM maintains the wiki/ directory.
I (Pushpendra) source the raw material.

## Directory Layout
- raw/      → Source documents. Never modify.
- wiki/     → LLM-maintained markdown. You own this.
- CLAUDE.md → This file.

## On Every Ingest
1. Read the new source in raw/
2. Discuss key takeaways with me
3. Write a summary page in wiki/sources/
4. Update wiki/index.md
5. Update or create relevant entity/concept pages
6. Flag contradictions with existing content
7. Append an entry to wiki/log.md
   Format: ## [YYYY-MM-DD] ingest | <Title>

## On Every Query
1. Read wiki/index.md first
2. Drill into relevant pages
3. Synthesize and answer with citations
4. If the answer is valuable, file it as a new wiki page

## On Lint
Check for: contradictions, orphan pages, stale claims,
missing cross-references, data gaps.

## Page Conventions
- All pages use YAML frontmatter (title, tags, updated, sources)
- Internal links use [[wiki-style]] syntax
- Each entity page has: Overview, Key Facts, Timeline, Links
- Each concept page has: Definition, Why It Matters, Key Players, Links
```

---

## The Three Core Operations

### 1. Ingest — Adding a New Source

This is your most common workflow. Do it one source at a time for best results.

1. Drop the article/PDF/markdown file into the correct `raw/` subfolder.
2. Open Claude Code. Type: `Ingest: raw/articles/gpt5-blog.md`
3. The LLM reads the source, asks you what to emphasize, then writes a summary page in `wiki/sources/`.
4. It updates `wiki/index.md` and touches relevant entity/concept pages.
5. It appends to `wiki/log.md` with a timestamped entry.
6. Browse the updated wiki in your markdown editor. Follow the links.

> **💡 Tip: Use your AI Wiki Clipper Chrome Extension**
> The Chrome extension clips any article to `raw/articles/` with one click and pre-generates a 3-line preview using GPT-4o-mini. This cuts ingestion time to under 30 seconds per article.

### 2. Query — Asking Questions

Ask any question and the LLM synthesizes an answer from the wiki it has built.

- `"What are the key differences between GPT-5 and Gemini Ultra?"`
- `"What has Andrej Karpathy said about agentic systems?"`
- `"What claims in the wiki have been contradicted by newer sources?"`
- `"Generate a one-page briefing on the state of reasoning models."`

> **💡 Pro tip:** If the LLM produces a great comparison table or synthesis, tell it: _"File this as wiki/concepts/gpt5-vs-gemini.md"_. Your explorations become part of the knowledge base, not lost in chat history.

### 3. Lint — Keeping the Wiki Healthy

Run this periodically (weekly or after every 10 ingests). Tell the LLM: `"Lint the wiki."`

- Finds contradictions between pages
- Flags stale claims superseded by newer sources
- Identifies orphan pages with no inbound links
- Finds important concepts mentioned but lacking their own page
- Suggests new questions to investigate
- Recommends new sources to look for

---

## Two Special Files: index.md and log.md

| File | Purpose | Format |
|------|---------|--------|
| `index.md` | Content-oriented catalog. The LLM reads this first on every query to find relevant pages. | Page list with link, one-line summary, and metadata. Organized by category: entities, concepts, sources. |
| `log.md` | Chronological append-only record of every ingest, query, and lint pass. | Each entry starts with `## [YYYY-MM-DD] type | Title` so it's easily grep-able. |

**Sample log entry format:**

```
## [2026-04-11] ingest | GPT-5 Released by OpenAI
Source: raw/articles/gpt5-openai-2026-04.md
Pages updated: openai.md, gpt-models.md, reasoning-models.md
Pages created: gpt-5.md
Contradictions found: None

## [2026-04-08] query | State of reasoning models
Filed answer as: wiki/concepts/reasoning-models-2026-state.md
```

---

## Your Daily Workflow

| Time | Action |
|------|--------|
| Morning | Clip 2–3 AI articles using the Chrome extension. Each clip lands in `raw/articles/` with a pre-generated 3-line preview. |
| Midday | Open Claude Code, run: `"Ingest today's articles"`. Review updated pages in your markdown editor. |
| As needed | Ask the wiki a question. File good answers back in. Browse cross-links. |
| Weekly | Run a lint pass. Ask the LLM to list orphan pages. Review the log for patterns. |

---

## Tools & Setup

### Required

- **AI Wiki Clipper (Chrome Extension)** — the extension you're building. Primary tool for clipping articles into `raw/` with LLM-powered previews.
- **Claude Code (CLI)** — your LLM agent that writes and maintains the wiki after each ingest.
- **A markdown editor** — VS Code (recommended, free), Typora, iA Writer, or any editor you prefer.

### Optional: If You Use Obsidian

Obsidian is not required — the wiki is plain markdown files that work in any editor. But if you use Obsidian as your viewer, these two plugins add useful capabilities:

| Plugin | Why You Might Want It |
|--------|----------------------|
| Dataview | Runs queries over page frontmatter. Generates dynamic tables of recently updated pages, pages by tag, source counts, etc. |
| Graph Analysis | Visual map of which wiki pages link to which. Useful for spotting orphan pages during lint passes. |

### Optional: Version Control

Your wiki is just a folder of markdown files. Initialize a git repo in `ai-wiki/` and you get full version history, branching for experiments, and free backup via a private GitHub repo.

```bash
cd ai-wiki
git init
git add .
git commit -m "Initial wiki setup"
```

---

## Wiki Page Templates

Share these with your LLM agent in `CLAUDE.md` so every page follows a consistent structure.

### Entity Page (company, person, model)

```markdown
---
title: OpenAI
type: entity
tags: [company, usa, gpt]
updated: 2026-04-11
sources: 12
---

# OpenAI

## Overview
One-paragraph summary of what this entity is and why it matters.

## Key Facts
- Founded: 2015
- CEO: Sam Altman
- Key models: GPT-4, GPT-5

## Timeline
| Date | Event |
|------|-------|
| 2024-03 | GPT-4 Turbo released |

## Connections
- [[gpt-5]] — flagship model
- [[sam-altman]] — CEO
- [[microsoft]] — major investor

## Sources
- [[sources/gpt5-openai-2026-04]]
```

### Concept Page (idea, technique, trend)

```markdown
---
title: Reasoning Models
type: concept
tags: [research, inference, chain-of-thought]
updated: 2026-04-11
---

# Reasoning Models

## Definition
Models that generate explicit reasoning steps before producing an answer.

## Why It Matters
Reasoning models outperform standard models on complex tasks...

## Key Players
- [[openai]] — o1, o3 series
- [[anthropic]] — Claude's extended thinking
- [[deepseek]] — DeepSeek-R1

## Open Questions
- Does chain-of-thought actually reflect internal computation?

## Sources
- [[sources/reasoning-survey-2025]]
```

---

## Getting Started: Step-by-Step

1. Create the folder structure shown above.
2. Open `ai-wiki/` in VS Code (or your preferred markdown editor).
3. Copy the `CLAUDE.md` template above and customize the domain description.
4. Create `wiki/index.md` and `wiki/log.md` as empty files with just a `#` heading each.
5. Find your first source: one good AI article you've read recently. Use your AI Wiki Clipper extension to clip it to `raw/articles/`, or paste the text manually as a `.md` file.
6. Open Claude Code in the `ai-wiki/` directory. Type: `"Read CLAUDE.md, then ingest raw/articles/first-article.md"`
7. Watch the wiki come to life. Open `wiki/index.md` as your starting point.
8. Add 3–5 more sources. Run a lint pass. Ask the wiki a question.

---

## Integration with AI Wiki Clipper Chrome Extension

The Chrome extension is the front door to this wiki system. Here's how the two pieces fit together:

| Extension Feature | Wiki System Role |
|-------------------|-----------------|
| One-click clip | Saves article to `raw/articles/` with clean markdown + YAML frontmatter. |
| 3-line preview | GPT-4o-mini generates: key insight, connections to wiki topics, which pages to update. This is your pre-ingest briefing. |
| Tags | Auto-tags feed into the YAML frontmatter, making the file ready for queries. |
| Suggested filename | Uses the LLM's `suggestedFilename` to name the file consistently with wiki conventions. |

---

## Roadmap

| Phase | Feature | Description |
|-------|---------|-------------|
| Phase 1 ✅ | Core Wiki | Folder structure, CLAUDE.md schema, VS Code setup. Manual ingest via Claude Code. **(Start here)** |
| Phase 2 🔨 | Chrome Extension | AI Wiki Clipper — one-click clip with GPT-4o-mini preview. Saves to `raw/` automatically. |
| Phase 3 | Auto-Ingest | Scheduled Claude Code job that ingests new files in `raw/` automatically every morning. |
| Phase 4 | Batch Sources | Ingest multiple sources at once with a summary of all changes made. |
| Phase 5 | Wiki Search UI | A local web app (simple HTML) that searches the wiki and shows results with cross-links. |

---

> **The Key Insight to Remember**
>
> Humans abandon wikis because maintenance is tedious. The LLM doesn't get bored, doesn't forget to update a cross-reference, and can touch 15 files in one pass. Your job is to curate sources and ask good questions. The LLM handles everything else.
>
> **Start small: one article today, five by the end of the week.**
