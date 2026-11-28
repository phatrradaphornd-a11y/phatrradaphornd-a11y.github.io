---
title: "Kanchanaburi Dolomite Resource & Industrial Potential Evaluator"
excerpt: "Kanchanaburi Dolomite Evaluator is an interactive economic geology web application designed to evaluate the potential of dolomite and limestone deposits in Kanchanaburi Province.<br/><img src='/images/Screenshot 2026-11-29 035123.png'>"
collection: portfolio
order: 7
---

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Kanchanaburi Dolomite Resource & Industrial Potential Evaluator</title>
  <!-- Tailwind CSS -->
  <script src="https://cdn.tailwindcss.com"></script>
  <!-- Leaflet CSS & JS -->
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <!-- React 18 & Babel -->
  <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  <!-- Lucide Icons -->
  <script src="https://unpkg.com/lucide@latest"></script>
</head>
<body class="bg-slate-900 text-slate-100 antialiased">
  <div id="root"></div>

  <script type="text/babel">
    const { useState, useMemo, useEffect, useRef } = React;

    // Helper Icon Component using Lucide CDN
    const Icon = ({ name, className = "w-4 h-4" }) => {
      const spanRef = useRef(null);
      useEffect(() => {
        if (spanRef.current && window.lucide) {
          spanRef.current.innerHTML = `<i data-lucide="${name}" class="${className}"></i>`;
          window.lucide.createIcons({ root: spanRef.current });
        }
      }, [name, className]);
      return <span ref={spanRef} className="inline-flex items-center justify-center shrink-0" />;
    };

    const DISTRICT_BOUNDS = [
      { name: "Sai Yok", coords: [[14.35, 98.85], [14.35, 99.30], [14.00, 99.30], [14.00, 98.85]], color: "#6366f1" },
      { name: "Mueang Kanchanaburi", coords: [[14.15, 99.30], [14.15, 99.75], [13.85, 99.75], [13.85, 99.30]], color: "#8b5cf6" },
      { name: "Si Sawat", coords: [[14.80, 98.80], [14.80, 99.35], [14.35, 99.35], [14.35, 98.80]], color: "#ec4899" },
      { name: "Thong Pha Phum", coords: [[14.95, 98.35], [14.95, 98.85], [14.45, 98.85], [14.45, 98.35]], color: "#14b8a6" }
    ];

    const GEOLOGIC_FORMATIONS = [
      { code: "Ots", name: "Thung Song Group", age: "Ordovician", rockType: "Argillaceous Limestone & Fine-Crystalline Dolomitic Limestone", color: "#3b82f6", coords: [[14.10, 99.00], [14.45, 99.15], [14.75, 98.90], [14.65, 98.70], [14.20, 98.80]] },
      { code: "Pr", name: "Ratburi Group", age: "Permian", rockType: "Massive Crystalline Limestone & High-Purity Dolomite", color: "#10b981", coords: [[13.95, 99.35], [14.25, 99.55], [14.50, 99.25], [14.30, 99.05], [14.00, 99.20]] },
      { code: "CPk", name: "Kaeng Krachan Group", age: "Carboniferous-Permian", rockType: "Siliciclastic Shale, Sandstone & Minor Impure Carbonate Lenses", color: "#f59e0b", coords: [[14.40, 98.50], [14.85, 98.75], [14.80, 98.55], [14.50, 98.40]] }
    ];

    const DMR_POTENTIAL_ZONES = [
      { id: "KAN-DOL-01", district: "Sai Yok", formation: "Thung Song Group (Ots)", potLevel: "High Potential", areaSqKm: 42.5, areaRai: 26562.5, center: [14.18, 99.05], coords: [[14.10, 98.95], [14.28, 99.15], [14.20, 99.22], [14.05, 99.02]] },
      { id: "KAN-DOL-02", district: "Mueang Kanchanaburi", formation: "Ratburi Group (Pr)", potLevel: "High Potential", areaSqKm: 35.8, areaRai: 22375.0, center: [14.08, 99.42], coords: [[14.00, 99.30], [14.18, 99.50], [14.12, 99.58], [13.96, 99.38]] },
      { id: "KAN-DOL-03", district: "Si Sawat / Thong Pha Phum", formation: "Thung Song Group (Ots)", potLevel: "Moderate to High", areaSqKm: 58.2, areaRai: 36375.0, center: [14.62, 98.88], coords: [[14.50, 98.75], [14.75, 99.00], [14.68, 99.08], [14.45, 98.82]] }
    ];

    const INITIAL_SAMPLES = [
      { id: "KAN-26-001", district: "Sai Yok", formation: "Thung Song Group", lat: 14.15, lng: 99.02, easting: 502150, northing: 1564300, cao: 30.80, mgo: 20.95, sio2: 0.45, fe2o3: 0.12, al2o3: 0.25, loi: 47.43 },
      { id: "KAN-26-002", district: "Sai Yok", formation: "Thung Song Group", lat: 14.22, lng: 99.12, easting: 512900, northing: 1572050, cao: 30.50, mgo: 20.40, sio2: 0.85, fe2o3: 0.35, al2o3: 0.40, loi: 47.50 },
      { id: "KAN-26-003", district: "Sai Yok", formation: "Thung Song Group", lat: 14.19, lng: 99.08, easting: 508600, northing: 1568700, cao: 31.10, mgo: 21.20, sio2: 0.30, fe2o3: 0.08, al2o3: 0.15, loi: 47.17 },
      { id: "KAN-26-004", district: "Sai Yok", formation: "Thung Song Group", lat: 14.11, lng: 98.98, easting: 497800, northing: 1559800, cao: 29.80, mgo: 18.50, sio2: 2.80, fe2o3: 0.85, al2o3: 0.90, loi: 47.15 },
      { id: "KAN-26-005", district: "Sai Yok", formation: "Thung Song Group", lat: 14.25, lng: 99.18, easting: 519400, northing: 1575300, cao: 30.40, mgo: 20.10, sio2: 0.70, fe2o3: 0.28, al2o3: 0.35, loi: 48.17 },
      { id: "KAN-26-006", district: "Sai Yok", formation: "Thung Song Group", lat: 14.17, lng: 99.04, easting: 504300, northing: 1566500, cao: 31.25, mgo: 21.45, sio2: 0.25, fe2o3: 0.09, al2o3: 0.18, loi: 46.78 },
      { id: "KAN-26-007", district: "Mueang Kanchanaburi", formation: "Ratburi Group", lat: 14.05, lng: 99.38, easting: 541000, northing: 1553200, cao: 30.90, mgo: 21.10, sio2: 0.35, fe2o3: 0.10, al2o3: 0.20, loi: 47.35 },
      { id: "KAN-26-008", district: "Mueang Kanchanaburi", formation: "Ratburi Group", lat: 14.12, lng: 99.48, easting: 551800, northing: 1560900, cao: 30.20, mgo: 19.80, sio2: 1.20, fe2o3: 0.42, al2o3: 0.65, loi: 47.73 },
      { id: "KAN-26-009", district: "Mueang Kanchanaburi", formation: "Ratburi Group", lat: 14.02, lng: 99.35, easting: 537750, northing: 1549900, cao: 31.30, mgo: 21.35, sio2: 0.28, fe2o3: 0.07, al2o3: 0.12, loi: 46.88 },
      { id: "KAN-26-010", district: "Mueang Kanchanaburi", formation: "Ratburi Group", lat: 14.15, lng: 99.52, easting: 556100, northing: 1564200, cao: 29.50, mgo: 17.80, sio2: 3.50, fe2o3: 1.10, al2o3: 1.20, loi: 46.90 },
      { id: "KAN-26-011", district: "Mueang Kanchanaburi", formation: "Ratburi Group", lat: 14.08, lng: 99.44, easting: 547500, northing: 1556500, cao: 30.70, mgo: 20.60, sio2: 0.55, fe2o3: 0.18, al2o3: 0.30, loi: 47.67 },
      { id: "KAN-26-012", district: "Mueang Kanchanaburi", formation: "Ratburi Group", lat: 14.00, lng: 99.32, easting: 534500, northing: 1547700, cao: 32.80, mgo: 15.20, sio2: 6.80, fe2o3: 1.75, al2o3: 1.80, loi: 41.65 },
      { id: "KAN-26-013", district: "Si Sawat", formation: "Thung Song Group", lat: 14.58, lng: 98.92, easting: 491400, northing: 1611800, cao: 30.60, mgo: 20.70, sio2: 0.50, fe2o3: 0.14, al2o3: 0.22, loi: 47.84 },
      { id: "KAN-26-014", district: "Si Sawat", formation: "Thung Song Group", lat: 14.66, lng: 98.99, easting: 498900, northing: 1620700, cao: 31.00, mgo: 21.05, sio2: 0.40, fe2o3: 0.11, al2o3: 0.19, loi: 47.25 },
      { id: "KAN-26-015", district: "Si Sawat", formation: "Thung Song Group", lat: 14.52, lng: 98.85, easting: 483800, northing: 1605200, cao: 29.90, mgo: 18.90, sio2: 2.10, fe2o3: 0.65, al2o3: 0.75, loi: 47.70 },
      { id: "KAN-26-016", district: "Thong Pha Phum", formation: "Thung Song Group", lat: 14.72, lng: 98.68, easting: 465500, northing: 1627300, cao: 30.45, mgo: 20.30, sio2: 0.60, fe2o3: 0.22, al2o3: 0.33, loi: 48.10 },
      { id: "KAN-26-017", district: "Thong Pha Phum", formation: "Thung Song Group", lat: 14.78, lng: 98.75, easting: 473100, northing: 1633900, cao: 31.15, mgo: 21.30, sio2: 0.32, fe2o3: 0.06, al2o3: 0.15, loi: 47.02 },
      { id: "KAN-26-018", district: "Thong Pha Phum", formation: "Kaeng Krachan Group", lat: 14.65, lng: 98.58, easting: 454800, northing: 1619600, cao: 28.20, mgo: 14.50, sio2: 9.40, fe2o3: 2.10, al2o3: 2.40, loi: 43.40 },
      { id: "KAN-26-019", district: "Sai Yok", formation: "Thung Song Group", lat: 14.28, lng: 99.05, easting: 505400, northing: 1578600, cao: 30.65, mgo: 20.80, sio2: 0.42, fe2o3: 0.13, al2o3: 0.24, loi: 47.76 },
      { id: "KAN-26-020", district: "Mueang Kanchanaburi", formation: "Ratburi Group", lat: 14.10, lng: 99.40, easting: 543100, northing: 1558700, cao: 30.35, mgo: 20.05, sio2: 0.75, fe2o3: 0.25, al2o3: 0.40, loi: 48.20 },
      { id: "KAN-26-021", district: "Si Sawat", formation: "Thung Song Group", lat: 14.60, lng: 99.05, easting: 505400, northing: 1614000, cao: 30.10, mgo: 19.30, sio2: 1.70, fe2o3: 0.55, al2o3: 0.60, loi: 47.75 },
      { id: "KAN-26-022", district: "Thong Pha Phum", formation: "Kaeng Krachan Group", lat: 14.70, lng: 98.62, easting: 459000, northing: 1625100, cao: 27.90, mgo: 13.80, sio2: 11.20, fe2o3: 2.40, al2o3: 2.90, loi: 41.80 },
      { id: "KAN-26-023", district: "Sai Yok", formation: "Thung Song Group", lat: 14.20, lng: 98.92, easting: 491400, northing: 1569800, cao: 30.95, mgo: 21.00, sio2: 0.38, fe2o3: 0.11, al2o3: 0.20, loi: 47.36 },
      { id: "KAN-26-024", district: "Mueang Kanchanaburi", formation: "Ratburi Group", lat: 14.06, lng: 99.46, easting: 549600, northing: 1554300, cao: 30.55, mgo: 20.25, sio2: 0.65, fe2o3: 0.20, al2o3: 0.32, loi: 48.03 }
    ];

    const DEFAULT_CUTOFFS = { glass_mgo: 19.5, glass_fe2o3: 0.15, ref_mgo: 20.0, ref_sio2: 1.0, ref_fe2o3: 0.5, ag_cce: 95.0 };

    function App() {
      const [samples, setSamples] = useState(INITIAL_SAMPLES);
      const [activeTab, setActiveTab] = useState('map');
      const [cutoffs, setCutoffs] = useState(DEFAULT_CUTOFFS);
      const [reserveParams, setReserveParams] = useState({ thickness: 15, sg: 2.85, recovery: 70 });
      const [basemap, setBasemap] = useState('hybrid');
      const [polygonOpacity, setPolygonOpacity] = useState(0.35);
      const [layerVisibility, setLayerVisibility] = useState({ formations: true, zones: true, samples: true, districts: true });
      const [isLayerPanelOpen, setIsLayerPanelOpen] = useState(false);

      const mapContainerRef = useRef(null);
      const mapInstanceRef = useRef(null);
      const tileLayerGroupRef = useRef(null);
      const vectorLayerGroupRef = useRef(null);

      const [selectedSample, setSelectedSample] = useState(null);
      const [selectedZone, setSelectedZone] = useState(null);
      const [searchQuery, setSearchQuery] = useState('');
      const [filterDistrict, setFilterDistrict] = useState('ALL');
      const [filterGrade, setFilterGrade] = useState('ALL');
      const [isModalOpen, setIsModalOpen] = useState(false);
      const [newSample, setNewSample] = useState({
        id: `KAN-26-${String(INITIAL_SAMPLES.length + 1).padStart(3, '0')}`,
        district: 'Sai Yok', formation: 'Thung Song Group', lat: 14.18, lng: 99.05,
        cao: 30.80, mgo: 20.90, sio2: 0.40, fe2o3: 0.12, al2o3: 0.20
      });

      const processedSamples = useMemo(() => {
        return samples.map(s => {
          const purity = Math.min(100, Number(((s.mgo / 21.86) * 100).toFixed(2)));
          const caoMgoRatio = Number((s.cao / s.mgo).toFixed(2));
          const cce = Number(((s.cao * 1.785) + (s.mgo * 2.481)).toFixed(2));
          let grade = "Construction & Aggregate Grade", gradeColor = "#64748b";
          if (s.mgo >= cutoffs.glass_mgo && s.fe2o3 <= cutoffs.glass_fe2o3 && s.sio2 <= 1.5) {
            grade = "Glass & Ceramic Grade"; gradeColor = "#2563eb";
          } else if (s.mgo >= cutoffs.ref_mgo && s.sio2 <= cutoffs.ref_sio2 && s.fe2o3 <= cutoffs.ref_fe2o3) {
            grade = "Refractory & Metallurgical Grade"; gradeColor = "#dc2626";
          } else if (cce >= cutoffs.ag_cce && s.mgo >= 16.5) {
            grade = "Agricultural & Soil Conditioning"; gradeColor = "#16a34a";
          }
          let industrialApp = grade === "Glass & Ceramic Grade" ? "Flat float glass, container glass, and ceramic glazes."
            : grade === "Refractory & Metallurgical Grade" ? "Basic refractory bricks for steel furnaces and metallurgical flux."
            : grade === "Agricultural & Soil Conditioning" ? "Dolomitic aglime for soil acidity neutralization."
            : "Crushed stone aggregate, highway road base, and construction material.";
          return { ...s, purity, caoMgoRatio, cce, grade, gradeColor, industrialApp };
        });
      }, [samples, cutoffs]);

      const kpiData = useMemo(() => {
        const totalAreaSqKm = DMR_POTENTIAL_ZONES.reduce((acc, z) => acc + z.areaSqKm, 0);
        const totalAreaRai = totalAreaSqKm * 625;
        const totalReservesMT = (totalAreaSqKm * 1_000_000 * reserveParams.thickness * reserveParams.sg * (reserveParams.recovery / 100)) / 1_000_000;
        const avgMgO = (processedSamples.reduce((acc, s) => acc + s.mgo, 0) / processedSamples.length).toFixed(2);
        const avgPurity = ((parseFloat(avgMgO) / 21.86) * 100).toFixed(1);
        const highGradeCount = processedSamples.filter(s => s.grade === "Glass & Ceramic Grade" || s.grade === "Refractory & Metallurgical Grade").length;
        return { totalAreaSqKm: totalAreaSqKm.toFixed(1), totalAreaRai: totalAreaRai.toLocaleString('en-US', { maximumFractionDigits: 0 }), totalReservesMT: totalReservesMT.toFixed(1), avgMgO, avgPurity, highGradeCount, totalSamples: processedSamples.length };
      }, [processedSamples, reserveParams]);

      const handleAddSample = (e) => {
        e.preventDefault();
        const approxEasting = Math.round(500000 + (newSample.lng - 99.0) * 108000);
        const approxNorthing = Math.round(1547000 + (newSample.lat - 14.0) * 110600);
        const calcLoi = Number(Math.max(0, 100 - (newSample.cao + newSample.mgo + newSample.sio2 + newSample.fe2o3 + newSample.al2o3)).toFixed(2));
        setSamples(prev => [{ ...newSample, easting: approxEasting, northing: approxNorthing, loi: calcLoi }, ...prev]);
        setIsModalOpen(false);
      };

      const exportCSV = () => {
        const headers = ["Sample_ID","District","Geologic_Formation","Lat","Lng","CaO","MgO","SiO2","Fe2O3","Al2O3","LOI","Purity","CCE","Grade"];
        const rows = processedSamples.map(s => [s.id, s.district, s.formation, s.lat, s.lng, s.cao, s.mgo, s.sio2, s.fe2o3, s.al2o3, s.loi, s.purity, s.cce, `"${s.grade}"`]);
        const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
        const link = document.createElement("a");
        link.setAttribute("href", encodeURI(csvContent));
        link.setAttribute("download", `Kanchanaburi_Dolomite_Report.csv`);
        document.body.appendChild(link); link.click(); document.body.removeChild(link);
      };

      useEffect(() => {
        if (activeTab !== 'map' || !mapContainerRef.current) return;
        const L = window.L;
        if (!mapInstanceRef.current) {
          const map = L.map(mapContainerRef.current, { center: [14.32, 99.05], zoom: 9 });
          tileLayerGroupRef.current = L.layerGroup().addTo(map);
          vectorLayerGroupRef.current = L.layerGroup().addTo(map);
          mapInstanceRef.current = map;
        }
        const timer = setTimeout(() => mapInstanceRef.current?.invalidateSize(), 100);
        return () => {
          clearTimeout(timer);
          if (mapInstanceRef.current) { mapInstanceRef.current.remove(); mapInstanceRef.current = null; }
        };
      }, [activeTab]);

      useEffect(() => {
        if (activeTab !== 'map' || !tileLayerGroupRef.current) return;
        const L = window.L;
        const tileGroup = tileLayerGroupRef.current;
        tileGroup.clearLayers();
        if (basemap === 'satellite' || basemap === 'hybrid') {
          L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 18 }).addTo(tileGroup);
          if (basemap === 'hybrid') {
            L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', { maxZoom: 18 }).addTo(tileGroup);
          }
        } else if (basemap === 'topo') {
          L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', { maxZoom: 17 }).addTo(tileGroup);
        } else {
          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(tileGroup);
        }
      }, [activeTab, basemap]);

      useEffect(() => {
        if (activeTab !== 'map' || !vectorLayerGroupRef.current) return;
        const L = window.L;
        const vectorGroup = vectorLayerGroupRef.current;
        vectorGroup.clearLayers();

        if (layerVisibility.formations) {
          GEOLOGIC_FORMATIONS.forEach(f => {
            L.polygon(f.coords, { color: f.color, weight: 2, fillColor: f.color, fillOpacity: polygonOpacity })
              .bindTooltip(`<b>${f.name} (${f.code})</b><br/>Age: ${f.age}`, { sticky: true }).addTo(vectorGroup);
          });
        }
        if (layerVisibility.zones) {
          DMR_POTENTIAL_ZONES.forEach(z => {
            const poly = L.polygon(z.coords, { color: '#f59e0b', weight: 2, dashArray: '6,4', fillColor: '#f59e0b', fillOpacity: polygonOpacity });
            poly.on('click', () => { setSelectedZone(z); setSelectedSample(null); });
            poly.addTo(vectorGroup);
          });
        }
        if (layerVisibility.samples) {
          processedSamples.forEach(s => {
            const marker = L.circleMarker([s.lat, s.lng], { radius: 7, color: '#fff', weight: 1.5, fillColor: s.gradeColor, fillOpacity: 0.95 });
            marker.bindTooltip(`${s.id} - ${s.grade}`);
            marker.on('click', () => { setSelectedSample(s); setSelectedZone(null); });
            marker.addTo(vectorGroup);
          });
        }
      }, [activeTab, layerVisibility, polygonOpacity, processedSamples]);

      return (
        <div className="min-h-screen flex flex-col">
          <header className="bg-slate-950 border-b border-slate-800 px-4 py-3 flex flex-wrap justify-between items-center gap-3">
            <div>
              <h1 className="text-lg font-bold text-emerald-400">Kanchanaburi Dolomite Resource & Industrial Potential Evaluator</h1>
              <p className="text-xs text-slate-400">DMR Geological & Geochemical Assessment (WGS 84 / UTM 47N)</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setIsModalOpen(true)} className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white">+ Add Sample</button>
              <button onClick={exportCSV} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700">Export CSV</button>
            </div>
          </header>

          <section className="bg-slate-950/80 border-b border-slate-800 px-4 py-3 grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="bg-slate-900 p-3 rounded-xl border border-slate-800"><span className="text-slate-400">Potential Area</span><div className="text-xl font-bold mt-1">{kpiData.totalAreaSqKm} sq. km</div></div>
            <div className="bg-slate-900 p-3 rounded-xl border border-slate-800"><span className="text-slate-400">Est. Minable Reserves</span><div className="text-xl font-bold mt-1">{kpiData.totalReservesMT} MT</div></div>
            <div className="bg-slate-900 p-3 rounded-xl border border-slate-800"><span className="text-slate-400">Mean MgO Purity</span><div className="text-xl font-bold mt-1">{kpiData.avgMgO}% ({kpiData.avgPurity}%)</div></div>
            <div className="bg-slate-900 p-3 rounded-xl border border-slate-800"><span className="text-slate-400">High-Grade Samples</span><div className="text-xl font-bold mt-1">{kpiData.highGradeCount} / {kpiData.totalSamples}</div></div>
          </section>

          <div className="flex-1 flex flex-col lg:flex-row">
            <aside className="w-full lg:w-72 bg-slate-950 border-r border-slate-800 p-4 space-y-4 text-xs">
              <div className="flex justify-between items-center font-bold text-slate-300">
                <span>Grade Cutoffs</span>
                <button onClick={() => setCutoffs(DEFAULT_CUTOFFS)} className="text-teal-400 underline">Reset</button>
              </div>
              <div className="bg-slate-900 p-3 rounded-xl border border-blue-900/40 space-y-2">
                <div className="text-blue-400 font-semibold">Glass & Ceramic</div>
                <div>Min MgO: {cutoffs.glass_mgo}% <input type="range" min="18" max="21.5" step="0.1" value={cutoffs.glass_mgo} onChange={e => setCutoffs({...cutoffs, glass_mgo: +e.target.value})} className="w-full" /></div>
                <div>Max Fe₂O₃: {cutoffs.glass_fe2o3}% <input type="range" min="0.02" max="0.5" step="0.01" value={cutoffs.glass_fe2o3} onChange={e => setCutoffs({...cutoffs, glass_fe2o3: +e.target.value})} className="w-full" /></div>
              </div>
              <div className="bg-slate-900 p-3 rounded-xl border border-red-900/40 space-y-2">
                <div className="text-red-400 font-semibold">Refractory & Metallurgical</div>
                <div>Min MgO: {cutoffs.ref_mgo}% <input type="range" min="18.5" max="21.5" step="0.1" value={cutoffs.ref_mgo} onChange={e => setCutoffs({...cutoffs, ref_mgo: +e.target.value})} className="w-full" /></div>
                <div>Max SiO₂: {cutoffs.ref_sio2}% <input type="range" min="0.2" max="3.0" step="0.1" value={cutoffs.ref_sio2} onChange={e => setCutoffs({...cutoffs, ref_sio2: +e.target.value})} className="w-full" /></div>
              </div>
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-2">
                <div className="text-amber-400 font-semibold">Reserve Parameters</div>
                <div>Thickness: {reserveParams.thickness}m <input type="range" min="5" max="50" value={reserveParams.thickness} onChange={e => setReserveParams({...reserveParams, thickness: +e.target.value})} className="w-full" /></div>
                <div>Recovery: {reserveParams.recovery}% <input type="range" min="40" max="95" step="5" value={reserveParams.recovery} onChange={e => setReserveParams({...reserveParams, recovery: +e.target.value})} className="w-full" /></div>
              </div>
            </aside>

            <main className="flex-1 flex flex-col">
              <div className="bg-slate-950 border-b border-slate-800 px-4 pt-2 flex gap-2 text-xs font-bold">
                <button onClick={() => setActiveTab('map')} className={`px-4 py-2 rounded-t-lg ${activeTab === 'map' ? 'bg-slate-900 text-emerald-400' : 'text-slate-400'}`}>1. Geospatial Map</button>
                <button onClick={() => setActiveTab('table')} className={`px-4 py-2 rounded-t-lg ${activeTab === 'table' ? 'bg-slate-900 text-cyan-400' : 'text-slate-400'}`}>2. Sample Table</button>
              </div>

              <div className="flex-1 p-4">
                {activeTab === 'map' && (
                  <div className="flex flex-col lg:flex-row gap-4 h-full">
                    <div className="flex-1 relative min-h-[520px] rounded-xl overflow-hidden border border-slate-800">
                      <button onClick={() => setIsLayerPanelOpen(!isLayerPanelOpen)} className="absolute top-3 right-3 z-[1000] bg-slate-950/90 border border-slate-700 px-3 py-1.5 rounded-lg text-xs font-bold text-emerald-400 shadow-lg">
                        {isLayerPanelOpen ? 'Close Layers ✕' : 'Layers & Controls'}
                      </button>

                      {isLayerPanelOpen && (
                        <div className="absolute top-12 right-3 z-[1000] w-64 bg-slate-950/95 border border-slate-700 p-3 rounded-xl text-xs space-y-3 shadow-2xl">
                          <div className="font-bold text-slate-200">Basemap</div>
                          <div className="grid grid-cols-2 gap-1">
                            {['satellite', 'hybrid', 'topo', 'street'].map(b => (
                              <button key={b} onClick={() => setBasemap(b)} className={`p-1.5 rounded border capitalize ${basemap === b ? 'border-emerald-500 text-emerald-300 bg-emerald-950/40' : 'border-slate-800 text-slate-400'}`}>{b}</button>
                            ))}
                          </div>
                          <div>
                            <div>Opacity: {Math.round(polygonOpacity * 100)}%</div>
                            <input type="range" min="0" max="1" step="0.05" value={polygonOpacity} onChange={e => setPolygonOpacity(+e.target.value)} className="w-full" />
                          </div>
                        </div>
                      )}

                      <div ref={mapContainerRef} className="w-full h-full min-h-[520px] z-0" />

                      <div className="absolute bottom-3 left-3 z-[999] bg-slate-950/90 border border-slate-800 p-2.5 rounded-xl text-[11px] space-y-1">
                        <div className="font-bold text-slate-300">Geologic Rock Units</div>
                        <div className="flex items-center gap-2"><span className="w-3 h-3 bg-blue-500/60 border border-blue-400 inline-block" /> <b>Ots</b> | Ordovician | Thung Song Group</div>
                        <div className="flex items-center gap-2"><span className="w-3 h-3 bg-emerald-500/60 border border-emerald-400 inline-block" /> <b>Pr</b> | Permian | Ratburi Group</div>
                        <div className="flex items-center gap-2"><span className="w-3 h-3 bg-amber-500/60 border border-amber-400 inline-block" /> <b>CPk</b> | Carb.-Permian | Kaeng Krachan Group</div>
                      </div>
                    </div>

                    <div className="w-full lg:w-80 bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs">
                      {selectedSample ? (
                        <div className="space-y-3">
                          <div className="font-bold text-base text-emerald-400">{selectedSample.id} ({selectedSample.district})</div>
                          <div className="px-2 py-1 rounded text-white font-bold inline-block" style={{ backgroundColor: selectedSample.gradeColor }}>{selectedSample.grade}</div>
                          <div>Formation: <b>{selectedSample.formation}</b></div>
                          <div className="grid grid-cols-2 gap-2 bg-slate-900 p-2.5 rounded-lg">
                            <div>MgO: <b className="text-emerald-400">{selectedSample.mgo}%</b></div>
                            <div>CaO: <b className="text-blue-400">{selectedSample.cao}%</b></div>
                            <div>SiO₂: <b className="text-amber-400">{selectedSample.sio2}%</b></div>
                            <div>Fe₂O₃: <b className="text-red-400">{selectedSample.fe2o3}%</b></div>
                            <div>Purity: <b>{selectedSample.purity}%</b></div>
                            <div>CCE: <b>{selectedSample.cce}%</b></div>
                          </div>
                          <p className="text-slate-400">{selectedSample.industrialApp}</p>
                        </div>
                      ) : selectedZone ? (
                        <div className="space-y-2">
                          <div className="font-bold text-base text-amber-400">{selectedZone.id}</div>
                          <div>District: <b>{selectedZone.district}</b></div>
                          <div>Formation: <b>{selectedZone.formation}</b></div>
                          <div>Area: <b>{selectedZone.areaSqKm} sq. km</b></div>
                        </div>
                      ) : (
                        <div className="text-slate-500 text-center py-12">Click any sample marker or potential zone on the map to inspect details.</div>
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'table' && (
                  <div className="overflow-x-auto bg-slate-950 border border-slate-800 rounded-xl p-3">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-800 text-slate-400">
                        <tr><th className="p-2">ID</th><th className="p-2">District</th><th className="p-2">Formation</th><th className="p-2">MgO</th><th className="p-2">CaO</th><th className="p-2">SiO₂</th><th className="p-2">Fe₂O₃</th><th className="p-2">Grade</th></tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {processedSamples.map(s => (
                          <tr key={s.id}>
                            <td className="p-2 font-mono text-emerald-400">{s.id}</td><td className="p-2">{s.district}</td><td className="p-2">{s.formation}</td>
                            <td className="p-2">{s.mgo}%</td><td className="p-2">{s.cao}%</td><td className="p-2">{s.sio2}%</td><td className="p-2">{s.fe2o3}%</td>
                            <td className="p-2"><span className="px-2 py-0.5 rounded text-white text-[10px]" style={{ backgroundColor: s.gradeColor }}>{s.grade}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </main>
          </div>

          {isModalOpen && (
            <div className="fixed inset-0 z-[2000] bg-black/75 flex items-center justify-center p-4">
              <form onSubmit={handleAddSample} className="bg-slate-900 border border-slate-700 p-5 rounded-xl w-full max-w-md space-y-3 text-xs">
                <div className="font-bold text-sm">Add Custom Assay Sample</div>
                <div className="grid grid-cols-2 gap-2">
                  <div>ID: <input type="text" value={newSample.id} onChange={e => setNewSample({...newSample, id: e.target.value})} className="w-full bg-slate-950 border border-slate-800 p-1.5 rounded" /></div>
                  <div>District: <input type="text" value={newSample.district} onChange={e => setNewSample({...newSample, district: e.target.value})} className="w-full bg-slate-950 border border-slate-800 p-1.5 rounded" /></div>
                  <div>Lat: <input type="number" step="0.01" value={newSample.lat} onChange={e => setNewSample({...newSample, lat: +e.target.value})} className="w-full bg-slate-950 border border-slate-800 p-1.5 rounded" /></div>
                  <div>Lng: <input type="number" step="0.01" value={newSample.lng} onChange={e => setNewSample({...newSample, lng: +e.target.value})} className="w-full bg-slate-950 border border-slate-800 p-1.5 rounded" /></div>
                  <div>MgO %: <input type="number" step="0.01" value={newSample.mgo} onChange={e => setNewSample({...newSample, mgo: +e.target.value})} className="w-full bg-slate-950 border border-slate-800 p-1.5 rounded" /></div>
                  <div>CaO %: <input type="number" step="0.01" value={newSample.cao} onChange={e => setNewSample({...newSample, cao: +e.target.value})} className="w-full bg-slate-950 border border-slate-800 p-1.5 rounded" /></div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-3 py-1.5 bg-slate-800 rounded">Cancel</button>
                  <button type="submit" className="px-3 py-1.5 bg-emerald-600 text-white rounded font-bold">Save & Plot</button>
                </div>
              </form>
            </div>
          )}
        </div>
      );
    }

    ReactDOM.createRoot(document.getElementById('root')).render(<App />);
  </script>
</body>
</html>
            
      

 



 
