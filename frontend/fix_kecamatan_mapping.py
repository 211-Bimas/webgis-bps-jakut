import json

# Mapping of all 31 Kelurahan to their respective 6 Kecamatan in Jakarta Utara
KELURAHAN_TO_KECAMATAN = {
    # Penjaringan (5)
    "Kamal Muara": "Penjaringan",
    "Kapuk Muara": "Penjaringan",
    "Pejagalan": "Penjaringan",
    "Penjaringan": "Penjaringan",
    "Pluit": "Penjaringan",

    # Pademangan (3)
    "Ancol": "Pademangan",
    "Pademangan Barat": "Pademangan",
    "Pademangan Timur": "Pademangan",

    # Tanjung Priok (7)
    "Tanjung Priok": "Tanjung Priok",
    "Warakas": "Tanjung Priok",
    "Kebon Bawang": "Tanjung Priok",
    "Sungai Bambu": "Tanjung Priok",
    "Papanggo": "Tanjung Priok",
    "Sunter Agung": "Tanjung Priok",
    "Sunter Jaya": "Tanjung Priok",

    # Koja (6)
    "Koja": "Koja",
    "Lagoa": "Koja",
    "Rawa Badak Utara": "Koja",
    "Rawa Badak Selatan": "Koja",
    "Tugu Utara": "Koja",
    "Tugu Selatan": "Koja",

    # Kelapa Gading (3)
    "Kelapa Gading Barat": "Kelapa Gading",
    "Kelapa Gading Timur": "Kelapa Gading",
    "Pegangsaan Dua": "Kelapa Gading",

    # Cilincing (7)
    "Kalibaru": "Cilincing",
    "Cilincing": "Cilincing",
    "Marunda": "Cilincing",
    "Semper Barat": "Cilincing",
    "Semper Timur": "Cilincing",
    "Sukapura": "Cilincing",
    "Rorotan": "Cilincing"
}

with open("src/assets/jakut_kelurahan.json", "r", encoding="utf-8") as f:
    data = json.load(f)

matched_count = 0
for feat in data.get("features", []):
    props = feat.get("properties", {})
    kel_name = props.get("kelurahan") or props.get("name") or props.get("NAMOBJ")
    
    # Try exact match or fuzzy match
    matched_kec = None
    if kel_name:
        for k_name, kec_name in KELURAHAN_TO_KECAMATAN.items():
            if k_name.lower() in kel_name.lower() or kel_name.lower() in k_name.lower():
                matched_kec = kec_name
                break
    
    if matched_kec:
        props["kecamatan"] = matched_kec
        matched_count += 1
    else:
        print(f"Warning: Could not match kecamatan for kelurahan '{kel_name}'")

with open("src/assets/jakut_kelurahan.json", "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print(f"SUCCESS: Updated kecamatan mapping for {matched_count}/{len(data['features'])} kelurahan features!")
