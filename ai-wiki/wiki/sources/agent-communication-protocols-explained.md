---
title: "Agent Communication Protocols Explained (MCP, A2A, SLIM, ACP)"
type: source
tags: [agent protocols, MCP, A2A, SLIM, ACP, decision framework, multi-agent systems]
updated: 2026-04-12
sources: 1
---

# Agent Communication Protocols Explained (MCP, A2A, SLIM, ACP)

**Original:** https://medium.com/@dewasheesh.rana/agent-communication-protocols-explained-mcp-a2a-slim-acp-f5630925b1e4
**Author:** Dewasheesh Rana (MCA, PGPAIML)
**Published:** Dec 30, 2025
**Clipped:** 2026-04-12

## Core Argument

The article's central claim: the four agent protocols are **not competitors** — they operate at different layers and serve different constraints. Choosing the wrong protocol is the real mistake, not using too few.

## The Decision Framework (Primary Lens)

Ask these questions in order:

| Question | Protocol | Typical Frameworks |
|----------|----------|--------------------|
| Does one LLM just need to call tools? | [[mcp]] | LangChain, CrewAI, LlamaIndex |
| Do multiple agents need to reason together? | [[a2a]] | LangGraph, AutoGen, MetaGPT |
| Is ultra-fast message delivery required? | [[slim]] | gRPC, Kafka, NATS |
| Is audit/compliance/governance mandatory? | [[acp]] | Temporal, Airflow, IBM Watson |

**Most projects stop at step 1.** Only escalate to A2A, SLIM, or ACP when a concrete constraint forces it.

## The Four Protocols at a Glance

### [[mcp]] — Model Context Protocol (Anthropic)
- Layer: Tool-calling
- Use when: one LLM orchestrates deterministic, typed tool calls
- Avoid when: peer-to-peer negotiation or compliance logging is needed

### [[a2a]] — Agent-to-Agent (Google)
- Layer: Peer reasoning
- Use when: agents must reason independently and collaborate dynamically
- Avoid when: workflows are deterministic or regulated
- Note: true decentralized A2A is rare in production today; most frameworks simulate it with a central controller

### [[slim]] — High-Throughput Agent Messaging (Cisco)
- Layer: Transport / infrastructure
- Use when: millions of messages/sec, millisecond latency, strict network security
- Avoid when: reasoning or planning is required — this is infra, not AI

### [[acp]] — Agent Control Plane (IBM)
- Layer: Governance / orchestration
- Use when: compliance, human-in-the-loop approvals, and audit trails are mandatory
- Avoid when: building experiments or lightweight assistants

## Recommended Production Architecture

For most real systems, the article recommends layering selectively:

1. **MCP** for tool access
2. **LangGraph or CrewAI** for reasoning
3. **Workflow engine** (ACP-style) only for critical regulated paths
4. **SLIM-style infra messaging** only when latency budgets demand it

## Key Distinctions Clarified

- **Protocol vs. Framework**: A protocol defines *how components talk*; a framework defines *how you write logic*. MCP ≠ LangChain.
- Multiple protocols exist not because of hype, but because different environments have genuinely conflicting constraints (simplicity vs. scalability, speed vs. auditability).

## Related Pages

- [[agent-communication-protocols]] — synthesis concept page
- [[mcp]], [[a2a]], [[slim]], [[acp]] — individual protocol pages
- [[anthropic]], [[google]], [[cisco]], [[ibm]] — originating organisations
