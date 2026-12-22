---
title: "Reinforcement Learning (RL)"
type: concept
tags: [reinforcement learning, RL, RLHF, credit assignment, verifiability, training]
updated: 2026-04-20
sources: 1
---

# Reinforcement Learning (RL)

A training paradigm where a model learns by receiving feedback on its *outcomes* rather than being shown the correct process. The model takes actions, observes whether the result was right or wrong, and updates to increase the probability of actions that led to correct outcomes.

Contrasted with **imitation learning**: in imitation, the model is shown the correct answer and learns to reproduce it. In RL, only the final outcome is judged — the path is up to the model.

## How It Works in LLM Training

1. Model generates a response or takes an action
2. A verifier (human rater, automated checker, or test suite) judges the outcome
3. Correct outcomes are reinforced; incorrect outcomes are penalised
4. Model updates weights to favour paths that led to correct outcomes

This is often described as "trial-and-error learning" — the model throws many things at the wall and keeps what sticks.

## Key Dependency: Verifiability

RL requires a reliable signal. If you cannot determine whether the outcome is correct, you cannot reinforce anything. This is the central constraint on where RL (and by extension [[recursive-self-improvement]]) can be applied:

- **Works well:** maths (proof checking), code (test suites), games (win/loss), optimisation (measurable metric)
- **Breaks down:** creative writing, open-ended reasoning, subjective quality judgements

## Credit Assignment Problem

In long multi-step tasks, it is often unclear *which specific action* caused the final outcome. If a 40-step reasoning chain produces a wrong answer, was it step 3 or step 37 that caused the failure? Without being able to assign credit accurately, RL training noise increases and progress stalls.

Credit assignment is tractable in short, bounded tasks (e.g., a chess move) but intractable in long, open-ended ones (e.g., a multi-week research project).

## RL's "Jaggedness" Effect

Heavy RL training on a specific task tends to improve performance on that task while degrading performance elsewhere. François Chollet describes this as the "jaggedness" or "spikiness" of RL-trained models: excellent on trained tasks, brittle on anything adjacent.

This trade-off limits how broadly RSI improvements via RL can generalise across domains.

## Relevance to RSI

[[Recursive-self-improvement]] depends on RL as its core feedback mechanism. An AI running experiments to improve itself is, at its core, applying RL: run experiment, observe outcome, keep improvements. The verifiability and credit assignment constraints on RL are therefore the same constraints that bound where RSI can work.

## Cross-Wiki Connections

- [[recursive-self-improvement]] — RSI is built on RL feedback loops
- [[agentic-rag]] — Corrective RAG's grade → rewrite → retry loop mirrors RL's evaluate → update → retry structure

## Sources

- [[rsi-in-ai]] (Medium, Mar 2026)
