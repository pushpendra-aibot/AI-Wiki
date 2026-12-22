---
title: "Graph RAG Spec — AI Wiki Intelligence Layer"
type: synthesis
tags: [graph-rag, LangGraph, knowledge graph, architecture, spec, study, linkedin, article]
updated: 2026-05-20
sources: 0
---

# Graph RAG Specification — AI Wiki Intelligence Layer

> **Purpose:** Turn the plain-text wiki into a living graph that can be queried three ways: deep study, LinkedIn post, long-form article. Everything is built on LangChain + LangGraph, runs locally, and stays Markdown-native.

**Version:** 1.0  
**Author:** Pushpendra  
**Status:** Blueprint — ready to implement

---

## 1. Why Graph RAG Over Plain Vector RAG

Standard vector RAG flattens the wiki into independent chunks. A question about "how Anthropic's MCP relates to Agentic RAG" retrieves the two most similar chunks, but has no awareness that `[[mcp]]` is explicitly cross-linked inside `[[agentic-rag]]`, or that both are in `Area 1` and `Area 3` of the overview synthesis.

The wiki already *is* a knowledge graph — just written in Markdown. Graph RAG makes those connections explicit and traversable:

| Capability | Vector RAG | Graph RAG |
|---|---|---|
| Retrieve a single concept | ✅ | ✅ |
| Follow a chain of connections | ❌ | ✅ |
| Know who created what | ❌ | ✅ |
| Understand conceptual tensions | ❌ | ✅ |
| Trace how an idea evolved across sources | ❌ | ✅ |
| Adapt tone/structure per use case | ❌ | ✅ (with mode routing) |

---

## 2. Goals and Non-Goals

### Goals
- Parse the existing `ai-wiki/` Markdown structure into a queryable property graph
- Support three distinct output modes: **Study**, **LinkedIn**, **Article**
- Run entirely locally — no cloud graph DB required for V1
- Be extendable: adding new wiki pages auto-enriches the graph
- Respect the immutability of `raw/` and the schema rules in `CLAUDE.md`

### Non-Goals (V1)
- Real-time web search integration (that's the clipper's job)
- Multi-user or API-hosted deployment
- Automatic wiki writes triggered by Graph RAG queries
- Graph visualisation UI (a nice V2 feature)

---

## 3. Graph Data Model

### 3.1 Node Types

Every wiki page becomes a node. The node type maps directly to the `type` frontmatter field.

| Node Label | Maps To | Example |
|---|---|---|
| `Concept` | `wiki/concepts/*.md` | `agentic-rag`, `mcp`, `tokenization` |
| `Entity` | `wiki/entities/*.md` | `anthropic`, `openai`, `google` |
| `Source` | `wiki/sources/*.md` | `rsi-in-ai`, `agentic-rag` (source) |
| `Synthesis` | `wiki/overview.md`, `wiki/index.md` | `overview` |
| `RawArticle` | `raw/articles/*.md` | clipped source files |
| `RawPaper` | `raw/papers/*.md` | clipped paper files |

### 3.2 Node Properties

Every node carries these properties (parsed from frontmatter + body):

```python
{
  "id": str,            # slug, e.g. "agentic-rag"
  "title": str,         # from frontmatter title
  "type": str,          # concept | entity | source | synthesis
  "tags": list[str],    # from frontmatter tags[]
  "updated": str,       # YYYY-MM-DD
  "sources_count": int, # from frontmatter sources
  "body": str,          # full markdown body (used for embedding)
  "summary": str,       # first non-header paragraph (auto-extracted)
  "embedding": list[float]  # 1536-dim vector from text-embedding-3-small
}
```

### 3.3 Edge Types

Edges are derived from two sources: **explicit** `[[wikilinks]]` in the body, and **semantic rules** applied to known patterns.

#### Explicit Edges (parsed from `[[links]]`)

| Edge Type | Meaning | Example |
|---|---|---|
| `LINKS_TO` | General cross-reference | `agentic-rag` → `mcp` |
| `SEE_ALSO` | Appears in "See Also" section | `mcp` → `agent-communication-protocols` |
| `SOURCED_FROM` | Source page cites a raw article | `sources/rsi-in-ai` → `raw/rsi-in-ai` |

#### Semantic Edges (derived from patterns in entity/concept bodies)

| Edge Type | Inferred From | Example |
|---|---|---|
| `CREATED_BY` | Entity page body: "Developed by [[entity]]" | `mcp` → `anthropic` |
| `BUILDS_ON` | Concept body: "extends [[concept]]" | `agentic-rag` → `rag` |
| `IMPLEMENTS` | Body: "uses [[concept]]" or "implements [[concept]]" | `langgraph` → `agentic-rag` |
| `COMPETES_WITH` | Shared tags + tension table in overview | `mcp` ↔ `a2a` |
| `CONTRASTS_WITH` | Appears in "Key Tensions" table | `rag` ↔ `agentic-rag` |
| `COVERS` | Source page covers concept | `sources/rsi-in-ai` → `recursive-self-improvement` |
| `MENTIONS` | Source mentions entity | `sources/rsi-in-ai` → `anthropic` |

#### Edge Properties

```python
{
  "type": str,           # edge label from table above
  "weight": float,       # 1.0 for explicit links; 0.6 for semantic; 0.4 for tag-overlap
  "source_section": str, # which section the link appeared in (optional)
  "bidirectional": bool  # True for CONTRASTS_WITH, COMPETES_WITH
}
```

### 3.4 Full Schema Diagram

```
                    ┌──────────────────────────────────────────┐
                    │              SYNTHESIS NODE               │
                    │           (overview.md)                   │
                    │   • Connects to all Concept + Entity      │
                    └──────────────┬───────────────────────────┘
                                   │ LINKS_TO
          ┌────────────────────────┼────────────────────────┐
          ▼                        ▼                        ▼
  ┌───────────────┐      ┌──────────────────┐     ┌──────────────────┐
  │  ENTITY NODE  │      │  CONCEPT NODE    │     │  CONCEPT NODE    │
  │  anthropic    │      │  mcp             │     │  agentic-rag     │
  │               │◄─────│  CREATED_BY      │     │                  │
  └───────────────┘      └────────┬─────────┘     └────────┬─────────┘
                                  │ LINKS_TO               │ BUILDS_ON
                                  │                        ▼
                                  │               ┌──────────────────┐
                                  │               │  CONCEPT NODE    │
                                  │               │  rag             │
                                  │               └──────────────────┘
                                  │
                    ┌─────────────▼────────────────┐
                    │         SOURCE NODE           │
                    │  sources/agent-comm-protocols │
                    │  COVERS → mcp, a2a, slim, acp │
                    │  SOURCED_FROM → raw/articles/ │
                    └──────────────────────────────┘
```

---

## 4. Ingestion Pipeline

The ingestion pipeline reads the wiki folder and builds the in-memory graph. It runs once at startup (or on demand when new pages are added).

### 4.1 Pipeline Steps

```
wiki/**/*.md
     │
     ▼
[1] PARSE FRONTMATTER          → extract id, type, tags, updated, sources
     │
     ▼
[2] EXTRACT BODY SECTIONS      → split by ## headers, extract summary paragraph
     │
     ▼
[3] EXTRACT [[WIKILINKS]]      → regex scan body for [[slug]] patterns
     │
     ▼
[4] APPLY SEMANTIC EDGE RULES  → pattern-match body text for CREATED_BY, BUILDS_ON etc.
     │
     ▼
[5] EMBED BODY TEXT            → text-embedding-3-small (OpenAI) or nomic-embed (local)
     │
     ▼
[6] BUILD NETWORKX GRAPH       → nodes + edges with all properties
     │
     ▼
[7] PERSIST                    → graph.pkl (NetworkX) + chroma_db/ (vector index)
```

### 4.2 Wikilink Extraction (Step 3)

```python
import re

WIKILINK_RE = re.compile(r'\[\[([a-z0-9\-]+)\]\]')

def extract_links(body: str, source_section: str = None) -> list[dict]:
    """
    Returns list of { target: str, source_section: str }
    """
    return [
        {"target": m.group(1), "source_section": source_section}
        for m in WIKILINK_RE.finditer(body)
    ]
```

### 4.3 Semantic Edge Rules (Step 4)

```python
SEMANTIC_RULES = [
    # (regex pattern, edge_type, weight)
    (r'[Dd]eveloped by \[\[([^\]]+)\]\]',       "CREATED_BY",     1.0),
    (r'[Cc]reated by \[\[([^\]]+)\]\]',          "CREATED_BY",     1.0),
    (r'[Ee]xtends \[\[([^\]]+)\]\]',             "BUILDS_ON",      0.9),
    (r'[Bb]uilds on \[\[([^\]]+)\]\]',           "BUILDS_ON",      0.9),
    (r'[Ii]mplements \[\[([^\]]+)\]\]',          "IMPLEMENTS",     0.8),
    (r'[Uu]ses \[\[([^\]]+)\]\]',                "IMPLEMENTS",     0.7),
    (r'[Cc]ompetes with \[\[([^\]]+)\]\]',       "COMPETES_WITH",  0.8),
    (r'[Vv]s\.? \[\[([^\]]+)\]\]',              "CONTRASTS_WITH", 0.6),
]
```

### 4.4 Graph Construction (Step 6)

```python
import networkx as nx

def build_graph(parsed_pages: list[dict]) -> nx.DiGraph:
    G = nx.DiGraph()
    
    # Pass 1: add all nodes
    for page in parsed_pages:
        G.add_node(page["id"], **page)
    
    # Pass 2: add explicit wikilink edges
    for page in parsed_pages:
        for link in page["wikilinks"]:
            if G.has_node(link["target"]):
                G.add_edge(
                    page["id"], link["target"],
                    type="LINKS_TO",
                    weight=1.0,
                    source_section=link["source_section"]
                )
    
    # Pass 3: add semantic edges
    for page in parsed_pages:
        for edge in page["semantic_edges"]:
            if G.has_node(edge["target"]):
                G.add_edge(
                    page["id"], edge["target"],
                    type=edge["type"],
                    weight=edge["weight"]
                )
    
    return G
```

---

## 5. Embedding Strategy

### 5.1 What Gets Embedded

Each node is embedded twice — once for its **summary** (for fast candidate retrieval) and once for its **full body** (for deep synthesis). Both vectors are stored.

| Embedding | Source Text | Use |
|---|---|---|
| `summary_vec` | First paragraph + tags + title | Initial candidate retrieval |
| `body_vec` | Full markdown body | Reranking + deep synthesis |

### 5.2 Model Options

| Option | Model | Dimension | Where runs | Cost |
|---|---|---|---|---|
| **Default** | `text-embedding-3-small` | 1536 | OpenAI API | ~$0.00002/node |
| **Local (free)** | `nomic-embed-text` via Ollama | 768 | Local CPU/GPU | Free |
| **High quality** | `text-embedding-3-large` | 3072 | OpenAI API | ~$0.00013/node |

At current wiki size (28 nodes), any option costs effectively zero. Use `nomic-embed-text` for offline-first development.

### 5.3 Vector Store

Use **Chroma** (local, no server needed):

```python
import chromadb
from chromadb.utils import embedding_functions

client = chromadb.PersistentClient(path="./chroma_db")
collection = client.get_or_create_collection(
    name="ai_wiki",
    embedding_function=embedding_functions.OpenAIEmbeddingFunction(
        model_name="text-embedding-3-small"
    )
)
```

---

## 6. Query Engine Architecture (LangGraph State Machine)

The query engine is a `StateGraph` with four primary nodes. The mode (Study / LinkedIn / Article) is passed in at query time and controls which prompt template is used in the `generate` node.

### 6.1 State Schema

```python
from typing import TypedDict, Literal, Optional
from langchain_core.messages import BaseMessage

class WikiQueryState(TypedDict):
    # Input
    query: str
    mode: Literal["study", "linkedin", "article"]
    
    # Retrieval
    candidate_nodes: list[dict]       # top-k from vector search
    expanded_nodes: list[dict]        # candidate_nodes + graph neighbors
    reranked_nodes: list[dict]        # filtered to high-signal nodes
    
    # Grading
    relevance_scores: dict[str, float]  # node_id → score
    retrieval_sufficient: bool
    retry_count: int
    
    # Generation
    context_window: str               # assembled markdown context
    output: str                       # final response
    
    # Meta
    messages: list[BaseMessage]       # conversation history (optional)
```

### 6.2 Graph Nodes

```
┌──────────────────────────────────────────────────────────────────┐
│                      WikiQueryState                              │
│                                                                  │
│  ┌─────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐   │
│  │ retrieve │───▶│ expand   │───▶│  grade   │───▶│ generate │   │
│  └─────────┘    └──────────┘    └────┬─────┘    └──────────┘   │
│       ▲                              │                           │
│       │          ┌───────────────────┘ (if insufficient)        │
│       │          ▼                                               │
│       │     ┌──────────┐                                        │
│       └─────│  rewrite │                                        │
│             └──────────┘                                        │
└──────────────────────────────────────────────────────────────────┘
```

### 6.3 Node Implementations

#### Node 1: `retrieve`
Vector search against the Chroma collection. Returns top-5 candidates.

```python
def retrieve(state: WikiQueryState) -> WikiQueryState:
    results = collection.query(
        query_texts=[state["query"]],
        n_results=5,
        include=["documents", "metadatas", "distances"]
    )
    state["candidate_nodes"] = [
        {"id": meta["id"], "body": doc, "distance": dist, **meta}
        for doc, meta, dist in zip(
            results["documents"][0],
            results["metadatas"][0],
            results["distances"][0]
        )
    ]
    return state
```

#### Node 2: `expand`
Graph traversal — for each candidate node, walk the graph 1–2 hops to pull in semantically connected neighbors. This is what makes Graph RAG different from plain RAG.

```python
def expand(state: WikiQueryState) -> WikiQueryState:
    G = load_graph()  # cached after first load
    expanded = {n["id"]: n for n in state["candidate_nodes"]}
    
    for node in state["candidate_nodes"]:
        node_id = node["id"]
        # 1-hop neighbours
        for neighbour in list(G.successors(node_id)) + list(G.predecessors(node_id)):
            if neighbour not in expanded and G.has_node(neighbour):
                expanded[neighbour] = {
                    "id": neighbour,
                    "body": G.nodes[neighbour].get("body", ""),
                    "hop": 1,
                    "via": node_id,
                    **G.nodes[neighbour]
                }
    
    state["expanded_nodes"] = list(expanded.values())
    return state
```

**Expansion depth by mode:**
| Mode | Max hops | Max nodes |
|---|---|---|
| Study | 2 | 12 |
| LinkedIn | 1 | 6 |
| Article | 2 | 15 |

#### Node 3: `grade`
A small LLM grades each expanded node for relevance to the query. Uses structured output to force `"yes" | "no"` — no free-text parsing.

```python
from pydantic import BaseModel
from langchain_openai import ChatOpenAI

class NodeRelevance(BaseModel):
    node_id: str
    relevant: Literal["yes", "no"]
    reason: str

grader_llm = ChatOpenAI(model="gpt-4o-mini").with_structured_output(NodeRelevance)

def grade(state: WikiQueryState) -> WikiQueryState:
    scores = {}
    relevant_nodes = []
    
    for node in state["expanded_nodes"]:
        result = grader_llm.invoke([
            ("system", GRADER_PROMPT),
            ("human", f"Query: {state['query']}\n\nNode ({node['id']}):\n{node['body'][:500]}")
        ])
        scores[node["id"]] = 1.0 if result.relevant == "yes" else 0.0
        if result.relevant == "yes":
            relevant_nodes.append(node)
    
    state["relevance_scores"] = scores
    state["reranked_nodes"] = relevant_nodes
    state["retrieval_sufficient"] = len(relevant_nodes) >= 2
    return state
```

#### Node 4: `rewrite`
If retrieval is insufficient (< 2 relevant nodes), the query is rewritten using the LLM and retrieval is retried. Capped at 2 retries.

```python
def rewrite(state: WikiQueryState) -> WikiQueryState:
    if state["retry_count"] >= 2:
        # give up — use whatever we have
        state["reranked_nodes"] = state["expanded_nodes"][:3]
        state["retrieval_sufficient"] = True
        return state
    
    rewrite_llm = ChatOpenAI(model="gpt-4o-mini")
    new_query = rewrite_llm.invoke([
        ("system", "You are a query rewriter for a knowledge base about AI. "
                   "Rephrase the query to be more specific and keyword-rich."),
        ("human", f"Original query: {state['query']}\nRewrite it:")
    ]).content
    
    state["query"] = new_query
    state["retry_count"] += 1
    return state
```

#### Node 5: `generate`
Assembles context from reranked nodes and generates the final output using the mode-specific prompt template (see Section 7).

```python
def generate(state: WikiQueryState) -> WikiQueryState:
    # Assemble context — relationship-aware ordering
    context = assemble_context(state["reranked_nodes"], load_graph())
    state["context_window"] = context
    
    prompt = MODE_PROMPTS[state["mode"]]
    generate_llm = ChatOpenAI(model="gpt-4o")
    
    state["output"] = generate_llm.invoke([
        ("system", prompt),
        ("human", f"Query: {state['query']}\n\n---\nKnowledge Base Context:\n{context}")
    ]).content
    return state
```

### 6.4 Graph Wiring (LangGraph)

```python
from langgraph.graph import StateGraph, END

def route_after_grade(state: WikiQueryState) -> str:
    if state["retrieval_sufficient"]:
        return "generate"
    elif state["retry_count"] < 2:
        return "rewrite"
    else:
        return "generate"  # proceed with best-effort

workflow = StateGraph(WikiQueryState)

workflow.add_node("retrieve",  retrieve)
workflow.add_node("expand",    expand)
workflow.add_node("grade",     grade)
workflow.add_node("rewrite",   rewrite)
workflow.add_node("generate",  generate)

workflow.set_entry_point("retrieve")
workflow.add_edge("retrieve", "expand")
workflow.add_edge("expand",   "grade")
workflow.add_conditional_edges("grade", route_after_grade,
    {"generate": "generate", "rewrite": "rewrite"})
workflow.add_edge("rewrite",  "retrieve")  # loop back
workflow.add_edge("generate", END)

app = workflow.compile()
```

---

## 7. Use-Case Modes — Prompt Templates

Each mode changes the `system` prompt in the `generate` node. The context (wiki nodes) is always the same; only the framing changes.

### 7.1 Study Mode

**Goal:** Deep, structured explanation. Connects the topic to related concepts. Includes all relevant nuance, trade-offs, and caveats. Good for building real understanding.

**Trigger:** `app.invoke({"query": "...", "mode": "study"})`

```
SYSTEM PROMPT — STUDY MODE
───────────────────────────
You are a precise, knowledgeable AI tutor. Your job is to explain the topic
in the query using ONLY the provided knowledge base context.

Output structure (use these exact Markdown headers):
## What it is
One clear definition, no jargon.

## How it works
Step-by-step mechanism. Use numbered lists or a flow diagram in code block.

## Why it matters
Practical significance. What would break without this?

## Key trade-offs
A 2-column Markdown table: Benefit | Cost.

## How it connects
Bullet list: how this concept links to at least 2 other concepts in the wiki.
Cite each connection like: [[concept-name]] — one sentence explaining the link.

## Open questions
2–3 things this knowledge base does NOT yet answer about this topic.
(Useful for identifying gaps and new sources to clip.)

Rules:
- Stay within the provided context. If it doesn't cover something, say so.
- Use concrete examples from the context where available.
- Target length: 400–600 words.
- End with a "Quick recall" box: 3 bullet points a student could memorise.
```

**Example output hook:** "Quick recall: (1) BPE merges the most frequent byte pair in each iteration. (2) Vocabulary size and sequence length are inversely proportional. (3) The tokenizer is a separate object from the LLM."

---

### 7.2 LinkedIn Post Mode

**Goal:** A punchy, insight-driven post that makes Pushpendra look thoughtful and credible. Grounded in real knowledge (from the wiki), not generic takes.

**Trigger:** `app.invoke({"query": "...", "mode": "linkedin"})`

```
SYSTEM PROMPT — LINKEDIN MODE
───────────────────────────────
You are a ghostwriter for a senior AI practitioner posting on LinkedIn.
Write a post that feels personal, specific, and intellectually honest.
The post must be grounded in the facts from the provided knowledge base context.

Post structure:
[HOOK — 1 sentence, no emoji at the start, make it surprising or counter-intuitive]

[INSIGHT — 2–4 short paragraphs. Use a concrete example or analogy from the context.
 One specific fact, number, or named system from the wiki must appear here.
 Avoid generic claims. The reader should learn something real.]

[TAKEAWAY — 1–2 sentences. What should a practitioner do or think differently?]

[CLOSE — optional: a question to spark comments. Keep it genuine, not clickbait.]

Rules:
- Total length: 150–220 words.
- No bullet points. Prose only.
- No hashtags. No emojis.
- First-person voice ("I", "we", "my team").
- Do NOT say "In conclusion" or "In summary".
- Sound like a practitioner, not a content marketer.
- Cite the specific source article or concept in a final line:
  (Source: [title from context])
```

**Example output tone:** "Everyone talks about Agentic RAG like it's one thing. It's not. There are six distinct architectures, and picking the wrong one costs you either accuracy or latency — sometimes both. The one almost no one reaches for, Graph-Based RAG, is actually the right call for any domain with relational structure: healthcare, legal, enterprise knowledge bases..."

---

### 7.3 Article Mode

**Goal:** A well-structured, citable long-form article (700–1200 words). Suitable for a personal blog, Substack, or a company engineering blog.

**Trigger:** `app.invoke({"query": "...", "mode": "article"})`

```
SYSTEM PROMPT — ARTICLE MODE
──────────────────────────────
You are a technical writer producing a long-form article for an engineering
or AI practitioner audience. Use ONLY the provided knowledge base context.

Article structure:
# [Title — specific, not generic. E.g., "Why Agentic RAG Needs a Graph Layer"]

[Lede — 2–3 sentences. State the specific claim the article will argue or explain.
 Ground it in a concrete detail from the context immediately.]

## Background
[1–2 paragraphs of necessary context. What does the reader need to know first?]

## The Core Idea
[3–4 paragraphs. The central explanation. Use at least one diagram-in-text
 (ASCII table, numbered flow, or comparison table in Markdown).
 Cite the source article by name at least once.]

## How It Connects to [Related Concept]
[1–2 paragraphs drawing on graph edges — i.e. related concepts from the wiki.
 The related concept should be the most important [[link]] in the retrieved context.
 This section shows that the author understands the broader landscape.]

## Trade-offs and Limits
[1 paragraph of honest caveats. What does this NOT solve? Where does it break?
 Pulled directly from "Key Tensions" or limitations sections of the context.]

## What to Do With This
[1 paragraph: specific, actionable. For a developer/practitioner.]

[Closing sentence — memorable, not a summary. A question, implication, or provocation.]

Rules:
- Target length: 700–1,000 words.
- Avoid marketing language. This is an engineering audience.
- No ungrounded claims. Every specific claim must be traceable to the context.
- Inline citations: use (source: [slug]) after key facts.
- Do NOT add a "Sources" section at the bottom — inline citations only.
```

---

## 8. Context Assembly

Before the `generate` node calls the LLM, it assembles the retrieved nodes into a single structured context string. The assembly order matters — related nodes should be adjacent.

```python
def assemble_context(nodes: list[dict], G: nx.DiGraph) -> str:
    """
    Sort nodes: direct hits first, then grouped by relationship type.
    Include relationship annotations between nodes.
    """
    lines = []
    seen = set()
    
    # Sort: CREATED_BY and BUILDS_ON relationships first
    priority_types = {"CREATED_BY", "BUILDS_ON", "IMPLEMENTS"}
    
    def sort_key(n):
        hop = n.get("hop", 0)
        via = n.get("via")
        if via and G.has_edge(n["id"], via):
            etype = G.edges[n["id"], via].get("type", "")
            if etype in priority_types:
                return (hop, 0)
        return (hop, 1)
    
    sorted_nodes = sorted(nodes, key=sort_key)
    
    for node in sorted_nodes:
        if node["id"] in seen:
            continue
        seen.add(node["id"])
        
        header = f"### [{node['type'].upper()}] {node['title']} (id: {node['id']})"
        if node.get("hop", 0) > 0:
            edge_data = G.edges.get((node["id"], node.get("via", "")), {})
            rel = edge_data.get("type", "RELATED")
            header += f"\n> (Connected via: {rel} ← {node.get('via', '')})"
        
        lines.append(header)
        lines.append(node["body"][:800])  # truncate very long pages
        lines.append("")
    
    return "\n".join(lines)
```

---

## 9. API Design

A thin Python API wrapping the LangGraph app. Designed to be called from a CLI, a future web UI, or the Chrome clipper backend.

### 9.1 Public Interface

```python
# graph_rag/api.py

def query(
    text: str,
    mode: Literal["study", "linkedin", "article"] = "study",
    max_hops: int = 2,
    verbose: bool = False
) -> QueryResult:
    """
    Main entrypoint.
    
    Args:
        text:      Natural language query or topic
        mode:      Output mode — controls prompt and expansion depth
        max_hops:  Graph traversal depth (default 2; use 1 for faster LinkedIn queries)
        verbose:   If True, return full state including retrieved nodes
    
    Returns:
        QueryResult with .output (str) and optionally .state (dict)
    """
    ...

def ingest(wiki_path: str = "./ai-wiki") -> IngestResult:
    """
    (Re)build the graph and vector index from the wiki folder.
    Run this whenever new pages are added.
    
    Returns:
        IngestResult with node_count, edge_count, duration_seconds
    """
    ...

def lint_graph() -> LintReport:
    """
    Identify orphan nodes, missing edges, and low-coverage concepts.
    Complement to the wiki's Lint Workflow in CLAUDE.md.
    """
    ...
```

### 9.2 CLI Usage

```bash
# Study mode
python -m graph_rag query "How does Agentic RAG self-correct?" --mode study

# LinkedIn post
python -m graph_rag query "MCP vs A2A — when to use which?" --mode linkedin

# Article draft
python -m graph_rag query "RSI and its relationship to RL" --mode article

# Rebuild graph after new wiki pages
python -m graph_rag ingest

# Check graph health
python -m graph_rag lint
```

### 9.3 Output Types

```python
@dataclass
class QueryResult:
    query: str
    mode: str
    output: str                    # the generated text
    nodes_used: list[str]          # node IDs that contributed
    retry_count: int               # how many retrieval rewrites happened
    state: Optional[dict] = None   # full state if verbose=True

@dataclass
class IngestResult:
    node_count: int
    edge_count: int
    duration_seconds: float
    warnings: list[str]            # e.g. broken wikilinks

@dataclass
class LintReport:
    orphan_nodes: list[str]
    broken_links: list[tuple]      # (source_id, target_id)
    low_coverage: list[str]        # nodes with body < 200 chars
    missing_embeddings: list[str]
```

---

## 10. Storage Layout

```
ai-wiki/
├── raw/                        ← immutable (CLAUDE.md rule)
│   ├── articles/
│   └── papers/
├── wiki/                       ← wiki pages (your domain)
│   ├── concepts/
│   ├── entities/
│   ├── sources/
│   ├── index.md
│   ├── log.md
│   └── overview.md
└── graph_rag/                  ← NEW: Graph RAG layer
    ├── graph_rag/              ← Python package
    │   ├── __init__.py
    │   ├── api.py              ← public interface
    │   ├── ingest.py           ← ingestion pipeline
    │   ├── graph.py            ← graph construction + traversal
    │   ├── embed.py            ← embedding logic
    │   ├── query_engine.py     ← LangGraph state machine
    │   ├── prompts.py          ← all mode prompt templates
    │   └── models.py           ← Pydantic state + output models
    ├── data/
    │   ├── graph.pkl           ← serialised NetworkX graph
    │   └── chroma_db/          ← vector index (Chroma)
    ├── tests/
    │   ├── test_ingest.py
    │   ├── test_graph.py
    │   └── test_modes.py
    ├── requirements.txt
    └── README.md
```

---

## 11. Dependencies

```txt
# requirements.txt

# Core
langchain>=0.3.0
langchain-openai>=0.2.0
langgraph>=0.2.0

# Graph
networkx>=3.3

# Vector store
chromadb>=0.5.0

# Embeddings (local option)
# ollama  ← install separately if using nomic-embed-text

# Parsing
python-frontmatter>=1.1.0
markdown-it-py>=3.0.0

# Types
pydantic>=2.7.0

# CLI
typer>=0.12.0
```

---

## 12. Implementation Roadmap

### Phase 1 — Foundation (Week 1–2)
- [ ] Set up `graph_rag/` package structure
- [ ] Implement `ingest.py` — parse all wiki pages, extract wikilinks, build NetworkX graph
- [ ] Implement `embed.py` — embed all nodes, store in Chroma
- [ ] Write `test_ingest.py` — verify node count (28), edge count, embedding shape

### Phase 2 — Query Engine (Week 2–3)
- [ ] Implement `query_engine.py` — `retrieve`, `expand`, `grade`, `rewrite`, `generate` nodes
- [ ] Wire LangGraph state machine
- [ ] Implement `prompts.py` — all three mode templates
- [ ] Write `test_modes.py` — smoke test each mode with 3 sample queries

### Phase 3 — API & CLI (Week 3)
- [ ] Implement `api.py` — `query()`, `ingest()`, `lint_graph()`
- [ ] Implement CLI via Typer
- [ ] Write `README.md` with quickstart

### Phase 4 — Hardening (Week 4)
- [ ] Handle broken wikilinks gracefully (warn, don't crash)
- [ ] Add incremental ingestion — only re-embed changed/new pages
- [ ] Tune expansion depth per mode
- [ ] Evaluate output quality across 10 representative queries (3 Study, 4 LinkedIn, 3 Article)

### Phase 5 — V2 Ideas (Future)
- [ ] Graph visualisation with Pyvis or Streamlit + D3
- [ ] Hook into the Chrome clipper: new clip → auto-ingest → graph update
- [ ] Multi-hop citation chains: "trace the idea of self-correction from RAG → Agentic RAG → RSI"
- [ ] Cross-session memory: store past queries + outputs as `QueryRecord` nodes in the graph

---

## 13. Design Decisions & Rationale

| Decision | Chosen | Why |
|---|---|---|
| Graph library | NetworkX | No server, pure Python, excellent traversal API. Neo4j is overkill for 28–200 nodes |
| Vector store | Chroma | Local, persistent, LangChain-native. No Docker needed |
| LLM for grading | gpt-4o-mini | Fast and cheap for binary relevance decisions |
| LLM for generation | gpt-4o | Quality matters for the final output |
| Embeddings | text-embedding-3-small | Best quality/cost ratio; nomic-embed-text for offline |
| Graph format | DiGraph (directed) | Links have directionality: CREATED_BY, BUILDS_ON have clear source/target |
| Max hops | 2 | Beyond 2 hops, context quality degrades faster than it enriches |
| Mode routing | Prompt-only | Same graph, different prompts — simpler than separate pipelines; mode affects expansion depth too |

---

*This spec is designed to be implemented incrementally. Phase 1 alone gives you a working graph you can query manually. Each subsequent phase adds the intelligence layer on top.*

*For wiki ingestion rules, see `CLAUDE.md`. For existing wiki structure, see `wiki/index.md`.*
