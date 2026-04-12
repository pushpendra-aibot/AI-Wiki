---
title: "RAG — Retrieval-Augmented Generation"
type: concept
tags: [RAG, retrieval-augmented generation, LLM, knowledge retrieval, grounding]
updated: 2026-04-12
sources: 1
---

# RAG — Retrieval-Augmented Generation

A technique that augments LLM generation with real-time retrieval from external data sources. Addresses the core limitation of static LLMs: their knowledge is frozen at training time.

## The Three Components

1. **Retrieval** — query external sources (vector DBs, knowledge bases, APIs) to fetch relevant documents
2. **Augmentation** — extract and summarise relevant content to align with query context
3. **Generation** — combine retrieved information with the LLM's pre-trained knowledge to produce a response

## Evolution of RAG Paradigms

| Paradigm | Key Mechanism | Limitations |
|---|---|---|
| **Naïve RAG** | Keyword-based retrieval (TF-IDF, BM25) | No semantic understanding; fragmented outputs; poor scalability |
| **Advanced RAG** | Dense retrieval (DPR), neural ranking | Better precision, but still single-hop and static pipeline |
| **Modular RAG** | Decomposed, reusable pipeline components; hybrid retrieval | More flexible but still no autonomous decision-making |
| **Graph RAG** | Graph-structured data for multi-hop relational reasoning | Requires high-quality graph data; integration complexity |
| **[[agentic-rag]]** | Autonomous agents orchestrate retrieval, evaluation, retry | Higher complexity and compute cost |

## Why Traditional RAG Falls Short

Three recurring failure modes that motivated Agentic RAG:

1. **Contextual integration** — retrieved documents aren't woven into coherent responses; pipeline is too rigid
2. **Multi-step reasoning** — single-hop retrieval can't answer questions requiring synthesis across multiple sources or reasoning steps
3. **Scalability / latency** — large external datasets slow retrieval; real-time use cases (financial analytics, live support) suffer

## When to Use (Plain) RAG

RAG without agentic orchestration is still appropriate when:
- Queries are predictable and single-hop
- Latency budgets are tight (no room for retry loops)
- Implementation simplicity matters more than accuracy on complex queries

For complex, multi-domain, or accuracy-critical use cases, prefer [[agentic-rag]].

## See Also

- [[agentic-rag]] — the autonomous extension of RAG with full architecture taxonomy
- [[mcp]] — tool-calling protocol that Agentic RAG agents can use for data access

## Sources

- [[agentic-rag]] (Medium, Jul 2025)
