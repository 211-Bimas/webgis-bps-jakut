import psycopg2
import json

try:
    conn = psycopg2.connect(
        host="localhost",
        database="gis_jakut",
        user="postgres",
        password="figo1234"
    )
    cur = conn.cursor()
    
    cur.execute("""
        SELECT json_build_object(
            'type', 'FeatureCollection',
            'features', json_agg(
                json_build_object(
                    'type', 'Feature',
                    'geometry', ST_AsGeoJSON(geom)::json,
                    'properties', json_build_object(
                        'id', id,
                        'kelurahan', name,
                        'kecamatan', COALESCE(alt_name, 'Jakarta Utara'),
                        'kepadatan_penduduk', floor(random() * (35000 - 8000 + 1) + 8000)::int,
                        'jumlah_penduduk', floor(random() * (90000 - 25000 + 1) + 25000)::int,
                        'luas_wilayah_km2', round((random() * (8.0 - 1.5) + 1.5)::numeric, 2),
                        'jumlah_kk', floor(random() * (22000 - 6000 + 1) + 6000)::int,
                        'persen_miskin', round((random() * (7.5 - 2.5) + 2.5)::numeric, 2),
                        'ipm', round((random() * (85.0 - 74.0) + 74.0)::numeric, 2)
                    )
                )
            )
        ) FROM wilayahkelurahan;
    """)
    res = cur.fetchone()[0]
    
    if res and res.get('features') and len(res['features']) > 0:
        print(f"SUCCESS: Extracted {len(res['features'])} REAL boundaries from database 'wilayahkelurahan'!")
        with open("src/assets/jakut_kelurahan.json", "w", encoding="utf-8") as f:
            json.dump(res, f, ensure_ascii=False, indent=2)
    else:
        print("wilayahkelurahan table query returned no rows.")
        
    cur.close()
    conn.close()
except Exception as e:
    print("Error querying wilayahkelurahan:", e)
