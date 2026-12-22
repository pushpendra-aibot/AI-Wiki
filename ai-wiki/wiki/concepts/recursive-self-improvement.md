---
title: "Recursive Self-Improvement (RSI)"
type: concept
tags: [RSI, recursive self-improvement, reinforcement learning, harness, AI progress, verifiability]
updated: 2026-04-20
sources: 1
---

# Recursive Self-Improvement (RSI)

Using AI systems to improve AI systems. The core idea: if an AI can run experiments, evaluate outcomes, and iterate — and if doing so makes the AI better — then improvement can compound without requiring proportional human effort.

## Taxonomy of RSI Forms

### 1. Experiment-Driven RSI

An AI agent is given a training setting and compute budget. It autonomously runs experiments, evaluates results, and iterates toward better outcomes.

**Mechanism:** Agent proposes change → runs experiment → measures outcome → keeps or discards → repeat.

**Example:** Andrej Karpathy's *autoresearch* project. Agent ran overnight, consistently lowered training error rates across experiments.

**Requirement:** A clear objective metric (e.g., training loss, benchmark score).

---

### 2. Harness RSI

The model autonomously improves its own *harness* — the scaffold of code and configuration that surrounds it: memory management, tool access, evaluation sets, guardrails, architecture choices.

**Mechanism:** Model collects feedback from task execution → builds internal eval sets → iterates on harness components → re-deploys.

**Example:** [[minimax]] M2.7 — described as "our first model which deeply participated in its own evolution." Autonomously iterated on architecture, skill/[[mcp]] implementation, and memory mechanisms.

**Key distinction:** The model's *weights* are not changed; the *system around the model* is improved.

---

### 3. Training-Embedded RSI

RSI loops built directly into the model training pipeline, so self-improvement is part of how the model is trained — not a post-training process.

**Example:** [[openai]] GPT-5.4 Codex — RSI acknowledged as a driver of evolution in training.

---

## The Harness Concept

The "harness" is the full code scaffold governing model behaviour:

- Context gathering and formatting
- Memory storage and retrieval
- Tool/MCP access and orchestration
- Input/output guardrails
- Evaluation and feedback collection

Harness RSI improves this layer. True RSI would improve the model weights themselves. Current frontier RSI is predominantly harness RSI.

**Diagnostic:** As a rough test of genuine AI capability, a highly capable model should *need less harness*, not more. Increasing harness dependency can mask model-level stagnation.

---

## Prerequisites for RSI to Work

### Verifiability

The task outcome must be clearly determinable as correct or incorrect. Without a reliable signal, reinforcement learning — the mechanism RSI depends on — cannot function.

| Domain | Verifiable? | RSI viability |
|---|---|---|
| Mathematics | Yes (proof checking) | High |
| Code / software | Yes (test suites, benchmarks) | High |
| Optimization tasks | Yes (measurable metric) | High |
| Essay writing | No (subjective quality) | Very low |
| Creative/artistic tasks | No (no universal standard) | Very low |

### Iterability

Experiments must be runnable many times. RSI is a trial-and-error process at scale — the value comes from running thousands of iterations faster than humans can.

### Credit Assignment

The system must be able to trace which actions in a sequence caused the outcome. In long, complex tasks, credit assignment becomes intractable — it is unknown which of the many intermediate steps contributed to the final result.

---

## Relationship to Reinforcement Learning

RSI is implemented via [[reinforcement-learning]] in most current systems. RL provides the feedback loop: if the outcome is good, reinforce the path that produced it.

**RL limitation cited by François Chollet:** RL improves task-specific performance but often at the cost of performance on other tasks ("jaggedness" or "spikiness" of models). A model trained with heavy RL on coding may regress on general reasoning — a trade-off that limits how broadly RSI improvements transfer.

---

## Analogy: AlphaGo Self-Play

RSI shares structural similarity with DeepMind's self-play approach in AlphaGo/AlphaZero: AI played against slightly weaker versions of itself, with win/loss as a perfect verifiable signal. Chess and Go are fully bounded games — credit assignment is tractable, verifiability is perfect. This is why superhuman AI succeeded there but has not generalised.

---

## Current State (as of Mar 2026)

- RSI is established and working in bounded, verifiable domains (maths, coding, optimisation)
- Harness RSI is the dominant form in production systems
- True weight-level RSI at scale is not yet demonstrated
- Progress appears to be shifting from model-level improvement to harness-level improvement at frontier labs ([[openai]], [[anthropic]], [[minimax]])

---

## Cross-Wiki Connections

- [[reinforcement-learning]] — the learning mechanism enabling RSI feedback loops
- [[minimax]] — most concrete public example of harness RSI (M2.7)
- [[openai]] — training-embedded RSI in GPT-5.4 Codex
- [[anthropic]] — Claude Code cited as a harness; Opus 4.6 as underlying model
- [[mcp]] — Minimax's harness included MCP implementation as a self-improved component
- [[agentic-rag]] — self-correction loops in Agentic RAG share the same "run → evaluate → retry" structure as experiment-driven RSI

## Sources

- [[rsi-in-ai]] (Medium, Mar 2026)
