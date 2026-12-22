---
title: "AI Agents: Agentic RAG (Part-10)"
type: source
tags: [agentic RAG, RAG, retrieval-augmented generation, multi-agent, LangGraph, taxonomy]
updated: 2026-04-17
sources: 1
---

# AI Agents: Agentic RAG (Part-10)

**Original:** https://medium.com/@vipra_singh/ai-agents-agentic-rag-part-10-f1f7d6d5c8a9
**Author:** Vipra Singh
**Published:** Jul 2, 2025
**Clipped:** 2026-04-12

## Core Argument

Traditional RAG is a static retrieve-then-generate pipeline. Agentic RAG replaces the pipeline with autonomous agents that dynamically decide what to retrieve, from where, whether to retry, and when to answer directly — making the system adaptive rather than fixed.

## Architecture Taxonomy (Primary Lens)

Six distinct Agentic RAG architectures, each suited to different constraints:

| Architecture | Key Idea | Best For |
|---|---|---|
| Single-Agent Router | One agent routes queries to appropriate data sources | Simple setups, few sources |
| Multi-Agent | Specialized agents per source run in parallel | Many heterogeneous data sources |
| Hierarchical | Top-tier agent delegates to subordinate agents | Complex layered tasks |
| Corrective RAG | Self-correction loop: grade docs → refine query if needed | Accuracy-critical applications |
| Adaptive RAG | Classifier routes by query complexity (direct / single-step / multi-step) | Mixed workloads, efficiency matters |
| Graph-Based (Agent-G, GeAR) | Graph knowledge bases + unstructured docs + critic | Relational domains (healthcare, legal) |

Also covered: **Agentic Document Workflows (ADW)** — end-to-end document-centric automation (parsing → retrieval → reasoning → structured output).

## The Five-Stage Agentic RAG Pipeline

All variants share a common structure:
1. **Query Analysis** — agent rewrites/reformulates, decides if retrieval is needed
2. **Data Gathering** — retrieval agents fetch from relevant sources (vector DB, web, APIs, MCP servers)
3. **Reranking** — context-aware reranker filters to high-signal documents
4. **Answer Generation** — LLM synthesises from enriched context
5. **Answer Evaluation** — agent grades output; loops back if insufficient (capped retries)

## RAG Evolution Context

Naïve RAG → Advanced RAG → Modular RAG → Graph RAG → Agentic RAG.
Each stage addresses limitations of the prior. Agentic RAG addresses: contextual integration failures, inability to do multi-step reasoning, and scalability/latency under complex queries.

## LangGraph Implementation (Full Detail)

The article builds a complete Corrective Agentic RAG system using [[langgraph]]. Below is a precise record of every component.

### Packages

```
pip install -U langgraph "langchain[openai]" langchain-community langchain-text-splitters
```

### Graph State

`MessagesState` — a built-in LangGraph state type with a single `messages` key holding a list of chat messages. All nodes read from and write to this list.

### Nodes

| Node | Role | Key call |
|---|---|---|
| `generate_query_or_respond` | LLM decides: call retriever tool OR answer directly | `response_model.bind_tools([retriever_tool]).invoke(state["messages"])` |
| `retrieve` | Executes the tool call; fetches documents from vector store | `ToolNode([retriever_tool])` (prebuilt) |
| `rewrite_question` | Rewrites original query to improve next retrieval attempt | `response_model.invoke([{"role": "user", "content": REWRITE_PROMPT}])` |
| `generate_answer` | Generates final answer from validated retrieved context | `response_model.invoke([{"role": "user", "content": GENERATE_PROMPT}])` |

### Conditional Edges (Decision Points)

**1. After `generate_query_or_respond`** — uses prebuilt `tools_condition`:
- If LLM emitted `tool_calls` → go to `retrieve`
- Otherwise → go to `END` (answer directly without retrieval)

**2. After `retrieve`** — uses custom `grade_documents` function:
- Calls `grader_model.with_structured_output(GradeDocuments)` with a binary relevance prompt
- Returns `"generate_answer"` if score is `"yes"`
- Returns `"rewrite_question"` if score is `"no"`

### Document Grading Schema

```python
class GradeDocuments(BaseModel):
    binary_score: str  # "yes" | "no"
```

Prompt template instructs the model to grade whether the retrieved document contains keywords or semantic meaning related to the user question.

### Prompts

| Prompt | Purpose |
|---|---|
| `GRADE_PROMPT` | Binary relevance check — retrieved doc vs. user question |
| `REWRITE_PROMPT` | Reason about semantic intent of original question; produce improved version |
| `GENERATE_PROMPT` | Answer from retrieved context in ≤3 sentences; say "I don't know" if context is insufficient |

### Graph Assembly

```
START
  ↓
generate_query_or_respond ──(no tool call)──────────────────────→ END
  ↓ (tool_calls present)
retrieve
  ↓
grade_documents ──(relevant: "yes")──→ generate_answer ──→ END
  ↓ (not relevant: "no")
rewrite_question
  ↓
generate_query_or_respond   ← (loops back; no explicit retry cap in code,
                               but article mentions cap as best practice)
```

### Infrastructure Choices

- **Vector store:** `InMemoryVectorStore` (not persistent — demo only)
- **Embeddings:** `OpenAIEmbeddings`
- **LLM:** `openai:gpt-4.1` via `init_chat_model`, `temperature=0`
- **Retriever tool:** `create_retriever_tool` from `langchain.tools.retriever`
- **Document chunking:** `RecursiveCharacterTextSplitter` with `chunk_size=100`, `chunk_overlap=50` (tiktoken encoder)

### Production Gaps in Demo

The tutorial uses an in-memory vector store and doesn't implement explicit retry limits (though the article text recommends capping retries). For production: swap `InMemoryVectorStore` for a persistent vector DB (e.g. Chroma, Pinecone), add a retry counter to `MessagesState`, and route to `END` if retries exceed threshold.

See [[langgraph]] for the framework concepts behind `StateGraph`, `ToolNode`, and `tools_condition`.

## Connections to Existing Wiki

- [[mcp]] — mentioned as a data source layer agents can query
- [[a2a]] — multi-agent and hierarchical architectures mirror A2A collaboration patterns

## Related Pages

- [[agentic-rag]] — full taxonomy concept page
- [[rag]] — foundational RAG concept and evolution

## Sources

- [[agentic-rag]] (Medium, Jul 2025)
