import json
import random

# 6 Kecamatan & 31 Kelurahan in Jakarta Utara
DATA_WILAYAH = [
    {
        "kecamatan": "Penjaringan",
        "center": [106.77, -6.11],
        "kelurahan": [
            {"name": "Kamal Muara", "offset": [-0.04, 0.02], "pop": 18500, "area": 10.5},
            {"name": "Kapuk Muara", "offset": [-0.02, 0.00], "pop": 38200, "area": 10.1},
            {"name": "Pejagalan", "offset": [0.00, -0.02], "pop": 86400, "area": 3.2},
            {"name": "Penjaringan", "offset": [0.02, -0.01], "pop": 102500, "area": 3.9},
            {"name": "Pluit", "offset": [0.01, 0.02], "pop": 61200, "area": 7.7}
        ]
    },
    {
        "kecamatan": "Pademangan",
        "center": [106.84, -6.13],
        "kelurahan": [
            {"name": "Ancol", "offset": [0.00, 0.02], "pop": 28400, "area": 3.8},
            {"name": "Pademangan Barat", "offset": [-0.01, -0.01], "pop": 89200, "area": 3.5},
            {"name": "Pademangan Timur", "offset": [0.01, -0.01], "pop": 45100, "area": 4.1}
        ]
    },
    {
        "kecamatan": "Tanjung Priok",
        "center": [106.88, -6.12],
        "kelurahan": [
            {"name": "Tanjung Priok", "offset": [-0.02, 0.02], "pop": 43500, "area": 5.6},
            {"name": "Kebon Bawang", "offset": [-0.01, -0.01], "pop": 62100, "area": 1.7},
            {"name": "Sungai Bambu", "offset": [0.00, -0.01], "pop": 37800, "area": 2.4},
            {"name": "Papanggo", "offset": [0.01, 0.01], "pop": 48900, "area": 2.8},
            {"name": "Warakas", "offset": [-0.01, 0.01], "pop": 54200, "area": 1.1},
            {"name": "Sunter Agung", "offset": [-0.02, -0.03], "pop": 88700, "area": 4.3},
            {"name": "Sunter Jaya", "offset": [0.01, -0.03], "pop": 71300, "area": 4.6}
        ]
    },
    {
        "kecamatan": "Koja",
        "center": [106.91, -6.12],
        "kelurahan": [
            {"name": "Koja", "offset": [-0.01, 0.01], "pop": 34100, "area": 1.2},
            {"name": "Rawa Badak Utara", "offset": [-0.01, -0.01], "pop": 43800, "area": 1.3},
            {"name": "Rawa Badak Selatan", "offset": [-0.01, -0.02], "pop": 51200, "area": 1.4},
            {"name": "Tugu Utara", "offset": [0.01, -0.01], "pop": 83400, "area": 3.1},
            {"name": "Tugu Selatan", "offset": [0.01, -0.02], "pop": 47600, "area": 1.9},
            {"name": "Lagoa", "offset": [0.01, 0.01], "pop": 68900, "area": 1.6}
        ]
    },
    {
        "kecamatan": "Kelapa Gading",
        "center": [106.90, -6.16],
        "kelurahan": [
            {"name": "Kelapa Gading Barat", "offset": [-0.02, 0.00], "pop": 48200, "area": 5.1},
            {"name": "Kelapa Gading Timur", "offset": [0.00, 0.00], "pop": 42100, "area": 5.4},
            {"name": "Pegangsaan Dua", "offset": [0.02, 0.00], "pop": 59300, "area": 6.2}
        ]
    },
    {
        "kecamatan": "Cilincing",
        "center": [106.95, -6.12],
        "kelurahan": [
            {"name": "Kalibaru", "offset": [-0.03, 0.02], "pop": 82400, "area": 2.2},
            {"name": "Cilincing", "offset": [-0.01, 0.01], "pop": 53100, "area": 4.5},
            {"name": "Semper Barat", "offset": [-0.02, -0.01], "pop": 85600, "area": 4.1},
            {"name": "Semper Timur", "offset": [0.00, -0.01], "pop": 38400, "area": 3.2},
            {"name": "Sukapura", "offset": [-0.01, -0.03], "pop": 61200, "area": 5.6},
            {"name": "Rorotan", "offset": [0.02, -0.03], "pop": 49800, "area": 10.7},
            {"name": "Marunda", "offset": [0.03, 0.02], "pop": 31200, "area": 7.4}
        ]
    }
]

def make_polygon(center_lon, center_lat, size_x=0.024, size_y=0.018):
    dx = size_x * 0.5
    dy = size_y * 0.5
    coords = [
        [round(center_lon - dx, 6), round(center_lat - dy, 6)],
        [round(center_lon + dx, 6), round(center_lat - dy, 6)],
        [round(center_lon + dx, 6), round(center_lat + dy, 6)],
        [round(center_lon - dx, 6), round(center_lat + dy, 6)],
        [round(center_lon - dx, 6), round(center_lat - dy, 6)]
    ]
    return [coords]

features = []
id_counter = 1

for kec in DATA_WILAYAH:
    kec_name = kec["kecamatan"]
    c_lon, c_lat = kec["center"]
    
    for kel in kec["kelurahan"]:
        kel_name = kel["name"]
        ox, oy = kel["offset"]
        lon = c_lon + ox
        lat = c_lat + oy
        
        pop = kel["pop"]
        area = kel["area"]
        density = int(pop / area)
        kk = int(pop / 3.8)
        poverty = round(random.uniform(2.5, 7.8), 2)
        ipm = round(random.uniform(74.5, 84.2), 2)
        
        polygon_geom = make_polygon(lon, lat, size_x=0.022, size_y=0.016)
        
        feature = {
            "type": "Feature",
            "id": id_counter,
            "properties": {
                "id": id_counter,
                "kecamatan": kec_name,
                "kelurahan": kel_name,
                "jumlah_penduduk": pop,
                "luas_wilayah_km2": area,
                "kepadatan_penduduk": density,
                "jumlah_kk": kk,
                "persen_miskin": poverty,
                "ipm": ipm,
                "center_lat": lat,
                "center_lon": lon
            },
            "geometry": {
                "type": "Polygon",
                "coordinates": polygon_geom
            }
        }
        features.append(feature)
        id_counter += 1

geojson_data = {
    "type": "FeatureCollection",
    "metadata": {
        "title": "Data Statistik Spasial BPS Jakarta Utara",
        "total_kecamatan": 6,
        "total_kelurahan": len(features)
    },
    "features": features
}

import os
os.makedirs("src/assets", exist_ok=True)
with open("src/assets/jakut_kelurahan.json", "w", encoding="utf-8") as f:
    json.dump(geojson_data, f, ensure_ascii=False, indent=2)

print(f"Successfully generated GeoJSON with {len(features)} kelurahan across {len(DATA_WILAYAH)} kecamatan.")
