# 🧠 Personal AI Knowledge Wiki — System Design & Architecture
> For use with Antigravity / Claude Code to guide implementation

---

## Table of Contents

1. [Requirements](#1-requirements)
2. [High-Level Architecture](#2-high-level-architecture)
3. [Component Deep Dives](#3-component-deep-dives)
4. [Data Models](#4-data-models)
5. [API & Prompt Design](#5-api--prompt-design)
6. [Data Flow Diagrams](#6-data-flow-diagrams)
7. [Scale & Evolution](#7-scale--evolution)
8. [ADR-001: Storage Format](#adr-001-wiki-storage---markdown-files-vs-database)
9. [ADR-002: Index Strategy](#adr-002-wiki-navigation---flat-file-index-vs-vector-embeddings)
10. [ADR-003: LLM Agent Interface](#adr-003-llm-agent-interface---claude-code-cli-vs-custom-api-wrapper)
11. [ADR-004: LLM Provider for Chrome Extension](#adr-004-llm-provider-for-chrome-extension---openai-vs-anthropic)
12. [Error Handling & Edge Cases](#12-error-handling--edge-cases)
13. [Security Considerations](#13-security-considerations)

---

## 1. Requirements

### 1.1 Functional Requirements

| # | Requirement | Priority |
|---|-------------|----------|
| F1 | Clip any webpage to `raw/articles/` as clean markdown with YAML frontmatter | Must |
| F2 | Generate a 3-line "what this adds to your wiki" preview before saving | Must |
| F3 | LLM reads a new source and creates/updates wiki pages automatically | Must |
| F4 | Maintain `wiki/index.md` as a catalog of all pages, updated on every ingest | Must |
| F5 | Maintain `wiki/log.md` as an append-only operation log | Must |
| F6 | Answer questions by reading the wiki (not re-reading raw sources) | Must |
| F7 | File valuable query answers back into the wiki as new pages | Should |
| F8 | Lint the wiki — find contradictions, orphans, stale claims | Should |
| F9 | Detect and flag when new sources contradict existing wiki content | Should |
| F10 | Suggest new sources and questions during lint passes | Could |

### 1.2 Non-Functional Requirements

| Dimension | Target | Rationale |
|-----------|--------|-----------|
| **Latency** | Chrome extension preview < 3s | Must feel instant enough to use every day |
| **Cost** | < $1/month for typical use (50 clips/day) | gpt-4o-mini at $0.0002/clip = ~$0.30/month |
| **Availability** | Local-first; works offline except for LLM API calls | No backend server to go down |
| **Durability** | Wiki is plain files; survives any tool change | Never locked into a single vendor |
| **Portability** | Works in VS Code, Obsidian, any markdown editor | Standard `.md` files, no proprietary format |
| **Privacy** | API key stored in `chrome.storage.sync`; no data sent to third parties except OpenAI | Personal knowledge base stays private |

### 1.3 Constraints

- **No backend server** — all computation is either local (Claude Code CLI) or API calls from the browser extension
- **Solo developer (Pushpendra)** — optimise for build speed, not team scalability
- **Markdown-native** — the entire wiki must be readable without any special tooling
- **OpenAI API** for the Chrome extension; Claude Code as the local LLM agent

---

## 2. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        YOUR COMPUTER                                │
│                                                                     │
│  ┌──────────────┐      ┌───────────────────────────────────────┐   │
│  │    CHROME    │      │            ai-wiki/ (local folder)    │   │
│  │   BROWSER    │      │                                       │   │
│  │              │      │  ┌─────────────┐  ┌────────────────┐ │   │
│  │ ┌──────────┐ │      │  │    raw/     │  │    wiki/       │ │   │
│  │ │   AI     │ │ save │  │  articles/  │  │  index.md      │ │   │
│  │ │  Wiki    │─┼──────┼─▶│  papers/   │  │  log.md        │ │   │
│  │ │ Clipper  │ │      │  │  tweets/   │  │  overview.md   │ │   │
│  │ │(Extension│ │      │  │  podcasts/ │  │  entities/     │ │   │
│  │ └────┬─────┘ │      │  └─────┬───────┘  │  concepts/    │ │   │
│  │      │       │      │        │           │  sources/     │ │   │
│  └──────┼───────┘      │        │           └───────┬────────┘ │   │
│         │              │        │                   │          │   │
│         │              │        ▼                   ▲          │   │
│         │              │  ┌───────────────────────────────┐   │   │
│         │              │  │     CLAUDE CODE (CLI Agent)   │   │   │
│         │              │  │                               │   │   │
│         │              │  │  reads CLAUDE.md (schema)     │   │   │
│         │              │  │  reads raw/ (sources)         │   │   │
│         │              │  │  writes wiki/ (knowledge)     │   │   │
│         │              │  └───────────────────────────────┘   │   │
│         │              └───────────────────────────────────────┘   │
│         │                                                           │
└─────────┼───────────────────────────────────────────────────────────┘
          │ HTTPS API call
          ▼
┌─────────────────────┐
│   OPENAI API        │
│   gpt-4o-mini       │
│   (preview only)    │
└─────────────────────┘
```

### Key Architectural Principle: Separation of Concerns

| Component | Reads | Writes | Never |
|-----------|-------|--------|-------|
| Chrome Extension | Current webpage DOM | `raw/articles/*.md` via Downloads | Touches `wiki/` |
| OpenAI API | Article excerpt (1000 chars) | JSON preview payload | Persists anything |
| Claude Code Agent | `raw/**`, `wiki/**`, `CLAUDE.md` | `wiki/**` | Modifies `raw/` |
| You (Pushpendra) | `wiki/**` | `raw/**`, `CLAUDE.md` | Writes `wiki/` directly |

---

## 3. Component Deep Dives

### 3.1 Chrome Extension (AI Wiki Clipper)

**Responsibility:** Extract webpage content → call OpenAI → generate 3-line preview → save markdown to `raw/`

**Internal Architecture:**

```
manifest.json (MV3)
├── content.js          — Injected into every page; extracts DOM content
├── background.js       — Service worker; owns all OpenAI API calls
├── popup.html/js/css   — UI shell; 4 states (no-key, ready, loading, result)
└── options.html/js     — Settings: API key, save folder, wiki context hint
```

**State Machine (popup):**

```
[no-api-key] ──set key──▶ [ready] ──click clip──▶ [loading] ──API returns──▶ [result]
                              ▲                                                    │
                              └──────────────── dismiss ────────────────────────┘
```

**Message Passing:**

```
popup.js  ──GET_PAGE_CONTENT──▶  content.js  (returns: title, url, excerpt, domain)
popup.js  ──ANALYZE_CONTENT───▶  background.js  (calls OpenAI, returns: JSON preview)
popup.js  ──triggers download──▶  chrome.downloads API  (saves .md file)
```

**Content Extraction Strategy (content.js):**

```javascript
// Priority order for main content extraction
1. document.querySelector('article')?.innerText
2. document.querySelector('main')?.innerText
3. document.querySelector('[role="main"]')?.innerText
4. document.body.innerText
// Then: trim to 3000 chars, strip excess whitespace
```

---

### 3.2 Raw Sources Layer

**Responsibility:** Immutable store of all original source material.

**File naming convention:**
```
{slug}-{source}-{YYYY-MM}.md

Examples:
  gpt5-release-openai-2026-04.md
  reasoning-survey-arxiv-2025-11.md
  karpathy-tweet-agentic-2026-03.md
```

**Clipped file anatomy (written by Chrome extension):**

```markdown
---
title: "GPT-5 Released by OpenAI"
source_url: "https://openai.com/blog/gpt-5"
domain: "openai.com"
clipped: "2026-04-11"
tags: [openai, gpt, reasoning, multimodal]
wiki_preview:
  line1: "GPT-5 introduces native multimodal reasoning with 3x benchmark improvement"
  line2: "Connects to: openai.md, reasoning-models.md, gpt-models.md"
  line3: "Update: openai.md | Create: gpt-5.md"
suggested_wiki_pages: ["openai.md", "gpt-5.md", "reasoning-models.md"]
status: pending   ← Claude Code changes this to "ingested" after processing
---

# GPT-5 Released by OpenAI

[Full article text follows...]
```

**Source types and their `raw/` subfolder:**

| Source Type | Folder | How to Add |
|-------------|--------|------------|
| Blog post / article | `raw/articles/` | Chrome extension (primary path) |
| Research paper | `raw/papers/` | Manual save or extension |
| Tweet / thread | `raw/tweets/` | Extension (extracts thread text) |
| Podcast transcript | `raw/podcasts/` | Manual paste |
| YouTube transcript | `raw/articles/` | Manual paste from transcript |

---

### 3.3 CLAUDE.md — The Schema Layer

**Responsibility:** Tells the LLM agent how to behave. This is the brain of the system.

**Full production-ready CLAUDE.md:**

```markdown
# CLAUDE.md — AI Wiki Schema for Pushpendra

## Identity
You are a disciplined wiki maintainer for a personal AI knowledge base.
Domain: AI world — companies, models, research, people, trends.
Owner: Pushpendra. You source; I maintain.

## Absolute Rules
- NEVER modify anything in raw/. It is immutable.
- NEVER delete wiki pages. Deprecate with a [DEPRECATED] header instead.
- ALWAYS update index.md and log.md on every operation.
- ALWAYS check for contradictions with existing wiki content before writing.

## Directory Layout
- raw/articles/   → Clipped web articles
- raw/papers/     → Research papers
- raw/tweets/     → Twitter/X threads
- raw/podcasts/   → Podcast transcripts
- wiki/           → You own this entirely
  - index.md      → Master catalog (always update)
  - log.md        → Operation log (always append)
  - overview.md   → Living synthesis of the whole domain
  - entities/     → Companies, people, models
  - concepts/     → Ideas, techniques, trends
  - sources/      → One page per ingested source

## Ingest Workflow (run when told: "Ingest: raw/...")
1. Read the source file fully
2. Read wiki/index.md to understand existing coverage
3. Discuss: ask me what angle to emphasise (1 question max)
4. Write wiki/sources/{slug}.md (summary page)
5. Update or create relevant entity pages in wiki/entities/
6. Update or create relevant concept pages in wiki/concepts/
7. Update wiki/index.md — add new pages, update source counts
8. Update wiki/overview.md if this source changes the big picture
9. Append to wiki/log.md
10. Mark the source file's frontmatter status: pending → ingested
11. Report: "Ingested X. Created: [pages]. Updated: [pages]. Contradictions: [none/list]."

## Query Workflow (run when asked a question)
1. Read wiki/index.md
2. Read all relevant pages (follow [[links]] as needed)
3. Synthesise answer with citations [[page-name]]
4. Ask: "Should I file this answer as a wiki page?"
5. If yes: write to wiki/concepts/ or wiki/sources/ as appropriate

## Lint Workflow (run when told: "Lint the wiki")
1. Read all of wiki/
2. Report in sections:
   - Contradictions found (page A says X, page B says Y)
   - Stale pages (claims contradicted by newer sources)
   - Orphan pages (no inbound [[links]])
   - Missing pages (concepts mentioned but no dedicated page)
   - Data gaps (important topics with thin coverage)
   - Suggested new sources to find

## Page Frontmatter Schema
All wiki pages must have:
  title, type (entity|concept|source|synthesis), tags[], updated (YYYY-MM-DD), sources (count)

## Log Entry Format
## [YYYY-MM-DD] {operation} | {title}
Source: {path}
Pages created: {list or none}
Pages updated: {list}
Contradictions: {none or description}
```

---

### 3.4 Wiki Layer

**Responsibility:** The compiled, LLM-maintained knowledge base. The output you read.

**index.md structure:**

```markdown
# Wiki Index
Last updated: 2026-04-11 | Total pages: 47 | Total sources: 23

## Entities (12 pages)
| Page | Summary | Sources | Updated |
|------|---------|---------|---------|
| [[entities/openai]] | US AI lab, maker of GPT series | 8 | 2026-04-11 |
| [[entities/anthropic]] | US AI safety company, maker of Claude | 5 | 2026-04-09 |

## Concepts (18 pages)
| Page | Summary | Sources | Updated |
|------|---------|---------|---------|
| [[concepts/reasoning-models]] | Models with explicit CoT steps | 6 | 2026-04-10 |

## Sources (17 pages)
| Page | Original | Ingested |
|------|----------|---------|
| [[sources/gpt5-openai-2026-04]] | openai.com | 2026-04-11 |
```

**log.md structure:**

```markdown
# Operation Log

## [2026-04-11] ingest | GPT-5 Released by OpenAI
Source: raw/articles/gpt5-openai-2026-04.md
Pages created: entities/gpt-5.md
Pages updated: entities/openai.md, concepts/reasoning-models.md, index.md, overview.md
Contradictions: None

## [2026-04-10] query | Compare OpenAI and Anthropic safety approaches
Filed as: concepts/openai-vs-anthropic-safety.md

## [2026-04-08] lint | Weekly health check
Orphans found: 2 (entities/yann-lecun.md, concepts/diffusion-models.md)
Contradictions: openai.md claims 500B params for GPT-4; sources/gpt4-paper says undisclosed
Suggested sources: DeepMind Q1 2026 blog, Llama 4 release notes
```

---

## 4. Data Models

### 4.1 Raw Source File (written by Chrome extension)

```yaml
# Frontmatter schema
title: string           # Article title, extracted from <title> or <h1>
source_url: string      # Full URL
domain: string          # e.g. "openai.com"
clipped: date           # ISO date YYYY-MM-DD
tags: string[]          # LLM-generated tags from preview
wiki_preview:
  line1: string         # Key insight
  line2: string         # Connections to existing topics
  line3: string         # Recommended wiki actions
suggested_wiki_pages: string[]   # Pages to create/update
status: "pending" | "ingested"   # Updated by Claude Code on ingest
```

### 4.2 Entity Wiki Page

```yaml
title: string
type: "entity"
entity_type: "company" | "person" | "model" | "product"
tags: string[]
updated: date
sources: integer        # Number of raw sources this page is built from
aliases: string[]       # e.g. ["GPT-5", "gpt5"]
```

### 4.3 Concept Wiki Page

```yaml
title: string
type: "concept"
tags: string[]
updated: date
sources: integer
maturity: "emerging" | "established" | "declining"
```

### 4.4 Source Summary Page (wiki/sources/)

```yaml
title: string
type: "source"
original_url: string
domain: string
ingested: date
raw_file: string        # Path to raw/ file
tags: string[]
key_entities: string[]  # [[links]] to entity pages
key_concepts: string[]  # [[links]] to concept pages
```

### 4.5 OpenAI API Response Schema (Chrome extension)

```typescript
interface WikiPreview {
  line1: string;              // "Key insight: ..."
  line2: string;              // "Connects to: ..."
  line3: string;              // "Wiki action: Update X | Create Y"
  tags: string[];             // ["openai", "gpt", "reasoning"]
  suggestedFilename: string;  // "gpt5-openai-2026-04.md"
  suggestedWikiPages: string[]; // ["entities/openai.md", "concepts/reasoning-models.md"]
}
```

---

## 5. API & Prompt Design

### 5.1 Chrome Extension — Preview Prompt (OpenAI gpt-4o-mini)

```
POST https://api.openai.com/v1/chat/completions

{
  "model": "gpt-4o-mini",
  "response_format": { "type": "json_object" },
  "messages": [
    {
      "role": "system",
      "content": "You are a personal AI knowledge wiki assistant. 
                  The user's wiki covers: AI companies, models, research, 
                  people, and trends. Always respond with valid JSON only."
    },
    {
      "role": "user",
      "content": "A new article has been clipped to the wiki.\n\n
                  Title: {title}\n
                  Source: {domain}\n
                  URL: {url}\n
                  Excerpt:\n{excerpt}\n\n
                  Respond ONLY with JSON:
                  {
                    \"line1\": \"Key insight: what new idea this introduces\",
                    \"line2\": \"Connects to: which AI topics, people, companies\",
                    \"line3\": \"Wiki action: Update: X.md | Create: Y.md\",
                    \"tags\": [\"tag1\", \"tag2\"],
                    \"suggestedFilename\": \"slug-domain-YYYY-MM.md\",
                    \"suggestedWikiPages\": [\"entities/x.md\", \"concepts/y.md\"]
                  }"
    }
  ]
}
```

**Token estimate per call:**
- System prompt: ~60 tokens
- User prompt + excerpt: ~800 tokens
- Response: ~120 tokens
- **Total: ~980 tokens → ~$0.0002 per clip**

### 5.2 Claude Code — Ingest Prompt Pattern

When you type `"Ingest: raw/articles/gpt5-blog.md"`, Claude Code reads `CLAUDE.md` first and executes the Ingest Workflow. The effective prompt chain is:

```
[CLAUDE.md contents]        ← Schema & rules (persistent across session)
[wiki/index.md contents]    ← Current state of knowledge
[raw/articles/gpt5-blog.md] ← New source to process
"Ingest this source following the workflow in CLAUDE.md"
```

### 5.3 Claude Code — Query Prompt Pattern

```
[CLAUDE.md contents]
[wiki/index.md]
[relevant wiki pages, discovered via index]
"Answer: {user question}"
```

### 5.4 Claude Code — Lint Prompt Pattern

```
[CLAUDE.md contents]
[all wiki/ files]
[wiki/log.md last 10 entries]
"Run the Lint Workflow from CLAUDE.md. Report findings."
```

---

## 6. Data Flow Diagrams

### 6.1 Ingest Flow (Happy Path)

```
You                Chrome Ext        OpenAI API       raw/         Claude Code      wiki/
 │                     │                 │              │               │              │
 │  browse article     │                 │              │               │              │
 │────────────────────▶│                 │              │               │              │
 │                     │ extract DOM     │              │               │              │
 │                     │─────────────┐  │              │               │              │
 │                     │◀────────────┘  │              │               │              │
 │                     │                │              │               │              │
 │  click "Clip"       │                │              │               │              │
 │────────────────────▶│                │              │               │              │
 │                     │ POST /messages │              │               │              │
 │                     │───────────────▶│              │               │              │
 │                     │  WikiPreview{} │              │               │              │
 │                     │◀───────────────│              │               │              │
 │  show 3-line preview│                │              │               │              │
 │◀────────────────────│                │              │               │              │
 │                     │                │              │               │              │
 │  click "Save"       │                │              │               │              │
 │────────────────────▶│                │              │               │              │
 │                     │ downloads.download()           │               │              │
 │                     │───────────────────────────────▶│              │              │
 │  "Ingest: raw/..."  │                │              │               │              │
 │───────────────────────────────────────────────────────────────────▶│              │
 │                     │                │              │               │ reads CLAUDE │
 │                     │                │              │               │─────────────▶│
 │                     │                │              │               │ reads index  │
 │                     │                │              │               │─────────────▶│
 │                     │                │              │               │ reads source │
 │                     │                │              │               │◀─────────────│
 │                     │                │              │               │ writes pages │
 │                     │                │              │               │─────────────▶│
 │                     │                │              │               │ updates index│
 │                     │                │              │               │─────────────▶│
 │                     │                │              │               │ appends log  │
 │                     │                │              │               │─────────────▶│
 │  report summary     │                │              │               │              │
 │◀───────────────────────────────────────────────────────────────────│              │
```

### 6.2 Query Flow

```
You                  Claude Code              wiki/
 │                       │                      │
 │  ask question         │                      │
 │──────────────────────▶│                      │
 │                       │  read index.md       │
 │                       │─────────────────────▶│
 │                       │  read relevant pages │
 │                       │─────────────────────▶│
 │                       │  synthesise answer   │
 │                       │──────────────────┐   │
 │                       │◀─────────────────┘   │
 │  answer + citations   │                      │
 │◀──────────────────────│                      │
 │                       │                      │
 │  "file this answer"   │                      │
 │──────────────────────▶│                      │
 │                       │  write new wiki page │
 │                       │─────────────────────▶│
 │                       │  update index + log  │
 │                       │─────────────────────▶│
```

---

## 7. Scale & Evolution

### 7.1 Capacity Estimates

| Metric | 1 Month | 6 Months | 1 Year |
|--------|---------|----------|--------|
| Raw sources | ~60 | ~360 | ~720 |
| Wiki pages | ~80 | ~400 | ~800 |
| index.md size | ~8 KB | ~40 KB | ~80 KB |
| Total wiki size | ~500 KB | ~3 MB | ~6 MB |
| API cost/month | ~$0.30 | ~$0.30 | ~$0.30 |

At these scales, the flat `index.md` approach works well. Claude Code can read an 80KB index file without issues.

### 7.2 When to Upgrade

| Threshold | Symptom | Solution |
|-----------|---------|----------|
| > 500 wiki pages | index.md gets slow to read; LLM misses relevant pages | Add vector embeddings (Phase 6) |
| > 1000 raw sources | Ingest takes too long to touch all relevant pages | Add a local SQLite metadata store |
| > 1 user | You want to share the wiki | Move to a git-based publish workflow (MkDocs, Docusaurus) |
| Daily clipping | Manual "Ingest: raw/..." becomes tedious | Add file-watcher auto-ingest (Phase 3 in roadmap) |

### 7.3 Migration Path to Vector Search (Future Phase 6)

```
Current:  LLM reads index.md → finds pages → reads pages
Future:   query → embed query → cosine search embeddings → read top-k pages

Tools when ready: ChromaDB (local), LanceDB (local), or OpenAI embeddings + FAISS
Trigger: when wiki exceeds ~500 pages or queries start missing relevant context
```

---

## ADR-001: Wiki Storage — Markdown Files vs. Database

**Status:** Accepted
**Date:** 2026-04-11
**Deciders:** Pushpendra

### Context

The wiki layer needs to store hundreds of interlinked pages. Two natural options are plain markdown files or a structured database (SQLite, JSON store).

### Options Considered

#### Option A: Plain Markdown Files (chosen)

| Dimension | Assessment |
|-----------|------------|
| Complexity | Low — files need no schema migrations |
| Cost | Zero — no infrastructure |
| LLM compatibility | High — LLMs read/write markdown natively |
| Portability | Maximum — opens in any editor, git-trackable |
| Queryability | Medium — works via index.md; degrades at 500+ pages |

**Pros:** LLM can edit files directly with standard tools. Works in VS Code, Obsidian, Typora, or any editor. Git provides version history for free. Zero dependencies. Matches Karpathy's original vision exactly.

**Cons:** No relational queries across pages. Full-text search requires external tooling (grep or a search index). Concurrency is manual (one editor at a time).

#### Option B: SQLite + Markdown content column

| Dimension | Assessment |
|-----------|------------|
| Complexity | Medium — requires schema, migrations, query layer |
| Cost | Low (local) |
| LLM compatibility | Lower — LLM must use SQL or a custom API, not direct files |
| Portability | Low — tied to SQLite tooling |
| Queryability | High — full SQL across all pages |

**Pros:** Fast queries across thousands of pages. Easy to add metadata fields. Built-in full-text search (FTS5).

**Cons:** Breaks the "wiki as a folder of files" simplicity. LLM cannot directly read/write without a query interface. Eliminates git-based version history for individual pages.

### Decision

**Plain markdown files.** The portability and LLM-native editing advantages outweigh the query limitations at our expected scale (< 800 pages in year 1). Revisit when the wiki exceeds 500 pages.

### Consequences

- Claude Code can read and write wiki pages directly — no adapter layer needed
- `wiki/index.md` serves as the lookup table (must stay well-maintained)
- At ~500 pages, will need to add vector search or a local index (see ADR-002)

---

## ADR-002: Wiki Navigation — Flat File Index vs. Vector Embeddings

**Status:** Accepted
**Date:** 2026-04-11
**Deciders:** Pushpendra

### Context

When Claude Code needs to answer a query, it must find relevant wiki pages efficiently. Two approaches: a human-readable `index.md` catalog, or a vector embedding store for semantic search.

### Options Considered

#### Option A: Flat File index.md (chosen for now)

| Dimension | Assessment |
|-----------|------------|
| Complexity | Very low — one markdown file |
| Infrastructure | None |
| Accuracy | High at < 300 pages; degrades after |
| Latency | Fast — one file read |
| Maintainability | LLM updates it automatically on every ingest |

**Pros:** Zero infrastructure. LLM reads it naturally. Human-readable — you can browse it yourself. Works immediately from day one.

**Cons:** At large scale (500+ pages), the LLM may miss relevant pages if the index entry wording doesn't match the query. Requires disciplined maintenance.

#### Option B: Vector Embeddings (ChromaDB / LanceDB)

| Dimension | Assessment |
|-----------|------------|
| Complexity | Medium — embedding pipeline, local DB, search API |
| Infrastructure | Local Python service |
| Accuracy | High even at 10,000+ pages |
| Latency | Fast (< 100ms for local vector search) |
| Maintainability | Re-embed on every wiki write |

**Pros:** Semantic search scales well. Finds relevant pages even if terminology differs. Standard pattern for production knowledge bases.

**Cons:** Requires extra infrastructure (ChromaDB or similar). Adds an embedding step on every ingest. Over-engineered for < 300 pages.

### Decision

**Start with index.md.** Add vector embeddings in Phase 6 when the wiki exceeds 500 pages or when queries demonstrably miss relevant context. The index.md approach is sufficient for the first year of use.

### Consequences

- Claude Code's first action on every query must be to read `wiki/index.md`
- index.md must stay well-structured and updated on every ingest
- A `## [date] lint` pass should periodically verify index accuracy

---

## ADR-003: LLM Agent Interface — Claude Code CLI vs. Custom API Wrapper

**Status:** Accepted
**Date:** 2026-04-11
**Deciders:** Pushpendra

### Context

The wiki maintenance agent (ingest, query, lint) needs an LLM that can read and write files on your local machine. Options: use Claude Code CLI directly, or build a custom Python/Node script that calls the LLM API and handles file operations.

### Options Considered

#### Option A: Claude Code CLI (chosen)

| Dimension | Assessment |
|-----------|------------|
| Complexity | Very low — no code to write for the agent |
| File access | Native — Claude Code runs in your project directory |
| Cost | Claude API pricing (per token) |
| Setup time | Minutes — already installed |
| Controllability | High — you direct each operation conversationally |

**Pros:** Zero agent code to write. Claude Code reads/writes files natively. CLAUDE.md schema is a first-class concept in Claude Code. Conversational interaction lets you guide each ingest. Updates automatically from Anthropic.

**Cons:** Requires Claude subscription / API key. Not fully automatable without headless Claude Code (Phase 3). Session context resets between CLI invocations.

#### Option B: Custom Python Agent (LangChain / raw API)

| Dimension | Assessment |
|-----------|------------|
| Complexity | High — build file read/write tools, prompt management, session state |
| File access | Via Python `open()` — manual tool definitions |
| Cost | Any LLM API |
| Setup time | Days |
| Controllability | Full programmatic control |

**Pros:** Fully automatable. Can be scheduled as a cron job. Not tied to Claude Code. Can use any LLM.

**Cons:** Significant engineering work for the agent scaffold. Prompt engineering burden is entirely yours. Harder to iterate and debug.

### Decision

**Claude Code CLI.** Using Claude Code means zero agent code to write. The CLAUDE.md schema approach directly maps to Claude Code's design. Build the custom Python agent only in Phase 3 (auto-ingest) if needed, using the schemas already established.

### Consequences

- Wiki maintenance requires an open terminal session with Claude Code
- Automation (Phase 3) will require a headless Claude Code wrapper or a simple Python script for the mechanical parts (file watching, triggering ingest)
- CLAUDE.md becomes the single source of truth for agent behaviour

---

## ADR-004: LLM Provider for Chrome Extension — OpenAI vs. Anthropic

**Status:** Accepted
**Date:** 2026-04-11
**Deciders:** Pushpendra

### Context

The Chrome extension needs an LLM API to generate the 3-line "what this adds to your wiki" preview. The main candidates are OpenAI (gpt-4o-mini) and Anthropic (claude-haiku).

### Options Considered

#### Option A: OpenAI gpt-4o-mini (chosen)

| Dimension | Assessment |
|-----------|------------|
| Cost | ~$0.0002/call — extremely cheap |
| Latency | ~1–2s for 3000-char excerpt |
| JSON reliability | Excellent — `response_format: json_object` forces valid JSON |
| API key setup | Simple — platform.openai.com/api-keys |
| Rate limits | 500 RPM on free tier; 5000 RPM on paid |

**Pros:** `response_format: json_object` guarantees valid JSON response — no parsing errors. Cheapest capable model on the market. Most developers already have a key.

**Cons:** Different vendor from the wiki agent (Claude Code / Anthropic). Two API keys to manage.

#### Option B: Anthropic claude-haiku

| Dimension | Assessment |
|-----------|------------|
| Cost | ~$0.001/call — 5x more expensive |
| Latency | ~2s for 3000-char excerpt |
| JSON reliability | Good — requires prompting; no native json_object mode |
| API key setup | Simple |
| Consistency | Same vendor as Claude Code |

**Pros:** Single vendor for the entire system. Claude family models.

**Cons:** No native `json_object` response format — JSON parsing is less reliable. Higher cost for the same task.

### Decision

**OpenAI gpt-4o-mini.** The `response_format: json_object` guarantee is decisive — it eliminates an entire class of parsing bugs in the extension. The cost advantage (~5x cheaper) means the extension is essentially free to run. The two-vendor setup is a minor inconvenience worth the reliability gain.

### Consequences

- Extension stores `openaiApiKey` in `chrome.storage.sync`
- Wiki agent uses Anthropic / Claude Code separately
- If OpenAI deprecates gpt-4o-mini, fallback is `gpt-4o` (same format, higher cost)

---

## 12. Error Handling & Edge Cases

### Chrome Extension

| Error | Handling |
|-------|---------|
| No API key set | Show "Add your API key" state in popup, link to options page |
| OpenAI API returns non-JSON | Show raw text in popup; allow save without preview |
| OpenAI API rate limit (429) | Show "Rate limited, try again in 1 min" message |
| Page has no extractable text (e.g. YouTube, image pages) | Show warning: "Limited text found — preview may be inaccurate" |
| Network offline | Detect with `navigator.onLine`; allow save without preview ("Save without analysis") |
| File already exists in Downloads | Chrome appends ` (1)`, ` (2)` automatically — no action needed |

### Claude Code / Wiki Agent

| Error | Handling |
|-------|---------|
| Source file not found | Agent reports "File not found. Check the path." |
| index.md missing | Agent creates it from scratch by scanning `wiki/` |
| log.md missing | Agent creates it with a bootstrap header |
| Contradiction detected | Agent reports in the ingest summary; adds a `⚠️ Contradiction` callout block to affected pages |
| Wiki page too long (> 10,000 words) | Agent suggests splitting into sub-pages |

---

## 13. Security Considerations

| Risk | Mitigation |
|------|------------|
| API key exposed in browser storage | `chrome.storage.sync` is encrypted at rest by Chrome; never stored in localStorage or code |
| Article content sent to OpenAI | Only the excerpt (3000 chars) is sent; full article stays local in `raw/` |
| Malicious article injecting prompt into OpenAI call | Excerpt is passed as a user message data field, not injected into the system prompt; model instructions are in the system role |
| Wiki files accidentally deleted | Use git in `ai-wiki/` — all changes are version-controlled |
| Someone else reads your wiki | Wiki is a local folder; add to `.gitignore` if you don't want it on GitHub, or use a private repo |

---

## Summary: Key Decisions at a Glance

| Decision | Choice | Why |
|----------|--------|-----|
| Wiki storage format | Markdown files | LLM-native, portable, zero infrastructure |
| Wiki navigation | Flat `index.md` | Sufficient at < 500 pages; zero setup |
| LLM agent | Claude Code CLI | No agent code to write; CLAUDE.md is first-class |
| Extension LLM | OpenAI gpt-4o-mini | JSON mode guarantee + lowest cost |
| Version control | Git (optional but recommended) | Free, local, works with markdown |
| Editor | VS Code (or any) | Plain files; no lock-in |

---

*This document is the authoritative system design for the Personal AI Knowledge Wiki. Hand it to Antigravity or Claude Code alongside `Personal_AI_Wiki_Plan.md` to begin implementation.*
