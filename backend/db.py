"""SQLite storage helpers for DevShift (progress sync & custom snippets)."""

from __future__ import annotations

import json
import sqlite3
from pathlib import Path
from typing import Any

DB_PATH = Path(__file__).resolve().parent / "devshift.db"


def get_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with get_conn() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS state (
                key TEXT PRIMARY KEY,
                done_json TEXT NOT NULL DEFAULT '[]',
                lang TEXT NOT NULL DEFAULT 'ts',
                theme TEXT NOT NULL DEFAULT 'dark',
                drafts_json TEXT NOT NULL DEFAULT '{}',
                updated_at TEXT NOT NULL DEFAULT (datetime('now'))
            );

            CREATE TABLE IF NOT EXISTS snippets (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                module_id TEXT NOT NULL,
                title TEXT NOT NULL,
                lang TEXT NOT NULL DEFAULT 'js',
                code TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT (datetime('now'))
            );
            """
        )


def load_state(key: str = "default") -> dict[str, Any]:
    with get_conn() as conn:
        row = conn.execute(
            "SELECT done_json, lang, theme, drafts_json, updated_at FROM state WHERE key = ?",
            (key,),
        ).fetchone()
    if not row:
        return {
            "done": [],
            "lang": "ts",
            "theme": "dark",
            "drafts": {},
            "updated_at": None,
        }
    return {
        "done": json.loads(row["done_json"]),
        "lang": row["lang"],
        "theme": row["theme"],
        "drafts": json.loads(row["drafts_json"]),
        "updated_at": row["updated_at"],
    }


def save_state(
    done: list[str],
    lang: str,
    theme: str,
    drafts: dict[str, str],
    key: str = "default",
) -> dict[str, Any]:
    with get_conn() as conn:
        conn.execute(
            """
            INSERT INTO state (key, done_json, lang, theme, drafts_json, updated_at)
            VALUES (?, ?, ?, ?, ?, datetime('now'))
            ON CONFLICT(key) DO UPDATE SET
                done_json = excluded.done_json,
                lang = excluded.lang,
                theme = excluded.theme,
                drafts_json = excluded.drafts_json,
                updated_at = datetime('now')
            """,
            (key, json.dumps(done), lang, theme, json.dumps(drafts)),
        )
    return load_state(key)


def list_snippets(module_id: str | None = None) -> list[dict[str, Any]]:
    with get_conn() as conn:
        if module_id:
            rows = conn.execute(
                "SELECT id, module_id, title, lang, code, created_at FROM snippets WHERE module_id = ? ORDER BY id DESC",
                (module_id,),
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT id, module_id, title, lang, code, created_at FROM snippets ORDER BY id DESC"
            ).fetchall()
    return [dict(r) for r in rows]


def create_snippet(module_id: str, title: str, lang: str, code: str) -> dict[str, Any]:
    with get_conn() as conn:
        cur = conn.execute(
            "INSERT INTO snippets (module_id, title, lang, code) VALUES (?, ?, ?, ?)",
            (module_id, title, lang, code),
        )
        row = conn.execute(
            "SELECT id, module_id, title, lang, code, created_at FROM snippets WHERE id = ?",
            (cur.lastrowid,),
        ).fetchone()
    return dict(row)


def delete_snippet(snippet_id: int) -> bool:
    with get_conn() as conn:
        cur = conn.execute("DELETE FROM snippets WHERE id = ?", (snippet_id,))
    return cur.rowcount > 0
