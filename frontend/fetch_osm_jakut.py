import urllib.request
import urllib.parse
import json
import os

query = """[out:json][timeout:30];
area["name"="Kota Jakarta Utara"]->.searchArea;
(
  relation["admin_level"="7"](area.searchArea);
  relation["admin_level"="8"](area.searchArea);
);
out body;
>;
out skel qt;
"""

url = "https://overpass-api.de/api/interpreter"
data = urllib.parse.urlencode({'data': query}).encode('utf-8')
req = urllib.request.Request(url, data=data, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})

print("Fetching OSM boundary data for Jakarta Utara...")
try:
    with urllib.request.urlopen(req, timeout=40) as response:
        result = json.loads(response.read().decode('utf-8'))
        print(f"OSM response received with {len(result.get('elements', []))} elements.")
        with open("osm_raw.json", "w", encoding="utf-8") as f:
            json.dump(result, f)
except Exception as e:
    print("Error fetching from Overpass API:", e)
