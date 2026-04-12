---
title: "A2A — Agent-to-Agent Protocol"
type: concept
tags: [A2A, agent protocols, multi-agent, peer-to-peer, Google]
updated: 2026-04-12
sources: 1
---

# A2A — Agent-to-Agent Protocol

**Promoted by:** [[google]]
**Layer:** Peer reasoning / collaboration

## What It Is

A peer-to-peer agent communication model where agents discover each other, exchange partial results, and negotiate outcomes — with no single "boss agent".

## Problem It Solves

Centralised orchestration breaks down when:
- Agents must reason independently
- Tasks are exploratory (not pre-defined pipelines)
- Collaboration patterns are dynamic and non-linear

## When to Use

Use A2A concepts when:
- Reasoning is exploratory (e.g. research, planning)
- Agents need genuine autonomy
- Workflows are non-linear or unpredictable

## When NOT to Use

Avoid A2A for:
- Simple CRUD chatbots → use [[mcp]]
- Deterministic pipelines → use [[mcp]] or [[acp]]
- Regulated decision-making → use [[acp]]

## Production Reality

**True decentralised A2A is rare in production today.** Most frameworks that claim A2A behaviour (LangGraph, AutoGen, MetaGPT, CrewAI) still rely on a central controller under the hood. A2A concepts are more useful as a design pattern than a strict protocol currently.

## Compatible Frameworks

LangGraph, AutoGen, MetaGPT, CrewAI (partial)

## Best Practices

- Keep agent roles explicit and scoped
- Limit negotiation scope to avoid runaway loops
- Add explicit termination conditions
- Monitor agent loops carefully

## See Also

- [[agent-communication-protocols]] — full protocol comparison and decision framework
- [[google]] — originating organisation

## Sources

- [[agent-communication-protocols-explained]] (Medium, Dec 2025)
