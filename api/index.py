import sys
import os

# Add current directory to path so we can import 'services' (sibling folder)
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from dotenv import load_dotenv
load_dotenv() # Load .env for local development

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from services.pdf_engine import extract_text_from_pdf
from services.roaster import roast_resume as generate_roast_text
from services.bouncer import check_and_increment, get_remaining_scans

app = FastAPI(docs_url="/api/docs", openapi_url="/api/openapi.json")

# Allow CORS for local frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
async def health_check():
    return {"status": "ok", "message": "Roaster is ready to burn"}

@app.post("/api/roast")
async def roast_resume_endpoint(
    file: UploadFile = File(...),
    user_id: str = Form(...)  # Expecting 'user_id' from FormData
):
    try:
        # 1. Rate limiting check (local SQLite)
        allowed, message = check_and_increment(user_id)
        if not allowed:
            raise HTTPException(status_code=429, detail=message)
            
        # 2. Extract Text (PDF Engine)
        content = await file.read()
        text = extract_text_from_pdf(content)
        
        # 3. Generate roast (local Ollama)
        roast_data = generate_roast_text(text)
        
        return roast_data

    except HTTPException as he:
        raise he
    except Exception as e:
        print(f"Error roasting resume: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/usage/{user_id}")
async def get_usage(user_id: str):
    remaining = get_remaining_scans(user_id)
    return {"remaining": remaining}
