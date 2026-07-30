from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import breakdown, mental_models, chat, plan

app = FastAPI(title="Hocus Focus API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # MVP simplicity — tighten to your Vercel domain once deployed
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(breakdown.router)
app.include_router(mental_models.router)
app.include_router(chat.router)
app.include_router(plan.router)


@app.get("/health")
def health():
    return {"status": "ok"}
