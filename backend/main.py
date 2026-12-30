"""Optional FastAPI backend for DevShift.

Serves lightweight SQLite-backed endpoints for progress sync and custom snippets,
and also mounts the zero-build Vanilla frontend from the repo root.
"""

from __future__ import annotations

from contextlib import asynccontextmanager
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from . import db

ROOT_DIR = Path(__file__).resolve().parent.parent


@asynccontextmanager
async def lifespan(_app: FastAPI):
    db.init_db()
    yield


app = FastAPI(title="DevShift API", version="1.0.0", lifespan=lifespan)


class StatePayload(BaseModel):
    done: list[str] = Field(default_factory=list)
    lang: Literal["ts", "py"] = "ts"
    theme: Literal["dark", "light"] = "dark"
    drafts: dict[str, str] = Field(default_factory=dict)


class SnippetCreate(BaseModel):
    module_id: str = Field(min_length=1, max_length=16)
    title: str = Field(min_length=1, max_length=120)
    lang: Literal["ts", "py", "js", "html", "css"] = "js"
    code: str = Field(min_length=1, max_length=20000)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/state")
def get_state():
    return db.load_state()


@app.put("/api/state")
def put_state(payload: StatePayload):
    return db.save_state(
        done=payload.done,
        lang=payload.lang,
        theme=payload.theme,
        drafts=payload.drafts,
    )


@app.get("/api/snippets")
def get_snippets(module_id: str | None = None):
    return db.list_snippets(module_id)


@app.post("/api/snippets", status_code=201)
def add_snippet(payload: SnippetCreate):
    return db.create_snippet(
        module_id=payload.module_id,
        title=payload.title,
        lang=payload.lang,
        code=payload.code,
    )


@app.delete("/api/snippets/{snippet_id}", status_code=204)
def remove_snippet(snippet_id: int) -> None:
    if not db.delete_snippet(snippet_id):
        raise HTTPException(status_code=404, detail="Snippet not found")


# Mount the zero-build Vanilla frontend last so /api/* routes take precedence.
app.mount("/", StaticFiles(directory=str(ROOT_DIR), html=True), name="static")
