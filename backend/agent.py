
import os
from typing import TypedDict

from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from tavily import TavilyClient
from langgraph.graph import StateGraph, END

load_dotenv()

class ResearchState(TypedDict):
    query: str
    search_results: str
    final_answer: str

# OpenRouter AI
llm = ChatOpenAI(
    model=os.getenv("OPENROUTER_MODEL"),
    api_key=os.getenv("OPENROUTER_API_KEY"),
    base_url="https://openrouter.ai/api/v1"
)

# Tavily Search
tavily = TavilyClient(
    api_key=os.getenv("TAVILY_API_KEY")
)

# Search the web
def search_web(state: ResearchState):
    print("Searching the web...")

    response = tavily.search(
        query=state["query"],
        max_results=5
    )

    results = []

    for item in response["results"]:
        results.append(
            f"Title: {item['title']}\n"
            f"URL: {item['url']}\n"
            f"Content: {item['content']}\n"
        )

    return {
        "search_results": "\n".join(results)
    }

# Analyze search results
def analyze_results(state: ResearchState):
    print("Analyzing search results...")

    prompt = f"""
    You are an AI research assistant.

    Research Question:
    {state['query']}

    Web Search Results:
    {state['search_results']}

    Instructions:
    1. Answer the research question clearly.
    2. Use the provided search results.
    3. Organize the answer with headings.
    4. Include important facts and insights.
    5. Do not invent information.
    6. Mention source URLs at the end.
    """

    response = llm.invoke(prompt)

    return {
        "final_answer": response.content
    }

# Build LangGraph workflow
workflow = StateGraph(ResearchState)

workflow.add_node("search", search_web)
workflow.add_node("analyze", analyze_results)

workflow.set_entry_point("search")
workflow.add_edge("search", "analyze")
workflow.add_edge("analyze", END)

research_agent = workflow.compile()

def run_research(query: str):
    result = research_agent.invoke({
        "query": query,
        "search_results": "",
        "final_answer": ""
    })

    return result
