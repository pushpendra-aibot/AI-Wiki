---
title: "Agent Design Principles"
type: concept
tags: [agents, design principles, simplicity, transparency, ACI, Anthropic, engineering]
updated: 2026-05-24
sources: 1
---

# Agent Design Principles

A working philosophy for building production LLM agents, distilled from [[anthropic]]'s engineering experience. The principles answer **how** to build agents reliably, not **what** patterns exist.

## The Three Core Principles

### 1. Simplicity

Find the simplest solution that works. Only add complexity when it demonstrably improves outcomes.

- Many "agent" use cases are solved by a single LLM call with retrieval and in-context examples.
- Workflows (predefined code paths orchestrating LLM calls) are simpler than agents (LLM-driven control flow). Reach for workflows first.
- Full agents are the most expensive option — higher latency, higher cost, compounding error risk. Justify them with a constraint, not novelty.

**Decision rule:** Single LLM call → Workflow → Agent. Move down the ladder only when forced.

### 2. Transparency

Make the agent's planning steps visible.

- Frameworks that hide prompts and responses behind abstraction layers obscure what the model is actually doing — debugging becomes guessing.
- Show the model's plan explicitly to the developer (and often to the user).
- This is partly a tooling choice (prefer direct LLM APIs early) and partly a design choice (have the agent emit its plan as structured output).

### 3. Agent-Computer Interface (ACI)

Invest in the tool surface as deliberately as you'd invest in a UI. See [[agent-computer-interface]] for the detailed treatment.

> Think about how much effort goes into HCI; plan to invest just as much in ACI.

The SWE-bench team at Anthropic reported spending **more time on tool optimization than overall prompt engineering**.

## When (and When Not) To Use Agents

| Situation | Choose |
|---|---|
| Well-defined task, fixed steps | Single LLM call or simple chain |
| Distinct categories needing different handling | Routing workflow |
| Predictable subtasks | Workflow (parallelization, chaining) |
| Step count unpredictable, open-ended | Agent |
| Verifiable feedback loop exists | Agent (often pays off) |
| Trust in model decisions is low | Stay with workflow + guardrails |

**Agentic systems trade latency and cost for task performance.** Decide whether that tradeoff is worth it for your use case before committing.

## The Framework Question

Frameworks (Claude Agent SDK, AWS Strands Agents SDK, Rivet, Vellum) lower the floor but raise the ceiling of confusion.

**Recommended posture:**
- Start with LLM APIs directly. Many patterns are a few lines of code.
- If using a framework, understand the underlying code it generates.
- Incorrect assumptions about what's "under the hood" of a framework are a common source of customer error reported by Anthropic.
- Reduce abstraction layers as you move from prototype to production.

## Operational Practices

- **Ground-truth at every step** — agents should read tool results / code execution output before continuing; don't let them plan in a vacuum.
- **Stopping conditions** — always cap iterations to bound cost and prevent runaway loops.
- **Human checkpoints** — pause for feedback at uncertain or high-impact decisions.
- **Sandbox testing** — extensive testing in sandboxed environments before trusted-environment deployment.
- **Measure and iterate** — the only honest way to know if added complexity helped.

## Relation to Other Wiki Areas

- **vs Frameworks like [[langgraph]]:** LangGraph is one of the frameworks the principles caution about — useful, but easy to over-use. Use LangGraph when graph-structured control flow is genuinely needed, not by default.
- **vs [[agentic-rag]]:** Agentic RAG architectures (single-agent router, multi-agent, hierarchical, etc.) instantiate the workflow/agent spectrum. The "start simple" principle maps directly to: prefer single-agent router before multi-agent before hierarchical.
- **vs [[recursive-self-improvement]]:** Coding agents in verifiable domains (SWE-bench) are exactly where RSI-style improvement loops work — clear success criteria + iteration = the conditions both this article and the RSI literature identify as the productive zone.
- **vs [[mcp]]:** MCP is Anthropic's recommended substrate for the "augmented LLM" building block — tools/retrieval/memory exposed through a stable, debuggable protocol.

## Anti-Patterns

Implied by the article, worth naming:

- **Framework-first thinking** — picking LangGraph/CrewAI before understanding whether you even need agentic flow.
- **Over-decomposition** — splitting a task that one good prompt would have handled.
- **Hidden prompts** — letting an abstraction author your prompts so you can't see what the model actually sees.
- **Cosmetic tool surfaces** — tools shipped without docstring-level descriptions, examples, or sane defaults.
- **Unbounded loops** — agent runs without iteration caps or stopping conditions.

## See Also

- [[agent-computer-interface]] — Principle 3, expanded
- [[building-effective-ai-agents]] — the source article
- [[anthropic]] — author org
- [[mcp]] — recommended augmented-LLM substrate
- [[agentic-rag]] — pattern instantiations in the RAG world
- [[langgraph]] — a framework to use deliberately, not by default

## Sources

- [[building-effective-ai-agents]] (Anthropic Engineering, 2026)
