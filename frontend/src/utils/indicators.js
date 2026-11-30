export const KECAMATAN_LIST = [
  'Cilincing',
  'Kelapa Gading',
  'Koja',
  'Pademangan',
  'Penjaringan',
  'Tanjung Priok'
];

export const INDICATORS = {
  kepadatan_penduduk: {
    id: 'kepadatan_penduduk',
    label: 'Kepadatan Penduduk',
    shortLabel: 'Kepadatan',
    unit: 'jiwa/km²',
    description: 'Jumlah jiwa per kilometer persegi',
    getValue: (p) => {
      if (!p) return 0;
      if (p.kepadatan_penduduk !== undefined && p.kepadatan_penduduk !== null && p.kepadatan_penduduk > 0) {
        return p.kepadatan_penduduk;
      }
      if (p.jumlah_penduduk && p.luas_wilayah_km2) {
        return Math.round(p.jumlah_penduduk / p.luas_wilayah_km2);
      }
      return 0;
    },
    getColor: (val) => {
      if (!val) return '#fed7aa';
      if (val > 40000) return '#991b1b'; // Deep Crimson
      if (val > 30000) return '#ea580c'; // Rich Terracotta
      if (val > 20000) return '#f97316'; // Vivid Orange
      if (val > 10000) return '#fb923c'; // Warm Orange
      return '#fed7aa';                 // Soft Peach Cream
    },
    ranges: [
      { color: '#fed7aa', label: '< 10.000 (Rendah)' },
      { color: '#fb923c', label: '10.000 - 20.000 (Sedang)' },
      { color: '#f97316', label: '20.000 - 30.000 (Tinggi)' },
      { color: '#ea580c', label: '30.000 - 40.000 (Sangat Tinggi)' },
      { color: '#991b1b', label: '> 40.000 (Padat Ekstrem)' }
    ]
  },
  jumlah_penduduk: {
    id: 'jumlah_penduduk',
    label: 'Total Penduduk',
    shortLabel: 'Penduduk',
    unit: 'jiwa',
    description: 'Total jumlah penduduk jiwa per kelurahan',
    getValue: (p) => {
      if (!p) return 0;
      return p.jumlah_penduduk || 0;
    },
    getColor: (val) => {
      if (!val) return '#e0f2fe';
      if (val > 90000) return '#0369a1'; // Deep Ocean Blue
      if (val > 70000) return '#0284c7'; // Rich Sky Blue
      if (val > 50000) return '#38bdf8'; // Vivid Cyan Blue
      if (val > 35000) return '#7dd3fc'; // Light Sky Blue
      return '#e0f2fe';                 // Soft Ice Blue
    },
    ranges: [
      { color: '#e0f2fe', label: '< 35.000 jiwa' },
      { color: '#7dd3fc', label: '35.000 - 50.000 jiwa' },
      { color: '#38bdf8', label: '50.000 - 70.000 jiwa' },
      { color: '#0284c7', label: '70.000 - 90.000 jiwa' },
      { color: '#0369a1', label: '> 90.000 jiwa' }
    ]
  },
  persen_miskin: {
    id: 'persen_miskin',
    label: 'Persentase Kemiskinan',
    shortLabel: 'Kemiskinan',
    unit: '%',
    description: 'Persentase penduduk miskin',
    getValue: (p) => {
      if (!p) return 0;
      return p.persen_miskin || 0;
    },
    getColor: (val) => {
      if (!val) return '#fecdd3';
      if (val > 6.0) return '#881337'; // Deep Wine Red
      if (val > 5.0) return '#e11d48'; // Crimson Red
      if (val > 4.0) return '#f43f5e'; // Vivid Rose
      if (val > 3.0) return '#fda4af'; // Light Rose
      return '#fecdd3';               // Soft Pink Cream
    },
    ranges: [
      { color: '#fecdd3', label: '< 3.0% (Sangat Rendah)' },
      { color: '#fda4af', label: '3.0% - 4.0% (Rendah)' },
      { color: '#f43f5e', label: '4.0% - 5.0% (Sedang)' },
      { color: '#e11d48', label: '5.0% - 6.0% (Tinggi)' },
      { color: '#881337', label: '> 6.0% (Sangat Tinggi)' }
    ]
  },
  ipm: {
    id: 'ipm',
    label: 'Indeks Pembangunan Manusia (IPM)',
    shortLabel: 'Skor IPM',
    unit: 'skor',
    description: 'Skor Indeks Pembangunan Manusia',
    getValue: (p) => {
      if (!p) return 0;
      return p.ipm || 0;
    },
    getColor: (val) => {
      if (!val) return '#d1fae5';
      if (val >= 82) return '#064e3b'; // Deep Forest Emerald
      if (val >= 79) return '#059669'; // Rich Emerald
      if (val >= 76) return '#10b981'; // Vivid Emerald
      if (val >= 74) return '#6ee7b7'; // Light Emerald
      return '#d1fae5';               // Soft Mint Cream
    },
    ranges: [
      { color: '#d1fae5', label: '< 74.0 (Sedang)' },
      { color: '#6ee7b7', label: '74.0 - 76.0 (Tinggi)' },
      { color: '#10b981', label: '76.0 - 79.0 (Sangat Tinggi)' },
      { color: '#059669', label: '79.0 - 82.0 (Unggul)' },
      { color: '#064e3b', label: '>= 82.0 (Sangat Unggul)' }
    ]
  }
};

export function getFeatureIndicatorValue(properties, indicatorKey) {
  if (!properties) return 0;
  const config = INDICATORS[indicatorKey] || INDICATORS.kepadatan_penduduk;
  if (config && config.getValue) {
    return config.getValue(properties);
  }
  return properties[indicatorKey] || 0;
}

export function formatNumber(num) {
  if (num === null || num === undefined) return '0';
  return new Intl.NumberFormat('id-ID').format(num);
}

export function getKelurahanName(props) {
  if (!props) return '';
  return props.kelurahan || props.NAMOBJ || props.WADMKD || props.name || 'Kelurahan';
}

export function getKecamatanName(props) {
  if (!props) return '';
  return props.kecamatan || props.WADMKC || 'Kecamatan';
}
