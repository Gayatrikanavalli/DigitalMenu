#!/usr/bin/env python3
"""
BhojanQR Neon Database Restore Script

Reads bhojan_local_backup_after_login.sql (pg_dump plain-text format)
and restores it into the Neon PostgreSQL database specified by
NEON_DATABASE_URL environment variable.

Supports dry-run mode (no database connection) for validation.
Never prints or logs the connection string.
"""

import os
import sys
import io
import re

try:
    import psycopg2
    from psycopg2 import sql
except ImportError:
    print("ERROR: psycopg2 is not installed. Install it with: pip install psycopg2-binary")
    sys.exit(1)

BACKUP_FILE = "bhojan_local_backup_after_login.sql"


def parse_backup_file(filepath):
    """
    Parse a pg_dump plain-text SQL file into a list of operations.
    Each operation is a dict with:
      - type: 'sql' or 'copy'
      - sql: the SQL statement (for 'sql' type) or COPY header (for 'copy' type)
      - data: StringIO with tab-separated data (for 'copy' type only)
    """
    operations = []
    current_sql = []
    in_copy = False
    copy_sql = None
    copy_data = None
    skipped_meta = []

    with open(filepath, "r", encoding="utf-8", errors="strict") as f:
        for line in f:
            stripped = line.rstrip("\n\r")

            if in_copy:
                # We are inside a COPY ... FROM stdin block
                # Data ends when we see a line that is just "\."
                if stripped == "\\.":
                    # End of COPY data
                    operations.append({
                        "type": "copy",
                        "sql": copy_sql,
                        "data": copy_data,
                    })
                    in_copy = False
                    copy_sql = None
                    copy_data = None
                else:
                    # Accumulate data line
                    copy_data.write(stripped + "\n")
                continue

            # Not in copy mode
            # Skip psql meta-commands (lines starting with backslash)
            if stripped.startswith("\\"):
                skipped_meta.append(stripped)
                continue

            if re.match(r"^COPY\s+", stripped, re.IGNORECASE) and "FROM stdin" in stripped:
                # Start of a COPY block
                # First, flush any accumulated SQL
                if current_sql:
                    sql_text = "\n".join(current_sql).strip()
                    if sql_text:
                        operations.append({"type": "sql", "sql": sql_text})
                    current_sql = []
                copy_sql = stripped
                copy_data = io.StringIO()
                in_copy = True
                continue

            # Regular SQL line - accumulate
            current_sql.append(stripped)

            # Check if this line completes a statement (ends with ;)
            if stripped.rstrip().endswith(";"):
                sql_text = "\n".join(current_sql).strip()
                if sql_text:
                    operations.append({"type": "sql", "sql": sql_text})
                current_sql = []

    # Flush any remaining SQL
    if current_sql:
        sql_text = "\n".join(current_sql).strip()
        if sql_text:
            operations.append({"type": "sql", "sql": sql_text})

    return operations, skipped_meta


def should_skip_sql(sql_text):
    """
    Determine if a SQL statement should be skipped.
    ALTER TABLE ... OWNER TO references bhojan_user which may not exist in Neon.
    """
    stripped = sql_text.strip()
    # Skip ALTER TABLE ... OWNER TO bhojan_user statements
    if re.match(r"^ALTER TABLE\s+.*\s+OWNER\s+TO\s+bhojan_user", stripped, re.IGNORECASE):
        return True, "ALTER TABLE OWNER (references bhojan_user which may not exist in Neon)"
    return False, None


def is_empty_or_comment_only(sql_text):
    """
    Determine if a SQL block contains only whitespace or SQL comments.
    Returns True if the block has no executable SQL.
    """
    stripped = sql_text.strip()
    if not stripped:
        return True
    # Remove SQL comments (-- to end of line)
    lines = []
    for line in stripped.split("\n"):
        line = line.strip()
        if line.startswith("--"):
            continue
        # Remove inline comments
        if "--" in line:
            line = line[:line.index("--")].strip()
        if line:
            lines.append(line)
    return len(lines) == 0


def dry_run(operations, skipped_meta):
    """Print a summary of what would be executed without connecting to the database."""
    print("=" * 60)
    print("DRY-RUN / VALIDATION MODE")
    print("=" * 60)
    print(f"Total operations parsed: {len(operations)}")
    print()

    sql_count = 0
    copy_count = 0
    skip_count = 0
    empty_comment_count = 0
    table_creates = []
    copy_tables = []

    for op in operations:
        if op["type"] == "sql":
            sql_count += 1
            stripped = op["sql"].strip()
            skip, reason = should_skip_sql(stripped)
            if skip:
                skip_count += 1
                print(f"  [SKIP] {reason}: {stripped[:80]}...")
            elif is_empty_or_comment_only(stripped):
                empty_comment_count += 1
                print(f"  [SKIP-EMPTY] Empty or comment-only SQL block")
            elif re.match(r"^CREATE TABLE", stripped, re.IGNORECASE):
                match = re.search(r"CREATE TABLE\s+(?:public\.)?(\w+)", stripped, re.IGNORECASE)
                if match:
                    table_creates.append(match.group(1))
            elif "setval" in stripped.lower():
                print(f"  [SEQ]  Sequence sync: {stripped[:80]}...")
        elif op["type"] == "copy":
            copy_count += 1
            # Extract table name from COPY statement
            match = re.search(r"COPY\s+(?:public\.)?(\w+)\s+", op["sql"], re.IGNORECASE)
            if match:
                copy_tables.append(match.group(1))
            # Count data lines
            data_lines = op["data"].getvalue().strip().split("\n")
            data_lines = [l for l in data_lines if l.strip()]
            print(f"  [COPY] {match.group(1) if match else 'unknown'}: {len(data_lines)} data rows")

    print()
    print(f"SQL statements: {sql_count} ({skip_count} ownership skipped, {empty_comment_count} empty/comment skipped)")
    print(f"COPY operations: {copy_count}")
    print(f"Tables to create: {len(table_creates)}")
    for t in table_creates:
        print(f"    - {t}")
    print(f"Tables with data: {len(copy_tables)}")
    for t in copy_tables:
        print(f"    - {t}")
    print()
    if skipped_meta:
        print(f"psql meta-commands skipped ({len(skipped_meta)}):")
        for m in skipped_meta:
            print(f"  [SKIP-META] {m[:80]}...")
        print()
    print("Dry-run complete. No database connection was made.")
    print("To perform the actual restore, run without --dry-run.")


def restore(operations, skipped_meta, dry_run_mode=False):
    """
    Execute operations against the Neon database.
    If dry_run_mode is True, only validate without connecting.
    """
    if dry_run_mode:
        dry_run(operations, skipped_meta)
        return

    url = os.environ.get("NEON_DATABASE_URL")
    if not url:
        print("ERROR: NEON_DATABASE_URL is not set in this environment.")
        print("Set it in PowerShell: $env:NEON_DATABASE_URL='your-connection-string'")
        sys.exit(1)

    conn = None
    try:
        conn = psycopg2.connect(url)
        conn.autocommit = False  # Single transaction
        cur = conn.cursor()

        # SAFETY CHECK: Verify public schema is empty before restoring
        cur.execute(
            "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';"
        )
        table_count = cur.fetchone()[0]
        if table_count > 0:
            cur.execute(
                "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name;"
            )
            existing = [row[0] for row in cur.fetchall()]
            conn.rollback()
            cur.close()
            conn.close()
            print(f"\nRESTORE ABORTED: Public schema is not empty ({table_count} existing tables).")
            print("Existing tables:")
            for t in existing:
                print(f"  - {t}")
            print("Neon must have zero tables before restore. No modifications made.")
            sys.exit(1)

        print(f"Schema check passed: public schema is empty (0 tables). Proceeding with restore.")
        print()

        executed = 0
        skipped = 0
        empty_skipped = 0

        for op in operations:
            if op["type"] == "sql":
                skip, reason = should_skip_sql(op["sql"])
                if skip:
                    skipped += 1
                    print(f"  [SKIP] {reason}")
                    continue
                if is_empty_or_comment_only(op["sql"]):
                    empty_skipped += 1
                    continue

                cur.execute(op["sql"])
                executed += 1

            elif op["type"] == "copy":
                # Use copy_expert for COPY FROM stdin with data
                cur.copy_expert(op["sql"], op["data"])
                executed += 1

        conn.commit()
        print(f"\nRestore complete: {executed} operations executed, {skipped} ownership skipped, {empty_skipped} empty/comment skipped.")
        print("All data committed to Neon database.")

    except Exception as e:
        if conn:
            conn.rollback()
        print(f"\nRestore FAILED. Transaction rolled back.")
        print(f"Error: {str(e)[:200]}")
        sys.exit(1)
    finally:
        if conn:
            cur.close()
            conn.close()
            print("Database connection closed.")


def main():
    dry_run_mode = "--dry-run" in sys.argv

    if not os.path.exists(BACKUP_FILE):
        print(f"ERROR: Backup file not found: {BACKUP_FILE}")
        print(f"Expected at: {os.path.abspath(BACKUP_FILE)}")
        sys.exit(1)

    print(f"Reading backup file: {BACKUP_FILE}")
    print(f"File size: {os.path.getsize(BACKUP_FILE):,} bytes")
    print()

    operations, skipped_meta = parse_backup_file(BACKUP_FILE)

    print(f"Parsed {len(operations)} operations from backup file.")
    print()

    restore(operations, skipped_meta, dry_run_mode=dry_run_mode)


if __name__ == "__main__":
    main()
