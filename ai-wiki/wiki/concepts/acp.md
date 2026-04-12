---
title: "ACP — Agent Control Plane"
type: concept
tags: [ACP, agent protocols, governance, compliance, IBM, enterprise]
updated: 2026-04-12
sources: 1
---

# ACP — Agent Control Plane

**Built by:** [[ibm]]
**Layer:** Governance / enterprise orchestration

## What It Is

An enterprise orchestration and governance layer for AI agents. Focus areas: registries, permissions, audit trails, and lifecycle management. ACP answers the accountability questions that regulated industries are legally required to answer.

## Problem It Solves

Enterprises operating in regulated environments must be able to answer:
- Who ran which agent?
- Using which data?
- Under whose authority?
- What decisions were made and why?

[[mcp]] and [[a2a]] do not provide these guarantees. ACP does.

## When to Use

Use ACP (or ACP-style tooling) when:
- Compliance is a hard requirement
- Human approvals must be enforced in the loop
- Auditability is mandatory (financial, healthcare, legal)

**Canonical example:** Financial institution — credit approval agent runs, compliance checks gate the result, human sign-off is recorded, immutable audit log is written.

## When NOT to Use

Avoid ACP for:
- Experiments and prototypes
- Personal or hobby projects
- Lightweight assistants with no compliance exposure

ACP overhead is significant. Applying it outside regulated contexts is over-engineering.

## Compatible Systems

IBM Watson Orchestrate, Temporal, Apache Airflow, Camunda — these are **workflow engines**, not LLM frameworks.

## Best Practices

- Separate policy from application logic
- Version agents explicitly (treat agents like deployed software)
- Enforce human-in-the-loop for high-stakes decisions
- Store immutable audit logs

## See Also

- [[agent-communication-protocols]] — full protocol comparison and decision framework
- [[ibm]] — originating organisation

## Sources

- [[agent-communication-protocols-explained]] (Medium, Dec 2025)
