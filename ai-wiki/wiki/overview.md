---
title: "Overview — AI Agent Ecosystem"
type: synthesis
tags: [overview, agent systems, protocols, multi-agent, tokenization, LLM, RAG, RSI, design principles, ACI]
updated: 2026-05-24
sources: 5
---

# AI World Overview

A living synthesis of the AI knowledge base. Updated as new sources are ingested.

Last updated: 2026-05-24

---

## Current Coverage

The wiki covers five areas:

1. **Agent communication protocols** — how AI agents call tools, collaborate, and are governed
2. **LLM tokenization** — how text is converted into tokens before a model ever sees it
3. **Agentic RAG** — how agents orchestrate retrieval-augmented generation for complex queries
4. **Recursive Self-Improvement** — how AI systems improve themselves, and where that breaks down
5. **Agent engineering principles** — how to actually build production agents (simplicity, transparency, ACI)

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

---

## Area 4: Recursive Self-Improvement (RSI)

[[recursive-self-improvement]] is using AI to improve AI. Three forms exist today:

| Form | What improves | Example |
|---|---|---|
| Experiment-driven | Training outcomes | Karpathy's *autoresearch* |
| Harness RSI | The scaffold around the model | [[minimax]] M2.7 |
| Training-embedded | Model training pipeline | [[openai]] GPT-5.4 Codex |

**The central constraint:** RSI works only where outcomes are verifiable. [[reinforcement-learning]] — the mechanism behind RSI — requires a reliable right/wrong signal. This limits RSI to bounded domains (maths, code, optimisation) and rules it out for open-ended tasks.

**The harness diagnostic:** A model that needs an increasingly powerful harness to perform is not necessarily getting smarter at its core. Harness improvement and model improvement are distinct — watching which one is driving progress is a useful indicator of the field's real trajectory.

**Cross-area connection:** Agentic RAG's self-correction loop (retrieve → grade → rewrite → retry) is structurally identical to experiment-driven RSI. Both are RL-style loops: act, evaluate, iterate.

---

## Area 5: Agent Engineering Principles

How to build agentic systems that actually ship. Anthropic's [[building-effective-ai-agents]] is the canonical statement.

**The workflow vs agent distinction:**
- **Workflow** — LLMs and tools orchestrated through predefined code paths. Predictable.
- **Agent** — LLM dynamically directs its own process and tool use. Flexible, costly, compounding-error risk.

**The complexity ladder** — climb only when forced:

```
Single LLM call  →  Workflow (chaining, routing, parallel, etc.)  →  Agent
```

**The three core principles** (see [[agent-design-principles]]):
1. **Simplicity** — add complexity only when it demonstrably improves outcomes
2. **Transparency** — show planning steps explicitly; avoid frameworks that hide prompts
3. **ACI** — [[agent-computer-interface]] — tool design as deliberate as UI design

**The framework caution:** Claude Agent SDK, AWS Strands, Rivet, Vellum, [[langgraph]] are all useful but tempt over-engineering. Start with LLM APIs directly. If using a framework, understand the underlying code.

**Cross-area connections:**
- [[mcp]] is the recommended substrate for the "augmented LLM" building block in this framework
- Patterns like orchestrator-workers and evaluator-optimizer instantiate naturally in [[agentic-rag]] architectures
- The verifiable-domain coding agent (SWE-bench) overlaps with [[recursive-self-improvement]]'s productive zone
- ACI is *the* high-leverage investment per Anthropic's own SWE-bench team

---

## Key Tensions in the Field

| Tension | Domain |
|---------|--------|
| Simplicity vs. scalability | Agent protocols (MCP vs. A2A) |
| Speed vs. auditability | Agent protocols (SLIM vs. ACP) |
| Vocabulary size vs. sequence length | Tokenization (BPE trade-off) |
| Static pipeline vs. adaptive autonomy | RAG vs. Agentic RAG |
| Accuracy vs. latency | Corrective / Adaptive RAG |
| Harness improvement vs. model improvement | RSI / AI progress measurement |
| Verifiable domains vs. open-ended tasks | RL / RSI applicability |
| Framework convenience vs. transparency | Agent engineering / debuggability |
| Workflow predictability vs. agent flexibility | Agent system design |

---

## Companies Shaping the Landscape

| Company | Contribution |
|---------|--------------|
| [[anthropic]] | [[mcp]] — standardised LLM tool-calling; Claude Code as leading harness |
| [[google]] | [[a2a]] — multi-agent collaboration model |
| [[cisco]] | [[slim]] — high-throughput agent messaging |
| [[ibm]] | [[acp]] — enterprise agent governance |
| [[openai]] | GPT family; RSI embedded in GPT-5.4 Codex training |
| [[minimax]] | M2.7 — most explicit public harness RSI implementation |

---

## What to Watch

- Whether A2A matures from design pattern to production standard
- Whether MCP becomes the de-facto data-access layer for Agentic RAG
- Multilingual tokenization efficiency as LLMs expand beyond English
- Standardisation of Agentic RAG evaluation metrics (accuracy, latency, cost per query)
- Whether harness dependency at frontier labs increases or decreases — the key indicator of true model-level progress
- Whether RSI breaks out of verifiable domains (maths/code) into open-ended tasks
- Whether the "ACI is higher leverage than prompts" claim generalises beyond coding agents
- How fast framework abstractions (LangGraph, Agent SDK) collapse back toward direct LLM APIs as teams move to production

---

*Sources: 5 | Last updated: 2026-05-24*
