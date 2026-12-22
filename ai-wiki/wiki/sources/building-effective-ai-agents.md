---
title: "Building Effective AI Agents (Anthropic)"
type: source
tags: [AI agents, design principles, workflows, ACI, tool engineering, simplicity, Anthropic]
updated: 2026-05-24
sources: 1
---

# Building Effective AI Agents (Anthropic)

**Authors:** Erik S. and Barry Zhang
**Publisher:** [[anthropic]]
**URL:** https://www.anthropic.com/engineering/building-effective-agents
**Clipped:** 2026-05-23

## TL;DR

Anthropic's distilled lessons from a year of helping customers ship LLM agents. Core thesis: **the most successful production agents were built with simple, composable patterns — not complex frameworks**. The piece introduces a vocabulary (workflows vs agents), catalogues the common patterns, and lands on three design principles for shipping reliable agents.

## Primary Angle: Design Principles

This source is filed for its **design philosophy**, not its pattern taxonomy. The patterns are well-known; the durable lessons are the principles that govern when and how to apply them — see [[agent-design-principles]] and [[agent-computer-interface]].

### The Three Core Principles

1. **Simplicity** — Start with the simplest solution that works. Add complexity (and especially full agent autonomy) only when it demonstrably improves outcomes. Single LLM calls with retrieval and in-context examples are often enough.
2. **Transparency** — Show the agent's planning steps explicitly. Frameworks that obscure underlying prompts and responses make debugging harder.
3. **Agent-Computer Interface (ACI)** — Invest as much effort engineering the tool surface (descriptions, parameter names, formats, error handling) as you would in human-computer interfaces. Often the biggest win. See [[agent-computer-interface]].

### The Framework Caution

Frameworks (Claude Agent SDK, AWS Strands, Rivet, Vellum) accelerate getting started but add abstraction layers that obscure prompts and tempt over-engineering. Recommendation: **start with LLM APIs directly** — many patterns are a few lines of code. If you use a framework, understand the underlying code.

## Workflows vs Agents — The Architectural Distinction

Anthropic groups all LLM-driven systems under "agentic systems" but draws a sharp line:

| | Workflow | Agent |
|---|---|---|
| Control flow | Predefined code paths orchestrate LLM/tool calls | LLM dynamically directs its own process and tool use |
| Predictability | High | Lower |
| Best for | Well-defined tasks | Open-ended problems with unknown step count |
| Cost/latency | Lower | Higher (compounding) |

**Tradeoff rule of thumb:** Workflows for predictability and consistency. Agents for flexibility and model-driven decisions at scale. Most apps don't need either — a single optimized LLM call is fine.

## Pattern Catalogue (summary)

Increasing complexity, starting from the foundational building block. The article diagrams each.

### 0. Building Block — The Augmented LLM

An LLM enhanced with **retrieval, tools, and memory**. The model itself generates search queries, picks tools, and decides what to retain. [[mcp]] is the recommended way to wire augmentations.

### 1. Prompt Chaining (workflow)

Decompose a task into a fixed sequence; each LLM call processes the previous output. Add programmatic "gates" between steps.
- **Use when:** task decomposes cleanly into fixed subtasks; trading latency for accuracy is worth it.
- **Examples:** Marketing copy → translation. Outline → check → full doc.

### 2. Routing (workflow)

Classify input, dispatch to a specialized followup task/prompt/model.
- **Use when:** distinct input categories exist and classification is reliable.
- **Examples:** Customer service triage. Routing easy queries to Haiku 4.5 and hard ones to Sonnet 4.5.

### 3. Parallelization (workflow)

Two variants:
- **Sectioning:** independent subtasks run in parallel.
- **Voting:** same task run multiple times for diverse outputs.

Use for speed or when multiple perspectives raise confidence. Examples: guardrails as a separate model instance from the responder; multi-pass code vulnerability review.

### 4. Orchestrator-Workers (workflow)

A central LLM dynamically breaks down tasks, delegates to worker LLMs, synthesizes results. Differs from parallelization in that subtasks are **not predefined** — the orchestrator decides per input.
- **Use when:** you can't predict the subtasks (e.g. code changes spanning an unknown set of files).

### 5. Evaluator-Optimizer (workflow)

One LLM generates, another evaluates and gives feedback, in a loop.
- **Use when:** clear eval criteria exist and iterative refinement measurably improves output.
- **Examples:** Literary translation. Multi-round search.

### 6. Agents (fully autonomous)

LLMs using tools in a loop based on environmental feedback. Begin from a human command, plan, operate, optionally check back at checkpoints. Always include stopping conditions (max iterations).
- **Use when:** open-ended problems where step count can't be predicted and you trust the model.
- **Cost:** higher autonomy → higher cost + compounding error risk. Test in sandboxes with guardrails.
- **Examples:** Coding agents (SWE-bench), computer-use reference implementation.

## Agent-Computer Interface (ACI) — Tool Prompt Engineering

Excerpted because this is where the article spends its sharpest practical advice. Lifted to [[agent-computer-interface]].

Key heuristics:
- **Give the model tokens to "think"** before it writes itself into a corner.
- **Keep tool formats close to text the model has seen on the internet** (markdown over JSON for code, full files over diffs when feasible).
- **No formatting overhead** — avoid forcing the model to count lines or escape strings.
- **Write tool descriptions like docstrings for a junior dev** — include examples, edge cases, boundaries from other tools.
- **Poka-yoke the parameters** — make mistakes physically harder (e.g. require absolute paths so cwd-drift can't break tool calls; this single change reportedly eliminated a class of SWE-bench errors).
- **Test in the workbench** with many inputs and iterate.

The authors note they spent **more time optimizing tools than the overall prompt** for their SWE-bench agent.

## Promising Application Domains (Appendix 1)

Two domains where agents add the most value — both share clear success criteria, conversation+action mix, and human oversight.

1. **Customer support** — natural conversation flow + tool integration (customer data, refunds, tickets). Success measurable per resolution; some vendors charge only on successful resolution.
2. **Coding agents** — tests provide verifiable feedback; problem space is well-defined. Anthropic's own SWE-bench Verified agent solves real GitHub issues from PR descriptions alone, though human review remains essential.

## Closing Posture

> "Success in the LLM space isn't about building the most sophisticated system. It's about building the right system for your needs."

Start simple. Optimize with evaluation. Add agentic complexity only when simpler approaches demonstrably fall short. Three principles to live by: **simplicity, transparency, ACI**.

## See Also

- [[agent-design-principles]] — the three principles, expanded
- [[agent-computer-interface]] — ACI / tool prompt engineering
- [[anthropic]] — author org; see also [[mcp]] and Claude Code as harness
- [[agentic-rag]] — orchestrator-workers and evaluator-optimizer patterns appear in agentic RAG architectures
- [[recursive-self-improvement]] — coding agents (SWE-bench) are a leading verifiable-domain RSI testbed

## Source

- URL: https://www.anthropic.com/engineering/building-effective-agents
- Clipped: 2026-05-23
- Raw: `raw/articles/building-effective-ai-agents.md`
