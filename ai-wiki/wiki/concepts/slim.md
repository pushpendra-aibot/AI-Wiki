---
title: "SLIM — High-Throughput Agent Messaging"
type: concept
tags: [SLIM, agent protocols, messaging, infrastructure, Cisco, transport]
updated: 2026-04-12
sources: 1
---

# SLIM — High-Throughput Agent Messaging

**Proposed by:** [[cisco]]
**Layer:** Transport / infrastructure

## What It Is

A transport-level messaging protocol optimised for speed, security, and scale. SLIM is **infrastructure, not reasoning** — it has no LLM "thinking" component.

## Problem It Solves

LLM frameworks are slow and stateful. Some systems need:
- Millions of messages per second
- Millisecond latency
- Strict network security guarantees

## When to Use

Use SLIM-style messaging when:
- Latency budgets are strict (milliseconds)
- Throughput is critical (high-volume event streams)
- Reliability matters more than intelligence

**Canonical example:** Network monitoring — anomaly detected → alert broadcast → remediation triggered. No LLM reasoning involved.

## When NOT to Use

Do not use SLIM for:
- Reasoning or planning → use [[a2a]]
- Tool calling → use [[mcp]]
- Governance → use [[acp]]

SLIM is owned by **infra teams**, not AI teams. If an AI team is reaching for SLIM, they should ask whether the constraint actually exists.

## Compatible Technologies

gRPC, Kafka, NATS, RabbitMQ

## Best Practices

- Separate transport from application logic
- Use binary schemas (e.g. Protobuf) for efficiency
- Implement back-pressure mechanisms
- Secure with API gateways

## See Also

- [[agent-communication-protocols]] — full protocol comparison and decision framework
- [[cisco]] — originating organisation

## Sources

- [[agent-communication-protocols-explained]] (Medium, Dec 2025)
