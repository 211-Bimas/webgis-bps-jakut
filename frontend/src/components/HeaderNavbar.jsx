import React, { useState } from 'react';
import { INDICATORS, KECAMATAN_LIST } from '../utils/indicators';
import { 
  Layers, 
  Filter, 
  BarChart2, 
  HelpCircle,
  X,
  Database,
  CheckCircle2
} from 'lucide-react';

export default function HeaderNavbar({
  selectedKecamatan,
  setSelectedKecamatan,
  selectedKelurahan,
  setSelectedKelurahan,
  activeIndicator,
  setActiveIndicator,
  sidebarOpen,
  setSidebarOpen,
  geoData
}) {
  const [showDataModal, setShowDataModal] = useState(false);

  return (
    <>
      <header className="bg-slate-900 border-b border-slate-800 text-slate-100 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-xl z-20 shrink-0">
        {/* Modern Header Title */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-sky-500 to-blue-700 flex items-center justify-center shadow-lg shadow-sky-500/20 text-white shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h1 className="font-extrabold text-sm md:text-base tracking-tight text-white uppercase">
              DASHBOARD TEMATIK BPS JAKARTA UTARA
            </h1>
          </div>
        </div>

        {/* Indicator Selector Tabs */}
        <div className="hidden lg:flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 gap-1">
          {Object.values(INDICATORS).map(ind => {
            const key = ind.id || ind.key;
            const active = activeIndicator === key;
            return (
              <button
                key={key}
                onClick={() => setActiveIndicator(key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all flex items-center gap-1.5 ${
                  active 
                    ? 'bg-sky-600 text-white shadow-md shadow-sky-500/20' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <span>{ind.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Kecamatan Dropdown Filter & Actions */}
        <div className="flex items-center gap-2">
          {/* Kecamatan Select */}
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 gap-2 shadow-inner">
            <Filter className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <select
              value={selectedKecamatan || ''}
              onChange={(e) => {
                setSelectedKecamatan(e.target.value);
                setSelectedKelurahan(null);
              }}
              className="bg-transparent text-xs font-bold text-slate-100 focus:outline-none cursor-pointer pr-1"
            >
              <option value="" className="bg-slate-900 text-white">Semua Kecamatan</option>
              {KECAMATAN_LIST.map(kec => (
                <option key={kec} value={kec} className="bg-slate-900 text-white">
                  Kec. {kec}
                </option>
              ))}
            </select>
          </div>

          {/* Reset Button */}
          {(selectedKecamatan || selectedKelurahan) && (
            <button
              onClick={() => {
                setSelectedKecamatan('');
                setSelectedKelurahan(null);
              }}
              className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold px-3 py-1.5 rounded-xl border border-slate-700 transition-all"
            >
              Reset
            </button>
          )}

          {/* Data Source Button */}
          <button
            onClick={() => setShowDataModal(true)}
            className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-3 py-1.5 rounded-xl border border-slate-700 transition-all flex items-center gap-1.5"
          >
            <HelpCircle className="w-4 h-4 text-sky-400" />
            <span className="hidden xl:inline">Sumber Data</span>
          </button>

          {/* Sidebar Toggle Button */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 ${
              sidebarOpen 
                ? 'bg-sky-950 border-sky-600 text-sky-300' 
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            <BarChart2 className="w-4 h-4" />
            <span>{sidebarOpen ? 'Sembunyikan Sidebar' : 'Tampilkan Sidebar'}</span>
          </button>
        </div>
      </header>

      {/* Data Source Modal */}
      {showDataModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 text-slate-100 rounded-2xl border border-slate-800 shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-sky-950 border border-sky-700 text-sky-400 flex items-center justify-center font-bold">
                  <Database className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-white">Sumber Data BPS</h3>
                  <p className="text-xs text-slate-400">Badan Pusat Statistik Kota Jakarta Utara</p>
                </div>
              </div>
              <button 
                onClick={() => setShowDataModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs leading-relaxed text-slate-300">
              <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-xl space-y-1">
                <p className="font-bold text-sky-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-sky-400" />
                  Publikasi Resmi BPS Kota Jakarta Utara
                </p>
                <p className="text-slate-300 text-[11px]">
                  Seluruh data indikator statistik bersumber dari publikasi resmi BPS Kota Jakarta Utara (*Jakarta Utara Dalam Angka*).
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-white uppercase text-[11px] tracking-wider">Metrik Indikator:</h4>
                <ul className="space-y-1.5 pl-2">
                  <li className="flex items-start gap-2">
                    <span className="w-2 h-2 rounded-full bg-sky-400 mt-1.5 shrink-0"></span>
                    <span><strong>Kepadatan Penduduk (jiwa/km²):</strong> Jumlah populasi per km² wilayah kelurahan.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 mt-1.5 shrink-0"></span>
                    <span><strong>Jumlah Penduduk:</strong> Total jiwa per kelurahan.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-400 mt-1.5 shrink-0"></span>
                    <span><strong>Tingkat Kemiskinan (%):</strong> Persentase penduduk di bawah Garis Kemiskinan BPS.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="w-2 h-2 rounded-full bg-purple-400 mt-1.5 shrink-0"></span>
                    <span><strong>Indeks Pembangunan Manusia (IPM):</strong> Indikator kualitas hidup BPS.</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="pt-2 text-right">
              <button
                onClick={() => setShowDataModal(false)}
                className="bg-sky-600 hover:bg-sky-500 text-white font-bold px-4 py-2 rounded-xl text-xs transition-colors shadow-lg shadow-sky-600/20"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
