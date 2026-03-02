import os
import sqlite3
from datetime import datetime, timezone
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

DAILY_LIMIT = int(os.environ.get("DAILY_LIMIT", "5"))
USAGE_DB_PATH = os.environ.get("USAGE_DB_PATH", "/tmp/usage.db")
UNLIMITED_USAGE = os.environ.get("UNLIMITED_USAGE", "true").lower() in ("1", "true", "yes", "on")


def _get_connection() -> sqlite3.Connection:
    db_path = Path(USAGE_DB_PATH)
    db_path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    return conn


def _init_db() -> None:
    with _get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS daily_user_usage (
                user_id TEXT PRIMARY KEY,
                scan_count INTEGER NOT NULL,
                last_reset_date TEXT NOT NULL
            )
            """
        )
        conn.commit()


_init_db()


def get_today_str() -> str:
    """Returns YYYY-MM-DD in UTC."""
    return datetime.now(timezone.utc).strftime("%Y-%m-%d")


def get_remaining_scans(user_id: str) -> int:
    """Returns the number of scans remaining for the user today."""
    if UNLIMITED_USAGE:
        return -1
    if not user_id:
        return 0
    try:
        today = get_today_str()
        with _get_connection() as conn:
            row = conn.execute(
                "SELECT scan_count, last_reset_date FROM daily_user_usage WHERE user_id = ?",
                (user_id,),
            ).fetchone()

        if row is None:
            return DAILY_LIMIT
        if row["last_reset_date"] != today:
            return DAILY_LIMIT
        return max(0, DAILY_LIMIT - int(row["scan_count"]))
    except Exception as e:
        print(f"Error fetching usage: {e}")
        return 0


def check_and_increment(user_id: str) -> tuple[bool, str]:
    """
    Checks if user can scan. If yes, increments and returns (True, reason).
    Handles date resets automatically.
    """
    if UNLIMITED_USAGE:
        return True, "Unlimited local usage enabled"
    if not user_id:
        return False, "Missing user_id"
    try:
        today = get_today_str()
        with _get_connection() as conn:
            row = conn.execute(
                "SELECT scan_count, last_reset_date FROM daily_user_usage WHERE user_id = ?",
                (user_id,),
            ).fetchone()

            if row is None:
                conn.execute(
                    """
                    INSERT INTO daily_user_usage (user_id, scan_count, last_reset_date)
                    VALUES (?, ?, ?)
                    """,
                    (user_id, 1, today),
                )
                conn.commit()
                return True, "First scan granted"

            if row["last_reset_date"] != today:
                conn.execute(
                    """
                    UPDATE daily_user_usage
                    SET scan_count = ?, last_reset_date = ?
                    WHERE user_id = ?
                    """,
                    (1, today, user_id),
                )
                conn.commit()
                return True, "Daily quota reset"

            scan_count = int(row["scan_count"])
            if scan_count < DAILY_LIMIT:
                conn.execute(
                    """
                    UPDATE daily_user_usage
                    SET scan_count = ?
                    WHERE user_id = ?
                    """,
                    (scan_count + 1, user_id),
                )
                conn.commit()
                return True, "Scan granted"

        return False, f"Daily limit of {DAILY_LIMIT} scans reached"
    except Exception as e:
        print(f"Bouncer Error: {e}")
        return False, f"Server Error: {str(e)}"
