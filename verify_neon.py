import os
import psycopg2

url = os.environ.get('NEON_DATABASE_URL')
if not url:
    print("ERROR: NEON_DATABASE_URL is not set in this environment.")
    print("Set it in PowerShell: $env:NEON_DATABASE_URL='your-connection-string'")
    raise SystemExit(1)

# Read-only connection - never print or expose the URL
conn = psycopg2.connect(url)
conn.autocommit = True
cur = conn.cursor()

# Test connectivity
cur.execute("SELECT version();")
version = cur.fetchone()[0]
print("CONNECTIVITY: OK")
print(f"PostgreSQL version: {version[:80]}...")

# Identify current database and user
cur.execute("SELECT current_database(), current_user, current_schema();")
db_info = cur.fetchone()
print(f"\nDatabase: {db_info[0]}")
print(f"Current user: {db_info[1]}")
print(f"Current schema: {db_info[2]}")

# List existing tables
cur.execute("""
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public'
    ORDER BY table_name;
""")
tables = cur.fetchall()
print(f"\nExisting tables in Neon ({len(tables)}):")
for t in tables:
    print(f"  - {t[0]}")

# Count records in each table
print("\nRecord counts per table:")
for (table_name,) in tables:
    try:
        cur.execute(f'SELECT COUNT(*) FROM public."{table_name}";')
        count = cur.fetchone()[0]
        print(f"  {table_name}: {count} rows")
    except Exception as e:
        print(f"  {table_name}: error counting - {str(e)[:80]}")

# Schema details for menu_category
print("\n--- Schema: menu_category ---")
try:
    cur.execute("""
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'menu_category'
        ORDER BY ordinal_position;
    """)
    columns = cur.fetchall()
    print(f"Columns ({len(columns)}):")
    for col in columns:
        print(f"  {col[0]} | {col[1]} | nullable={col[2]} | default={col[3]}")

    cur.execute("""
        SELECT conname, contype, pg_get_constraintdef(oid)
        FROM pg_constraint
        WHERE conrelid = 'public.menu_category'::regclass;
    """)
    constraints = cur.fetchall()
    print(f"Constraints ({len(constraints)}):")
    for c in constraints:
        print(f"  {c[0]} ({c[1]}): {c[2]}")
except Exception as e:
    print(f"menu_category not found or error: {str(e)[:120]}")

# Schema details for menu_menuitem
print("\n--- Schema: menu_menuitem ---")
try:
    cur.execute("""
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'menu_menuitem'
        ORDER BY ordinal_position;
    """)
    columns = cur.fetchall()
    print(f"Columns ({len(columns)}):")
    for col in columns:
        print(f"  {col[0]} | {col[1]} | nullable={col[2]} | default={col[3]}")

    cur.execute("""
        SELECT conname, contype, pg_get_constraintdef(oid)
        FROM pg_constraint
        WHERE conrelid = 'public.menu_menuitem'::regclass;
    """)
    constraints = cur.fetchall()
    print(f"Constraints ({len(constraints)}):")
    for c in constraints:
        print(f"  {c[0]} ({c[1]}): {c[2]}")
except Exception as e:
    print(f"menu_menuitem not found or error: {str(e)[:120]}")

# Data counts
print("\n--- Data counts ---")
try:
    cur.execute("SELECT COUNT(*) FROM public.menu_menuitem;")
    total_items = cur.fetchone()[0]
    cur.execute("SELECT COUNT(*) FROM public.menu_menuitem WHERE is_deleted = false;")
    active_items = cur.fetchone()[0]
    print(f"menu_menuitem: {total_items} total, {active_items} active (not deleted)")
except Exception as e:
    print(f"menu_menuitem data check: {str(e)[:120]}")

try:
    cur.execute("SELECT COUNT(*) FROM public.menu_category;")
    cat_count = cur.fetchone()[0]
    print(f"menu_category: {cat_count} rows")
except Exception as e:
    print(f"menu_category data check: {str(e)[:120]}")

try:
    cur.execute("SELECT COUNT(*) FROM public.menu_menuitem WHERE discount_percentage > 0 AND offer_active = true;")
    offers = cur.fetchone()[0]
    print(f"Active offers: {offers}")
except Exception as e:
    print(f"Offers check: {str(e)[:120]}")

cur.close()
conn.close()
print("\nVerification complete. No modifications made.")
