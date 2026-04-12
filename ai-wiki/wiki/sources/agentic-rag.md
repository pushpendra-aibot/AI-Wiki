---
title: "AI Agents: Agentic RAG (Part-10)"
type: source
tags: [agentic RAG, RAG, retrieval-augmented generation, multi-agent, LangGraph, taxonomy]
updated: 2026-04-12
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

## Implementation Note

LangGraph is the recommended framework for building Agentic RAG. Key nodes: `generate_query_or_respond`, `grade_documents`, `rewrite_question`, `generate_answer`. Edges are conditional based on document grading outcomes.

## Connections to Existing Wiki

- [[mcp]] — mentioned as a data source layer agents can query
- [[a2a]] — multi-agent and hierarchical architectures mirror A2A collaboration patterns

## Related Pages

- [[agentic-rag]] — full taxonomy concept page
- [[rag]] — foundational RAG concept and evolution

## Sources

- [[agentic-rag]] (Medium, Jul 2025)
