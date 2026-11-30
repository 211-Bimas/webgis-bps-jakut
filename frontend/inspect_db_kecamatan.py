import psycopg2

try:
    conn = psycopg2.connect(
        host="localhost",
        database="gis_jakut",
        user="postgres",
        password="figo1234"
    )
    cur = conn.cursor()
    
    print("--- Inspecting 'wilayahkecamatan' table ---")
    cur.execute("SELECT COUNT(*) FROM wilayahkecamatan;")
    count_kec = cur.fetchone()[0]
    print(f"Total rows in 'wilayahkecamatan': {count_kec}")
    
    if count_kec > 0:
        cur.execute("SELECT id, name, boundary, admin_level FROM wilayahkecamatan LIMIT 10;")
        rows = cur.fetchall()
        for r in rows:
            print("  Row:", r)
            
    print("\n--- Inspecting 'wilayahkelurahan' table ---")
    cur.execute("SELECT COUNT(*) FROM wilayahkelurahan;")
    count_kel = cur.fetchone()[0]
    print(f"Total rows in 'wilayahkelurahan': {count_kel}")
    
    if count_kel > 0:
        cur.execute("SELECT id, name, alt_name, boundary, postal_code FROM wilayahkelurahan LIMIT 10;")
        rows = cur.fetchall()
        for r in rows:
            print("  Row:", r)

    cur.close()
    conn.close()

except Exception as e:
    print("Database inspection error:", e)
