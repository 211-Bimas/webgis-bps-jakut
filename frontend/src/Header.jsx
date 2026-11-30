import React from 'react';
import { INDICATORS, KECAMATAN_LIST } from './utils/indicators';
import { 
  MapPin, 
  RotateCcw, 
  Database, 
  PanelLeftClose, 
  PanelLeftOpen, 
  Layers
} from 'lucide-react';

export default function Header({ 
  activeIndicator, 
  setActiveIndicator, 
  selectedKecamatan, 
  setSelectedKecamatan,
  onReset,
  sidebarOpen,
  setSidebarOpen
}) {
  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 px-4 py-2.5 flex flex-wrap items-center justify-between shadow-md z-20 shrink-0">
      {/* Brand Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
          title={sidebarOpen ? "Sembunyikan Sidebar" : "Tampilkan Sidebar"}
        >
          {sidebarOpen ? <PanelLeftClose className="w-5 h-5" /> : <PanelLeftOpen className="w-5 h-5" />}
        </button>

        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center justify-center text-white shadow-sm font-bold">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-extrabold text-sm md:text-base tracking-tight text-white leading-none">
              PORTAL WEBGIS BPS JAKARTA UTARA
            </h1>
            <p className="text-[10px] text-slate-400 font-medium mt-0.5">
              Badan Pusat Statistik Kota Jakarta Utara
            </p>
          </div>
        </div>
      </div>

      {/* Indicator Selection Buttons */}
      <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
        {Object.values(INDICATORS).map(ind => (
          <button
            key={ind.id}
            onClick={() => setActiveIndicator(ind.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeIndicator === ind.id 
                ? 'bg-sky-600 text-white shadow-sm' 
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            {ind.shortLabel}
          </button>
        ))}
      </div>

      {/* Kecamatan Dropdown & Actions */}
      <div className="flex items-center gap-2">
        {/* Kecamatan Select */}
        <div className="relative">
          <select
            value={selectedKecamatan || ''}
            onChange={(e) => setSelectedKecamatan(e.target.value || null)}
            className="bg-slate-950 border border-slate-800 text-slate-100 text-xs font-bold rounded-lg pl-3 pr-8 py-1.5 focus:outline-none focus:ring-1 focus:ring-sky-500 cursor-pointer appearance-none"
          >
            <option value="">Semua Kecamatan</option>
            {KECAMATAN_LIST.map(kec => (
              <option key={kec} value={kec}>Kec. {kec}</option>
            ))}
          </select>
          <MapPin className="w-3.5 h-3.5 text-sky-400 absolute right-2.5 top-2 pointer-events-none" />
        </div>

        {/* Reset Button */}
        <button
          onClick={onReset}
          className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors border border-slate-700"
          title="Reset Tampilan Peta"
        >
          <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
          <span>Reset</span>
        </button>

        {/* Data Source Button */}
        <a
          href="https://jakartautarakota.bps.go.id"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden lg:flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border border-slate-700"
        >
          <Database className="w-3.5 h-3.5 text-slate-400" />
          <span>Sumber Data</span>
        </a>
      </div>
    </header>
  );
}
