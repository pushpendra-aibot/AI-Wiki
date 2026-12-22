---
title: "AI Agents: Agentic RAG (Part-10). Discover AI agents, their design, and… | by Vipra Singh | Medium"
source: "https://medium.com/@vipra_singh/ai-agents-agentic-rag-part-10-f1f7d6d5c8a9"
domain: "medium.com"
clipped: "2026-04-17"
tags: [AI agents, Retrieval-Augmented Generation, Agentic RAG]
status: ingested
---

# AI Agents: Agentic RAG (Part-10). Discover AI agents, their design, and… | by Vipra Singh | Medium

> **Wiki Note:** The article introduces the concept of Agentic RAG, a paradigm that enhances Retrieval-Augmented Generation by incorporating autonomous agents for dynamic decision-making and optimized workflows.
> **Connects to:** This links to concepts of AI agents, Retrieval-Augmented Generation (RAG), multi-agent systems, and LLM (Large Language Model) integration.
> **Action:** Update: rag-systems.md, ai-agents.md | Create: agentic-rag.md

---

Member-only story

AI Agents: Agentic RAG (Part-10)
Vipra Singh
Following
22 min read
·
Jul 2, 2025

708

6

Discover AI agents, their design, and real-world applications.

Posts in this Series
Introduction
Build Agent from Scratch
AI Agent Frameworks
Types of AI Agents
Workflow vs Agent
Agent Architectures
Multi-Agent Architectures
Building Multi-Agent System
Agentic Memory
Agentic RAG (This Post)
Model Context Protocol (MCP)
Evaluation
Table of Contents

· 1. Introduction
∘ 1.1 Overview of Agentic RAG
∘ 1.2 RAG Versus Agentic RAG
· 2. Evolution of RAG Paradigms
∘ 2.1 Naïve RAG
∘ 2.2 Advanced RAG
∘ 2.3 Modular RAG
∘ 2.4 Graph RAG
∘ 2.5 Agentic RAG
· 3. Challenges and Limitations of Traditional RAG Systems​
· 4. Taxonomy of Agentic RAG
∘ 4.1 Single Agent Agentic RAG: Router
∘ 4.2 Multi-Agent Agentic RAG Systems
∘ 4.3 Hierarchical Agentic RAG Systems
∘ 4.4 Agentic Corrective RAG
∘ 4.5 Adaptive Agentic RAG
∘ 4.6 Graph-Based Agentic RAG
∘ 4.6.1 Agent-G: Agentic Framework for Graph RAG
∘ 4.6.2 GeAR: Graph-Enhanced Agent for RAG
∘ 4.7 Agentic Document Workflows (ADW) in Agentic RAG
· 5. Comparative Analysis of Agentic RAG Frameworks
· 6. Building an Agentic RAG System
∘ 6.1 Preprocess documents
∘ 6.2 Create a Retrieval Tool
∘ 6.3 Generate a Query
∘ 6.4 Grade Documents
∘ 6.5 Rewrite Question
∘ 6.6 Generate an Answer
∘ 6.7 Assemble the Graph
∘ 6.8 Run the Agentic RAG
· 7. Conclusion

1. Introduction

As we move from 2024 into 2025, the spotlight in AI is shifting from Retrieval-Augmented Generation (RAG) to something even more groundbreaking — Agentic RAG.

This article introduces you to the concept of Agentic RAG, its implementation, and its benefits and limitations.

1.1 Overview of Agentic RAG

Retrieval-Augmented Generation (RAG) represents a significant advancement in the field of artificial intelligence, combining the generative capabilities of Large Language Models (LLMs) with real-time data retrieval. While LLMs have demonstrated remarkable capabilities in natural language processing, their reliance on static pre-trained data often results in outdated or incomplete responses. RAG addresses this limitation by dynamically retrieving relevant information from external sources and incorporating it into the generative process, enabling contextually accurate and up-to-date outputs.

Press enter or click to view image in full size
Image Credits: AgenticRAG-Survey
1.2 RAG Versus Agentic RAG

The architecture of RAG systems integrates three primary components:

Image Credits: AgenticRAG-Survey
Retrieval: Responsible for querying external data sources such as knowledge bases, APIs, or vector databases. Advanced retrievers leverage dense vector search and transformer-based models to improve retrieval precision and semantic relevance.
Augmentation: Processes retrieved data, extracting and summarizing the most relevant information to align with the query context.
Generation: Combines retrieved information with the LLM’s pre-trained knowledge to generate coherent, contextually appropriate responses.
Press enter or click to view image in full size

Agentic RAG introduces autonomous decision-making and orchestration using AI agents, enabling more robust and flexible retrieval-generation workflows. Its high-level process includes:

Step 1: Agent-Oriented Query Analysis
The user query is routed to an AI agent that interprets the intent and context of the query.
Step 2: Memory and Strategy
The agent leverages short-term (session) and long-term (historical) memory to track context. It then formulates a dynamic retrieval and reasoning strategy.
Step 3: Tool Selection & Data Gathering
The agent intelligently selects tools — such as vector search, API connectors, or even other agents — and retrieves data from relevant knowledge bases (e.g., MCP servers, graph databases, document stores).
Step 4: Prompt Construction
Retrieved content is enriched with structured context and system instructions. This enriched prompt is passed to the LLM.
Step 5: LLM Response Generation
The LLM processes the optimized and contextualized prompt, producing a highly relevant, explainable, and adaptive response.
2. Evolution of RAG Paradigms

The field of Retrieval-Augmented Generation (RAG) has evolved significantly to address the increasing complexity of real-world applications, where contextual accuracy, scalability, and multi-step reasoning are critical. What began as simple keyword-based retrieval has transitioned into sophisticated, modular, and adaptive systems capable of integrating diverse data sources and autonomous decision-making processes. This evolution underscores the growing need for RAG systems to handle complex queries efficiently and effectively.

This section examines the progression of RAG paradigms, presenting key stages of development: Naïve RAG, Advanced RAG, Modular RAG, Graph RAG, and Agentic RAG

2.1 Naïve RAG

Naïve RAG represents the foundational implementation of retrieval-augmented generation. Figure 3 illustrates the simple retrieve-read workflow of Naive RAG, focusing on keyword-based retrieval and static datasets. These systems rely on simple keyword-based retrieval techniques, such as TF-IDF and BM25, to fetch documents from static datasets. The retrieved documents are then used to augment the language model’s generative capabilities.

Press enter or click to view image in full size

Naïve RAG is characterized by its simplicity and ease of implementation, making it suitable for tasks involving fact-based queries with minimal contextual complexity. However, it suffers from several limitations:

Lack of Contextual Awareness: Retrieved documents often fail to capture the semantic nuances of the query due to reliance on lexical matching rather than semantic understanding.
Fragmented Outputs: The absence of advanced preprocessing or contextual integration often leads to disjointed or overly generic responses.
Scalability Issues: Keyword-based retrieval techniques struggle with large datasets, often failing to identify the most relevant information.

Despite these limitations, Naïve RAG systems provided a critical proof-of-concept for integrating retrieval with generation, laying the foundation for more sophisticated paradigms.

2.2 Advanced RAG

Advanced RAG systems build upon the limitations of Naïve RAG by incorporating semantic understanding and enhanced retrieval techniques. Figure 4 highlights the semantic enhancements in retrieval and the iterative, context-aware pipeline of Advanced RAG. These systems leverage dense retrieval models, such as Dense Passage Retrieval (DPR), and neural ranking algorithms to improve retrieval precision.

Press enter or click to view image in full size
2.3 Modular RAG

Modular RAG represents the latest evolution in RAG paradigms, emphasizing flexibility and customization. These systems decompose the retrieval and generation pipeline into independent, reusable components, enabling domain-specific optimization and task adaptability.

Figure 5 demonstrates the modular architecture, showcasing hybrid retrieval strategies, composable pipelines, and external tool integration.

Press enter or click to view image in full size
2.4 Graph RAG

Graph RAG extends traditional Retrieval-Augmented Generation systems by integrating graph-based data structures, as illustrated in Figure 6. These systems leverage the relationships and hierarchies within graph data to enhance multihop reasoning and contextual enrichment. By incorporating graph-based retrieval, Graph RAG enables richer and more accurate generative outputs, particularly for tasks requiring relational understanding.

Press enter or click to view image in full size

However, Graph RAG has some limitations:

Limited Scalability: The reliance on graph structures can restrict scalability, especially with extensive data sources.
Data Dependency: High-quality graph data is essential for meaningful outputs, limiting its applicability in unstructured or poorly annotated datasets.
Complexity of Integration: Integrating graph data with unstructured retrieval systems increases design and implementation complexity.

Graph RAG is well-suited for applications such as healthcare diagnostics, legal research, and other domains where reasoning over structured relationships is crucial.

Press enter or click to view image in full size
2.5 Agentic RAG

Agentic RAG represents a paradigm shift by introducing autonomous agents capable of dynamic decision-making and workflow optimization. Unlike static systems, Agentic RAG employs iterative refinement and adaptive retrieval strategies to address complex, real-time, and multi-domain queries. This paradigm leverages the modularity of retrieval and generation processes while introducing agent-based autonomy.

Press enter or click to view image in full size

When it comes to extending Retrieval-Augmented Generation (RAG) systems to solve real-world business problems, there is no single, rigid template. The architecture must evolve based on your unique use case, data landscape, and domain needs.

To do this effectively, it’s crucial to understand the modular components that power an Agentic RAG pipeline. Let’s break down the core stages and explore how they interact:

🧠 1. Analyse the Query
The first step involves passing the original user query to a language model-powered agent responsible for deep analysis and transformation. Here’s what this stage entails:

🔁 Query rewriting: The agent may reformulate the input, generating refined or alternative versions to better extract relevant knowledge.
🧭 Decision logic: It evaluates whether the query, as it stands, can be answered directly or if additional data is required.

🔍 2. Additional Data Sources

If more context is needed, the system activates one or more retrieval agents tasked with sourcing the most relevant data. These agents might fetch:

📍 Real-time user data (e.g., user’s current location or status)
📂 Private/internal documentation (project files, reports, manuals)
🌐 Public or web-based content (API data, indexed articles, etc.)

Each retrieval path is dynamic, often selected based on the intent and nature of the query.

🧩 3. Rereank Search Results

Once candidate documents are retrieved, they’re passed through a reranking model — typically more powerful and context-aware than the base embedder. This step:

⚖️ Filters noise, surfacing only the most semantically relevant data points.
📉 Compresses scope, ensuring downstream steps work with precise, high-signal context.

🧪 4. Generate Answer

In cases where the LLM agent determines it already has sufficient knowledge, it proceeds directly to answer synthesis, which may result in:

✅ A single factual response
🧮 A list of suggested actions
🤖 Or even agent-driven workflows that execute tasks

📊 5. Analyse the Answer

Finally, the generated answer undergoes a critical evaluation by another agent (or the same agent re-invoked):

🔄 If accurate and relevant, it’s shared with the end user.
♻️ If lacking, the system may reformulate the original query and reinitiate the loop — capped by a pre-defined retry limit to avoid infinite cycles.

In essence, Agentic RAG systems function more like autonomous decision-makers than simple retrieval tools. They dynamically adapt, reason, and evolve across stages — all guided by your business context.

💡 Designing your system means choosing the right agents, defining their decision boundaries, and orchestrating their interactions carefully.

3. Challenges and Limitations of Traditional RAG Systems​

Retrieval-Augmented Generation (RAG) has advanced LLMs by combining generation with real-time data, there are still a few key challenges that limit its performance in complex, real-world scenarios:

Contextual Integration
Even when RAG systems successfully retrieve relevant information, they often struggle to seamlessly incorporate it into generated responses. The static nature of retrieval pipelines and limited contextual awareness lead to fragmented, inconsistent, or overly generic outputs.

Example:
When asked, “What are the latest advancements in Alzheimer’s research and their implications for early-stage treatment?”, RAG might pull up relevant studies but fail to connect these findings into actionable insights for patient care. Similarly, for “What are the best sustainable practices for small-scale agriculture in arid regions?”, it may retrieve broad farming methods but miss arid-specific sustainability techniques.

2. Multi-Step Reasoning
Complex questions often need reasoning across multiple steps, but traditional RAG usually retrieves information in a single hop, missing out on deeper synthesis.

Example:
A query like “What lessons from renewable energy policies in Europe can be applied to developing nations, and what are the potential economic impacts?” requires combining policy data, local context, and economic forecasts. RAG often fails to bring all these pieces together into a coherent answer.

3. Scalability and Latency Issues
As external data grows, searching and ranking large datasets slows down response times, which is problematic for real-time use cases.

Example:
In live financial analytics or customer support, delays in fetching and processing large datasets can be costly — like missing a market trend during high-frequency trading due to slow retrieval.

4. Taxonomy of Agentic RAG
4.1 Single Agent Agentic RAG: Router

A Single-Agent Agentic RAG: serves as a centralized decision-making system where a single agent manages the retrieval, routing, and integration of information (as shown in Figure). This architecture simplifies the system by consolidating these tasks into one unified agent, making it particularly effective for setups with a limited number of tools or data sources.

Press enter or click to view image in full size
An overview of Single Agentic RAG | Image Credits: AgenticRAG-Survey

Workflow:

Query Submission and Evaluation: User submits query; the coordinating agent analyzes and determines appropriate data sources.

2. Knowledge Source Selection:

Structured Databases (e.g., PostgreSQL, MySQL via Text-to-SQL).
Semantic Search (e.g., vector-based search on PDFs, books, internal records).
Web Search (real-time online data).
Recommendation Systems (personalized suggestions based on user profiles).

3. Data Integration and LLM Synthesis: Retrieved data is passed to the LLM for synthesis into a coherent response.

4. Output Generation: The system generates a concise, actionable response for the user.

Press enter or click to view image in full size

Despite its advancements, Agentic RAG faces some challenges:

Coordination Complexity: Managing interactions between agents requires sophisticated orchestration mechanisms.
Computational Overhead: The use of multiple agents increases resource requirements for complex workflows.
Scalability Limitations: While scalable, the dynamic nature of the system can strain computational resources for high query volumes.

Agentic RAG excels in domains like customer support, financial analytics, and adaptive learning platforms, where dynamic adaptability and contextual precision are paramount.

4.2 Multi-Agent Agentic RAG Systems

Multiple specialized agents work collaboratively, each focused on a specific data source or task, enabling scalable, modular handling of complex queries.

Press enter or click to view image in full size

Workflow:

Query Submission: Coordinator agent receives the query and distributes it to specialized agents.

2. Specialized Retrieval Agents:

Agent 1: Structured data (SQL queries on PostgreSQL, MySQL).

Agent 2: Semantic search (PDFs, books, internal unstructured data).

Agent 3: Real-time web search (news, policy updates).

Agent 4: Recommendation systems (personalized content, expert suggestions).

3. Tool Access and Data Retrieval: Vector Search, Text-to-SQL, Web Search, and external APIs are leveraged in parallel.

4. Data Integration and LLM Synthesis: Aggregated data is passed to LLM for synthesis into comprehensive output.

5. Output Generation: Final, consolidated response delivered to the user.

Challenges:

Increased coordination complexity across agents.
Higher computational resource consumption.
Complex data integration across heterogeneous outputs.
Press enter or click to view image in full size
4.3 Hierarchical Agentic RAG Systems

Hierarchical Agentic RAG: systems employ a structured, multi-tiered approach to information retrieval and processing, enhancing both efficiency and strategic decision-making as shown in Figure 18. Agents are organized in a hierarchy, with higher-level agents overseeing and directing lower-level agents. This structure enables multi-level decision-making, ensuring that queries are handled by the most appropriate resources.

Press enter or click to view image in full size

A layered architecture where a top-tier agent governs multiple subordinate agents, enabling dynamic delegation and synthesis for highly complex tasks.

Workflow:

Press enter or click to view image in full size
Image by Author
Query Reception: User submits query, received by a top-tier agent responsible for initial assessment and task delegation.
Strategic Decision-Making: Top-tier agent evaluates query complexity and selects which subordinate agents, databases, APIs, or retrieval tools to prioritize based on domain relevance and data reliability.
Delegation to Subordinate Agents: Tasks are assigned to specialized lower-level agents (e.g., SQL databases, web search, proprietary APIs), which execute retrieval independently.
Aggregation and Synthesis: Subordinate agents return results to the top-tier agent, which integrates and synthesizes the information into a coherent, unified response.
Response Delivery: Final, synthesized answer is presented to the user, ensuring both completeness and contextual accuracy.
Press enter or click to view image in full size

Challenges:

Coordination Complexity: Robust inter-agent communication across multiple levels increases orchestration overhead.
Resource Allocation: Efficient task distribution across tiers is complex and requires careful management to avoid bottlenecks.
4.4 Agentic Corrective RAG

Corrective RAG introduces self-correction mechanisms that iteratively refine retrieval results, enhancing document utilization and response quality by embedding intelligent agents into the workflow.

Press enter or click to view image in full size

Workflow:

Context Retrieval Agent: Retrieves initial context documents from a vector database.
Relevance Evaluation Agent: Evaluates retrieved documents for relevance; flags irrelevant or ambiguous documents for correction.
Query Refinement Agent: Rewrites and optimizes queries using semantic understanding to improve retrieval outcomes.
External Knowledge Retrieval Agent: Conducts web searches or accesses alternative data sources if context remains insufficient.
Response Synthesis Agent: Synthesizes all validated and refined information into a coherent, accurate response.

Key Idea of Corrective RAG:

Document Relevance Evaluation: Retrieved documents are assessed; low-relevance ones trigger corrective steps.
Query Refinement and Augmentation: Queries are rewritten by the Query Refinement Agent for improved retrieval, ensuring better-quality inputs for response generation.
Press enter or click to view image in full size
4.5 Adaptive Agentic RAG

Adaptive RAG introduces dynamic query handling by tailoring retrieval strategies based on the complexity of each query, enhancing both flexibility and efficiency.

Press enter or click to view image in full size

Key Idea of Adaptive RAG:

Straightforward Queries: Direct generation without retrieval for fact-based questions (e.g., “What is the boiling point of water?”).
Simple Queries: Single-step retrieval for moderately complex tasks (e.g., “What is the status of my latest electricity bill?”).
Complex Queries: Multi-step retrieval with iterative refinement for layered reasoning (e.g., “How has the population of City X changed over the past decade, and what are the contributing factors?”).

Workflow:

Press enter or click to view image in full size
Image by Author
Classifier Role:
A smaller LLM analyzes query complexity using automatically labeled datasets based on historical outcomes.

2. Dynamic Strategy Selection:

Direct LLM response for straightforward queries.
Single-step retrieval for simple queries.
Multi-step retrieval for complex queries requiring iterative reasoning.

3. LLM Integration:

Retrieved information is synthesized into coherent responses.
Iterative interactions between the LLM and classifier refine outputs for complex tasks.
Press enter or click to view image in full size
4.6 Graph-Based Agentic RAG
4.6.1 Agent-G: Agentic Framework for Graph RAG

Agent-G introduces a novel architecture that combines graph knowledge bases with unstructured document retrieval, enhancing reasoning and retrieval accuracy in RAG systems.

Key Idea of Agent-G:

Graph Knowledge Bases: Extracts structured relationships (e.g., disease-to-symptom mappings in healthcare).
Unstructured Documents: Complements structured data with contextual information from text sources.
Critic Module: Evaluates the relevance and quality of retrieved data, triggering corrective actions if needed.
Feedback Loops: Iteratively refines retrieval and synthesis through validation and re-querying.

Workflow:

Retriever Bank: Modular agents specialize in graph or unstructured data retrieval, dynamically selecting sources based on query needs.
Critic Module: Validates retrieved information for relevance and confidence, flagging uncertain results for refinement.
Dynamic Agent Interaction: Task-specific agents collaborate to integrate structured and unstructured data sources into a unified workflow.
LLM Integration: Synthesizes validated data into coherent responses, continuously refined through critic feedback loops.
Press enter or click to view image in full size
4.6.2 GeAR: Graph-Enhanced Agent for RAG

GeAR enhances traditional RAG by integrating graph-based retrieval and agentic control, improving multi-hop retrieval for complex queries.

Press enter or click to view image in full size

Key Idea of GeAR:

Graph Expansion: Extends base retrievers (e.g., BM25) by incorporating graph-structured data, capturing complex entity relationships and dependencies.
Agent Framework: Utilizes agents to dynamically manage retrieval strategies, autonomously selecting graph-expanded paths based on query complexity.

Workflow:

Image by Author
Graph Expansion Module: Integrates graph data into retrieval, expanding the search space to include connected entities for better multi-hop reasoning.
Agent-Based Retrieval: Agents dynamically select and combine retrieval strategies, leveraging graph-expanded retrieval when necessary.
LLM Integration: Synthesizes graph-enriched and unstructured data into coherent, contextually rich responses using the LLM.
Press enter or click to view image in full size
4.7 Agentic Document Workflows (ADW) in Agentic RAG

ADW extends traditional RAG by orchestrating end-to-end knowledge work automation in document-centric processes, integrating parsing, retrieval, reasoning, and structured outputs with intelligent agents.

Workflow:

Press enter or click to view image in full size
Image by Author
Document Parsing and Information Structuring:
Parses documents using enterprise tools (e.g., LlamaParse) to extract fields like invoice numbers, dates, vendors, line items, and payment terms.
Structures extracted data for downstream tasks.

2. State Maintenance Across Processes: Maintains document context and tracks workflow progression across multiple processing stages.

3. Knowledge Retrieval:

Retrieves relevant references from external knowledge bases (e.g., LlamaCloud) and vector indexes.
Incorporates real-time, domain-specific guidelines for decision support.

4. Agentic Orchestration: Intelligent agents apply business rules, perform multi-hop reasoning, and coordinate components like parsers, retrievers, and APIs.

5. Actionable Output Generation: Generates structured outputs with synthesized recommendations and insights in concise, actionable reports.

Press enter or click to view image in full size
Press enter or click to view image in full size
5. Comparative Analysis of Agentic RAG Frameworks

Table 2 provides a comprehensive comparative analysis of the three architectural frameworks: Traditional RAG, Agentic RAG, and Agentic Document Workflows (ADW). This analysis highlights their respective strengths, weaknesses, and best-fit scenarios, offering valuable insights into their applicability across diverse use cases.

Press enter or click to view image in full size
6. Building an Agentic RAG System

In this tutorial, we will build a retrieval agent. Retrieval agents are useful when you want an LLM to make a decision about whether to retrieve context from a vectorstore or respond to the user directly.

By the end of the tutorial we will have done the following:

Fetch and preprocess documents that will be used for retrieval.
Index those documents for semantic search and create a retriever tool for the agent.
Build an agentic RAG system that can decide when to use the retriever tool.
Press enter or click to view image in full size

Setup

Let’s download the required packages and set our API keys:

pip install -U --quiet langgraph "langchain[openai]" langchain-community langchain-text-splitters
import getpass
import os


def _set_env(key: str):
    if key not in os.environ:
        os.environ[key] = getpass.getpass(f"{key}:")


_set_env("OPENAI_API_KEY")
6.1 Preprocess documents
Fetch documents to use in our RAG system. We will use three of the most recent pages from Lilian Weng’s excellent blog. We’ll start by fetching the content of the pages using WebBaseLoader utility:
from langchain_community.document_loaders import WebBaseLoader

urls = [
    "https://lilianweng.github.io/posts/2024-11-28-reward-hacking/",
    "https://lilianweng.github.io/posts/2024-07-07-hallucination/",
    "https://lilianweng.github.io/posts/2024-04-12-diffusion-video/",
]

docs = [WebBaseLoader(url).load() for url in urls]
docs[0][0].page_content.strip()[:1000]

2. Split the fetched documents into smaller chunks for indexing into our vectorstore:

from langchain_text_splitters import RecursiveCharacterTextSplitter

docs_list = [item for sublist in docs for item in sublist]

text_splitter = RecursiveCharacterTextSplitter.from_tiktoken_encoder(
    chunk_size=100, chunk_overlap=50
)
doc_splits = text_splitter.split_documents(docs_list)
doc_splits[0].page_content.strip()
6.2 Create a Retrieval Tool

Now that we have our split documents, we can index them into a vector store that we’ll use for semantic search.

Use an in-memory vector store and OpenAI embeddings:
from langchain_core.vectorstores import InMemoryVectorStore
from langchain_openai import OpenAIEmbeddings

vectorstore = InMemoryVectorStore.from_documents(
    documents=doc_splits, embedding=OpenAIEmbeddings()
)
retriever = vectorstore.as_retriever()

2. Create a retriever tool using LangChain’s prebuilt create_retriever_tool:

from langchain.tools.retriever import create_retriever_tool

retriever_tool = create_retriever_tool(
    retriever,
    "retrieve_blog_posts",
    "Search and return information about Lilian Weng blog posts.",
)

3. Test the tool:

retriever_tool.invoke({"query": "types of reward hacking"})
6.3 Generate a Query

Now we will start building components (nodes and edges) for our agentic RAG graph. Note that the components will operate on the MessagesState — graph state that contains a messages key with a list of chat messages.

Build a generate_query_or_respond node. It will call an LLM to generate a response based on the current graph state (list of messages). Given the input messages, it will decide to retrieve using the retriever tool, or respond directly to the user. Note that we're giving the chat model access to the retriever_tool we created earlier via .bind_tools:
from langgraph.graph import MessagesState
from langchain.chat_models import init_chat_model

response_model = init_chat_model("openai:gpt-4.1", temperature=0)


def generate_query_or_respond(state: MessagesState):
    """Call the model to generate a response based on the current state. Given
    the question, it will decide to retrieve using the retriever tool, or simply respond to the user.
    """
    response = (
        response_model
        .bind_tools([retriever_tool]).invoke(state["messages"])
    )
    return {"messages": [response]}

2. Try it on a random input:

input = {"messages": [{"role": "user", "content": "hello!"}]}
generate_query_or_respond(input)["messages"][-1].pretty_print()
6.4 Grade Documents
Add a conditional edge — grade_documents — to determine whether the retrieved documents are relevant to the question. We will use a model with a structured output schema GradeDocuments for document grading. The grade_documents function will return the name of the node to go to based on the grading decision (generate_answer or rewrite_question):
from pydantic import BaseModel, Field
from typing import Literal

GRADE_PROMPT = (
    "You are a grader assessing relevance of a retrieved document to a user question. \n "
    "Here is the retrieved document: \n\n {context} \n\n"
    "Here is the user question: {question} \n"
    "If the document contains keyword(s) or semantic meaning related to the user question, grade it as relevant. \n"
    "Give a binary score 'yes' or 'no' score to indicate whether the document is relevant to the question."
)


class GradeDocuments(BaseModel):
    """Grade documents using a binary score for relevance check."""

    binary_score: str = Field(
        description="Relevance score: 'yes' if relevant, or 'no' if not relevant"
    )


grader_model = init_chat_model("openai:gpt-4.1", temperature=0)


def grade_documents(
    state: MessagesState,
) -> Literal["generate_answer", "rewrite_question"]:
    """Determine whether the retrieved documents are relevant to the question."""
    question = state["messages"][0].content
    context = state["messages"][-1].content

    prompt = GRADE_PROMPT.format(question=question, context=context)
    response = (
        grader_model
        .with_structured_output(GradeDocuments).invoke(
            [{"role": "user", "content": prompt}]
        )
    )
    score = response.binary_score

    if score == "yes":
        return "generate_answer"
    else:
        return "rewrite_question"

2. Run this with irrelevant documents in the tool response:

from langchain_core.messages import convert_to_messages

input = {
    "messages": convert_to_messages(
        [
            {
                "role": "user",
                "content": "What does Lilian Weng say about types of reward hacking?",
            },
            {
                "role": "assistant",
                "content": "",
                "tool_calls": [
                    {
                        "id": "1",
                        "name": "retrieve_blog_posts",
                        "args": {"query": "types of reward hacking"},
                    }
                ],
            },
            {"role": "tool", "content": "meow", "tool_call_id": "1"},
        ]
    )
}
grade_documents(input)

3. Confirm that the relevant documents are classified as such:

input = {
    "messages": convert_to_messages(
        [
            {
                "role": "user",
                "content": "What does Lilian Weng say about types of reward hacking?",
            },
            {
                "role": "assistant",
                "content": "",
                "tool_calls": [
                    {
                        "id": "1",
                        "name": "retrieve_blog_posts",
                        "args": {"query": "types of reward hacking"},
                    }
                ],
            },
            {
                "role": "tool",
                "content": "reward hacking can be categorized into two types: environment or goal misspecification, and reward tampering",
                "tool_call_id": "1",
            },
        ]
    )
}
grade_documents(input)
6.5 Rewrite Question

1. Build the rewrite_question node. The retriever tool can return potentially irrelevant documents, which indicates a need to improve the original user question. To do so, we will call the rewrite_question node:

REWRITE_PROMPT = (
    "Look at the input and try to reason about the underlying semantic intent / meaning.\n"
    "Here is the initial question:"
    "\n ------- \n"
    "{question}"
    "\n ------- \n"
    "Formulate an improved question:"
)


def rewrite_question(state: MessagesState):
    """Rewrite the original user question."""
    messages = state["messages"]
    question = messages[0].content
    prompt = REWRITE_PROMPT.format(question=question)
    response = response_model.invoke([{"role": "user", "content": prompt}])
    return {"messages": [{"role": "user", "content": response.content}]}

2. Try it out:

input = {
    "messages": convert_to_messages(
        [
            {
                "role": "user",
                "content": "What does Lilian Weng say about types of reward hacking?",
            },
            {
                "role": "assistant",
                "content": "",
                "tool_calls": [
                    {
                        "id": "1",
                        "name": "retrieve_blog_posts",
                        "args": {"query": "types of reward hacking"},
                    }
                ],
            },
            {"role": "tool", "content": "meow", "tool_call_id": "1"},
        ]
    )
}

response = rewrite_question(input)
print(response["messages"][-1]["content"])
6.6 Generate an Answer
Build generate_answer node: if we pass the grader checks, we can generate the final answer based on the original question and the retrieved context:
GENERATE_PROMPT = (
    "You are an assistant for question-answering tasks. "
    "Use the following pieces of retrieved context to answer the question. "
    "If you don't know the answer, just say that you don't know. "
    "Use three sentences maximum and keep the answer concise.\n"
    "Question: {question} \n"
    "Context: {context}"
)


def generate_answer(state: MessagesState):
    """Generate an answer."""
    question = state["messages"][0].content
    context = state["messages"][-1].content
    prompt = GENERATE_PROMPT.format(question=question, context=context)
    response = response_model.invoke([{"role": "user", "content": prompt}])
    return {"messages": [response]}

2. Try it:

input = {
    "messages": convert_to_messages(
        [
            {
                "role": "user",
                "content": "What does Lilian Weng say about types of reward hacking?",
            },
            {
                "role": "assistant",
                "content": "",
                "tool_calls": [
                    {
                        "id": "1",
                        "name": "retrieve_blog_posts",
                        "args": {"query": "types of reward hacking"},
                    }
                ],
            },
            {
                "role": "tool",
                "content": "reward hacking can be categorized into two types: environment or goal misspecification, and reward tampering",
                "tool_call_id": "1",
            },
        ]
    )
}

response = generate_answer(input)
response["messages"][-1].pretty_print()
6.7 Assemble the Graph

Start with a generate_query_or_respond and determine if we need to call retriever_tool

Route to next step using tools_condition:

If generate_query_or_respond returned tool_calls, call retriever_tool to retrieve context
Otherwise, respond directly to the user

Grade retrieved document content for relevance to the question (grade_documents) and route to next step:

If not relevant, rewrite the question using rewrite_question and then call generate_query_or_respond again
If relevant, proceed to generate_answer and generate final response using the ToolMessage with the retrieved document context
from langgraph.graph import StateGraph, START, END
from langgraph.prebuilt import ToolNode
from langgraph.prebuilt import tools_condition

workflow = StateGraph(MessagesState)

# Define the nodes we will cycle between
workflow.add_node(generate_query_or_respond)
workflow.add_node("retrieve", ToolNode([retriever_tool]))
workflow.add_node(rewrite_question)
workflow.add_node(generate_answer)

workflow.add_edge(START, "generate_query_or_respond")

# Decide whether to retrieve
workflow.add_conditional_edges(
    "generate_query_or_respond",
    # Assess LLM decision (call `retriever_tool` tool or respond to the user)
    tools_condition,
    {
        # Translate the condition outputs to nodes in our graph
        "tools": "retrieve",
        END: END,
    },
)

# Edges taken after the `action` node is called.
workflow.add_conditional_edges(
    "retrieve",
    # Assess agent decision
    grade_documents,
)
workflow.add_edge("generate_answer", END)
workflow.add_edge("rewrite_question", "generate_query_or_respond")

# Compile
graph = workflow.compile()

Visualize the graph:

from IPython.display import Image, display

display(Image(graph.get_graph().draw_mermaid_png()))
Press enter or click to view image in full size
6.8 Run the Agentic RAG
for chunk in graph.stream(
    {
        "messages": [
            {
                "role": "user",
                "content": "What does Lilian Weng say about types of reward hacking?",
            }
        ]
    }
):
    for node, update in chunk.items():
        print("Update from node", node)
        update["messages"][-1].pretty_print()
        print("\n\n")

Output:

Update from node generate_query_or_respond
================================== Ai Message ==================================
Tool Calls:
  retrieve_blog_posts (call_cZehDWOxAfSV1RQdw1RHzKwG)
 Call ID: call_cZehDWOxAfSV1RQdw1RHzKwG
  Args:
    query: types of reward hacking



Update from node retrieve
================================= Tool Message =================================
Name: retrieve_blog_posts

Detecting Reward Hacking#

In-Context Reward Hacking#

(Note: Some work defines reward tampering as a distinct category of misalignment behavior from reward hacking. But I consider reward hacking as a broader concept here.)
At a high level, reward hacking can be categorized into two types: environment or goal misspecification, and reward tampering.

Why does Reward Hacking Exist?#



Update from node generate_answer
================================== Ai Message ==================================

Lilian Weng categorizes reward hacking into two types: environment or goal misspecification, and reward tampering. She considers reward hacking as a broader concept that includes both of these categories. Some work defines reward tampering separately, but Weng includes it under the umbrella of reward hacking.
7. Conclusion

The evolution from traditional Retrieval-Augmented Generation (RAG) systems to Agentic RAG represents a paradigm shift in how we approach reasoning, retrieval, and response generation in complex, real-world applications. As we’ve explored, Agentic RAG architectures unlock a new dimension of intelligence by enabling agents to reason iteratively, delegate tasks, self-correct, and adapt dynamically — something conventional RAG pipelines struggle with.

From single-agent routing to hierarchical and corrective multi-agent workflows, and further into the fusion of graph structures and agentic reasoning through frameworks like Agent-G and GeAR, we now have the foundational blocks to build truly modular, resilient, and context-aware retrieval systems. Each layer of abstraction — from adaptive to document workflow agents — enriches the RAG lifecycle with a new kind of autonomy and decision-making finesse.

However, Agentic RAG is not a silver bullet. It requires careful orchestration, robust prompt engineering, thoughtful taxonomy design, and ongoing monitoring to ensure reliability and scalability. As the field continues to mature, opportunities lie ahead in standardizing evaluation protocols, building interoperable agent frameworks, and pushing the boundaries with multimodal and memory-augmented capabilities.

Credits

In this blog post, we have compiled information from various sources, including research papers, technical blogs, official documentations, YouTube videos, and more. Each source has been appropriately credited beneath the corresponding images, with source links provided.

Thank you for reading!

If this guide has enhanced your understanding of Python and Machine Learning:

Please show your support with a clap 👏 or several claps!
Your claps help me create more valuable content for our vibrant Python or ML community.
Feel free to share this guide with fellow Python or AI / ML enthusiasts.
Your feedback is invaluable — it inspires and guides our future posts.
Connect with me!

Vipra
