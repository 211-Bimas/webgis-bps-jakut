from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import psycopg2

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db_connection():
    return psycopg2.connect(
        host="localhost",
        database="gis_jakut", 
        user="postgres",
        password="figo1234" 
    )

@app.get("/api/wilayah")
def get_wilayah():
    conn = get_db_connection()
    cur = conn.cursor()
    # Mengambil geometri dan membuat data kepadatan dummy agar peta langsung berwarna
    query = """
        SELECT json_build_object(
            'type', 'FeatureCollection',
            'features', json_agg(feature)
        ) FROM (
            SELECT json_build_object(
                'type', 'Feature',
                'geometry', ST_AsGeoJSON(geom)::json,
                'properties', json_build_object(
                    'id', id,
                    'kecamatan', name,
                    'kepadatan_penduduk', floor(random() * (25000 - 5000 + 1) + 5000)::int
                )
            ) AS feature FROM wilayahkecamatan
        ) row;
    """
    cur.execute(query)
    data = cur.fetchone()[0]
    cur.close()
    conn.close()
    return data