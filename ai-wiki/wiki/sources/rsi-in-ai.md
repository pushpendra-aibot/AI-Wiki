---
title: "RSI is the Hottest Thing in AI. Real or Ruse?"
type: source
tags: [RSI, recursive self-improvement, reinforcement learning, harness, Minimax, OpenAI, Karpathy]
updated: 2026-04-20
sources: 1
---

# RSI is the Hottest Thing in AI. Real or Ruse?

**Original:** https://medium.com/@ignacio.de.gregorio.noblejas/rsi-is-the-hottest-thing-in-ai-real-or-ruse-359384d189b6
**Author:** Ignacio de Gregorio
**Published:** Mar 22, 2026
**Clipped:** 2026-04-20

## Core Argument

RSI (Recursive Self-Improvement) — using AI to improve AI — is real as a trend, but current implementations primarily improve the *harness* (the scaffolding around a model) rather than the model's weights or architecture. The distinction matters: true RSI would reduce harness dependency; what we have today increases it.

## Key Concepts Introduced

- **RSI** — using AI agents to improve AI systems; see [[recursive-self-improvement]]
- **The harness** — the code scaffold governing model behaviour: context gathering, memory, tool access, guardrails, input/output formatting
- **Verifiability constraint** — RSI only works reliably in domains where outcomes can be judged right or wrong (maths, code); breaks down in open-ended tasks (writing)
- **Credit assignment problem** — difficulty in tracing which specific actions caused a good or bad outcome across long sequences

## Concrete Examples Cited

| Example | Type | Outcome |
|---|---|---|
| Karpathy's *autoresearch* | Experiment-driven RSI | Agent ran overnight experiments, consistently lowered training error |
| Shopify templating engine | Task-specific RSI | 53% performance improvement on 20-year-old codebase (possibly overfit) |
| [[minimax]] M2.7 | Harness RSI | Model autonomously collected feedback, built eval sets, iterated on harness |
| OpenAI GPT-5.4 Codex | Training-embedded RSI | RSI acknowledged as part of training evolution |

## The Harness vs. Model Distinction

The article introduces "harness" as a key diagnostic concept:

- **Harness RSI** — AI improves the scaffold around itself (memory, tools, eval sets). What Minimax M2.7 did.
- **True RSI** — AI improves its own weights/architecture. Not demonstrated at scale yet.

Author's benchmark: *if models were truly intelligent, the harness would be minimal or unnecessary* — the same way humans don't need a "magical maths helmet" to do maths.

## Learning Mechanisms Referenced

Two ways AIs learn (relevant to understanding RSI's limits):
1. **Imitation** — learn from data; more data = better. Basis for LLM pre-training.
2. **Reinforcement** — outcome verification; if the final answer is right, reinforce the path that got there.

RSI leverages reinforcement but is bottlenecked by how verifiable the task is.

## Entities Mentioned

- [[openai]] — GPT-5.4 Codex; Opus 4.6 comparison; acquisitions (Promptfoo, Astral, Bun)
- [[minimax]] — M2.7; first model to "deeply participate in its own evolution"
- [[anthropic]] — Claude Code cited as a harness example; Opus 4.6 as underlying model
- Andrej Karpathy — *autoresearch* project; coined RSI as "the hot topic"
- François Chollet — cited on RL's "jaggedness": RL improves task performance at expense of performance elsewhere

## Connections to Existing Wiki

- [[mcp]] — Minimax's harness included MCP implementation as one of its self-improved components
- [[agentic-rag]] — agentic loops used in RSI share architecture with Agentic RAG self-correction loops

## Related Pages

- [[recursive-self-improvement]] — full concept taxonomy
- [[reinforcement-learning]] — the learning mechanism underpinning RSI
- [[openai]] — entity page
- [[minimax]] — entity page
