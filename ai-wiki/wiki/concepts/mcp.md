---
title: "MCP — Model Context Protocol"
type: concept
tags: [MCP, agent protocols, tool-calling, Anthropic, LLM]
updated: 2026-04-12
sources: 1
---

# MCP — Model Context Protocol

**Developed by:** [[anthropic]]
**Layer:** Tool-calling

## What It Is

A client–server protocol for LLMs to call tools in a structured, typed, predictable way. One agent requests a tool, receives structured output, and follows strict schemas.

## Problem It Solves

Before MCP, tool execution in LLM systems was:
- Triggered via informal prompts
- Brittle to parse
- Unclear in security boundaries

MCP makes tool execution **explicit, typed, and predictable**.

## When to Use

Use MCP when:
- One LLM orchestrates a set of tools
- Determinism and safety matter
- You need auditable, schema-validated tool calls

## When NOT to Use

Do not use MCP for:
- Peer-to-peer agent negotiation → use [[a2a]]
- Ultra-low-latency streaming → use [[slim]]
- Enterprise governance and compliance → use [[acp]]

## Compatible Frameworks

LangChain, CrewAI, LlamaIndex, Semantic Kernel all implement MCP-style behavior (even when not explicitly labelled as such).

## Best Practices

- Keep tools stateless
- Validate schemas strictly
- Treat tools as APIs, not prompts
- Log every tool call

## Decision Context

**Most projects stop here.** If your use case is a single LLM calling tools (e.g. a customer support bot fetching account data), MCP is sufficient. Do not escalate to [[a2a]] or [[acp]] unless a concrete constraint forces it.

## See Also

- [[agent-communication-protocols]] — full protocol comparison and decision framework
- [[anthropic]] — originating organisation

## Sources

- [[agent-communication-protocols-explained]] (Medium, Dec 2025)
