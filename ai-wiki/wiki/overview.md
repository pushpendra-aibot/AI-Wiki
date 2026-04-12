---
title: "Overview — AI Agent Ecosystem"
type: synthesis
tags: [overview, agent systems, protocols, multi-agent, tokenization, LLM, RAG]
updated: 2026-04-13
sources: 3
---

# AI World Overview

A living synthesis of the AI knowledge base. Updated as new sources are ingested.

Last updated: 2026-04-13

---

## Current Coverage

The wiki covers three areas:

1. **Agent communication protocols** — how AI agents call tools, collaborate, and are governed
2. **LLM tokenization** — how text is converted into tokens before a model ever sees it
3. **Agentic RAG** — how agents orchestrate retrieval-augmented generation for complex queries

---

## Area 1: The Agent Protocol Stack

The agent ecosystem is best understood as a stack of layers, each addressed by a different protocol:

```
┌─────────────────────────────────────┐
│  ACP — Governance & compliance      │  ← [[ibm]]
├─────────────────────────────────────┤
│  A2A — Peer reasoning               │  ← [[google]]
├─────────────────────────────────────┤
│  MCP — Tool-calling                 │  ← [[anthropic]]
├─────────────────────────────────────┤
│  SLIM — Transport infrastructure    │  ← [[cisco]]
└─────────────────────────────────────┘
```

These are complementary layers, not competitors. Most projects only need MCP. See [[agent-communication-protocols]] for the full decision framework.

---

## Area 2: LLM Tokenization

Before any agent reasoning can happen, raw text must be converted to tokens. The dominant algorithm is [[byte-pair-encoding]] (BPE):

```
Raw text  →  UTF-8 bytes (0–255)  →  BPE merges  →  token IDs  →  LLM
```

**Core trade-off:** each BPE merge adds one vocabulary entry but shortens the token sequence — vocabulary size for sequence length.

**Key insight:** the tokenizer is a separate object from the LLM. Language mix in tokenizer training data determines token efficiency per language.

---

## Area 3: Agentic RAG

[[rag]] augments LLMs with real-time retrieval from external sources. [[agentic-rag]] goes further — agents autonomously decide what to retrieve, from where, whether to retry, and when to answer directly.

Six architecture variants, each suited to different constraints:

| Architecture | Best For |
|---|---|
| Single-Agent Router | Few sources, simple queries |
| Multi-Agent | Many heterogeneous sources |
| Hierarchical | Complex, layered tasks |
| Corrective RAG | Accuracy-critical, hallucination risk |
| Adaptive RAG | Mixed workloads, efficiency matters |
| Graph-Based | Relational domains (healthcare, legal) |

**Cross-area connection:** MCP [[mcp]] is a natural data-source layer for Agentic RAG agents; A2A [[a2a]] collaboration patterns appear in multi-agent and hierarchical RAG architectures.

---

## Key Tensions in the Field

| Tension | Domain |
|---------|--------|
| Simplicity vs. scalability | Agent protocols (MCP vs. A2A) |
| Speed vs. auditability | Agent protocols (SLIM vs. ACP) |
| Vocabulary size vs. sequence length | Tokenization (BPE trade-off) |
| Static pipeline vs. adaptive autonomy | RAG vs. Agentic RAG |
| Accuracy vs. latency | Corrective / Adaptive RAG |

---

## Companies Shaping the Landscape

| Company | Contribution |
|---------|--------------|
| [[anthropic]] | [[mcp]] — standardised LLM tool-calling |
| [[google]] | [[a2a]] — multi-agent collaboration model |
| [[cisco]] | [[slim]] — high-throughput agent messaging |
| [[ibm]] | [[acp]] — enterprise agent governance |

---

## What to Watch

- Whether A2A matures from design pattern to production standard
- Whether MCP becomes the de-facto data-access layer for Agentic RAG
- Multilingual tokenization efficiency as LLMs expand beyond English
- Standardisation of Agentic RAG evaluation metrics (accuracy, latency, cost per query)

---

*Sources: 3 | Last updated: 2026-04-13*
