/* =====================================================================
   Verkehrszeichenplaner RSA 21 – Planungshilfe
   Werte: RSA 21 (FGSV 370, Ausgabe 2021) Teil A–C und Regelpläne B/C als Kenndaten
   (Maße, Entfernungen, Zeichenfolgen; keine Planzeichnungen oder Texte übernommen);
   Hamburg: BIS-Anleitung Verkehrszeichenplan (11/2025). Maßgeblich bleiben die Originaltexte.

   Alle Dateien in dev/src/js werden beim Build in der Reihenfolge ihrer Nummer
   zu einem Skript zusammengefügt und teilen sich einen Gültigkeitsbereich.
   ===================================================================== */
const MODUS=/*MODUS*/"live",VERSION=/*VERSION*/"dev";
// Bibliotheken, die erst bei Bedarf geladen werden
const LIB={
 ml:'vendor/maplibre/maplibre-gl-csp.js',mlcss:'vendor/maplibre/maplibre-gl.css',mlworker:'vendor/maplibre/maplibre-gl-csp-worker.js',mlbridge:'vendor/maplibre/leaflet-maplibre-gl.js',
 pdf:'vendor/pdfjs/pdf.min.js',pdfworker:'vendor/pdfjs/pdf.worker.min.js',dxf:'vendor/dxf-parser/dxf-parser.js',
 font400:'fonts/barlow-semi-condensed-400.ttf',font700:'fonts/barlow-semi-condensed-700.ttf'
};
const ICO={
 assist:'<path d="M4 20 15 9M13 7l4 4M17 3v3M20.5 5.5h-3M19 13v2M9 4v2"/>',
 draw:'<path d="M12 3 22 20H2z"/><path d="M12 9v5M12 16.8v.2"/>',
 plan:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>',
 check:'<path d="M9 3h6v3H9zM15 4.5h4V21H5V4.500h4"/><path d="m8.500 13.500 2.500 2.500 4.500-5"/>',
 bom:'<path d="M8 6h13M8 12h13M8 18h13M3.500 6h.01M3.500 12h.01M3.500 18h.01"/>',
 antrag:'<path d="M6 2.500h8l5 5V21.500H6zM14 2.500v5h5M9 12h7M9 16h7"/>',
 export:'<path d="M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z"/>',
 undo:'<path d="M8 5 4 9l4 4M4 9h10a6 6 0 0 1 0 12h-3"/>',redo:'<path d="m16 5 4 4-4 4M20 9H10a6 6 0 0 0 0 12h3"/>',
 theme:'<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500v17a8.500 8.500 0 0 0 0-17z" fill="currentColor"/>',
 edit:'<path d="m4 20 1-4L16.500 4.500l3 3L8 19z"/>',search:'<circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/>',
 eye:'<path d="M2 12s3.500-6.500 10-6.500S22 12 22 12s-3.500 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 eyeoff:'<path d="M4 4l16 16M9.500 5.800A10 10 0 0 1 12 5.500C18.500 5.500 22 12 22 12a17 17 0 0 1-3 3.700M6 8a16 16 0 0 0-4 4s3.500 6.500 10 6.500a10 10 0 0 0 3.500-.6"/>',
 lock:'<rect x="5" y="11" width="14" height="9" rx="1.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',unlock:'<rect x="5" y="11" width="14" height="9" rx="1.500"/><path d="M8 11V8a4 4 0 0 1 7.500-2"/>'
};
const ico=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;

