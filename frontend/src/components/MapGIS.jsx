import React, { useEffect, useRef, useState, useMemo } from 'react';
import { 
  MapContainer, 
  TileLayer, 
  GeoJSON, 
  useMap
} from 'react-leaflet';
import L from 'leaflet';
import { 
  INDICATORS, 
  formatNumber, 
  getKelurahanName, 
  getKecamatanName,
  getFeatureIndicatorValue 
} from '../utils/indicators';
import { 
  Globe, 
  Compass, 
  X,
  MapPin,
  Building2,
  Users,
  TrendingDown,
  Award
} from 'lucide-react';

const TILE_LAYERS = {
  vector: {
    name: 'Peta Vector',
    url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}@2x.png',
    subdomains: ['a', 'b', 'c', 'd'],
    maxZoom: 19
  },
  satellite: {
    name: 'Peta Satelit',
    url: 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
    subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
    maxZoom: 20
  },
  dark: {
    name: 'Mode Gelap',
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png',
    subdomains: ['a', 'b', 'c', 'd'],
    maxZoom: 19
  }
};

function MapBoundsController({ mapFeatures, selectedKecamatan, selectedKelurahan, sidebarOpen }) {
  const map = useMap();

  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 100);

    return () => clearTimeout(timer);
  }, [map, sidebarOpen]);

  useEffect(() => {
    if (!mapFeatures || mapFeatures.length === 0) return;

    if (selectedKelurahan) {
      // Fly directly to fit the single searched/selected Kelurahan polygon
      const layerGroup = L.geoJSON(selectedKelurahan);
      const bounds = layerGroup.getBounds();
      if (bounds.isValid()) {
        map.flyToBounds(bounds, { padding: [50, 50], maxZoom: 15, duration: 1.0 });
      }
    } else if (selectedKecamatan) {
      // Zoom directly into selected Kecamatan boundary
      const layerGroup = L.geoJSON({
        type: 'FeatureCollection',
        features: mapFeatures
      });
      const bounds = layerGroup.getBounds();
      if (bounds.isValid()) {
        map.flyToBounds(bounds, { padding: [30, 30], maxZoom: 13.5, duration: 1.0 });
      }
    } else {
      // Fit to entire North Jakarta (31 Kelurahan) - CAP maxZoom to 12.2 so it NEVER over-zooms on refresh!
      const layerGroup = L.geoJSON({
        type: 'FeatureCollection',
        features: mapFeatures
      });
      const bounds = layerGroup.getBounds();
      if (bounds.isValid()) {
        map.fitBounds(bounds, { 
          padding: [20, 20],
          maxZoom: 12.2,
          animate: false
        });
      }
    }
  }, [selectedKecamatan, selectedKelurahan, mapFeatures, map]);

  return null;
}

export default function MapGIS({ 
  geoData, 
  selectedKecamatan, 
  setSelectedKecamatan,
  selectedKelurahan,
  setSelectedKelurahan,
  activeIndicator,
  sidebarOpen
}) {
  const [tileMode, setTileMode] = useState('vector');
  const [showTileMenu, setShowTileMenu] = useState(false);
  const [hoveredFeature, setHoveredFeature] = useState(null);
  const geoJsonRef = useRef(null);

  const indicatorConfig = INDICATORS[activeIndicator] || INDICATORS.kepadatan_penduduk;

  // Filter features to render ON THE MAP
  const mapFeatures = useMemo(() => {
    if (!geoData || !geoData.features) return [];

    // When a Kelurahan is selected/searched, ONLY render THAT 1 Kelurahan polygon on the map!
    if (selectedKelurahan) {
      return [selectedKelurahan];
    }

    // When a Kecamatan is selected, render ONLY that Kecamatan's kelurahan polygons
    if (selectedKecamatan) {
      return geoData.features.filter(f => f.properties.kecamatan === selectedKecamatan);
    }

    // Default: render all 31 kelurahan
    return geoData.features;
  }, [geoData, selectedKecamatan, selectedKelurahan]);

  const mapGeoJsonData = useMemo(() => ({
    type: 'FeatureCollection',
    features: mapFeatures
  }), [mapFeatures]);

  const styleFeature = (feature) => {
    const p = feature.properties;
    const val = getFeatureIndicatorValue(p, activeIndicator);

    const isSelectedKel = selectedKelurahan && selectedKelurahan.properties.id === p.id;
    const isHovered = hoveredFeature && hoveredFeature.properties.id === p.id;

    let strokeColor = '#0f172a';
    let weight = 1.8;
    let fillOpacity = tileMode === 'satellite' ? 0.72 : 0.88;

    if (isSelectedKel || isHovered) {
      strokeColor = '#0284c7';
      weight = 4.0;
      fillOpacity = 0.95;
    } else if (selectedKecamatan) {
      strokeColor = '#0284c7';
      weight = 2.5;
      fillOpacity = 0.88;
    }

    return {
      fillColor: indicatorConfig.getColor(val),
      weight: weight,
      opacity: 1.0,
      color: strokeColor,
      fillOpacity: fillOpacity
    };
  };

  const onEachFeature = (feature, layer) => {
    const p = feature.properties;
    const kelName = getKelurahanName(p);
    const kecName = getKecamatanName(p);
    const val = getFeatureIndicatorValue(p, activeIndicator);

    layer.bindTooltip(
      `
      <div class="px-2 py-1 font-sans text-center bg-slate-950/90 backdrop-blur-md rounded-lg border border-slate-700/80 shadow-2xl">
        <strong class="text-xs font-extrabold text-white block leading-tight tracking-wide">${kelName}</strong>
        <span class="text-[10px] text-slate-300 block font-medium mt-0.5">Kec. ${kecName}</span>
        <span class="text-[11px] text-sky-400 font-mono font-bold mt-1 block">
          ${formatNumber(val)} ${indicatorConfig.unit}
        </span>
      </div>
      `,
      { permanent: false, direction: 'center', className: 'leaflet-custom-tooltip' }
    );

    layer.on({
      mouseover: (e) => {
        setHoveredFeature(feature);
        const l = e.target;
        l.setStyle({ weight: 4.0, color: '#0284c7', fillOpacity: 0.95 });
        l.bringToFront();
      },
      mouseout: (e) => {
        setHoveredFeature(null);
        if (geoJsonRef.current) {
          geoJsonRef.current.resetStyle(e.target);
        }
      },
      click: () => {
        setSelectedKelurahan(feature);
      }
    });
  };

  const activeDetail = selectedKelurahan || hoveredFeature;

  return (
    <div className="relative w-full h-full bg-slate-900 overflow-hidden flex-1">
      {/* Map Container */}
      <MapContainer 
        center={[-6.1250, 106.8750]} 
        zoom={12} 
        minZoom={11}
        maxZoom={19}
        zoomControl={false}
        attributionControl={false}
        className="w-full h-full z-0"
      >
        <TileLayer 
          key={tileMode}
          url={TILE_LAYERS[tileMode].url} 
          tileSize={256}
          subdomains={TILE_LAYERS[tileMode].subdomains}
          maxZoom={TILE_LAYERS[tileMode].maxZoom}
          maxNativeZoom={TILE_LAYERS[tileMode].maxZoom}
        />

        {mapFeatures.length > 0 && (
          <GeoJSON 
            key={`${activeIndicator}-${selectedKecamatan}-${selectedKelurahan?.properties.id}-${tileMode}-${mapFeatures.length}`}
            ref={geoJsonRef}
            data={mapGeoJsonData} 
            style={styleFeature} 
            onEachFeature={onEachFeature} 
          />
        )}

        <MapBoundsController 
          mapFeatures={mapFeatures} 
          selectedKecamatan={selectedKecamatan}
          selectedKelurahan={selectedKelurahan}
          sidebarOpen={sidebarOpen}
        />
      </MapContainer>

      {/* Basemap Switcher Dropdown */}
      <div className="absolute top-4 right-4 z-10">
        <button
          onClick={() => setShowTileMenu(!showTileMenu)}
          className="bg-slate-900/90 text-white backdrop-blur-md px-3.5 py-2 rounded-xl border border-slate-700/80 shadow-xl hover:bg-slate-800 transition-all flex items-center gap-2 text-xs font-bold"
        >
          <Globe className="w-4 h-4 text-sky-400" />
          <span>{TILE_LAYERS[tileMode].name}</span>
        </button>

        {showTileMenu && (
          <div className="absolute right-0 mt-2 w-48 bg-slate-900/95 backdrop-blur-xl border border-slate-700 rounded-xl shadow-2xl overflow-hidden py-1 z-20">
            {Object.entries(TILE_LAYERS).map(([key, tile]) => (
              <button
                key={key}
                onClick={() => {
                  setTileMode(key);
                  setShowTileMenu(false);
                }}
                className={`w-full text-left px-3.5 py-2 text-xs font-semibold transition-colors ${
                  tileMode === key 
                    ? 'bg-sky-950 text-sky-400 font-bold border-l-4 border-sky-500' 
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                {tile.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Feature Detail Card Overlay */}
      {activeDetail && (
        <div className="absolute top-4 left-4 z-10 max-w-xs md:max-w-sm bg-slate-900/95 text-white backdrop-blur-xl border border-slate-700/80 rounded-xl shadow-2xl p-4 animate-in fade-in zoom-in-95 duration-150">
          <div className="flex items-start justify-between border-b border-slate-800 pb-2.5 mb-3">
            <div>
              <span className="text-[10px] uppercase font-bold text-sky-400 tracking-wider flex items-center gap-1">
                <MapPin className="w-3 h-3" /> Detail Informasi Wilayah
              </span>
              <h3 className="font-extrabold text-lg text-white leading-tight mt-0.5">
                {getKelurahanName(activeDetail.properties)}
              </h3>
              <p className="text-xs text-slate-400 font-medium">
                Kecamatan {getKecamatanName(activeDetail.properties)}
              </p>
            </div>
            {selectedKelurahan && (
              <button 
                onClick={() => setSelectedKelurahan(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="space-y-2.5">
            <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-lg flex items-center justify-between shadow-inner">
              <span className="text-xs font-bold text-slate-300">{indicatorConfig.label}:</span>
              <span className="text-base font-extrabold font-mono text-sky-400">
                {formatNumber(getFeatureIndicatorValue(activeDetail.properties, activeIndicator))} <span className="text-xs font-normal text-slate-400 font-sans">{indicatorConfig.unit}</span>
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs pt-0.5">
              <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
                <span className="text-slate-400 block text-[10px] font-medium flex items-center gap-1">
                  <Users className="w-3 h-3 text-sky-400" /> Total Penduduk
                </span>
                <span className="font-extrabold font-mono text-slate-100 text-sm mt-0.5 block">
                  {formatNumber(activeDetail.properties.jumlah_penduduk)} <span className="text-[10px] font-normal text-slate-400 font-sans">jiwa</span>
                </span>
              </div>

              <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
                <span className="text-slate-400 block text-[10px] font-medium flex items-center gap-1">
                  <Building2 className="w-3 h-3 text-emerald-400" /> Luas Wilayah
                </span>
                <span className="font-extrabold font-mono text-slate-100 text-sm mt-0.5 block">
                  {activeDetail.properties.luas_wilayah_km2} <span className="text-[10px] font-normal text-slate-400 font-sans">km²</span>
                </span>
              </div>

              <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
                <span className="text-slate-400 block text-[10px] font-medium flex items-center gap-1">
                  <TrendingDown className="w-3 h-3 text-amber-400" /> % Kemiskinan
                </span>
                <span className="font-extrabold font-mono text-amber-400 text-sm mt-0.5 block">
                  {activeDetail.properties.persen_miskin}%
                </span>
              </div>

              <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
                <span className="text-slate-400 block text-[10px] font-medium flex items-center gap-1">
                  <Award className="w-3 h-3 text-purple-400" /> Skor IPM
                </span>
                <span className="font-extrabold font-mono text-purple-400 text-sm mt-0.5 block">
                  {activeDetail.properties.ipm}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Bottom Right Controls Group (Zoom Controls & Legend attached together) */}
      <div className="absolute bottom-6 right-6 z-10 flex items-end gap-2 shadow-2xl">
        {/* Floating Custom Zoom Controls (+ / -) */}
        <div className="flex flex-col gap-1 bg-slate-900/95 backdrop-blur-xl border border-slate-700/80 rounded-xl p-1 shrink-0">
          <button
            onClick={() => {
              const mapInstance = geoJsonRef.current?._map;
              if (mapInstance) mapInstance.zoomIn();
            }}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold flex items-center justify-center transition-colors text-base"
            title="Zoom In"
          >
            +
          </button>
          <button
            onClick={() => {
              const mapInstance = geoJsonRef.current?._map;
              if (mapInstance) mapInstance.zoomOut();
            }}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold flex items-center justify-center transition-colors text-base"
            title="Zoom Out"
          >
            −
          </button>
        </div>

        {/* Floating Map Legend (Dark Mode) */}
        <div className="bg-slate-900/95 text-white backdrop-blur-xl border border-slate-700/80 p-3 rounded-xl max-w-[230px]">
          <div className="flex items-center justify-between mb-1.5 pb-1 border-b border-slate-800">
            <h4 className="text-[11px] font-bold text-white flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-sky-400" />
              Legenda Gradasi Warna
            </h4>
          </div>
          <p className="text-[10px] text-slate-400 font-semibold mb-1.5">
            {indicatorConfig.label} ({indicatorConfig.unit})
          </p>

          <div className="space-y-1">
            {indicatorConfig.ranges.map((range, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span 
                    className="w-3.5 h-3.5 rounded-md border border-slate-600 shrink-0" 
                    style={{ backgroundColor: range.color }}
                  ></span>
                  <span className="text-[10px] font-mono font-medium text-slate-300">{range.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
