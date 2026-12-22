---
title: "Agent-Computer Interface (ACI)"
type: concept
tags: [ACI, tool design, prompt engineering, agents, tools, Anthropic]
updated: 2026-05-24
sources: 1
---

# Agent-Computer Interface (ACI)

The surface through which an LLM agent perceives and acts on tools. Coined by [[anthropic]] in [[building-effective-ai-agents]] as the agentic-system analogue of HCI (human-computer interface).

> Think about how much effort goes into HCI, and plan to invest just as much in ACI.

ACI is the third of the three [[agent-design-principles]]. The article frames it as often **the highest-leverage investment** in agent quality — Anthropic's SWE-bench team spent more time tuning tools than tuning prompts.

## What ACI Covers

The complete tool surface as the model experiences it:

- Tool name and description text
- Parameter names, types, descriptions
- Input/output format choices (JSON vs markdown, diff vs full file, etc.)
- Error messages and recovery paths
- Boundaries between tools — which tool covers which case

## Why ACI Matters More Than It Looks

There are usually multiple **functionally equivalent** ways to expose the same action. In human software they convert losslessly into each other. For an LLM they don't:

| Choice | What the model has to do |
|---|---|
| Write a diff | Count lines, write chunk headers before knowing the new code |
| Rewrite full file | Just write the file |
| Output code in JSON | Escape newlines and quotes |
| Output code in markdown | Write it natural |

The "cosmetic" choice silently determines how often the model gets it right.

## Format Heuristics

1. **Give tokens to think** — let the model reason before committing to output that locks it in. Don't force terse one-shot answers when scratch tokens help.
2. **Stay close to text the model has seen on the internet** — markdown over JSON-wrapped code, natural prose over rigid schemas, common file formats over bespoke ones.
3. **Eliminate formatting overhead** — no counting lines, no escaping, no remembering state from earlier in the prompt.

## Tool Description Heuristics

Write tool definitions **like a docstring for a junior developer joining the team**:

- Include example usage.
- Cover edge cases explicitly.
- State input format requirements.
- Draw clear boundaries with other tools so the model knows which to pick.
- Use parameter names that read like intent, not like internal field codes.

**Litmus test:** Put yourself in the model's shoes. Reading only the description and parameters, would *you* need to think carefully about how to use this tool? If yes, the model will too.

## Poka-Yoke Your Tools

Borrowing from manufacturing: design parameters so mistakes are physically impossible.

**Worked example from the article:** Anthropic's SWE-bench agent kept making errors when calling tools with relative paths after the agent had `cd`'d out of the root directory. Fix: **require absolute paths**. The model used the new tool flawlessly.

General patterns:
- Require fully qualified identifiers (absolute paths, full URLs).
- Reject ambiguous inputs at the tool boundary rather than letting them through.
- Default to safe values; make destructive ones require explicit opt-in.
- Return structured errors that suggest the next correct action.

## Iteration Loop

Treat ACI as an empirical discipline:

1. Define tool with a draft schema and description.
2. Run many example inputs through the workbench / playground.
3. Catalogue the mistakes the model makes.
4. Adjust description, parameter names, or required-vs-optional shape.
5. Repeat until error mode is closed.

This is the work that pays off more than tweaking the system prompt for most agents.

## ACI in Context

- **vs [[mcp]]** — MCP is the protocol layer that delivers tools to the model. Good ACI is what makes any MCP-exposed tool actually usable; MCP doesn't enforce description quality on its own.
- **vs [[agent-design-principles]]** — Principle 3 of the three. Simplicity and transparency are necessary; ACI is often the differentiator between an agent that works and one that doesn't.
- **vs [[agentic-rag]]** — Retrieval tools are a major ACI surface: how the agent describes its data sources, what schema it returns results in, whether reranking results are explicit — all ACI choices.

## Quick Checklist

When shipping a new agent tool:

- [ ] Description reads like a docstring for a competent junior?
- [ ] At least one usage example in the description?
- [ ] Edge cases and boundaries with other tools stated?
- [ ] No formatting overhead (escaping, counting, state-tracking)?
- [ ] Output format matches what's natural on the internet?
- [ ] Parameters force the agent into the correct shape (absolute paths, etc.)?
- [ ] Errors return actionable next steps, not just "failed"?
- [ ] Iterated empirically against representative inputs?

## See Also

- [[agent-design-principles]] — the broader principles ACI fits inside
- [[building-effective-ai-agents]] — the source article (Appendix 2)
- [[mcp]] — the protocol substrate for tool exposure
- [[anthropic]] — coined the term

## Sources

- [[building-effective-ai-agents]] (Anthropic Engineering, 2026)
