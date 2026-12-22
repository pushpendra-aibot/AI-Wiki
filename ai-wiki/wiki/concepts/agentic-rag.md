---
title: "Agentic RAG"
type: concept
tags: [agentic RAG, RAG, retrieval-augmented generation, multi-agent, architecture, taxonomy, LangGraph]
updated: 2026-04-17
sources: 1
---

# Agentic RAG

A paradigm shift from static RAG pipelines to autonomous agent-driven retrieval-generation systems. Instead of a fixed retrieve-then-generate sequence, Agentic RAG uses agents to dynamically decide *what* to retrieve, *from where*, *whether to retry*, and *when to answer directly*.

## The Core Difference from Traditional RAG

| | Traditional RAG | Agentic RAG |
|---|---|---|
| Retrieval | Single-hop, fixed source | Multi-hop, agent-selected sources |
| Reasoning | None | Iterative, multi-step |
| Error handling | None | Self-correction loops |
| Query adaptation | None | Query rewriting, retry logic |
| Complexity handling | Uniform pipeline | Adaptive per query complexity |

## The Five-Stage Pipeline (All Variants)

All Agentic RAG architectures share this structure:

1. **Query Analysis** — agent interprets intent, rewrites query if needed, decides whether retrieval is required
2. **Data Gathering** — retrieval agents fetch from appropriate sources: vector DBs, web, APIs, [[mcp]] servers, graph DBs
3. **Reranking** — context-aware model filters retrieved candidates to high-signal documents only
4. **Answer Generation** — LLM synthesises from enriched, structured context
5. **Answer Evaluation** — agent grades the output; loops back to step 1 if insufficient (always capped with a retry limit to prevent infinite loops)

## Architecture Taxonomy

### 4.1 Single-Agent Router

**Structure:** One central agent manages all retrieval, routing, and integration.

**Workflow:**
- Agent analyses query and selects data source (SQL DB, vector search, web, recommendation system)
- Retrieves and passes to LLM for synthesis

**Best for:** Simple setups with a limited number of data sources; good starting point.

**Limitations:** Single point of coordination; doesn't scale well to many heterogeneous sources.

---

### 4.2 Multi-Agent

**Structure:** Coordinator agent distributes to specialised sub-agents, each owning one data source.

**Workflow:**
- Coordinator receives query, fans out to specialised agents (e.g., Agent 1: SQL, Agent 2: vector search, Agent 3: web, Agent 4: recommendations)
- Agents retrieve in parallel
- Results aggregated and synthesised by LLM

**Best for:** Queries requiring data from many heterogeneous sources simultaneously.

**Limitations:** Higher coordination complexity; heterogeneous outputs are harder to integrate.

---

### 4.3 Hierarchical

**Structure:** Top-tier agent delegates to subordinate agents in a multi-level tree.

**Workflow:**
- Top-tier agent assesses query complexity, selects which subordinate agents to activate
- Subordinate agents execute retrieval independently
- Top-tier agent aggregates and synthesises results

**Best for:** Highly complex tasks requiring strategic delegation and multi-level decision-making.

**Limitations:** Inter-level communication overhead; resource allocation across tiers is non-trivial.

---

### 4.4 Corrective RAG

**Structure:** Self-correction loop with explicit document relevance evaluation.

**Workflow:**
1. Context Retrieval Agent fetches initial documents
2. Relevance Evaluation Agent grades each document (relevant / irrelevant / ambiguous)
3. If insufficient: Query Refinement Agent rewrites the query
4. External Knowledge Agent fetches from alternative sources if needed
5. Response Synthesis Agent produces final answer from validated documents

**Key idea:** Low-relevance retrievals trigger corrective steps rather than being passed blindly to the LLM.

**Best for:** Applications where accuracy is critical and hallucination risk must be minimised.

---

### 4.5 Adaptive RAG

**Structure:** A classifier routes each query to the appropriate retrieval strategy based on complexity.

**Three tiers:**
| Query type | Strategy |
|---|---|
| Straightforward (e.g. factual) | Direct LLM response — no retrieval |
| Simple | Single-step retrieval |
| Complex (multi-faceted, relational) | Multi-step iterative retrieval with refinement |

**Mechanism:** A smaller LLM acts as classifier, trained on historically labelled query-outcome pairs.

**Best for:** Mixed workloads where retrieval overhead on simple queries is undesirable; efficiency-sensitive deployments.

---

### 4.6 Graph-Based Agentic RAG

Two variants:

**Agent-G:**
- Combines graph knowledge bases (structured relationships) with unstructured document retrieval
- Critic module validates retrieved data; triggers corrective actions on low-confidence results
- Feedback loops iteratively refine retrieval and synthesis

**GeAR (Graph-Enhanced Agent for RAG):**
- Extends base retrievers (e.g. BM25) with graph expansion — retrieval captures connected entities, not just matching documents
- Agents dynamically select between standard and graph-expanded retrieval paths

**Best for:** Domains with rich relational structure — healthcare (disease-symptom mappings), legal research, knowledge graphs.

**Limitations:** Requires high-quality graph data; integration complexity is high.

---

### 4.7 Agentic Document Workflows (ADW)

**Structure:** End-to-end automation for document-centric knowledge work.

**Workflow:**
1. Parse documents (e.g. invoices, contracts) → extract structured fields
2. Maintain state across processing stages
3. Retrieve from external knowledge bases and vector indexes
4. Apply business rules, multi-hop reasoning via agents
5. Generate structured output (reports, recommendations)

**Best for:** Enterprise document processing — invoices, compliance documents, contracts — where structured output and auditability matter.

---

## Architecture Selection Guide

| Constraint | Recommended Architecture |
|---|---|
| Few sources, simple queries | Single-Agent Router |
| Many heterogeneous sources | Multi-Agent |
| Complex, layered tasks | Hierarchical |
| Accuracy-critical, hallucination risk | Corrective RAG |
| Mixed query complexity, efficiency matters | Adaptive RAG |
| Relational/graph-structured domain | Graph-Based (Agent-G / GeAR) |
| Document-centric enterprise workflows | ADW |

## Building with LangGraph

The canonical implementation of Corrective Agentic RAG uses [[langgraph]] — a graph-based agent orchestration framework.

**Graph structure:** `StateGraph(MessagesState)` where every node reads/writes a shared `messages` list.

**Key pattern — bind tools to the LLM:**
```python
response_model.bind_tools([retriever_tool]).invoke(state["messages"])
```
The LLM decides whether to call the retriever or answer directly. LangGraph's prebuilt `tools_condition` reads the response to route accordingly.

**Key pattern — structured output for grading:**
```python
grader_model.with_structured_output(GradeDocuments).invoke(prompt)
```
Forces the LLM to return a typed `binary_score: "yes" | "no"` — no free-text parsing needed.

**Key pattern — conditional edges as Python functions:**
`grade_documents` is a plain function returning a string node name (`"generate_answer"` or `"rewrite_question"`). LangGraph resolves the target node from the return value.

**Self-correction loop:**
```
retrieve → grade_documents → rewrite_question → generate_query_or_respond → retrieve ...
```
Loop continues until docs are relevant or a retry cap is hit.

For full node/edge/prompt detail, see [[agentic-rag]] (source page).

## Cross-Wiki Connections

- [[a2a]] — multi-agent and hierarchical Agentic RAG mirror A2A's decentralised collaboration patterns; key difference is RAG agents are retrieval-specialised rather than general reasoners
- [[mcp]] — mentioned as a data-source layer that Agentic RAG agents can query; MCP provides the tool-calling protocol, Agentic RAG provides the orchestration logic above it
- [[rag]] — foundational paradigm that Agentic RAG extends

## See Also

- [[rag]] — RAG foundations and evolution
- [[agentic-rag]] (source) — article with LangGraph implementation

## Sources

- [[agentic-rag]] (Medium, Jul 2025)
