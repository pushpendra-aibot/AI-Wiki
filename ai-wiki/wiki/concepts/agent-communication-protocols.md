---
title: "Agent Communication Protocols"
type: concept
tags: [agent protocols, MCP, A2A, SLIM, ACP, decision framework, multi-agent systems]
updated: 2026-04-12
sources: 1
---

# Agent Communication Protocols

A family of four emerging protocols that define how AI agents communicate, collaborate, and are governed. They are **not competitors** — each targets a distinct layer of the agent stack and a distinct set of constraints.

## Why Multiple Protocols Exist

"Agents" are deployed in radically different environments:

- Simple chatbots calling tools
- Multi-agent reasoning systems
- Real-time infrastructure at scale
- Regulated enterprises requiring audit trails

Each environment has conflicting demands: simplicity vs. scalability, speed vs. auditability, flexibility vs. control. No single protocol can satisfy all of them without becoming unusable.

## The Four Protocols

| Protocol | Layer | Owner | Primary Concern |
|----------|-------|-------|-----------------|
| [[mcp]] | Tool-calling | [[anthropic]] | Determinism, typed tool execution |
| [[a2a]] | Peer reasoning | [[google]] | Autonomous multi-agent collaboration |
| [[slim]] | Transport | [[cisco]] | Throughput, latency, network security |
| [[acp]] | Governance | [[ibm]] | Compliance, audit, lifecycle management |

## Decision Framework

Ask questions in this order — stop when you have your answer:

1. **Does one LLM just need to call tools?** → Use [[mcp]]
2. **Do multiple agents need to reason together dynamically?** → Use [[a2a]] concepts
3. **Is millisecond-latency messaging required?** → Use [[slim]]-style infra
4. **Is compliance/governance mandatory?** → Use [[acp]]

Most projects stop at step 1. Over-engineering is the common failure mode.

## Recommended Production Stack

For most real systems, combine selectively:

- [[mcp]] for all tool access
- LangGraph or CrewAI for agent reasoning
- Workflow engine (ACP-style) only for regulated paths
- SLIM-style messaging only when latency budgets demand it

## Key Conceptual Distinction

**Protocol** = rules for communication (how components talk).
**Framework** = developer tooling (how you write logic).

MCP is a protocol; LangChain is a framework. Conflating the two is the root of most misunderstandings in this space.

## Sources

- [[agent-communication-protocols-explained]] (Medium, Dec 2025)
