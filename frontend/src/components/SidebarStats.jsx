import React, { useState, useMemo, useEffect } from 'react';
import { Bar, Doughnut } from 'react-chartjs-2';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  ArcElement,
  Title, 
  Tooltip, 
  Legend 
} from 'chart.js';
import { 
  INDICATORS, 
  formatNumber,
  getKelurahanName,
  getKecamatanName,
  getFeatureIndicatorValue
} from '../utils/indicators';
import { 
  Search, 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  PieChart, 
  MapPin,
  X
} from 'lucide-react';

ChartJS.register(
  CategoryScale, 
  LinearScale, 
  BarElement, 
  ArcElement,
  Title, 
  Tooltip, 
  Legend
);

export default function SidebarStats({ 
  geoData, 
  selectedKecamatan, 
  setSelectedKecamatan,
  selectedKelurahan,
  setSelectedKelurahan,
  activeIndicator,
  setActiveIndicator,
  isOpen,
  setIsOpen
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [chartType, setChartType] = useState('bar');

  const allFeatures = useMemo(() => geoData?.features || [], [geoData]);

  // Sync Search Input ONLY with Kelurahan Name
  useEffect(() => {
    if (!searchTerm.trim()) return;

    const term = searchTerm.trim().toLowerCase();

    const matchedKel = allFeatures.find(f => {
      const kn = getKelurahanName(f.properties).toLowerCase();
      return kn.includes(term);
    });

    if (matchedKel) {
      setSelectedKelurahan(matchedKel);
    }
  }, [searchTerm, allFeatures, setSelectedKelurahan]);

  // Filter features strictly by Kelurahan name
  const filteredFeatures = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    
    return allFeatures.filter(f => {
      const kelName = getKelurahanName(f.properties).toLowerCase();
      const matchSearch = !term || kelName.includes(term);
      
      if (term) return matchSearch;

      const matchKec = !selectedKecamatan || f.properties.kecamatan === selectedKecamatan;
      return matchKec;
    });
  }, [allFeatures, selectedKecamatan, searchTerm]);

  const indicatorConfig = INDICATORS[activeIndicator] || INDICATORS.kepadatan_penduduk;

  // Sorted list for rank using getFeatureIndicatorValue (Strict Descending Order)
  const sortedFeatures = useMemo(() => {
    return [...filteredFeatures].sort((a, b) => 
      getFeatureIndicatorValue(b.properties, activeIndicator) - getFeatureIndicatorValue(a.properties, activeIndicator)
    );
  }, [filteredFeatures, activeIndicator]);

  // Aggregated Stats
  const stats = useMemo(() => {
    if (!filteredFeatures.length) {
      return { totalPop: 0, totalArea: 0, avgDensity: 0, avgValue: 0, highest: null, lowest: null };
    }
    
    let totalPop = 0;
    let totalArea = 0;
    let sumValue = 0;

    filteredFeatures.forEach(f => {
      totalPop += f.properties.jumlah_penduduk || 0;
      totalArea += f.properties.luas_wilayah_km2 || 0;
      sumValue += getFeatureIndicatorValue(f.properties, activeIndicator);
    });

    const highest = sortedFeatures[0];
    const lowest = sortedFeatures[sortedFeatures.length - 1];
    const avgDensity = totalArea > 0 ? Math.round(totalPop / totalArea) : 0;
    const avgValue = Math.round((sumValue / filteredFeatures.length) * 100) / 100;

    return {
      totalPop,
      totalArea: Math.round(totalArea * 100) / 100,
      avgDensity,
      avgValue,
      highest,
      lowest,
      count: filteredFeatures.length
    };
  }, [filteredFeatures, sortedFeatures, activeIndicator]);

  // Chart Setup - 100% Identical Kelurahan Ranking Data for both Bar & Doughnut Chart
  const chartData = useMemo(() => {
    const topItems = sortedFeatures.slice(0, 10);
    
    return {
      labels: topItems.map(f => getKelurahanName(f.properties)),
      datasets: [{
        label: `${indicatorConfig.shortLabel}`,
        data: topItems.map(f => getFeatureIndicatorValue(f.properties, activeIndicator)),
        backgroundColor: topItems.map(f => indicatorConfig.getColor(getFeatureIndicatorValue(f.properties, activeIndicator))),
        borderRadius: 4
      }]
    };
  }, [sortedFeatures, activeIndicator, indicatorConfig]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: chartType === 'doughnut',
        position: 'bottom',
        labels: { 
          boxWidth: 8,
          boxHeight: 8,
          padding: 6,
          font: { size: 9, family: 'Plus Jakarta Sans', weight: 'bold' }, 
          color: '#94a3b8' 
        }
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        titleColor: '#ffffff',
        bodyColor: '#38bdf8',
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label: (context) => {
            const val = context.raw;
            return ` ${indicatorConfig.label}: ${formatNumber(val)} ${indicatorConfig.unit}`;
          }
        }
      }
    },
    scales: chartType === 'bar' ? {
      x: {
        ticks: { font: { size: 9, weight: 'bold' }, color: '#94a3b8', maxRotation: 45, minRotation: 45 },
        grid: { display: false }
      },
      y: {
        ticks: { 
          font: { size: 9 }, 
          color: '#94a3b8',
          callback: (val) => formatNumber(val)
        },
        grid: { color: 'rgba(255, 255, 255, 0.05)' }
      }
    } : {}
  };

  return (
    <aside 
      className={`bg-slate-900 text-slate-100 border-r border-slate-800 flex flex-col h-full z-10 shrink-0 shadow-2xl transition-all duration-300 ease-in-out ${
        isOpen ? 'w-full md:w-[360px] opacity-100' : 'w-0 opacity-0 overflow-hidden border-none'
      }`}
    >
      {/* Clean Status Header */}
      <div className="p-2.5 border-b border-slate-800 bg-slate-950 flex items-center justify-between">
        <span className="text-[10px] bg-slate-900 text-sky-400 border border-slate-800 px-2.5 py-1 rounded-lg font-mono font-bold flex items-center gap-1.5">
          <MapPin className="w-3 h-3 text-sky-400" />
          {searchTerm 
            ? `Pencarian: ${filteredFeatures.length} Kelurahan`
            : selectedKecamatan 
              ? `Kecamatan ${selectedKecamatan}` 
              : 'Cakupan: 31 Kelurahan'}
        </span>
      </div>

      {/* Main Drawer Body */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* Search Bar */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input 
            type="text"
            placeholder="Cari Kelurahan (31)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 text-slate-100 pl-8 pr-7 py-1.5 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-sky-500 font-medium"
          />
          {searchTerm && (
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedKelurahan(null);
              }}
              className="absolute right-2.5 top-2 text-slate-400 hover:text-white"
              title="Hapus pencarian"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Square Box Aggregate Metric Cards */}
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-center flex flex-col items-center justify-center min-h-[64px]">
            <p className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">TOTAL PENDUDUK</p>
            <p className="text-sm font-extrabold text-white font-mono mt-0.5">
              {formatNumber(stats.totalPop)}
            </p>
          </div>

          <div className="bg-slate-950 border border-slate-800 p-2.5 rounded-lg text-center flex flex-col items-center justify-center min-h-[64px]">
            {activeIndicator === 'kepadatan_penduduk' && (
              <>
                <p className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">RATA KEPADATAN</p>
                <p className="text-sm font-extrabold text-white font-mono mt-0.5">
                  {formatNumber(stats.avgDensity)} <span className="text-[9px] font-normal text-emerald-400 font-sans">jiwa/km²</span>
                </p>
              </>
            )}

            {activeIndicator === 'jumlah_penduduk' && (
              <>
                <p className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">TOTAL LUAS</p>
                <p className="text-sm font-extrabold text-white font-mono mt-0.5">
                  {stats.totalArea} <span className="text-[9px] font-normal text-sky-400 font-sans">km²</span>
                </p>
              </>
            )}

            {activeIndicator === 'persen_miskin' && (
              <>
                <p className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">RATA KEMISKINAN</p>
                <p className="text-sm font-extrabold text-white font-mono mt-0.5">
                  {stats.avgValue}% <span className="text-[9px] font-normal text-rose-400 font-sans">rerata</span>
                </p>
              </>
            )}

            {activeIndicator === 'ipm' && (
              <>
                <p className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">RATA-RATA IPM</p>
                <p className="text-sm font-extrabold text-white font-mono mt-0.5">
                  {stats.avgValue} <span className="text-[9px] font-normal text-purple-400 font-sans">skor</span>
                </p>
              </>
            )}
          </div>
        </div>

        {/* Square Box Highest & Lowest Rank Highlights */}
        {stats.highest && stats.lowest && (
          <div className="grid grid-cols-2 gap-2">
            <div 
              onClick={() => setSelectedKelurahan(stats.highest)}
              className="bg-emerald-950/40 border border-emerald-500/30 p-2.5 rounded-lg text-center flex flex-col items-center justify-center cursor-pointer hover:border-emerald-500/60 transition-all min-h-[64px]"
            >
              <span className="flex items-center gap-1 text-emerald-400 text-[9px] font-bold uppercase">
                <TrendingUp className="w-2.5 h-2.5" /> TERTINGGI
              </span>
              <p className="font-bold text-[11px] text-white mt-0.5 truncate max-w-full leading-tight">
                {getKelurahanName(stats.highest.properties)}
              </p>
              <p className="text-[10px] font-mono text-emerald-300 font-bold mt-0.5">
                {formatNumber(getFeatureIndicatorValue(stats.highest.properties, activeIndicator))} {indicatorConfig.unit}
              </p>
            </div>

            <div 
              onClick={() => setSelectedKelurahan(stats.lowest)}
              className="bg-rose-950/40 border border-rose-500/30 p-2.5 rounded-lg text-center flex flex-col items-center justify-center cursor-pointer hover:border-rose-500/60 transition-all min-h-[64px]"
            >
              <span className="flex items-center gap-1 text-rose-400 text-[9px] font-bold uppercase">
                <TrendingDown className="w-2.5 h-2.5" /> TERENDAH
              </span>
              <p className="font-bold text-[11px] text-white mt-0.5 truncate max-w-full leading-tight">
                {getKelurahanName(stats.lowest.properties)}
              </p>
              <p className="text-[10px] font-mono text-rose-300 font-bold mt-0.5">
                {formatNumber(getFeatureIndicatorValue(stats.lowest.properties, activeIndicator))} {indicatorConfig.unit}
              </p>
            </div>
          </div>
        )}

        {/* Prominent Grafik Top Kelurahan */}
        <div className="bg-slate-950/70 border border-slate-800 p-3 rounded-lg space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <BarChart3 className="w-3.5 h-3.5 text-sky-400" />
              GRAFIK TOP 10 KELURAHAN ({indicatorConfig.shortLabel.toUpperCase()})
            </h3>
            <div className="flex bg-slate-900 rounded-lg p-0.5 border border-slate-800">
              <button
                onClick={() => setChartType('bar')}
                className={`p-1 rounded text-xs ${chartType === 'bar' ? 'bg-sky-600 text-white font-bold' : 'text-slate-400 hover:text-white'}`}
                title="Grafik Batang (Top 10 Kelurahan)"
              >
                <BarChart3 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setChartType('doughnut')}
                className={`p-1 rounded text-xs ${chartType === 'doughnut' ? 'bg-sky-600 text-white font-bold' : 'text-slate-400 hover:text-white'}`}
                title="Grafik Donat (Top 10 Kelurahan)"
              >
                <PieChart className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="h-64 w-full pt-1">
            {chartType === 'bar' ? (
              <Bar data={chartData} options={chartOptions} />
            ) : (
              <Doughnut data={chartData} options={chartOptions} />
            )}
          </div>
        </div>

        {/* Sorted Kelurahan List */}
        <div className="space-y-1.5">
          <h3 className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
            PERINGKAT WILAYAH ({sortedFeatures.length})
          </h3>

          <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
            {sortedFeatures.map((f, idx) => {
              const p = f.properties;
              const isSelected = selectedKelurahan?.properties.id === p.id;
              const val = getFeatureIndicatorValue(p, activeIndicator);
              return (
                <div
                  key={p.id}
                  onClick={() => setSelectedKelurahan(f)}
                  className={`p-2 rounded-lg border transition-all cursor-pointer flex items-center justify-between ${
                    isSelected 
                      ? 'bg-sky-950 border-sky-500 text-white shadow-sm' 
                      : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded bg-slate-800 text-slate-400 text-[9px] font-mono font-bold flex items-center justify-center shrink-0">
                      #{idx + 1}
                    </span>
                    <div>
                      <p className="font-bold text-xs text-white">
                        {getKelurahanName(p)}
                      </p>
                      <p className="text-[10px] text-slate-400 font-medium">
                        Kec. {getKecamatanName(p)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-mono font-bold text-sky-400">
                      {formatNumber(val)}
                    </span>
                    <span className="text-[9px] text-slate-500 block font-medium">{indicatorConfig.unit}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="p-2 border-t border-slate-800 bg-slate-950 text-[10px] text-slate-500 text-center font-medium">
        BPS Kota Jakarta Utara &copy; 2026
      </div>
    </aside>
  );
}
