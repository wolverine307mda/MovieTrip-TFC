// Mapas sin clave: Leaflet + OpenStreetMap (teselas estándar, oscurecidas con un filtro CSS).
// Reproduce la parte de la API de Google Maps que usa la app (Map, Marker, LatLng, LatLngBounds,
// InfoWindow, event) para no tocar las pantallas que ya la llamaban.
let cargado = null;

function aLatLng(p) {
  if (!p) return null;
  const lat = typeof p.lat === 'function' ? p.lat() : p.lat;
  const lng = typeof p.lng === 'function' ? p.lng() : p.lng;
  return { lat: Number(lat), lng: Number(lng) };
}

async function instalar() {
  const L = (await import('leaflet')).default;
  await import('leaflet/dist/leaflet.css');

  class LatLng {
    constructor(lat, lng) { this._lat = Number(lat); this._lng = Number(lng); }
    lat() { return this._lat; }
    lng() { return this._lng; }
  }
  const mk = (ll) => new LatLng(ll.lat, ll.lng);

  class LatLngBounds {
    constructor() { this._pts = []; }
    extend(p) { const q = aLatLng(p); if (q && !isNaN(q.lat) && !isNaN(q.lng)) this._pts.push([q.lat, q.lng]); return this; }
    _l() { return L.latLngBounds(this._pts); }
  }

  class GMap {
    constructor(el, opts = {}) {
      const c = aLatLng(opts.center) || { lat: 20, lng: 0 };
      this._l = L.map(el, {
        center: [c.lat, c.lng], zoom: opts.zoom ?? 2, minZoom: 2, zoomSnap: 0.25,
        zoomControl: !opts.disableDefaultUI, worldCopyJump: true, attributionControl: true,
      });
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(this._l);
      setTimeout(() => this._l.invalidateSize(), 0);
      setTimeout(() => this._l.invalidateSize(), 400);
    }
    setCenter(p) { const q = aLatLng(p); this._l.setView([q.lat, q.lng], this._l.getZoom(), { animate: false }); }
    getCenter() { return mk(this._l.getCenter()); }
    setZoom(z) { this._l.setZoom(z); }
    getZoom() { return this._l.getZoom(); }
    panTo(p) { const q = aLatLng(p); this._l.panTo([q.lat, q.lng]); }
    fitBounds(b, pad) {
      const bb = b._l ? b._l() : b;
      if (!bb.isValid()) return;
      const p = typeof pad === 'number' ? { top: pad, right: pad, bottom: pad, left: pad } : (pad || {});
      this._l.fitBounds(bb, { paddingTopLeft: [p.left || 20, p.top || 20], paddingBottomRight: [p.right || 20, p.bottom || 20], maxZoom: 14, animate: false });
    }
    addListener(evt, fn) {
      const nombre = evt === 'bounds_changed' ? 'moveend' : evt;
      const h = (e) => fn(e && e.latlng ? { latLng: mk(e.latlng) } : e);
      this._l.on(nombre, h);
      return { remove: () => this._l.off(nombre, h) };
    }
  }

  const icono = L.divIcon({ className: 'mt-pin', html: '<span></span>', iconSize: [26, 34], iconAnchor: [13, 32], popupAnchor: [0, -28] });

  class Marker {
    constructor(opts = {}) {
      const q = aLatLng(opts.position) || { lat: 0, lng: 0 };
      this._m = L.marker([q.lat, q.lng], { icon: icono, draggable: !!opts.draggable, title: opts.title || '', keyboard: true });
      this._map = null;
      if (opts.map) this.setMap(opts.map);
    }
    setPosition(p) { const q = aLatLng(p); this._m.setLatLng([q.lat, q.lng]); }
    getPosition() { return mk(this._m.getLatLng()); }
    setMap(m) { if (m) { this._map = m; this._m.addTo(m._l); } else { this._m.remove(); this._map = null; } }
    setTitle(t) { this._m.options.title = t; }
    addListener(evt, fn) {
      const h = (e) => fn({ latLng: mk(e.target?.getLatLng ? e.target.getLatLng() : (e.latlng || this._m.getLatLng())) });
      this._m.on(evt, h);
      return { remove: () => this._m.off(evt, h) };
    }
  }

  class InfoWindow {
    constructor(opts = {}) { this._content = opts.content || ''; this._m = null; }
    setContent(c) { this._content = c; }
    open(a, b) {
      const marker = (a && a._m) ? a : (b && b._m ? b : (a && a.anchor));
      if (!marker) return;
      this._m = marker._m;
      this._m.bindPopup(this._content, { className: 'mt-popup', closeButton: true }).openPopup();
    }
    close() { if (this._m) this._m.closePopup(); }
  }

  const event = {
    addListenerOnce(inst, evt, fn) { const l = inst.addListener(evt, (e) => { l.remove(); fn(e); }); return l; },
    addListener(inst, evt, fn) { return inst.addListener(evt, fn); },
    removeListener(l) { if (l && l.remove) l.remove(); },
  };

  window.google = { maps: { Map: GMap, Marker, LatLng, LatLngBounds, InfoWindow, event, marker: { AdvancedMarkerElement: Marker } } };

  // Estilo del pin y de la ventana emergente
  const css = document.createElement('style');
  css.textContent = `
    .mt-pin { background: none; border: 0; }
    .mt-pin span { display: block; width: 26px; height: 26px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); background: #2dd4bf; border: 3px solid #0c0d10; box-shadow: 0 4px 10px rgba(0,0,0,.5); }
    .mt-pin span::after { content: ''; position: absolute; inset: 6px; border-radius: 50%; background: #0c0d10; }
    .leaflet-container { background: #14161a; font-family: inherit; }
    .leaflet-tile-pane { filter: invert(1) hue-rotate(180deg) brightness(.92) contrast(.88) saturate(.55); }
    .mt-popup .leaflet-popup-content-wrapper { background: #1c1f24; color: #f1eee8; border-radius: 12px; }
    .mt-popup .leaflet-popup-tip { background: #1c1f24; }
    .mt-popup h4 { margin: 0 0 4px; font-size: 1rem; }
    .mt-popup p { margin: 0; color: #b4b0a8; font-size: .85rem; }
    .leaflet-control-attribution { background: rgba(12,13,16,.7) !important; color: #7d8088 !important; }
    .leaflet-control-attribution a { color: #b4b0a8 !important; }
    .leaflet-bar a { background: #1c1f24; color: #f1eee8; border-color: #262a31; }
    .leaflet-bar a:hover { background: #262a31; }
  `;
  document.head.appendChild(css);
}

const loader = {
  load() { if (!cargado) cargado = instalar(); return cargado; },
};

export function getGoogleMapsLoader() { return loader; }
