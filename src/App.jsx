// File: EkoEnergyDashboard.jsx
// Production-ready dashboard – map loads via CDN, works everywhere.
// Header has solar farm background pattern and enhanced text contrast.

import React, { useState, useEffect, useRef, memo } from 'react';
import {
  Battery, CheckCircle2, FileCheck2, AlertTriangle,
  Users, Heart, Leaf, Calendar, MapPin, Award, TrendingUp,
  Cpu, Stethoscope, PanelTop, Hospital, Globe, PlugZap, UserRound,
  CircleDot
} from 'lucide-react';

// ---------- PALETTE ----------
const EMERALD = '#10B981';
const EMERALD_DARK = '#047857';
const AMBER = '#F59E0B';
const SKY = '#3B82F6';

// ---------- DATA ----------
const facilities = [
  { name: 'Open Bible Clinic', county: 'Rivercess', kWp: 5.9, kWh: 10.6, status: 'LIVE', oic: 'Martha M. Faah', serial: '…270417' },
  { name: 'Fen River Clinic', county: 'Rivercess', kWp: 5.9, kWh: 10.6, status: 'LIVE', oic: 'Lorpu Gayflor', serial: '…241808' },
  { name: 'Ceegbah Town HC', county: 'Grand Bassa', kWp: 5.9, kWh: 10.6, status: 'LIVE', oic: 'Mercy Gould', serial: '…270014' },
];

const qaMetrics = [
  { name: 'Quality Checks', label: '100+ executed', inverse: false },
  { name: 'NCN Resolution', label: '2 of 2 closed', inverse: false },
  { name: 'Cold Tests Passed', label: '3 of 3 sites', inverse: false },
  { name: 'Hot Tests Passed', label: '3 of 3 sites', inverse: false },
  { name: 'Training Completed', label: '3 of 3 sites', inverse: false },
  { name: 'Safety Incidents', label: 'Zero', inverse: true },
];

const timeline = [
  { date: '15 Apr', phase: 'P1', event: 'MLIF pre-dispatch inspection', critical: false },
  { date: '18 Apr', phase: 'P1', event: 'Site assessments + install begins (OBC, Ceegbah)', critical: false },
  { date: '22 Apr', phase: 'P1', event: 'NCN-EKO-02 raised — Fen River hazards', critical: true },
  { date: '23 Apr', phase: 'P1', event: 'NCN-EKO-01 raised — cracked panel', critical: true },
  { date: '24 Apr', phase: 'P1', event: 'Phase 1 FTR submitted', critical: false },
  { date: '07 May', phase: 'P2', event: 'NCN-01 replacement panel installed', critical: false },
  { date: '08 May', phase: 'P2', event: 'OBC commissioned + handed over', milestone: true },
  { date: '09 May', phase: 'P2', event: 'Fen River pro-bono rewire (first-fix)', critical: true },
  { date: '10 May', phase: 'P2', event: 'FRC commissioned + handed over · NCN-02 CLOSED', milestone: true },
  { date: '11 May', phase: 'P2', event: 'Ceegbah Town HC commissioned + handed over', milestone: true },
];

const impactStats = [
  { icon: UserRound, label: 'Catchment population served', value: '10,000+' },
  { icon: Users, label: 'Female OICs empowered', value: '3 of 3' },
  { icon: Hospital, label: '24/7 Maternal & Emergency Care', value: '3 of 3' },
  { icon: Stethoscope, label: 'Health staff trained (basic O&M)', value: '8' },
  { icon: Leaf, label: 'Annual CO₂ offset (est.)', value: '16.1 t' },
  { icon: PlugZap, label: 'Daily clean energy yield', value: '55–75 kWh' },
];

const hardware = [
  { brand: 'Jinko', model: 'N-type Bifacial 590W', icon: PanelTop, count: 30, color: EMERALD, description: '30 panels deployed · 590W each' },
  { brand: 'Weco', model: '5k3 XP', icon: Battery, count: 6, color: AMBER, description: '5.37 kWh · 46.5–58.4 Vdc · 7,000+ cycles (80% DoD) · 10-year warranty' },
  { brand: 'Solis', model: 'S6-EH1P6K-L-PLUS', icon: Cpu, count: 3, color: SKY, description: '6 kW hybrid inverter · 2 MPPT (21A) · IP66 · Low voltage (40–60V)' }
];

const advisories = [
  { id: 'ADV-EKO-01', site: 'Ceegbah Town HC', issue: 'Missing ceiling above inverter/battery room (heat risk)', resolution: 'Ceiling tile installed before Phase 2 start', closedDate: '6 May 2026' },
  { id: 'ADV-EKO-02', site: 'Fen River Clinic', issue: 'West-side trees casting afternoon shade on PV array', resolution: 'Trees trimmed before Phase 2 start', closedDate: '6 May 2026' },
];

// ---------- MAP COMPONENT (CDN loader + OSM tiles + inline SVG markers) ----------
const LiberiaMap = memo(function LiberiaMap() {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const [mapError, setMapError] = useState(false);

  useEffect(() => {
    const loadLeaflet = () => {
      if (window.L) {
        initMap();
        return;
      }

      if (!document.getElementById('leaflet-css')) {
        const link = document.createElement('link');
        link.id = 'leaflet-css';
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
      }

      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.async = true;
      script.onload = () => initMap();
      script.onerror = () => setMapError(true);
      document.body.appendChild(script);
    };

    const initMap = () => {
      const L = window.L;
      if (!mapRef.current || mapInstanceRef.current) return;

      try {
        const map = L.map(mapRef.current).setView([6.2, -9.6], 7.5);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 12
        }).addTo(map);

        L.control.scale({ imperial: false, metric: true }).addTo(map);

        const labelStyle = 'color:#2e7d32; font-weight:bold; font-size:14px; text-shadow:1px 1px 0 white;';
        L.marker([5.92, -9.92], { icon: L.divIcon({ html: `<div style="${labelStyle}">Grand Bassa</div>`, className: 'label' }) }).addTo(map);
        L.marker([5.68, -9.48], { icon: L.divIcon({ html: `<div style="${labelStyle}">Rivercess</div>`, className: 'label' }) }).addTo(map);

        const createPin = (color) => L.divIcon({
          html: `<svg width="25" height="41" viewBox="0 0 25 41">
            <path d="M12.5 0C5.6 0 0 5.6 0 12.5c0 7.5 12.5 28.5 12.5 28.5S25 20 25 12.5C25 5.6 19.4 0 12.5 0z" fill="${color}" stroke="white" stroke-width="1.5"/>
            <circle cx="12.5" cy="12.5" r="4" fill="white"/>
          </svg>`,
          className: 'custom-pin',
          iconSize: [25, 41],
          iconAnchor: [12, 41],
          popupAnchor: [0, -34],
        });

        const clinics = [
          { name: "Open Bible Clinic", lat: 5.5202, lon: -9.6184, county: "Rivercess", system: "5.9 kWp", battery: "10.6 kWh", inverter: "Solis 6KW (SN 1031730256270417)", date: "8 May 2026", oic: "Martha M. Faah", color: "#FF4444" },
          { name: "Fen River Clinic", lat: 5.6041, lon: -9.6312, county: "Rivercess", system: "5.9 kWp", battery: "10.6 kWh", inverter: "Solis 6KW (SN 1031730248241808)", date: "10 May 2026", oic: "Lorpu Gayflor", color: "#3388FF" },
          { name: "Ceegbah Town HC", lat: 5.7609, lon: -9.7191, county: "Grand Bassa", system: "5.9 kWp", battery: "10.6 kWh", inverter: "Solis 6KW (SN 1031730256270014)", date: "11 May 2026", oic: "Mercy Gould", color: "#33CC33" }
        ];

        clinics.forEach(c => {
          const icon = createPin(c.color);
          const tooltipHtml = `<div style="min-width:220px;">
            <b>🏥 ${c.name}</b><br>📍 ${c.county}<br>👤 OIC: ${c.oic}<br>☀️ ${c.system}<br>🔋 ${c.battery}<br>⚡ ${c.inverter}<br>📅 Commissioned: ${c.date}
          </div>`;
          L.marker([c.lat, c.lon], { icon })
            .addTo(map)
            .bindTooltip(tooltipHtml, { sticky: true, direction: 'top' })
            .bindPopup(tooltipHtml);
        });

        mapInstanceRef.current = map;
        setTimeout(() => map.invalidateSize(), 100);
      } catch (err) {
        console.error("Map initialization error:", err);
        setMapError(true);
      }
    };

    loadLeaflet();

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  if (mapError) {
    return (
      <div className="bg-red-50 rounded-2xl p-4 border border-red-200">
        <p className="text-red-700 font-semibold">⚠️ Map could not be loaded</p>
        <p className="text-sm text-slate-600 mt-2">Clinic locations (GPS coordinates):</p>
        <ul className="text-xs text-slate-600 mt-1 space-y-1">
          <li>• Open Bible Clinic: 5.5202, -9.6184</li>
          <li>• Fen River Clinic: 5.6041, -9.6312</li>
          <li>• Ceegbah Town HC: 5.7609, -9.7191</li>
        </ul>
        <p className="text-xs text-slate-500 mt-3">Interactive map requires internet access. The dashboard remains fully functional.</p>
      </div>
    );
  }

  return <div ref={mapRef} style={{ height: '550px', width: '100%', borderRadius: '24px', border: '1px solid #e2e8f0', background: '#f8fafc' }} />;
});

// ---------- MAIN DASHBOARD ----------
export default function EkoEnergyDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const tabs = ['overview', 'quality', 'impact', 'timeline', 'geographic'];

  const handleKeyDown = (e, index) => {
    if (e.key === 'ArrowLeft') setActiveTab(tabs[(index - 1 + tabs.length) % tabs.length]);
    if (e.key === 'ArrowRight') setActiveTab(tabs[(index + 1) % tabs.length]);
  };

  return (
    <div className="min-h-screen p-4 md:p-6" style={{ background: '#F5F0EB' }}>
      <div className="max-w-7xl mx-auto space-y-6">

        {/* HEADER – with solar farm background and enhanced text contrast */}
        <header className="relative rounded-3xl shadow-lg overflow-hidden">
          {/* Gradient background with solar farm pattern overlay */}
          <div 
            className="absolute inset-0"
            style={{ 
              background: 'linear-gradient(135deg, #FFD966 0%, #10B981 100%)'
            }}
          />
          {/* Solar farm pattern (repeating SVG of solar panels) */}
          <div 
            className="absolute inset-0 opacity-15 pointer-events-none"
            style={{ 
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect x='5' y='5' width='30' height='25' fill='none' stroke='white' stroke-width='1' stroke-opacity='0.5'/%3E%3Cline x1='20' y1='5' x2='20' y2='30' stroke='white' stroke-width='0.8' stroke-opacity='0.5'/%3E%3Cline x1='5' y1='17' x2='35' y2='17' stroke='white' stroke-width='0.8' stroke-opacity='0.5'/%3E%3C/svg%3E")`,
              backgroundRepeat: 'repeat',
              backgroundSize: '40px 40px'
            }}
          />
          {/* Dark overlay behind text for better readability */}
          <div className="absolute inset-0 bg-black/10 pointer-events-none" />
          
          <div className="relative z-10 flex flex-col md:flex-row items-start justify-between gap-4 p-6">
            <div className="drop-shadow-lg">
              <div className="flex items-center gap-2 text-sm text-white font-medium mb-1 opacity-95">
                <MapPin size={14} /> Grand Bassa & Rivercess Counties · Liberia
              </div>
              <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-white drop-shadow-xl">
                Executive Dashboard
              </h1>
              <p className="text-white/90 mt-1 text-base drop-shadow-md">
                Concern Worldwide Liberia · Solar PV Electrification of Rural Health Facilities
              </p>
            </div>
            <div className="bg-white/25 backdrop-blur-md rounded-2xl px-5 py-3 flex items-center gap-3 shadow-lg border border-white/40">
              <div className="relative">
                <CircleDot size={28} className="text-white drop-shadow" />
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-300 rounded-full animate-ping"></span>
              </div>
              <div>
                <p className="text-white font-bold text-sm drop-shadow">3 SYSTEMS LIVE</p>
                <p className="text-white/80 text-xs">All facilities operational</p>
              </div>
            </div>
          </div>
        </header>

        {/* TABS */}
        <nav className="flex flex-wrap gap-1 bg-white/60 backdrop-blur-sm rounded-2xl p-1 shadow-sm border border-slate-100" role="tablist">
          {tabs.map((tab, idx) => (
            <button key={tab} role="tab" aria-selected={activeTab === tab} onClick={() => setActiveTab(tab)} onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`px-4 py-2 text-sm font-medium capitalize rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                activeTab === tab ? 'bg-white text-emerald-700 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-800 hover:bg-white/50'
              }`}>
              {tab === 'geographic' ? <span className="flex items-center gap-1"><Globe size={14}/> Geographic</span> : tab}
            </button>
          ))}
        </nav>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <StatCard icon={PanelTop} title="Generation" value="17.11 kWp" subtitle="Jinko N-type Bifacial · 30 panels" gradient="from-emerald-400 to-emerald-700" />
              <StatCard icon={Battery} title="Storage" value="31.8 kWh" subtitle="Weco 5k3 XP · 5.37 kWh per unit" gradient="from-amber-400 to-orange-600" />
              <StatCard icon={Cpu} title="Inverter" value="6 kW" subtitle="Solis S6-EH1P6K-L-PLUS · Hybrid · 2 MPPT" gradient="from-sky-500 to-indigo-700" />
              <StatCard icon={CheckCircle2} title="Delivery Status" value="100%" subtitle="Commissioned · Handed Over · LIVE" gradient="from-slate-600 to-slate-800" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-emerald-100 flex items-center gap-4">
                <Hospital size={48} className="text-emerald-600" />
                <div><p className="text-2xl font-bold text-emerald-800">3 Health Facilities</p><p className="text-sm text-slate-500">Fully electrified · 24/7 reliable power</p><p className="text-xs text-slate-400 mt-1">Open Bible Clinic · Fen River Clinic · Ceegbah Town HC</p></div>
              </div>
              <div className="bg-gradient-to-r from-rose-50 to-white rounded-2xl p-6 shadow-sm border border-rose-100 flex items-center gap-4">
                <div className="relative"><UserRound size={48} className="text-rose-500"/><Heart size={18} className="text-rose-400 absolute -bottom-1 -right-1 fill-rose-500"/></div>
                <div><p className="text-xl font-bold text-rose-800">Deliveries not in the dark</p><p className="text-xs text-slate-500">Before: small hand-held We-Care Solar lamps</p><p className="text-xs text-emerald-600 font-medium">Now: 24/7 safe delivery care</p></div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <h2 className="text-xl font-semibold mb-5 text-slate-800 flex items-center gap-2"><TrendingUp size={20} className="text-emerald-600"/> The Power Shift</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {facilities.map(f => (
                  <div key={f.name} className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                    <div className="bg-slate-800 text-slate-300 p-3"><p className="text-xs uppercase">Before</p><p className="text-sm">Small hand-held We-Care Solar lamps · intermittent power</p></div>
                    <div className="bg-emerald-50 p-4">
                      <div className="flex justify-between"><p className="text-xs uppercase text-emerald-700">After</p><div className="flex items-center gap-1 bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full"><span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></span>LIVE</div></div>
                      <p className="font-bold text-slate-800 mt-1">{f.name}</p><p className="text-xs text-slate-500 mb-2">{f.county} County · OIC: {f.oic}</p>
                      <div className="flex gap-2 text-xs"><span className="px-2 py-1 bg-white rounded border border-emerald-200 font-semibold text-emerald-700">{f.kWp} kWp</span><span className="px-2 py-1 bg-white rounded border border-emerald-200 font-semibold text-emerald-700">{f.kWh} kWh</span><span className="px-2 py-1 bg-emerald-600 text-white rounded font-semibold">{f.status}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <h2 className="text-xl font-semibold mb-5 text-slate-800 flex items-center gap-2"><Cpu size={20} className="text-emerald-600"/> Hardware Stack</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {hardware.map(h => (
                  <div key={h.brand} className="flex flex-col p-5 border border-slate-100 rounded-xl bg-white hover:shadow-md transition">
                    <div className="flex items-center gap-3 mb-3"><div className="p-2 rounded-full" style={{ backgroundColor: h.color + '20' }}><h.icon size={28} style={{ color: h.color }}/></div><p className="font-bold text-lg text-slate-800">{h.brand}</p></div>
                    <p className="text-sm font-semibold text-slate-700">{h.model}</p><p className="text-xs text-slate-500 mt-1">{h.description}</p><p className="text-xs text-slate-500 mt-2">{h.count} units deployed</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* QUALITY TAB */}
        {activeTab === 'quality' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <h2 className="text-xl font-semibold mb-1 text-slate-800">Quality Assurance & Safety Rigor</h2>
              <p className="text-sm text-slate-400 mb-6">Every metric closed at target. Zero compromises on record.</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {qaMetrics.map(m => (
                  <div key={m.name} className="p-4 rounded-xl border border-slate-100 bg-slate-50/30">
                    <p className="text-xs text-slate-400 uppercase mb-2">{m.name}</p>
                    <p className="text-2xl font-bold" style={{ color: m.inverse ? EMERALD : EMERALD_DARK }}>{m.label}</p>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3"><div className={`h-1.5 rounded-full bg-emerald-500 ${m.inverse ? 'w-0' : 'w-full'}`}></div></div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <h2 className="text-xl font-semibold mb-4 text-slate-800 flex items-center gap-2"><FileCheck2 size={20} className="text-emerald-600"/> Non-Conformance Register — Both Closed</h2>
              <div className="space-y-3">
                <NCNCard id="NCN-EKO-01" site="Ceegbah Town HC" issue="Cracked Jinko panel detected pre-mount" resolution="Full replacement panel installed 7 May 2026" />
                <NCNCard id="NCN-EKO-02" site="Fen River Clinic" issue="7 pre-existing electrical hazards · active circuit fault" resolution="Full pro-bono IEC 60364 rewire by contractor — exceeded scope" flagship />
              </div>
            </div>
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
              <h2 className="text-xl font-semibold mb-4 text-slate-800 flex items-center gap-2"><AlertTriangle size={20} className="text-amber-500"/> Advisories — All Closed (2/2)</h2>
              <div className="space-y-3">
                {advisories.map(adv => (
                  <div key={adv.id} className="p-4 rounded-xl border border-slate-100 bg-blue-50/30">
                    <div className="flex justify-between flex-wrap gap-2">
                      <div><div className="flex items-center gap-2 mb-1"><span className="font-mono text-xs font-bold px-2 py-1 bg-slate-700 text-white rounded">{adv.id}</span><span className="text-sm font-semibold text-slate-700">{adv.site}</span></div><p className="text-sm text-slate-600"><strong>Issue:</strong> {adv.issue}</p><p className="text-sm text-emerald-700 mt-1"><strong>Resolution:</strong> {adv.resolution} (closed {adv.closedDate})</p></div>
                      <span className="flex items-center gap-1 px-3 py-1 bg-emerald-600 text-white text-xs font-bold rounded-full"><CheckCircle2 size={12} /> CLOSED</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* IMPACT TAB */}
        {activeTab === 'impact' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <h2 className="text-xl font-semibold mb-1 text-slate-800 flex items-center gap-2"><Heart size={20} className="text-emerald-600"/> Human Impact</h2>
            <p className="text-sm text-slate-400 mb-6">The numbers behind the deliveries that will not happen in the dark.</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
              {impactStats.map(s => (
                <div key={s.label} className="p-5 rounded-xl border border-slate-100 bg-white hover:border-emerald-200 shadow-sm">
                  <s.icon size={28} style={{ color: EMERALD_DARK }} />
                  <p className="text-3xl font-bold mt-3 text-slate-800">{s.value}</p>
                  <p className="text-xs text-slate-400 mt-1">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TIMELINE TAB */}
        {activeTab === 'timeline' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <h2 className="text-xl font-semibold mb-3 text-slate-800 flex items-center gap-2"><Calendar size={20} className="text-emerald-600"/> Project Timeline · 15 April – 11 May 2026</h2>
            <div className="text-xs text-slate-500 mb-5 space-y-1">
              <div><span className="inline-block w-2.5 h-2.5 rounded-full bg-slate-400 mr-2"></span> <strong>Phase 1:</strong> Material Loading Inspection, Assessment, Panels, Batteries & Electrical Installation</div>
              <div><span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 mr-2"></span> <strong>Phase 2:</strong> Inverter installation, commissioning, training, handover</div>
            </div>
            <div className="relative pl-6 border-l-2 border-slate-200 space-y-5">
              {timeline.map((t, i) => (
                <div key={i} className="relative">
                  <div className={`absolute -left-[31px] w-4 h-4 rounded-full border-2 border-white ${t.milestone ? 'bg-emerald-500 ring-4 ring-emerald-100' : t.critical ? 'bg-amber-500' : 'bg-slate-400'}`}></div>
                  <div className="flex items-start gap-3">
                    <span className={`text-xs font-mono font-bold px-2 py-1 rounded ${t.phase === 'P1' ? 'bg-slate-100 text-slate-600' : 'bg-emerald-50 text-emerald-700'}`}>{t.phase} · {t.date}</span>
                    <p className={`text-sm ${t.milestone ? 'font-semibold text-emerald-700' : 'text-slate-600'}`}>{t.event}{t.milestone && <Award size={14} className="inline ml-1 text-emerald-500"/>}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* GEOGRAPHIC TAB */}
        {activeTab === 'geographic' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <div className="flex items-center gap-2 mb-4"><Globe size={24} style={{ color: EMERALD }} /><h2 className="text-xl font-semibold text-slate-800">Geographic Impact – Grand Bassa & Rivercess</h2></div>
            <p className="text-sm text-slate-500 mb-3"><strong>Hover over any marker</strong> to see full system details (kWp, battery, inverter SN, commissioning date, OIC name).</p>
            <LiberiaMap />
            <div className="mt-4 flex flex-wrap gap-5 text-xs text-slate-500">
              <span><span className="inline-block w-3 h-3 rounded-full bg-red-500 mr-1"></span> Open Bible Clinic</span>
              <span><span className="inline-block w-3 h-3 rounded-full bg-blue-500 mr-1"></span> Fen River Clinic</span>
              <span><span className="inline-block w-3 h-3 rounded-full bg-green-600 mr-1"></span> Ceegbah Town HC</span>
              <span><span className="inline-block w-3 h-3 bg-transparent border border-green-700 mr-1"></span> Priority counties (green labels)</span>
            </div>
          </div>
        )}

        <footer className="text-center text-xs text-slate-400 pt-6 border-t border-slate-100">
          Emmanuel Gbafore, MSc — Independent Technical Supervisor · FTR-EKO-2026-001
        </footer>
      </div>
    </div>
  );
}

// ---------- HELPER COMPONENTS ----------
function StatCard({ icon: Icon, title, value, subtitle, gradient }) {
  return (
    <div className={`rounded-2xl p-5 text-white shadow-md bg-gradient-to-br ${gradient}`}>
      <div className="flex justify-between items-start"><Icon size={28} className="opacity-80" /><span className="text-xs uppercase tracking-wider opacity-75">{title}</span></div>
      <p className="text-3xl font-bold mt-3">{value}</p>
      <p className="text-sm opacity-90 mt-1">{subtitle}</p>
    </div>
  );
}

function NCNCard({ id, site, issue, resolution, flagship }) {
  return (
    <div className={`p-4 rounded-xl border ${flagship ? 'border-emerald-300 bg-emerald-50/50' : 'border-slate-100 bg-white'}`}>
      <div className="flex items-start justify-between flex-wrap gap-2">
        <div>
          <div className="flex items-center gap-2 mb-1"><span className="font-mono text-xs font-bold px-2 py-1 bg-slate-800 text-white rounded">{id}</span><span className="text-sm font-semibold text-slate-700">{site}</span>{flagship && <span className="text-xs px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full">★ FLAGSHIP</span>}</div>
          <p className="text-sm text-slate-600"><strong>Issue:</strong> {issue}</p>
          <p className="text-sm text-emerald-700 mt-1"><strong>Resolution:</strong> {resolution}</p>
        </div>
        <span className="flex items-center gap-1 px-3 py-1 bg-emerald-600 text-white text-xs font-bold rounded-full"><CheckCircle2 size={12} /> CLOSED</span>
      </div>
    </div>
  );
}