---
title: "Anthropic"
type: entity
tags: [company, AI lab, safety, LLM, harness, RSI, agents, ACI]
updated: 2026-05-24
sources: 3
---

# Anthropic

AI safety company and creator of the Claude model family. Developed [[mcp]] (Model Context Protocol) to standardise how LLMs call external tools. Creator of Claude Code, cited as a prominent example of a model harness. Also the source of the most-cited engineering guidance on building production LLM agents — see [[agent-design-principles]] and [[agent-computer-interface]].

## Relevance to Agent Protocols

- Created [[mcp]] — the tool-calling protocol layer
- Recommends MCP as the "augmented LLM" substrate (retrieval, tools, memory) in [[building-effective-ai-agents]]

## Relevance to Agent Engineering

- Authored [[building-effective-ai-agents]] (Erik S. and Barry Zhang), the canonical statement of Anthropic's stance on agent system design
- Articulated the three core principles: **simplicity, transparency, ACI** — see [[agent-design-principles]]
- Coined "Agent-Computer Interface (ACI)" as the agentic analogue of HCI — see [[agent-computer-interface]]
- Drew the explicit **workflow vs agent** architectural distinction now widely used
- Ships the **Claude Agent SDK** as one of several agent frameworks (advised: understand the underlying code; reduce abstraction layers in production)

## Relevance to RSI / Harness

- **Claude Code** is cited as a leading example of a powerful model harness — the scaffold around the model (Opus 4.6) that delivers most of the practical capability edge over competitors
- Anthropic and OpenAI collectively cited as having made "harness acquisitions" (Promptfoo, Astral, Bun) — engineering hires focused on scaffolding rather than model improvements
- Opus 4.6 is the underlying model; Claude Code is the harness on top
- Internal coding agent solves real GitHub issues in SWE-bench Verified from PR descriptions alone — exactly the verifiable-domain setup [[recursive-self-improvement]] identifies as productive

## Models Referenced

| Model | Notes |
|---|---|
| Opus 4.5 | Released Dec 2025 alongside GPT-5.3; described as an "intelligence milestone" |
| Opus 4.6 | Underlying model beneath Claude Code harness |
| Haiku 4.5 | Smaller, cost-efficient tier; used as routing target for easy/common queries |
| Sonnet 4.5 | Mid-tier; routing target for hard/unusual queries |

## Engineering Posture (from Anthropic's own writing)

- Prefer simple, composable patterns over complex frameworks
- Start with LLM APIs directly; adopt frameworks only with understanding of underlying code
- Add agentic complexity only when it demonstrably improves outcomes
- Invest in tool design (ACI) at least as much as in prompts — SWE-bench agent reportedly spent more time on tools than on the main prompt
- Always include stopping conditions and sandbox testing for autonomous agents

## See Also

- [[mcp]] — Model Context Protocol
- [[agent-design-principles]] — the three principles
- [[agent-computer-interface]] — ACI
- [[building-effective-ai-agents]] — source article
- [[recursive-self-improvement]] — harness RSI context
- [[openai]] — peer frontier lab

## Sources

- [[agent-communication-protocols-explained]] (Medium, Dec 2025)
- [[rsi-in-ai]] (Medium, Mar 2026)
- [[building-effective-ai-agents]] (Anthropic Engineering, 2026)
