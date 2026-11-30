import urllib.request
import urllib.parse
import json
import time

# List of all 31 Kelurahan & 6 Kecamatan in Jakarta Utara
KELURAHAN_LIST = [
    {"kec": "Penjaringan", "kel": "Kamal Muara"},
    {"kec": "Penjaringan", "kel": "Kapuk Muara"},
    {"kec": "Penjaringan", "kel": "Pejagalan"},
    {"kec": "Penjaringan", "kel": "Penjaringan"},
    {"kec": "Penjaringan", "kel": "Pluit"},
    {"kec": "Pademangan", "kel": "Ancol"},
    {"kec": "Pademangan", "kel": "Pademangan Barat"},
    {"kec": "Pademangan", "kel": "Pademangan Timur"},
    {"kec": "Tanjung Priok", "kel": "Tanjung Priok"},
    {"kec": "Tanjung Priok", "kel": "Warakas"},
    {"kec": "Tanjung Priok", "kel": "Kebon Bawang"},
    {"kec": "Tanjung Priok", "kel": "Sungai Bambu"},
    {"kec": "Tanjung Priok", "kel": "Papanggo"},
    {"kec": "Tanjung Priok", "kel": "Sunter Agung"},
    {"kec": "Tanjung Priok", "kel": "Sunter Jaya"},
    {"kec": "Koja", "kel": "Koja"},
    {"kec": "Koja", "kel": "Lagoa"},
    {"kec": "Koja", "kel": "Rawa Badak Utara"},
    {"kec": "Koja", "kel": "Rawa Badak Selatan"},
    {"kec": "Koja", "kel": "Tugu Utara"},
    {"kec": "Koja", "kel": "Tugu Selatan"},
    {"kec": "Kelapa Gading", "kel": "Kelapa Gading Barat"},
    {"kec": "Kelapa Gading", "kel": "Kelapa Gading Timur"},
    {"kec": "Kelapa Gading", "kel": "Pegangsaan Dua"},
    {"kec": "Cilincing", "kel": "Kalibaru"},
    {"kec": "Cilincing", "kel": "Cilincing"},
    {"kec": "Cilincing", "kel": "Marunda"},
    {"kec": "Cilincing", "kel": "Semper Barat"},
    {"kec": "Cilincing", "kel": "Semper Timur"},
    {"kec": "Cilincing", "kel": "Sukapura"},
    {"kec": "Cilincing", "kel": "Rorotan"}
]

# Query Nominatim with specific polygon_geojson query
headers = {
    'User-Agent': 'WebGIS_BPS_JakartaUtara/1.0 (contact: info@bps.go.id)'
}

features = []
success_count = 0

print("Downloading REAL administrative boundary polygons from OpenStreetMap...")

for idx, item in enumerate(KELURAHAN_LIST):
    fid = idx + 1
    kel_name = item["kel"]
    kec_name = item["kec"]

    # Search query
    q = f"{kel_name}, {kec_name}, Jakarta Utara, DKI Jakarta, Indonesia"
    url = f"https://nominatim.openstreetmap.org/search?q={urllib.parse.quote(q)}&format=geojson&polygon_geojson=1&limit=1"

    print(f"[{fid}/31] Fetching boundary for: {kel_name}...")
    
    geom = None
    bbox = None

    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=15) as res:
            data = json.loads(res.read().decode('utf-8'))
            if data.get('features') and len(data['features']) > 0:
                f = data['features'][0]
                g_type = f['geometry']['type']
                if g_type in ['Polygon', 'MultiPolygon']:
                    geom = f['geometry']
                    bbox = f.get('bbox')
                    success_count += 1
                    print(f"   -> SUCCESS! Type: {g_type}")
    except Exception as e:
        print(f"   -> Failed for {kel_name}: {e}")

    # Fallback retry with alternative name if first attempt missed
    if not geom:
        q_alt = f"{kel_name}, Jakarta Utara, Indonesia"
        url_alt = f"https://nominatim.openstreetmap.org/search?q={urllib.parse.quote(q_alt)}&format=geojson&polygon_geojson=1&limit=1"
        try:
            req_alt = urllib.request.Request(url_alt, headers=headers)
            with urllib.request.urlopen(req_alt, timeout=15) as res:
                data = json.loads(res.read().decode('utf-8'))
                if data.get('features') and len(data['features']) > 0:
                    f = data['features'][0]
                    if f['geometry']['type'] in ['Polygon', 'MultiPolygon']:
                        geom = f['geometry']
                        bbox = f.get('bbox')
                        success_count += 1
                        print(f"   -> SUCCESS (alt)! Type: {f['geometry']['type']}")
        except Exception as e:
            pass

    if not geom:
        print(f"   -> Could not find OSM polygon for {kel_name}")

    # Respect Nominatim TOS (1 req/sec)
    time.sleep(1.2)

print(f"\nTotal real polygons retrieved: {success_count}/{len(KELURAHAN_LIST)}")
