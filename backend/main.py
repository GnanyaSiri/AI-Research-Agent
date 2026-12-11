
import os
from dotenv import load_dotenv

from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from langchain_openai import ChatOpenAI
from tavily import TavilyClient

from agent import run_research
from document_service import (
    upload_document,
    get_documents,
    get_document,
    delete_document
)

load_dotenv()

app = FastAPI(
    title="AI Research Agent",
    description="An AI-powered research assistant",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------- REQUEST MODELS ----------------

class ResearchRequest(BaseModel):
    query: str


class DocumentProcessRequest(BaseModel):
    action: str
    question: str = ""


# ---------------- AI MODEL ----------------

def get_llm():
    return ChatOpenAI(
        model=os.getenv("OPENROUTER_MODEL"),
        api_key=os.getenv("OPENROUTER_API_KEY"),
        base_url="https://openrouter.ai/api/v1"
    )


# ---------------- HOME ----------------

@app.get("/")
def home():
    return {"message": "AI Research Agent Backend is Running!"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}


# ---------------- TEST APIs ----------------

@app.get("/test-ai")
def test_ai():
    try:
        response = get_llm().invoke(
            "Say hello in one sentence."
        )
        return {"ai_response": response.content}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/test-search")
def test_search():
    try:
        tavily = TavilyClient(
            api_key=os.getenv("TAVILY_API_KEY")
        )
        response = tavily.search(
            query="Latest developments in Artificial Intelligence",
            max_results=3
        )
        return {"search_results": response["results"]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ---------------- RESEARCH API ----------------

@app.post("/research")
def research(request: ResearchRequest):
    try:
        if not request.query.strip():
            raise HTTPException(
                status_code=400,
                detail="Research query cannot be empty"
            )

        result = run_research(request.query)

        return {
            "query": request.query,
            "research_report": result["final_answer"]
        }

    except HTTPException:
        raise
    except Exception as e:
        print("Research API Error:", str(e))
        raise HTTPException(status_code=500, detail=str(e))


# ---------------- FILE UPLOAD API ----------------

@app.post("/files/upload")
async def upload_file(file: UploadFile = File(...)):
    try:
        content = await file.read()

        result = upload_document(
            filename=file.filename or "document",
            content=content
        )

        return {
            "message": "File uploaded successfully",
            "file": result
        }

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        print("Upload Error:", str(e))
        raise HTTPException(status_code=500, detail=str(e))


# ---------------- FILE LIST API ----------------

@app.get("/files")
def list_files():
    return {"files": get_documents()}


# ---------------- FILE DELETE API ----------------

@app.delete("/files/{file_id}")
def remove_file(file_id: str):
    deleted = delete_document(file_id)

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="File not found"
        )

    return {"message": "File deleted successfully"}


# ---------------- FILE MAGICIAN API ----------------

@app.post("/files/{file_id}/process")
def process_document(
    file_id: str,
    request: DocumentProcessRequest
):
    document = get_document(file_id)

    if document is None:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    action = request.action.lower().strip()

    allowed_actions = [
        "summarize",
        "key_points",
        "analyze",
        "ask"
    ]

    if action not in allowed_actions:
        raise HTTPException(
            status_code=400,
            detail="Invalid action"
        )

    if action == "ask" and not request.question.strip():
        raise HTTPException(
            status_code=400,
            detail="Please enter a question"
        )

    action_prompts = {
        "summarize": "Create a clear and detailed summary of this document.",
        "key_points": "Extract the most important key points from this document using bullet points.",
        "analyze": "Analyze this document. Explain its purpose, important concepts, findings, and conclusions.",
        "ask": f"Answer this question using only the document: {request.question}"
    }

    prompt = f"""
You are an intelligent AI document assistant.

Document name: {document['name']}

Document content:
{document['text']}

Task:
{action_prompts[action]}

Instructions:
1. Use the document content to answer.
2. Do not invent facts.
3. Use clear headings and bullet points where appropriate.
4. If the answer is not available in the document, say so.
"""

    try:
        response = get_llm().invoke(prompt)

        return {
            "file_id": file_id,
            "file_name": document["name"],
            "action": action,
            "result": response.content
        }

    except Exception as e:
        print("File Magician Error:", str(e))
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
