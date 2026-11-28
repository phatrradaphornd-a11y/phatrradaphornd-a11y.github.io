---
title: "kanchanaburi_dolomite_resource_industrial_potential_evaluator"
excerpt: "**Kanchanaburi Dolomite Evaluator** is an all-in-one, single-screen application designed to assess dolomite resource potential and reserves in Kanchanaburi Province.

The program operates through 4 core features:

* **Geological Map & Sampling Locations:** Displays the Kanchanaburi provincial boundary and limestone/dolomite formations (Thung Song and Ratburi Groups), plotting sample pins by their exact coordinates.
* **Real-Time Quality Filtering:** Uses interactive sliders to adjust chemical grade cutoffs—such as $\text{MgO}$ and $\text{CaO}$ purity, or $\text{SiO}_2$ and $\text{Fe}_2\text{O}_3$ impurities—to filter samples meeting specific industrial standards (e.g., glass and ceramics, refractories, or agriculture).
* **Automated Area & Reserve Calculation:** Instantly calculates potential resource area ($\text{sq.km}$), estimated minable reserves ($\text{Mt}$), and average ore grades whenever cutoffs or districts are adjusted.
* **Data Import & Export:** Allows importing real chemical assay datasets (`CSV`) for processing and exporting summary evaluation reports directly to `CSV` files.<br/><img src='/images/Screenshot 2026-11-29 003157.png'>"
collection: portfolio
order: 6
---

import React, { useState, useMemo } from 'react';
import { 
  Layers, MapPin, BarChart3, Database, Download, PlusCircle, 
  Sliders, Pickaxe, CheckCircle2, RefreshCw, 
  Search, ShieldCheck, Compass, Sparkles, X
} from 'lucide-react';

// --- INITIAL MOCK DATASETS FOR KANCHANABURI PROVINCE, THAILAND ---
// Administrative District Boundaries (Generalized WGS 84 Lat/Lon)
const DISTRICT_BOUNDS = [
  {
    name: "Sai Yok",
    coords: [[14.35, 98.85], [14.35, 99.30], [14.00, 99.30], [14.00, 98.85]],
    color: "#6366f1"
  },
  {
    name: "Mueang Kanchanaburi",
    coords: [[14.15, 99.30], [14.15, 99.75], [13.85, 99.75], [13.85, 99.30]],
    color: "#8b5cf6"
  },
  {
    name: "Si Sawat",
    coords: [[14.80, 98.80], [14.80, 99.35], [14.35, 99.35], [14.35, 98.80]],
    color: "#ec4899"
  },
  {
    name: "Thong Pha Phum",
    coords: [[14.95, 98.35], [14.95, 98.85], [14.45, 98.85], [14.45, 98.35]],
    color: "#14b8a6"
  }
];

// DMR Geologic Formations (Reprojected from Indian 1975 EPSG:24047 to WGS 84)
const GEOLOGIC_FORMATIONS = [
  {
    code: "Ots",
    name: "Thung Song Group",
    age: "Ordovician",
    rockType: "Argillaceous Limestone & Fine-Crystalline Dolomitic Limestone",
    color: "#3b82f6",
    coords: [[14.10, 99.00], [14.45, 99.15], [14.75, 98.90], [14.65, 98.70], [14.20, 98.80]]
  },
  {
    code: "Pr",
    name: "Ratburi Group",
    age: "Permian",
    rockType: "Massive Crystalline Limestone & High-Purity Dolomite",
    color: "#10b981",
    coords: [[13.95, 99.35], [14.25, 99.55], [14.50, 99.25], [14.30, 99.05], [14.00, 99.20]]
  },
  {
    code: "CPk",
    name: "Kaeng Krachan Group",
    age: "Carboniferous-Permian",
    rockType: "Siliciclastic Shale, Sandstone & Minor Impure Carbonate Lenses",
    color: "#f59e0b",
    coords: [[14.40, 98.50], [14.85, 98.75], [14.80, 98.55], [14.50, 98.40]]
  }
];

// Department of Mineral Resources (DMR) Dolomite Potential Zones
const DMR_POTENTIAL_ZONES = [
  {
    id: "KAN-DOL-01",
    district: "Sai Yok",
    formation: "Thung Song Group (Ots)",
    potLevel: "High Potential",
    areaSqKm: 42.5,
    areaRai: 26562.5,
    center: [14.18, 99.05],
    coords: [[14.10, 98.95], [14.28, 99.15], [14.20, 99.22], [14.05, 99.02]]
  },
  {
    id: "KAN-DOL-02",
    district: "Mueang Kanchanaburi",
    formation: "Ratburi Group (Pr)",
    potLevel: "High Potential",
    areaSqKm: 35.8,
    areaRai: 22375.0,
    center: [14.08, 99.42],
    coords: [[14.00, 99.30], [14.18, 99.50], [14.12, 99.58], [13.96, 99.38]]
  },
  {
    id: "KAN-DOL-03",
    district: "Si Sawat / Thong Pha Phum",
    formation: "Thung Song Group (Ots)",
    potLevel: "Moderate to High",
    areaSqKm: 58.2,
    areaRai: 36375.0,
    center: [14.62, 98.88],
    coords: [[14.50, 98.75], [14.75, 99.00], [14.68, 99.08], [14.45, 98.82]]
  }
];

// Geochemical Assay Dataset (24 Field Samples across Kanchanaburi)
const INITIAL_SAMPLES = [
  // Sai Yok District (KAN-DOL-01)
  { id: "KAN-26-001", district: "Sai Yok", formation: "Thung Song Group", lat: 14.15, lng: 99.02, easting: 502150, northing: 1564300, cao: 30.80, mgo: 20.95, sio2: 0.45, fe2o3: 0.12, al2o3: 0.25, loi: 47.43 },
  { id: "KAN-26-002", district: "Sai Yok", formation: "Thung Song Group", lat: 14.22, lng: 99.12, easting: 512900, northing: 1572050, cao: 30.50, mgo: 20.40, sio2: 0.85, fe2o3: 0.35, al2o3: 0.40, loi: 47.50 },
  { id: "KAN-26-003", district: "Sai Yok", formation: "Thung Song Group", lat: 14.19, lng: 99.08, easting: 508600, northing: 1568700, cao: 31.10, mgo: 21.20, sio2: 0.30, fe2o3: 0.08, al2o3: 0.15, loi: 47.17 },
  { id: "KAN-26-004", district: "Sai Yok", formation: "Thung Song Group", lat: 14.11, lng: 98.98, easting: 497800, northing: 1559800, cao: 29.80, mgo: 18.50, sio2: 2.80, fe2o3: 0.85, al2o3: 0.90, loi: 47.15 },
  { id: "KAN-26-005", district: "Sai Yok", formation: "Thung Song Group", lat: 14.25, lng: 99.18, easting: 519400, northing: 1575300, cao: 30.40, mgo: 20.10, sio2: 0.70, fe2o3: 0.28, al2o3: 0.35, loi: 48.17 },
  { id: "KAN-26-006", district: "Sai Yok", formation: "Thung Song Group", lat: 14.17, lng: 99.04, easting: 504300, northing: 1566500, cao: 31.25, mgo: 21.45, sio2: 0.25, fe2o3: 0.09, al2o3: 0.18, loi: 46.78 },

  // Mueang Kanchanaburi (KAN-DOL-02)
  { id: "KAN-26-007", district: "Mueang Kanchanaburi", formation: "Ratburi Group", lat: 14.05, lng: 99.38, easting: 541000, northing: 1553200, cao: 30.90, mgo: 21.10, sio2: 0.35, fe2o3: 0.10, al2o3: 0.20, loi: 47.35 },
  { id: "KAN-26-008", district: "Mueang Kanchanaburi", formation: "Ratburi Group", lat: 14.12, lng: 99.48, easting: 551800, northing: 1560900, cao: 30.20, mgo: 19.80, sio2: 1.20, fe2o3: 0.42, al2o3: 0.65, loi: 47.73 },
  { id: "KAN-26-009", district: "Mueang Kanchanaburi", formation: "Ratburi Group", lat: 14.02, lng: 99.35, easting: 537750, northing: 1549900, cao: 31.30, mgo: 21.35, sio2: 0.28, fe2o3: 0.07, al2o3: 0.12, loi: 46.88 },
  { id: "KAN-26-010", district: "Mueang Kanchanaburi", formation: "Ratburi Group", lat: 14.15, lng: 99.52, easting: 556100, northing: 1564200, cao: 29.50, mgo: 17.80, sio2: 3.50, fe2o3: 1.10, al2o3: 1.20, loi: 46.90 },
  { id: "KAN-26-011", district: "Mueang Kanchanaburi", formation: "Ratburi Group", lat: 14.08, lng: 99.44, easting: 547500, northing: 1556500, cao: 30.70, mgo: 20.60, sio2: 0.55, fe2o3: 0.18, al2o3: 0.30, loi: 47.67 },
  { id: "KAN-26-012", district: "Mueang Kanchanaburi", formation: "Ratburi Group", lat: 14.00, lng: 99.32, easting: 534500, northing: 1547700, cao: 32.80, mgo: 15.20, sio2: 6.80, fe2o3: 1.75, al2o3: 1.80, loi: 41.65 },

  // Si Sawat & Thong Pha Phum (KAN-DOL-03)
  { id: "KAN-26-013", district: "Si Sawat", formation: "Thung Song Group", lat: 14.58, lng: 98.92, easting: 491400, northing: 1611800, cao: 30.60, mgo: 20.70, sio2: 0.50, fe2o3: 0.14, al2o3: 0.22, loi: 47.84 },
  { id: "KAN-26-014", district: "Si Sawat", formation: "Thung Song Group", lat: 14.66, lng: 98.99, easting: 498900, northing: 1620700, cao: 31.00, mgo: 21.05, sio2: 0.40, fe2o3: 0.11, al2o3: 0.19, loi: 47.25 },
  { id: "KAN-26-015", district: "Si Sawat", formation: "Thung Song Group", lat: 14.52, lng: 98.85, easting: 483800, northing: 1605200, cao: 29.90, mgo: 18.90, sio2: 2.10, fe2o3: 0.65, al2o3: 0.75, loi: 47.70 },
  { id: "KAN-26-016", district: "Thong Pha Phum", formation: "Thung Song Group", lat: 14.72, lng: 98.68, easting: 465500, northing: 1627300, cao: 30.45, mgo: 20.30, sio2: 0.60, fe2o3: 0.22, al2o3: 0.33, loi: 48.10 },
  { id: "KAN-26-017", district: "Thong Pha Phum", formation: "Thung Song Group", lat: 14.78, lng: 98.75, easting: 473100, northing: 1633900, cao: 31.15, mgo: 21.30, sio2: 0.32, fe2o3: 0.06, al2o3: 0.15, loi: 47.02 },
  { id: "KAN-26-018", district: "Thong Pha Phum", formation: "Kaeng Krachan Group", lat: 14.65, lng: 98.58, easting: 454800, northing: 1619600, cao: 28.20, mgo: 14.50, sio2: 9.40, fe2o3: 2.10, al2o3: 2.40, loi: 43.40 },

  // Regional Control Samples
  { id: "KAN-26-019", district: "Sai Yok", formation: "Thung Song Group", lat: 14.28, lng: 99.05, easting: 505400, northing: 1578600, cao: 30.65, mgo: 20.80, sio2: 0.42, fe2o3: 0.13, al2o3: 0.24, loi: 47.76 },
  { id: "KAN-26-020", district: "Mueang Kanchanaburi", formation: "Ratburi Group", lat: 14.10, lng: 99.40, easting: 543100, northing: 1558700, cao: 30.35, mgo: 20.05, sio2: 0.75, fe2o3: 0.25, al2o3: 0.40, loi: 48.20 },
  { id: "KAN-26-021", district: "Si Sawat", formation: "Thung Song Group", lat: 14.60, lng: 99.05, easting: 505400, northing: 1614000, cao: 30.10, mgo: 19.30, sio2: 1.70, fe2o3: 0.55, al2o3: 0.60, loi: 47.75 },
  { id: "KAN-26-022", district: "Thong Pha Phum", formation: "Kaeng Krachan Group", lat: 14.70, lng: 98.62, easting: 459000, northing: 1625100, cao: 27.90, mgo: 13.80, sio2: 11.20, fe2o3: 2.40, al2o3: 2.90, loi: 41.80 },
  { id: "KAN-26-023", district: "Sai Yok", formation: "Thung Song Group", lat: 14.20, lng: 98.92, easting: 491400, northing: 1569800, cao: 30.95, mgo: 21.00, sio2: 0.38, fe2o3: 0.11, al2o3: 0.20, loi: 47.36 },
  { id: "KAN-26-024", district: "Mueang Kanchanaburi", formation: "Ratburi Group", lat: 14.06, lng: 99.46, easting: 549600, northing: 1554300, cao: 30.55, mgo: 20.25, sio2: 0.65, fe2o3: 0.20, al2o3: 0.32, loi: 48.03 }
];

const DEFAULT_CUTOFFS = {
  glass_mgo: 19.5,
  glass_fe2o3: 0.15,
  ref_mgo: 20.0,
  ref_sio2: 1.0,
  ref_fe2o3: 0.5,
  ag_cce: 95.0
};

export default function App() {
  // Application State
  const [samples, setSamples] = useState(INITIAL_SAMPLES);
  const [activeTab, setActiveTab] = useState('map'); // 'map' | 'charts' | 'table'
  
  // Real-time Geochemical Cutoff Thresholds
  const [cutoffs, setCutoffs] = useState(DEFAULT_CUTOFFS);

  // Reserve Estimation Parameters
  const [reserveParams, setReserveParams] = useState({
    thickness: 15, // Average minable thickness (meters)
    sg: 2.85,      // Specific Gravity (t/m3)
    recovery: 70   // Mining Recovery (%)
  });

  // Map Layer Controls State
  const [basemap, setBasemap] = useState('hybrid'); // 'satellite' | 'hybrid' | 'topo' | 'street'
  const [polygonOpacity, setPolygonOpacity] = useState(0.35); // 0.0 to 1.0
  const [layerVisibility, setLayerVisibility] = useState({
    formations: true,
    zones: true,
    samples: true,
    districts: true
  });
  const [leafletReady, setLeafletReady] = useState(false);

  const mapContainerRef = React.useRef(null);
  const mapInstanceRef = React.useRef(null);
  const tileLayerGroupRef = React.useRef(null);
  const vectorLayerGroupRef = React.useRef(null);
  
  const [selectedSample, setSelectedSample] = useState(null);
  const [selectedZone, setSelectedZone] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDistrict, setFilterDistrict] = useState('ALL');
  const [filterGrade, setFilterGrade] = useState('ALL');

  // Modal State for Adding Custom Geochemical Sample
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newSample, setNewSample] = useState({
    id: `KAN-26-${String(INITIAL_SAMPLES.length + 1).padStart(3, '0')}`,
    district: 'Sai Yok',
    formation: 'Thung Song Group',
    lat: 14.18,
    lng: 99.05,
    cao: 30.80,
    mgo: 20.90,
    sio2: 0.40,
    fe2o3: 0.12,
    al2o3: 0.20
  });

  // Real-time Geochemical Calculations & Industrial Classification
  const processedSamples = useMemo(() => {
    return samples.map(s => {
      // Theoretical pure dolomite CaMg(CO3)2 contains 21.86% MgO and 30.41% CaO
      const purity = Math.min(100, Number(((s.mgo / 21.86) * 100).toFixed(2)));
      const caoMgoRatio = Number((s.cao / s.mgo).toFixed(2));
      // Calcium Carbonate Equivalent (CCE / Neutralizing Value)
      const cce = Number(((s.cao * 1.785) + (s.mgo * 2.481)).toFixed(2));

      let grade = "Construction & Aggregate Grade";
      let gradeColor = "#64748b"; // Slate

      // 1. Glass & Ceramic Grade (Ultra-low Fe2O3 & High MgO)
      if (s.mgo >= cutoffs.glass_mgo && s.fe2o3 <= cutoffs.glass_fe2o3 && s.sio2 <= 1.5) {
        grade = "Glass & Ceramic Grade";
        gradeColor = "#2563eb"; // Blue
      }
      // 2. Refractory & Metallurgical Grade (High MgO, Low SiO2 & Fe2O3)
      else if (s.mgo >= cutoffs.ref_mgo && s.sio2 <= cutoffs.ref_sio2 && s.fe2o3 <= cutoffs.ref_fe2o3) {
        grade = "Refractory & Metallurgical Grade";
        gradeColor = "#dc2626"; // Red
      }
      // 3. Agricultural & Soil Conditioning Grade (High Neutralizing Value / CCE)
      else if (cce >= cutoffs.ag_cce && s.mgo >= 16.5) {
        grade = "Agricultural & Soil Conditioning";
        gradeColor = "#16a34a"; // Green
      }

      let industrialApp = "";
      switch (grade) {
        case "Glass & Ceramic Grade":
          industrialApp = "Flat float glass, container glass, and ceramic glazes (ultra-low Fe2O3 prevents greenish discoloration).";
          break;
        case "Refractory & Metallurgical Grade":
          industrialApp = "Basic refractory bricks for steel furnaces, metallurgical fluxing agent, and magnesium metal extraction.";
          break;
        case "Agricultural & Soil Conditioning":
          industrialApp = "Dolomitic aglime for soil acidity neutralization and essential Ca/Mg nutrient replenishment.";
          break;
        default:
          industrialApp = "Crushed stone aggregate, highway road base, asphalt filler, and general construction material.";
      }

      return {
        ...s,
        purity,
        caoMgoRatio,
        cce,
        grade,
        gradeColor,
        industrialApp
      };
    });
  }, [samples, cutoffs]);

  // Aggregate KPI Metrics
  const kpiData = useMemo(() => {
    const totalAreaSqKm = DMR_POTENTIAL_ZONES.reduce((acc, z) => acc + z.areaSqKm, 0);
    const totalAreaRai = totalAreaSqKm * 625; // 1 sq. km = 625 Thai Rai
    const totalAreaSqM = totalAreaSqKm * 1_000_000;

    // Estimated Minable Reserves (Million Metric Tons) = Area_m2 * Thickness * SG * Recovery / 1e6
    const totalReservesMT = (totalAreaSqM * reserveParams.thickness * reserveParams.sg * (reserveParams.recovery / 100)) / 1_000_000;

    const avgMgO = (processedSamples.reduce((acc, s) => acc + s.mgo, 0) / processedSamples.length).toFixed(2);
    const avgPurity = ((parseFloat(avgMgO) / 21.86) * 100).toFixed(1);
    
    const highGradeCount = processedSamples.filter(s => 
      s.grade === "Glass & Ceramic Grade" || s.grade === "Refractory & Metallurgical Grade"
    ).length;

    return {
      totalAreaSqKm: totalAreaSqKm.toFixed(1),
      totalAreaRai: totalAreaRai.toLocaleString('en-US', { maximumFractionDigits: 0 }),
      totalReservesMT: totalReservesMT.toFixed(1),
      avgMgO,
      avgPurity,
      highGradeCount,
      totalSamples: processedSamples.length
    };
  }, [processedSamples, reserveParams]);

  // Add Custom Geochemical Sample Handler
  const handleAddSample = (e) => {
    e.preventDefault();
    // Approximate WGS 84 UTM Zone 47N coordinates from Lat/Lon
    const approxEasting = Math.round(500000 + (newSample.lng - 99.0) * 108000);
    const approxNorthing = Math.round(1547000 + (newSample.lat - 14.0) * 110600);
    const calcLoi = Number(Math.max(0, 100 - (newSample.cao + newSample.mgo + newSample.sio2 + newSample.fe2o3 + newSample.al2o3)).toFixed(2));

    const entry = {
      ...newSample,
      easting: approxEasting,
      northing: approxNorthing,
      loi: calcLoi
    };

    setSamples(prev => [entry, ...prev]);
    setIsModalOpen(false);
    setNewSample(prev => ({
      ...prev,
      id: `KAN-26-${String(samples.length + 2).padStart(3, '0')}`
    }));
  };

  // Export English CSV Report
  const exportCSV = () => {
    const headers = [
      "Sample_ID", "District", "Geologic_Formation", "Latitude_WGS84", "Longitude_WGS84",
      "UTM_Easting_47N", "UTM_Northing_47N", "CaO_pct", "MgO_pct", "SiO2_pct",
      "Fe2O3_pct", "Al2O3_pct", "LOI_pct", "Theoretical_Dolomite_Purity_pct", "CaO_MgO_Ratio",
      "CCE_Neutralizing_Value_pct", "Industrial_Grade", "Recommended_Industrial_Application"
    ];

    const rows = processedSamples.map(s => [
      s.id, s.district, s.formation, s.lat, s.lng,
      s.easting, s.northing, s.cao, s.mgo, s.sio2,
      s.fe2o3, s.al2o3, s.loi, s.purity, s.caoMgoRatio,
      s.cce, `"${s.grade}"`, `"${s.industrialApp}"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Kanchanaburi_Dolomite_Evaluation_Report_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Dynamically load Leaflet CSS & JS from CDN for real Satellite & Terrain Tiles
  React.useEffect(() => {
    if (window.L) {
      setLeafletReady(true);
      return;
    }
    const cssId = 'leaflet-css-cdn';
    if (!document.getElementById(cssId)) {
      const link = document.createElement('link');
      link.id = cssId;
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }
    const scriptId = 'leaflet-js-cdn';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.async = true;
      script.onload = () => setLeafletReady(true);
      document.body.appendChild(script);
    }
  }, []);

  // Initialize Leaflet Map instance when Map tab is active
  React.useEffect(() => {
    if (!leafletReady || activeTab !== 'map' || !mapContainerRef.current) return;

    const L = window.L;
    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [14.32, 99.05],
        zoom: 9,
        zoomControl: true
      });
      tileLayerGroupRef.current = L.layerGroup().addTo(map);
      vectorLayerGroupRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
    }

    const timer = setTimeout(() => {
      if (mapInstanceRef.current) mapInstanceRef.current.invalidateSize();
    }, 100);

    return () => {
      clearTimeout(timer);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        tileLayerGroupRef.current = null;
        vectorLayerGroupRef.current = null;
      }
    };
  }, [leafletReady, activeTab]);

  // Switch Basemap Tile Layers (Satellite, Hybrid, Topographic, Street)
  React.useEffect(() => {
    if (!leafletReady || activeTab !== 'map' || !tileLayerGroupRef.current) return;
    const L = window.L;
    const tileGroup = tileLayerGroupRef.current;
    tileGroup.clearLayers();

    if (basemap === 'satellite') {
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics',
        maxZoom: 18
      }).addTo(tileGroup);
    } else if (basemap === 'hybrid') {
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics',
        maxZoom: 18
      }).addTo(tileGroup);
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 18,
        opacity: 0.85
      }).addTo(tileGroup);
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 18,
        opacity: 0.95
      }).addTo(tileGroup);
    } else if (basemap === 'topo') {
      L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
        attribution: 'Map data: &copy; OpenStreetMap contributors, SRTM | Map style: &copy; OpenTopoMap (CC-BY-SA)',
        maxZoom: 17
      }).addTo(tileGroup);
    } else {
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
      }).addTo(tileGroup);
    }
  }, [leafletReady, activeTab, basemap]);

  // Render Geologic Polygons, Potential Zones, and Assay Markers with Live Opacity
  React.useEffect(() => {
    if (!leafletReady || activeTab !== 'map' || !vectorLayerGroupRef.current) return;
    const L = window.L;
    const vectorGroup = vectorLayerGroupRef.current;
    vectorGroup.clearLayers();

    // 1. District Administrative Boundaries
    if (layerVisibility.districts) {
      DISTRICT_BOUNDS.forEach((d) => {
        L.polygon(d.coords, {
          color: d.color,
          weight: 1.5,
          dashArray: '4, 4',
          fillColor: d.color,
          fillOpacity: Math.min(0.12, polygonOpacity * 0.25)
        })
          .bindTooltip(`${d.name} District`, { sticky: true })
          .addTo(vectorGroup);
      });
    }

    // 2. DMR Geologic Formations
    if (layerVisibility.formations) {
      GEOLOGIC_FORMATIONS.forEach((f) => {
        L.polygon(f.coords, {
          color: f.color,
          weight: 2,
          fillColor: f.color,
          fillOpacity: polygonOpacity
        })
          .bindTooltip(`<b>${f.name} (${f.code})</b><br/>Age: ${f.age}<br/>${f.rockType}`, { sticky: true })
          .addTo(vectorGroup);
      });
    }

    // 3. DMR Dolomite Potential Zones
    if (layerVisibility.zones) {
      DMR_POTENTIAL_ZONES.forEach((z) => {
        const poly = L.polygon(z.coords, {
          color: '#f59e0b',
          weight: 2.5,
          dashArray: '6, 4',
          fillColor: '#f59e0b',
          fillOpacity: polygonOpacity
        });
        poly.bindTooltip(`<b>${z.id}</b> (${z.district})<br/>Area: ${z.areaSqKm} sq. km (${z.areaRai.toLocaleString()} Rai)`, { sticky: true });
        poly.on('click', () => {
          setSelectedZone(z);
          setSelectedSample(null);
        });
        poly.addTo(vectorGroup);
      });
    }

    // 4. Geochemical Assay Sample Markers
    if (layerVisibility.samples) {
      processedSamples.forEach((s) => {
        const marker = L.circleMarker([s.lat, s.lng], {
          radius: 7,
          color: '#ffffff',
          weight: 1.5,
          fillColor: s.gradeColor,
          fillOpacity: 0.95
        });

        const popupHtml = `
          <div style="font-family: sans-serif; min-width: 210px; color: #0f172a;">
            <div style="font-weight: 800; font-size: 13px; margin-bottom: 2px;">${s.id} (${s.district})</div>
            <div style="display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 10px; font-weight: 700; color: #fff; background: ${s.gradeColor}; margin-bottom: 6px;">
              ${s.grade}
            </div>
            <div style="font-size: 11px; border-top: 1px solid #e2e8f0; padding-top: 4px; line-height: 1.4;">
              <b>Formation:</b> ${s.formation}<br/>
              <b>MgO:</b> ${s.mgo}% | <b>CaO:</b> ${s.cao}%<br/>
              <b>SiO₂:</b> ${s.sio2}% | <b>Fe₂O₃:</b> ${s.fe2o3}%<br/>
              <b>Purity:</b> ${s.purity}% | <b>CCE:</b> ${s.cce}%
            </div>
          </div>
        `;
        marker.bindPopup(popupHtml);
        marker.bindTooltip(`${s.id} - ${s.grade}`);
        marker.on('click', () => {
          setSelectedSample(s);
          setSelectedZone(null);
        });
        marker.addTo(vectorGroup);
      });
    }
  }, [leafletReady, activeTab, layerVisibility, polygonOpacity, processedSamples]);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans flex flex-col antialiased">
      {/* HEADER BAR */}
      <header className="bg-slate-950 border-b border-slate-800 px-4 lg:px-8 py-3 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 sticky top-0 z-40 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-slate-950 shadow-md shadow-emerald-500/20">
            <Pickaxe className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-lg lg:text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300">
              Kanchanaburi Dolomite Resource & Industrial Potential Evaluator
            </h1>
            <p className="text-xs text-slate-400 font-medium flex flex-wrap items-center gap-2">
              <span>Department of Mineral Resources (DMR) Geological & Geochemical Assessment</span>
              <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px] font-mono">
                CRS Aligned: Indian 1975 (EPSG:24047) → WGS 84 (EPSG:32647 / 4326)
              </span>
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 self-end md:self-auto">
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white flex items-center gap-1.5 shadow-md shadow-emerald-600/30 transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Custom Sample</span>
          </button>
          
          <button
            onClick={exportCSV}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Export CSV Report</span>
          </button>
        </div>
      </header>

      {/* TOP KPI METRICS CARDS */}
      <section className="bg-slate-950/80 border-b border-slate-800/80 px-4 lg:px-8 py-3 grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-xl flex flex-col justify-between shadow-sm relative overflow-hidden group hover:border-slate-700 transition-all">
          <div className="absolute right-2 top-2 w-16 h-16 bg-emerald-500/5 rounded-full blur-xl group-hover:bg-emerald-500/10 transition-all" />
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Total Potential Area</span>
            <Layers className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2">
            <div className="text-xl lg:text-2xl font-black text-slate-100">
              {kpiData.totalAreaSqKm} <span className="text-xs font-normal text-slate-400">sq. km</span>
            </div>
            <div className="text-[11px] text-emerald-400 font-medium mt-0.5">
              ≈ {kpiData.totalAreaRai} Thai Rai (1 sq. km = 625 Rai)
            </div>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-xl flex flex-col justify-between shadow-sm relative overflow-hidden group hover:border-slate-700 transition-all">
          <div className="absolute right-2 top-2 w-16 h-16 bg-teal-500/5 rounded-full blur-xl group-hover:bg-teal-500/10 transition-all" />
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Estimated Minable Reserves</span>
            <Database className="w-4 h-4 text-teal-400" />
          </div>
          <div className="mt-2">
            <div className="text-xl lg:text-2xl font-black text-slate-100">
              {kpiData.totalReservesMT} <span className="text-xs font-normal text-slate-400">Million Tons</span>
            </div>
            <div className="text-[11px] text-teal-400 font-medium mt-0.5">
              Thick: {reserveParams.thickness}m | SG: {reserveParams.sg} | Rec: {reserveParams.recovery}%
            </div>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-xl flex flex-col justify-between shadow-sm relative overflow-hidden group hover:border-slate-700 transition-all">
          <div className="absolute right-2 top-2 w-16 h-16 bg-cyan-500/5 rounded-full blur-xl group-hover:bg-cyan-500/10 transition-all" />
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Mean MgO Purity</span>
            <Sparkles className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-2">
            <div className="text-xl lg:text-2xl font-black text-slate-100">
              {kpiData.avgMgO}% <span className="text-xs font-normal text-slate-400">MgO</span>
            </div>
            <div className="text-[11px] text-cyan-400 font-medium mt-0.5">
              {kpiData.avgPurity}% of Theoretical Pure Dolomite (21.86%)
            </div>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-xl flex flex-col justify-between shadow-sm relative overflow-hidden group hover:border-slate-700 transition-all">
          <div className="absolute right-2 top-2 w-16 h-16 bg-indigo-500/5 rounded-full blur-xl group-hover:bg-indigo-500/10 transition-all" />
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">High-Grade Industrial Samples</span>
            <ShieldCheck className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="mt-2">
            <div className="text-xl lg:text-2xl font-black text-slate-100">
              {kpiData.highGradeCount} <span className="text-xs font-normal text-slate-400">/ {kpiData.totalSamples} Samples</span>
            </div>
            <div className="text-[11px] text-indigo-400 font-medium mt-0.5">
              Glass & Ceramic + Refractory Grades
            </div>
          </div>
        </div>
      </section>

      {/* MAIN WORKSPACE: SIDEBAR + TABBED DASHBOARD */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        
        {/* LEFT CONTROL SIDEBAR */}
        <aside className="w-full lg:w-80 bg-slate-950 border-r border-slate-800 p-4 flex flex-col gap-5 overflow-y-auto max-h-[45vh] lg:max-h-none shrink-0">
          
          {/* Geochemical Cutoff Sliders */}
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-teal-400" />
                <span>Geochemical Grade Cutoffs</span>
              </h2>
              <button 
                onClick={() => setCutoffs(DEFAULT_CUTOFFS)}
                className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[10px] font-semibold text-teal-400 flex items-center gap-1 transition-colors cursor-pointer"
                title="Reset to DMR Standard Thresholds"
              >
                <RefreshCw className="w-2.5 h-2.5" /> Reset DMR Standards
              </button>
            </div>

            {/* Glass & Ceramic Grade Cutoffs */}
            <div className="bg-slate-900/80 p-3 rounded-xl border border-blue-900/50 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold text-blue-400">
                <span>Glass & Ceramic Grade</span>
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
              </div>
              <div>
                <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                  <span>Min MgO (%)</span>
                  <span className="font-bold text-slate-200">{cutoffs.glass_mgo.toFixed(1)}%</span>
                </div>
                <input 
                  type="range" min="18.0" max="21.5" step="0.1" 
                  value={cutoffs.glass_mgo}
                  onChange={(e) => setCutoffs({...cutoffs, glass_mgo: parseFloat(e.target.value)})}
                  className="w-full accent-blue-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>
              <div>
                <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                  <span>Max Fe₂O₃ (%)</span>
                  <span className="font-bold text-slate-200">{cutoffs.glass_fe2o3.toFixed(2)}%</span>
                </div>
                <input 
                  type="range" min="0.02" max="0.50" step="0.01" 
                  value={cutoffs.glass_fe2o3}
                  onChange={(e) => setCutoffs({...cutoffs, glass_fe2o3: parseFloat(e.target.value)})}
                  className="w-full accent-blue-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>
            </div>

            {/* Refractory & Metallurgical Grade Cutoffs */}
            <div className="bg-slate-900/80 p-3 rounded-xl border border-red-900/50 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold text-red-400">
                <span>Refractory & Metallurgical</span>
                <span className="w-2.5 h-2.5 rounded-full bg-red-600" />
              </div>
              <div>
                <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                  <span>Min MgO (%)</span>
                  <span className="font-bold text-slate-200">{cutoffs.ref_mgo.toFixed(1)}%</span>
                </div>
                <input 
                  type="range" min="18.5" max="21.5" step="0.1" 
                  value={cutoffs.ref_mgo}
                  onChange={(e) => setCutoffs({...cutoffs, ref_mgo: parseFloat(e.target.value)})}
                  className="w-full accent-red-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>
              <div>
                <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                  <span>Max SiO₂ (%)</span>
                  <span className="font-bold text-slate-200">{cutoffs.ref_sio2.toFixed(1)}%</span>
                </div>
                <input 
                  type="range" min="0.2" max="3.0" step="0.1" 
                  value={cutoffs.ref_sio2}
                  onChange={(e) => setCutoffs({...cutoffs, ref_sio2: parseFloat(e.target.value)})}
                  className="w-full accent-red-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>
              <div>
                <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                  <span>Max Fe₂O₃ (%)</span>
                  <span className="font-bold text-slate-200">{cutoffs.ref_fe2o3.toFixed(2)}%</span>
                </div>
                <input 
                  type="range" min="0.1" max="1.5" step="0.05" 
                  value={cutoffs.ref_fe2o3}
                  onChange={(e) => setCutoffs({...cutoffs, ref_fe2o3: parseFloat(e.target.value)})}
                  className="w-full accent-red-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>
            </div>

            {/* Agricultural & Soil Conditioning Grade Cutoffs */}
            <div className="bg-slate-900/80 p-3 rounded-xl border border-green-900/50 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold text-green-400">
                <span>Agricultural & Soil Conditioning</span>
                <span className="w-2.5 h-2.5 rounded-full bg-green-600" />
              </div>
              <div>
                <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                  <span>Min CCE / Neutralizing Value (%)</span>
                  <span className="font-bold text-slate-200">{cutoffs.ag_cce.toFixed(1)}%</span>
                </div>
                <input 
                  type="range" min="80.0" max="105.0" step="1.0" 
                  value={cutoffs.ag_cce}
                  onChange={(e) => setCutoffs({...cutoffs, ag_cce: parseFloat(e.target.value)})}
                  className="w-full accent-green-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>
              <p className="text-[10px] text-slate-500">
                * Remaining samples default to Construction & Aggregate Grade.
              </p>
            </div>
          </div>

          {/* Reserve Estimation Parameters */}
          <div className="bg-slate-900/90 p-3.5 rounded-xl border border-slate-800 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Pickaxe className="w-3.5 h-3.5 text-amber-400" />
              <span>Reserve Estimation Parameters</span>
            </h2>
            <div>
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Avg Minable Thickness (m)</span>
                <span className="font-bold text-amber-400">{reserveParams.thickness} m</span>
              </div>
              <input 
                type="range" min="5" max="50" step="1" 
                value={reserveParams.thickness}
                onChange={(e) => setReserveParams({...reserveParams, thickness: parseInt(e.target.value, 10)})}
                className="w-full accent-amber-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Specific Gravity (t/m³)</span>
                <span className="font-bold text-amber-400">{reserveParams.sg.toFixed(2)} t/m³</span>
              </div>
              <input 
                type="range" min="2.50" max="3.00" step="0.05" 
                value={reserveParams.sg}
                onChange={(e) => setReserveParams({...reserveParams, sg: parseFloat(e.target.value)})}
                className="w-full accent-amber-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Mining Recovery (%)</span>
                <span className="font-bold text-amber-400">{reserveParams.recovery}%</span>
              </div>
              <input 
                type="range" min="40" max="95" step="5" 
                value={reserveParams.recovery}
                onChange={(e) => setReserveParams({...reserveParams, recovery: parseInt(e.target.value, 10)})}
                className="w-full accent-amber-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>
          </div>

        </aside>

        {/* MAIN DASHBOARD AREA */}
        <main className="flex-1 bg-slate-900 flex flex-col overflow-hidden">
          
          {/* TAB NAVIGATION HEADER */}
          <div className="bg-slate-950 border-b border-slate-800 px-4 pt-3 flex items-center justify-between shrink-0 overflow-x-auto">
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('map')}
                className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-all flex items-center gap-2 border-t border-x cursor-pointer whitespace-nowrap ${
                  activeTab === 'map'
                    ? 'bg-slate-900 border-slate-700 text-emerald-400 shadow-sm'
                    : 'bg-slate-950 border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Compass className="w-4 h-4" />
                <span>1. Interactive Geospatial Map</span>
              </button>

              <button
                onClick={() => setActiveTab('charts')}
                className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-all flex items-center gap-2 border-t border-x cursor-pointer whitespace-nowrap ${
                  activeTab === 'charts'
                    ? 'bg-slate-900 border-slate-700 text-teal-400 shadow-sm'
                    : 'bg-slate-950 border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>2. Geochemical Analysis & Charts</span>
              </button>

              <button
                onClick={() => setActiveTab('table')}
                className={`px-4 py-2 text-xs font-bold rounded-t-lg transition-all flex items-center gap-2 border-t border-x cursor-pointer whitespace-nowrap ${
                  activeTab === 'table'
                    ? 'bg-slate-900 border-slate-700 text-cyan-400 shadow-sm'
                    : 'bg-slate-950 border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Database className="w-4 h-4" />
                <span>3. Sample Explorer & Export</span>
              </button>
            </div>

            <div className="hidden xl:flex items-center gap-2 pb-2 text-[11px] text-slate-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Kanchanaburi Province (Center: 14.35°N, 99.15°E | UTM 47N)</span>
            </div>
          </div>

          {/* TAB CONTENT PANELS */}
          <div className="flex-1 p-4 overflow-y-auto bg-slate-900">
            
            {/* ========================================================================= */}
            {/* TAB 1: INTERACTIVE GEOSPATIAL MAP VIEW */}
            {/* ========================================================================= */}
            {activeTab === 'map' && (
              <div className="h-full flex flex-col lg:flex-row gap-4">
                
                {/* LEAFLET SATELLITE & GIS MAP CONTAINER */}
                <div className="flex-1 bg-slate-950 rounded-2xl border border-slate-800 p-2 relative overflow-hidden flex flex-col min-h-[540px]">
                  
                  {/* TOP-RIGHT FLOATING BASEMAP SWITCHER & OPACITY CONTROL PANEL */}
                  <div className="absolute top-4 right-4 z-[1000] w-72 bg-slate-950/92 backdrop-blur-md border border-slate-700/90 p-3.5 rounded-xl shadow-2xl space-y-3 text-xs">
                    <div>
                      <div className="font-bold text-slate-200 flex items-center justify-between mb-2">
                        <span className="flex items-center gap-1.5">
                          <Compass className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Basemap Layer</span>
                        </span>
                        <span className="text-[10px] font-mono text-emerald-400 uppercase">{basemap}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {[
                          { id: 'satellite', label: 'Satellite Imagery' },
                          { id: 'hybrid', label: 'Hybrid + Roads' },
                          { id: 'topo', label: 'Topographic' },
                          { id: 'street', label: 'Street Map' }
                        ].map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setBasemap(item.id)}
                            className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold border text-left transition-all cursor-pointer flex items-center gap-1.5 ${
                              basemap === item.id
                                ? 'bg-emerald-600/25 border-emerald-500 text-emerald-300 shadow-sm'
                                : 'bg-slate-900/90 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                            }`}
                          >
                            <span className={`w-2 h-2 rounded-full shrink-0 ${basemap === item.id ? 'bg-emerald-400' : 'bg-slate-600'}`} />
                            <span className="truncate">{item.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Polygon Opacity Slider (0% - 100%) */}
                    <div className="pt-2 border-t border-slate-800">
                      <div className="flex justify-between text-[11px] text-slate-300 mb-1">
                        <span className="font-semibold">Geology & Zone Opacity</span>
                        <span className="font-mono font-bold text-amber-400">{Math.round(polygonOpacity * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={polygonOpacity}
                        onChange={(e) => setPolygonOpacity(parseFloat(e.target.value))}
                        className="w-full accent-amber-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                      />
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        Lower opacity to inspect satellite quarries & road access.
                      </p>
                    </div>

                    {/* Quick Layer Visibility Checkboxes */}
                    <div className="pt-2 border-t border-slate-800 space-y-1.5">
                      <span className="font-bold text-slate-300 flex items-center gap-1 text-[11px]">
                        <Layers className="w-3 h-3 text-teal-400" /> Overlay Visibility
                      </span>
                      <div className="grid grid-cols-1 gap-1 text-[11px]">
                        <label className="flex items-center gap-2 text-slate-300 cursor-pointer hover:text-white">
                          <input
                            type="checkbox"
                            checked={layerVisibility.formations}
                            onChange={(e) => setLayerVisibility({ ...layerVisibility, formations: e.target.checked })}
                            className="rounded accent-blue-500"
                          />
                          <span>Geologic Formations (Ots, Pr, CPk)</span>
                        </label>
                        <label className="flex items-center gap-2 text-slate-300 cursor-pointer hover:text-white">
                          <input
                            type="checkbox"
                            checked={layerVisibility.zones}
                            onChange={(e) => setLayerVisibility({ ...layerVisibility, zones: e.target.checked })}
                            className="rounded accent-amber-500"
                          />
                          <span>DMR Potential Zones</span>
                        </label>
                        <label className="flex items-center gap-2 text-slate-300 cursor-pointer hover:text-white">
                          <input
                            type="checkbox"
                            checked={layerVisibility.samples}
                            onChange={(e) => setLayerVisibility({ ...layerVisibility, samples: e.target.checked })}
                            className="rounded accent-emerald-500"
                          />
                          <span>Assay Sample Markers</span>
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Leaflet Map Canvas */}
                  <div className="flex-1 w-full h-full relative bg-slate-900 rounded-xl overflow-hidden min-h-[500px]">
                    <div ref={mapContainerRef} className="w-full h-full min-h-[500px] z-0" />
                    {!leafletReady && (
                      <div className="absolute inset-0 flex items-center justify-center bg-slate-950/80 text-xs text-slate-300">
                        Loading Satellite & Topographic Tile Layers...
                      </div>
                    )}

                    {/* Map Legend Footer */}
                    <div className="absolute bottom-3 left-3 right-3 z-[999] bg-slate-950/90 backdrop-blur border border-slate-800 p-2.5 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs pointer-events-auto">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-bold text-slate-300">Grade Legend:</span>
                        <div className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block"></span>
                          <span className="text-slate-300">Glass & Ceramic</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block"></span>
                          <span className="text-slate-300">Refractory</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-green-600 inline-block"></span>
                          <span className="text-slate-300">Agricultural</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-slate-500 inline-block"></span>
                          <span className="text-slate-300">Construction</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-slate-400">
                        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-blue-500/40 border border-blue-500 inline-block" /> Ots</span>
                        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-emerald-500/40 border border-emerald-500 inline-block" /> Pr</span>
                        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-amber-500/40 border border-amber-500 inline-block" /> CPk</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* SAMPLE / ZONE INSPECTOR DETAIL PANEL */}
                <div className="w-full lg:w-96 bg-slate-950 rounded-2xl border border-slate-800 p-4 flex flex-col justify-between">
                  {selectedSample ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                        <div>
                          <span className="text-xs text-emerald-400 font-mono font-semibold">{selectedSample.id}</span>
                          <h3 className="text-base font-bold text-slate-100">{selectedSample.district} District</h3>
                        </div>
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold text-white shadow-sm" style={{ backgroundColor: selectedSample.gradeColor }}>
                          {selectedSample.grade}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                          <span className="text-slate-400 block text-[10px]">Geologic Formation</span>
                          <span className="font-semibold text-slate-200">{selectedSample.formation}</span>
                        </div>
                        <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                          <span className="text-slate-400 block text-[10px]">UTM Zone 47N (WGS 84)</span>
                          <span className="font-mono text-slate-200">{selectedSample.easting}E, {selectedSample.northing}N</span>
                        </div>
                      </div>

                      {/* Chemical Oxides Breakdown */}
                      <div>
                        <h4 className="text-xs font-bold text-slate-300 mb-2">Major Oxide Composition (wt. %)</h4>
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          <div className="bg-slate-900 p-2 rounded-lg text-center border border-slate-800">
                            <span className="text-[10px] text-slate-400 block">MgO</span>
                            <span className="text-base font-bold text-emerald-400">{selectedSample.mgo}%</span>
                          </div>
                          <div className="bg-slate-900 p-2 rounded-lg text-center border border-slate-800">
                            <span className="text-[10px] text-slate-400 block">CaO</span>
                            <span className="text-base font-bold text-blue-400">{selectedSample.cao}%</span>
                          </div>
                          <div className="bg-slate-900 p-2 rounded-lg text-center border border-slate-800">
                            <span className="text-[10px] text-slate-400 block">SiO₂</span>
                            <span className="text-base font-bold text-amber-400">{selectedSample.sio2}%</span>
                          </div>
                          <div className="bg-slate-900 p-2 rounded-lg text-center border border-slate-800">
                            <span className="text-[10px] text-slate-400 block">Fe₂O₃</span>
                            <span className="text-base font-bold text-red-400">{selectedSample.fe2o3}%</span>
                          </div>
                          <div className="bg-slate-900 p-2 rounded-lg text-center border border-slate-800">
                            <span className="text-[10px] text-slate-400 block">Al₂O₃</span>
                            <span className="text-base font-bold text-slate-300">{selectedSample.al2o3}%</span>
                          </div>
                          <div className="bg-slate-900 p-2 rounded-lg text-center border border-slate-800">
                            <span className="text-[10px] text-slate-400 block">LOI</span>
                            <span className="text-base font-bold text-slate-300">{selectedSample.loi}%</span>
                          </div>
                        </div>
                      </div>

                      {/* Calculated Geochemical Indices */}
                      <div className="space-y-2 bg-slate-900 p-3 rounded-xl border border-slate-800 text-xs">
                        <div className="flex justify-between border-b border-slate-800 pb-1.5">
                          <span className="text-slate-400">Theoretical Dolomite Purity:</span>
                          <span className="font-bold text-emerald-400">{selectedSample.purity}%</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-800 pb-1.5">
                          <span className="text-slate-400">CaO / MgO Weight Ratio:</span>
                          <span className="font-bold text-slate-200">{selectedSample.caoMgoRatio}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">CCE (Neutralizing Value):</span>
                          <span className="font-bold text-teal-400">{selectedSample.cce}%</span>
                        </div>
                      </div>

                      {/* Industrial Suitability */}
                      <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 text-xs space-y-1">
                        <span className="font-bold text-slate-300 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Recommended Industrial Application:</span>
                        </span>
                        <p className="text-slate-400 leading-relaxed text-[11px]">
                          {selectedSample.industrialApp}
                        </p>
                      </div>
                    </div>
                  ) : selectedZone ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                        <div>
                          <span className="text-xs text-amber-400 font-mono font-semibold">DMR MINERAL ZONE</span>
                          <h3 className="text-base font-bold text-slate-100">{selectedZone.id}</h3>
                        </div>
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                          {selectedZone.potLevel}
                        </span>
                      </div>

                      <div className="space-y-2.5 bg-slate-900 p-3.5 rounded-xl border border-slate-800 text-xs">
                        <div className="flex justify-between border-b border-slate-800 pb-2">
                          <span className="text-slate-400">District:</span>
                          <span className="font-bold text-slate-200">{selectedZone.district}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-800 pb-2">
                          <span className="text-slate-400">Host Formation:</span>
                          <span className="font-bold text-emerald-400">{selectedZone.formation}</span>
                        </div>
                        <div className="flex justify-between border-b border-slate-800 pb-2">
                          <span className="text-slate-400">Mapped Surface Area:</span>
                          <span className="font-bold text-slate-200">{selectedZone.areaSqKm} sq. km ({selectedZone.areaRai.toLocaleString()} Rai)</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Zone Est. Reserves:</span>
                          <span className="font-bold text-teal-400">
                            {((selectedZone.areaSqKm * 1_000_000 * reserveParams.thickness * reserveParams.sg * (reserveParams.recovery / 100)) / 1_000_000).toFixed(1)} Million Tons
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500">
                      <MapPin className="w-12 h-12 stroke-1 text-slate-600 mb-2 animate-bounce" />
                      <h4 className="text-sm font-bold text-slate-300 mb-1">
                        Select a Sample Node or DMR Zone
                      </h4>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        Click on any color-coded geochemical sample marker or dashed DMR mineral potential zone on the map to inspect detailed assay compositions and reserve metrics.
                      </p>
                    </div>
                  )}

                  <div className="mt-4 pt-3 border-t border-slate-800 text-center text-[10px] text-slate-500">
                    Department of Mineral Resources, Thailand (DMR) Standards
                  </div>
                </div>
              </div>
            )}

            {/* ========================================================================= */}
            {/* TAB 2: GEOCHEMICAL ANALYSIS & CHARTS */}
            {/* ========================================================================= */}
            {activeTab === 'charts' && (
              <div className="space-y-6">
                
                {/* CHARTS ROW */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  {/* Interactive Scatter Plot: MgO vs Fe2O3 */}
                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex flex-col justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-200 flex items-center justify-between mb-1">
                        <span>MgO (%) vs. Fe₂O₃ (%) Industrial Classification</span>
                        <span className="text-xs font-normal text-teal-400">Live Cutoff Overlay</span>
                      </h3>
                      <p className="text-xs text-slate-400 mb-4">
                        Dashed reference lines dynamically track the sidebar cutoff sliders.
                      </p>

                      {/* SVG Scatter Chart */}
                      <div className="w-full h-64 relative bg-slate-900 rounded-xl border border-slate-800 p-4">
                        <svg viewBox="0 0 400 240" className="w-full h-full">
                          {/* Axes */}
                          <line x1="45" y1="20" x2="45" y2="200" stroke="#475569" strokeWidth="1" />
                          <line x1="45" y1="200" x2="380" y2="200" stroke="#475569" strokeWidth="1" />
                          
                          {/* Y-axis Ticks */}
                          {[0, 0.5, 1.0, 1.5, 2.0, 2.5].map((val) => {
                            const y = 200 - (val / 2.5) * 180;
                            return (
                              <g key={val}>
                                <line x1="41" y1={y} x2="380" y2={y} stroke="#1e293b" strokeWidth="0.6" />
                                <text x="38" y={y + 3} fill="#94a3b8" fontSize="8" textAnchor="end">{val.toFixed(1)}</text>
                              </g>
                            );
                          })}

                          {/* X-axis Ticks */}
                          {[12, 14, 16, 18, 20, 22].map((val) => {
                            const x = 45 + ((val - 12) / 10) * 335;
                            return (
                              <g key={val}>
                                <line x1={x} y1="20" x2={x} y2="204" stroke="#1e293b" strokeWidth="0.6" />
                                <text x={x} y="213" fill="#94a3b8" fontSize="8" textAnchor="middle">{val}%</text>
                              </g>
                            );
                          })}

                          {/* Cutoff Reference Lines */}
                          {/* Refractory Min MgO */}
                          <line 
                            x1={45 + ((cutoffs.ref_mgo - 12) / 10) * 335} y1="20" 
                            x2={45 + ((cutoffs.ref_mgo - 12) / 10) * 335} y2="200" 
                            stroke="#ef4444" strokeWidth="1.5" strokeDasharray="4 4" 
                          />
                          <text x={45 + ((cutoffs.ref_mgo - 12) / 10) * 335 + 4} y="32" fill="#ef4444" fontSize="8" fontWeight="bold">
                            Ref MgO Min ({cutoffs.ref_mgo}%)
                          </text>

                          {/* Glass Max Fe2O3 */}
                          <line 
                            x1="45" y1={200 - (cutoffs.glass_fe2o3 / 2.5) * 180} 
                            x2="380" y2={200 - (cutoffs.glass_fe2o3 / 2.5) * 180} 
                            stroke="#3b82f6" strokeWidth="1.5" strokeDasharray="4 4" 
                          />
                          <text x="245" y={200 - (cutoffs.glass_fe2o3 / 2.5) * 180 - 4} fill="#3b82f6" fontSize="8" fontWeight="bold">
                            Glass Fe₂O₃ Max ({cutoffs.glass_fe2o3}%)
                          </text>

                          {/* Scatter Points */}
                          {processedSamples.map((s) => {
                            const cx = 45 + ((Math.max(12, Math.min(22, s.mgo)) - 12) / 10) * 335;
                            const cy = 200 - (Math.min(2.5, s.fe2o3) / 2.5) * 180;
                            return (
                              <circle 
                                key={s.id} 
                                cx={cx} cy={cy} r="5" 
                                fill={s.gradeColor} stroke="#ffffff" strokeWidth="1"
                                className="cursor-pointer hover:r-7 transition-all"
                              >
                                <title>{`${s.id} (${s.district}): MgO ${s.mgo}%, Fe2O3 ${s.fe2o3}% → ${s.grade}`}</title>
                              </circle>
                            );
                          })}

                          {/* Axis Titles */}
                          <text x="212" y="230" fill="#cbd5e1" fontSize="9.5" fontWeight="bold" textAnchor="middle">MgO Weight Percentage (%)</text>
                          <text x="12" y="110" fill="#cbd5e1" fontSize="9.5" fontWeight="bold" textAnchor="middle" transform="rotate(-90 12 110)">Fe₂O₃ (%)</text>
                        </svg>
                      </div>
                    </div>
                  </div>

                  {/* Grouped Comparison Chart: Mean Oxides by Geologic Formation */}
                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex flex-col justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-200 mb-1">
                        Mean Oxide Composition by Geologic Formation
                      </h3>
                      <p className="text-xs text-slate-400 mb-4">
                        Comparing Ordovician Thung Song Group (Ots), Permian Ratburi Group (Pr), and Kaeng Krachan Group (CPk).
                      </p>

                      <div className="w-full h-64 bg-slate-900 rounded-xl border border-slate-800 p-4 flex flex-col justify-between">
                        <div className="space-y-4 my-auto">
                          {GEOLOGIC_FORMATIONS.map((f) => {
                            const formSamples = processedSamples.filter(s => s.formation === f.name);
                            const avgMgO = formSamples.length ? (formSamples.reduce((a,b) => a + b.mgo, 0)/formSamples.length).toFixed(2) : "0.00";
                            const avgCaO = formSamples.length ? (formSamples.reduce((a,b) => a + b.cao, 0)/formSamples.length).toFixed(2) : "0.00";
                            const avgSiO2 = formSamples.length ? (formSamples.reduce((a,b) => a + b.sio2, 0)/formSamples.length).toFixed(2) : "0.00";
                            const avgFe2O3 = formSamples.length ? (formSamples.reduce((a,b) => a + b.fe2o3, 0)/formSamples.length).toFixed(2) : "0.00";

                            return (
                              <div key={f.code} className="space-y-1.5">
                                <div className="flex flex-wrap justify-between text-xs">
                                  <span className="font-bold text-slate-200">{f.name} ({f.code}) <span className="text-[10px] font-normal text-slate-400">n={formSamples.length}</span></span>
                                  <span className="text-[11px] text-slate-400 font-mono">
                                    MgO: <b className="text-emerald-400">{avgMgO}%</b> | CaO: <b className="text-blue-400">{avgCaO}%</b> | SiO₂: <b className="text-amber-400">{avgSiO2}%</b> | Fe₂O₃: <b className="text-red-400">{avgFe2O3}%</b>
                                  </span>
                                </div>
                                <div className="h-3.5 w-full bg-slate-800 rounded-full overflow-hidden flex">
                                  <div style={{ width: `${(parseFloat(avgMgO)/60)*100}%` }} className="bg-emerald-500 h-full" title={`Mean MgO: ${avgMgO}%`} />
                                  <div style={{ width: `${(parseFloat(avgCaO)/60)*100}%` }} className="bg-blue-500 h-full" title={`Mean CaO: ${avgCaO}%`} />
                                  <div style={{ width: `${(parseFloat(avgSiO2)/60)*100}%` }} className="bg-amber-500 h-full" title={`Mean SiO2: ${avgSiO2}%`} />
                                  <div style={{ width: `${(parseFloat(avgFe2O3)/60)*100}%` }} className="bg-red-500 h-full" title={`Mean Fe2O3: ${avgFe2O3}%`} />
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <div className="flex flex-wrap items-center justify-center gap-5 pt-2.5 border-t border-slate-800 text-xs">
                          <span className="flex items-center gap-1.5 text-slate-300">
                            <span className="w-3 h-3 rounded bg-emerald-500 inline-block" /> MgO
                          </span>
                          <span className="flex items-center gap-1.5 text-slate-300">
                            <span className="w-3 h-3 rounded bg-blue-500 inline-block" /> CaO
                          </span>
                          <span className="flex items-center gap-1.5 text-slate-300">
                            <span className="w-3 h-3 rounded bg-amber-500 inline-block" /> SiO₂
                          </span>
                          <span className="flex items-center gap-1.5 text-slate-300">
                            <span className="w-3 h-3 rounded bg-red-500 inline-block" /> Fe₂O₃
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>

                {/* INDUSTRIAL SPECIFICATION BENCHMARKS */}
                <div>
                  <h3 className="text-base font-bold text-slate-200 mb-3 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    <span>Industrial Grade Classification Benchmarks</span>
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-slate-950 p-4 rounded-xl border border-blue-900/40 space-y-2">
                      <span className="px-2 py-0.5 rounded bg-blue-950 text-blue-400 border border-blue-800 text-[10px] font-bold">
                        Glass & Ceramic Grade
                      </span>
                      <h4 className="text-sm font-bold text-slate-200">Float Glass & Ceramic Glazes</h4>
                      <ul className="text-xs text-slate-400 space-y-1 list-disc list-inside">
                        <li>MgO ≥ {cutoffs.glass_mgo}%</li>
                        <li>Fe₂O₃ ≤ {cutoffs.glass_fe2o3}% (Ultra-low iron)</li>
                        <li>SiO₂ ≤ 1.5%</li>
                      </ul>
                      <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-900">
                        Prevents iron-induced green tint in clear sheet and container glass.
                      </p>
                    </div>

                    <div className="bg-slate-950 p-4 rounded-xl border border-red-900/40 space-y-2">
                      <span className="px-2 py-0.5 rounded bg-red-950 text-red-400 border border-red-800 text-[10px] font-bold">
                        Refractory & Metallurgical
                      </span>
                      <h4 className="text-sm font-bold text-slate-200">Steel Furnaces & Flux</h4>
                      <ul className="text-xs text-slate-400 space-y-1 list-disc list-inside">
                        <li>MgO ≥ {cutoffs.ref_mgo}%</li>
                        <li>SiO₂ ≤ {cutoffs.ref_sio2}%</li>
                        <li>Fe₂O₃ ≤ {cutoffs.ref_fe2o3}%</li>
                      </ul>
                      <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-900">
                        High refractoriness and low silica required for basic oxygen furnace linings.
                      </p>
                    </div>

                    <div className="bg-slate-950 p-4 rounded-xl border border-green-900/40 space-y-2">
                      <span className="px-2 py-0.5 rounded bg-green-950 text-green-400 border border-green-800 text-[10px] font-bold">
                        Agricultural & Soil Conditioning
                      </span>
                      <h4 className="text-sm font-bold text-slate-200">Aglime & Soil Amendment</h4>
                      <ul className="text-xs text-slate-400 space-y-1 list-disc list-inside">
                        <li>CCE ≥ {cutoffs.ag_cce}%</li>
                        <li>MgO ≥ 16.5%</li>
                        <li>Higher SiO₂ / Fe₂O₃ tolerance</li>
                      </ul>
                      <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-900">
                        Neutralizes acidic tropical soils and supplies essential Ca & Mg nutrients.
                      </p>
                    </div>

                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                      <span className="px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-700 text-[10px] font-bold">
                        Construction & Aggregate
                      </span>
                      <h4 className="text-sm font-bold text-slate-200">Crushed Stone & Fillers</h4>
                      <ul className="text-xs text-slate-400 space-y-1 list-disc list-inside">
                        <li>Below chemical-grade MgO cutoffs</li>
                        <li>Elevated SiO₂ or Fe₂O₃</li>
                        <li>Governed by physical strength</li>
                      </ul>
                      <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-900">
                        Used for highway road base, concrete aggregate, and industrial fillers.
                      </p>
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* ========================================================================= */}
            {/* TAB 3: SAMPLE EXPLORER, ADD CUSTOM SAMPLE & EXPORT */}
            {/* ========================================================================= */}
            {activeTab === 'table' && (
              <div className="bg-slate-950 rounded-2xl border border-slate-800 p-4 space-y-4">
                
                {/* FILTER & SEARCH TOOLBAR */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900 p-3 rounded-xl border border-slate-800">
                  <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                    <div className="relative w-full sm:w-64">
                      <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2" />
                      <input 
                        type="text" 
                        placeholder="Search by Sample ID..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <select
                      value={filterDistrict}
                      onChange={e => setFilterDistrict(e.target.value)}
                      className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none"
                    >
                      <option value="ALL">All Districts</option>
                      <option value="Sai Yok">Sai Yok</option>
                      <option value="Mueang Kanchanaburi">Mueang Kanchanaburi</option>
                      <option value="Si Sawat">Si Sawat</option>
                      <option value="Thong Pha Phum">Thong Pha Phum</option>
                    </select>

                    <select
                      value={filterGrade}
                      onChange={e => setFilterGrade(e.target.value)}
                      className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none"
                    >
                      <option value="ALL">All Industrial Grades</option>
                      <option value="Glass & Ceramic Grade">Glass & Ceramic Grade</option>
                      <option value="Refractory & Metallurgical Grade">Refractory & Metallurgical Grade</option>
                      <option value="Agricultural & Soil Conditioning">Agricultural & Soil Conditioning</option>
                      <option value="Construction & Aggregate Grade">Construction & Aggregate Grade</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => setIsModalOpen(true)}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-emerald-400 flex items-center gap-1.5 cursor-pointer"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>Add Sample</span>
                    </button>
                    <button
                      onClick={exportCSV}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Export CSV Report</span>
                    </button>
                  </div>
                </div>

                {/* DATA TABLE */}
                <div className="overflow-x-auto rounded-xl border border-slate-800">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-900 text-slate-400 font-bold border-b border-slate-800">
                      <tr>
                        <th className="p-3">Sample ID</th>
                        <th className="p-3">District</th>
                        <th className="p-3">Formation</th>
                        <th className="p-3">MgO (%)</th>
                        <th className="p-3">CaO (%)</th>
                        <th className="p-3">SiO₂ (%)</th>
                        <th className="p-3">Fe₂O₃ (%)</th>
                        <th className="p-3">Purity (%)</th>
                        <th className="p-3">CCE (%)</th>
                        <th className="p-3">Industrial Grade</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 bg-slate-950">
                      {processedSamples
                        .filter(s => {
                          const matchesQuery = s.id.toLowerCase().includes(searchQuery.toLowerCase());
                          const matchesDist = filterDistrict === 'ALL' || s.district === filterDistrict;
                          const matchesGrade = filterGrade === 'ALL' || s.grade === filterGrade;
                          return matchesQuery && matchesDist && matchesGrade;
                        })
                        .map(s => (
                          <tr key={s.id} className="hover:bg-slate-900/50 transition-colors">
                            <td className="p-3 font-mono font-bold text-emerald-400">{s.id}</td>
                            <td className="p-3">{s.district}</td>
                            <td className="p-3 text-slate-400">{s.formation}</td>
                            <td className="p-3 font-bold text-emerald-400">{s.mgo}%</td>
                            <td className="p-3 font-bold text-blue-400">{s.cao}%</td>
                            <td className="p-3 text-amber-400">{s.sio2}%</td>
                            <td className="p-3 text-red-400">{s.fe2o3}%</td>
                            <td className="p-3 text-slate-200">{s.purity}%</td>
                            <td className="p-3 text-teal-400 font-semibold">{s.cce}%</td>
                            <td className="p-3">
                              <span 
                                className="px-2 py-0.5 rounded-full text-[10px] font-bold text-white inline-block"
                                style={{ backgroundColor: s.gradeColor }}
                              >
                                {s.grade}
                              </span>
                            </td>
                          </tr>
                        ))
                      }
                    </tbody>
                  </table>
                </div>

              </div>
            )}

          </div>
        </main>
      </div>

      {/* MODAL: ADD NEW CUSTOM GEOCHEMICAL SAMPLE */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-emerald-400" />
                <span>Add Custom Geochemical Assay Sample</span>
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSample} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Sample ID</label>
                  <input 
                    type="text" required value={newSample.id}
                    onChange={e => setNewSample({...newSample, id: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">District</label>
                  <select 
                    value={newSample.district}
                    onChange={e => setNewSample({...newSample, district: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200"
                  >
                    <option value="Sai Yok">Sai Yok</option>
                    <option value="Mueang Kanchanaburi">Mueang Kanchanaburi</option>
                    <option value="Si Sawat">Si Sawat</option>
                    <option value="Thong Pha Phum">Thong Pha Phum</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Geologic Formation</label>
                  <select 
                    value={newSample.formation}
                    onChange={e => setNewSample({...newSample, formation: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200"
                  >
                    <option value="Thung Song Group">Thung Song Group</option>
                    <option value="Ratburi Group">Ratburi Group</option>
                    <option value="Kaeng Krachan Group">Kaeng Krachan Group</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Latitude (WGS 84)</label>
                  <input 
                    type="number" step="0.01" min="13.8" max="15.0" required value={newSample.lat}
                    onChange={e => setNewSample({...newSample, lat: parseFloat(e.target.value)})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Longitude (WGS 84)</label>
                  <input 
                    type="number" step="0.01" min="98.3" max="99.8" required value={newSample.lng}
                    onChange={e => setNewSample({...newSample, lng: parseFloat(e.target.value)})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200"
                  />
                </div>
              </div>

              {/* Major Oxides Input */}
              <div className="grid grid-cols-3 gap-3 pt-2">
                <div>
                  <label className="text-slate-400 block mb-1">MgO (%)</label>
                  <input 
                    type="number" step="0.01" min="0" max="25" required value={newSample.mgo}
                    onChange={e => setNewSample({...newSample, mgo: parseFloat(e.target.value)})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-emerald-400 font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">CaO (%)</label>
                  <input 
                    type="number" step="0.01" min="0" max="55" required value={newSample.cao}
                    onChange={e => setNewSample({...newSample, cao: parseFloat(e.target.value)})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-blue-400 font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">SiO₂ (%)</label>
                  <input 
                    type="number" step="0.01" min="0" max="50" required value={newSample.sio2}
                    onChange={e => setNewSample({...newSample, sio2: parseFloat(e.target.value)})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Fe₂O₃ (%)</label>
                  <input 
                    type="number" step="0.01" min="0" max="15" required value={newSample.fe2o3}
                    onChange={e => setNewSample({...newSample, fe2o3: parseFloat(e.target.value)})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-red-400"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Al₂O₃ (%)</label>
                  <input 
                    type="number" step="0.01" min="0" max="15" required value={newSample.al2o3}
                    onChange={e => setNewSample({...newSample, al2o3: parseFloat(e.target.value)})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-300"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-500 shadow-md shadow-emerald-600/30 cursor-pointer"
                >
                  Classify & Plot Sample
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
