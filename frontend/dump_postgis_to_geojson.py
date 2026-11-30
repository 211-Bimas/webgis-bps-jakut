import psycopg2
import json

def export_postgis_geojson():
    print("Connecting to local PostgreSQL/PostGIS database 'gis_jakut'...")
    try:
        conn = psycopg2.connect(
            host="localhost",
            database="gis_jakut",
            user="postgres",
            password="figo1234"
        )
        cur = conn.cursor()
        
        # Check available tables in database
        cur.execute("""
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
        """)
        tables = [t[0] for t in cur.fetchall()]
        print("Tables in 'gis_jakut' database:", tables)

        # Inspect table columns
        for t in tables:
            cur.execute(f"SELECT column_name, data_type FROM information_schema.columns WHERE table_name = '{t}'")
            cols = cur.fetchall()
            print(f"Table '{t}' columns:", cols)

        # Try extracting GeoJSON features from all tables with geometry columns
        # Let's query geometry table
        target_table = None
        for t in tables:
            if 'wilayah' in t.lower() or 'kelurahan' in t.lower() or 'kecamatan' in t.lower() or 'map' in t.lower():
                target_table = t
                break
        
        if not target_table and len(tables) > 0:
            target_table = tables[0]

        if target_table:
            print(f"\nExtracting GeoJSON features from table '{target_table}'...")
            query = f"""
                SELECT json_build_object(
                    'type', 'FeatureCollection',
                    'features', json_agg(feature)
                ) FROM (
                    SELECT json_build_object(
                        'type', 'Feature',
                        'geometry', ST_AsGeoJSON(geom)::json,
                        'properties', to_jsonb(t) - 'geom'
                    ) AS feature FROM "{target_table}" t
                ) row;
            """
            cur.execute(query)
            data = cur.fetchone()[0]

            if data and data.get('features'):
                print(f"SUCCESS: Extracted {len(data['features'])} REAL features from database table '{target_table}'!")
                with open("src/assets/jakut_kelurahan.json", "w", encoding="utf-8") as f:
                    json.dump(data, f, ensure_ascii=False, indent=2)
                print("Exported 100% REAL PostGIS geometry boundaries to 'src/assets/jakut_kelurahan.json'!")
            else:
                print("Table query returned no features.")

        cur.close()
        conn.close()

    except Exception as e:
        print("PostgreSQL connection/export error:", e)

if __name__ == "__main__":
    export_postgis_geojson()
