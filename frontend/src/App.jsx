import React, { useState } from 'react';
import HeaderNavbar from './components/HeaderNavbar';
import MapGIS from './components/MapGIS';
import SidebarStats from './components/SidebarStats';
import geoDataStatic from './assets/jakut_kelurahan.json';

function App() {
  const [geoData] = useState(geoDataStatic);
  const [selectedKecamatan, setSelectedKecamatan] = useState('');
  const [selectedKelurahan, setSelectedKelurahan] = useState(null);
  const [activeIndicator, setActiveIndicator] = useState('kepadatan_penduduk');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-950 font-sans text-slate-100 select-none">
      {/* Top Header Navbar */}
      <HeaderNavbar 
        selectedKecamatan={selectedKecamatan}
        setSelectedKecamatan={setSelectedKecamatan}
        selectedKelurahan={selectedKelurahan}
        setSelectedKelurahan={setSelectedKelurahan}
        activeIndicator={activeIndicator}
        setActiveIndicator={setActiveIndicator}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        geoData={geoData}
      />

      {/* Main Content Area */}
      <div className="flex flex-1 w-full h-full overflow-hidden relative">
        {/* Analytics Sidebar */}
        <SidebarStats 
          geoData={geoData}
          selectedKecamatan={selectedKecamatan}
          setSelectedKecamatan={setSelectedKecamatan}
          selectedKelurahan={selectedKelurahan}
          setSelectedKelurahan={setSelectedKelurahan}
          activeIndicator={activeIndicator}
          setActiveIndicator={setActiveIndicator}
          isOpen={sidebarOpen}
          setIsOpen={setSidebarOpen}
        />

        {/* Interactive Map Area (Fills 100% remaining space) */}
        <div className="flex-1 relative w-full h-full bg-slate-900 min-w-0">
          <MapGIS 
            geoData={geoData}
            selectedKecamatan={selectedKecamatan}
            setSelectedKecamatan={setSelectedKecamatan}
            selectedKelurahan={selectedKelurahan}
            setSelectedKelurahan={setSelectedKelurahan}
            activeIndicator={activeIndicator}
            sidebarOpen={sidebarOpen}
          />
        </div>
      </div>
    </div>
  );
}

export default App;