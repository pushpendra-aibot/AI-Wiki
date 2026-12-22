---
title: "LangGraph"
type: concept
tags: [LangGraph, LangChain, agent orchestration, graph, state machine, agentic RAG]
updated: 2026-04-17
sources: 1
---

# LangGraph

A graph-based agent orchestration framework by LangChain. Models agent workflows as directed graphs where nodes are Python functions and edges encode control flow. Purpose-built for stateful, multi-step agent loops that need branching, cycles, and conditional routing.

## Core Concepts

### StateGraph

The primary building block. You define a typed state class; every node receives the current state and returns a partial update.

```python
from langgraph.graph import StateGraph
workflow = StateGraph(MessagesState)
```

**MessagesState** is a prebuilt state type with a single `messages` key — a list of chat messages. Suitable for most LLM agent workflows.

### Nodes

Any Python function with signature `(state) → dict`. Added to the graph with `workflow.add_node(fn)` or `workflow.add_node("name", fn)`.

Prebuilt node: **`ToolNode`** — executes LangChain tools referenced in a message's `tool_calls` field without writing any dispatch logic.

```python
from langgraph.prebuilt import ToolNode
workflow.add_node("retrieve", ToolNode([retriever_tool]))
```

### Edges

**Static edge** — always routes from A to B:
```python
workflow.add_edge("generate_answer", END)
```

**Conditional edge** — calls a Python function to decide the next node:
```python
workflow.add_conditional_edges("retrieve", grade_documents)
```
`grade_documents` returns a string matching a node name. LangGraph resolves the target at runtime.

**Prebuilt conditional: `tools_condition`** — inspects the last message; routes to `"tools"` if `tool_calls` are present, otherwise to `END`.

```python
from langgraph.prebuilt import tools_condition
workflow.add_conditional_edges(
    "generate_query_or_respond",
    tools_condition,
    {"tools": "retrieve", END: END},
)
```

### START and END

Sentinel constants. `START` marks the graph entry point; `END` marks termination.

```python
from langgraph.graph import START, END
workflow.add_edge(START, "generate_query_or_respond")
```

### Compiling and Running

```python
graph = workflow.compile()
for chunk in graph.stream({"messages": [...]}):
    ...  # chunk = {node_name: state_update}
```

`stream()` yields one dict per node execution, making it easy to observe intermediate steps.

## LangGraph in the Agentic RAG Pattern

LangGraph is the recommended framework for [[agentic-rag]] because:

1. **Cycles are first-class** — the self-correction loop (`retrieve → grade → rewrite → retrieve`) is a natural graph cycle, not a hack.
2. **Conditional routing is explicit** — the grading function is a plain Python function returning a node name; no hidden magic.
3. **Tool dispatch is automatic** — `ToolNode` handles the `tool_calls` → function execution plumbing.
4. **Observability** — `stream()` exposes every intermediate node output, critical for debugging retrieval quality.

## Key Integrations Used with LangGraph

| Integration | Purpose |
|---|---|
| `init_chat_model("openai:gpt-4.1")` | Initialise LLM in provider-agnostic way |
| `.bind_tools([tool])` | Give LLM access to tools; it decides when to call them |
| `.with_structured_output(Schema)` | Force typed output (e.g. binary grading score) |
| `create_retriever_tool` | Wrap a LangChain retriever as a tool the LLM can call |
| `InMemoryVectorStore` | Demo-only in-process vector store |

## See Also

- [[agentic-rag]] — primary use case documented in this wiki
- [[agentic-rag]] (source) — full node/prompt/edge implementation detail

## Sources

- [[agentic-rag]] (Medium, Jul 2025)
