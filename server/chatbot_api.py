import os
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from dotenv import load_dotenv
import google.generativeai as genai
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

# Load GOOGLE_API_KEY from server/.env
load_dotenv()

genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))

app = FastAPI(title="FinLit Gemini Worker")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

model = genai.GenerativeModel(
    model_name="gemini-flash-latest",
    system_instruction=(
        "You are a friendly, expert Financial Literacy assistant. "
        "All responses must be in highly informative Markdown format. "
        "Use ## and ### headings, bullet points, and bold text for key terms. "
        "Start directly with the educational answer."
    )
)

class ChatRequest(BaseModel):
    message: str
    history: list = []

@app.post("/chat")
async def process_chat(request: ChatRequest):
    try:
        # Start chat with existing history for continuity
        chat_session = model.start_chat(history=request.history)
        response = chat_session.send_message(request.message)
        return {"role": "bot", "content": response.text}
    except Exception as e:
        print(f"Gemini Error: {e}")
        raise HTTPException(status_code=500, detail="Gemini failed to process request")

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)