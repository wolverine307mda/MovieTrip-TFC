<template>
  <div class="home">
    <!-- Portada -->
    <section class="hero">
      <div class="hero-text">
        <h1>Los sitios donde se rodó el cine</h1>
        <p class="hero-lead">
          Producciones, sagas y profesionales del cine y las series, con el lugar exacto donde se grabó cada escena.
        </p>
        <div class="hero-actions">
          <router-link to="/producciones" class="btn-fill">Explorar producciones</router-link>
          <button type="button" class="btn-ghost" @click="sorprendeme" :disabled="!todas.length">Sorpréndeme</button>
        </div>
        <dl class="hero-figures" v-if="totales.producciones">
          <div><dt>producciones</dt><dd>{{ totales.producciones }}</dd></div>
          <div><dt>profesionales</dt><dd>{{ totales.profesionales }}</dd></div>
          <div><dt>sagas</dt><dd>{{ totales.sagas }}</dd></div>
        </dl>
      </div>

      <div class="hero-wall" aria-hidden="true">
        <div class="wall-col wall-col-a">
          <img v-for="p in muro[0]" :key="p.id" :src="p.imagen" alt="" loading="eager" @error="ocultar" />
        </div>
        <div class="wall-col wall-col-b">
          <img v-for="p in muro[1]" :key="p.id" :src="p.imagen" alt="" loading="eager" @error="ocultar" />
        </div>
        <div class="wall-col wall-col-c">
          <img v-for="p in muro[2]" :key="p.id" :src="p.imagen" alt="" loading="eager" @error="ocultar" />
        </div>
      </div>
    </section>

    <!-- Mejor valoradas -->
    <section class="shelf" v-if="destacadas.length">
      <div class="shelf-head">
        <h2>Las mejor valoradas</h2>
        <router-link to="/producciones" class="link-more">Ver todas</router-link>
      </div>
      <ul class="shelf-row">
        <li v-for="p in destacadas" :key="p.id">
          <router-link :to="`/produccion/${p.id}`" class="poster">
            <span class="poster-img">
              <img :src="p.imagen" :alt="`Póster de ${p.titulo}`" loading="lazy" @error="ocultar" />
              <span class="poster-score" v-if="p.puntuacion"><i class="fas fa-star"></i> {{ Number(p.puntuacion).toFixed(1) }}</span>
            </span>
            <span class="poster-title">{{ p.titulo }}</span>
            <span class="poster-meta">{{ anio(p.estreno) }} · {{ tipo(p.tipo) }}</span>
          </router-link>
        </li>
      </ul>
    </section>

    <!-- Tres puertas -->
    <section class="doors">
      <h2 class="doors-title">Entra por donde quieras</h2>
      <div class="doors-grid">
        <router-link to="/producciones" class="door door-big">
          <img v-if="puertas.producciones" :src="puertas.producciones" alt="" loading="lazy" @error="ocultar" />
          <span class="door-body">
            <strong>Producciones</strong>
            <span>Películas, series y cortos con su reparto y sus localizaciones de rodaje.</span>
          </span>
        </router-link>
        <router-link to="/sagas" class="door">
          <img v-if="puertas.sagas" :src="puertas.sagas" alt="" loading="lazy" @error="ocultar" />
          <span class="door-body">
            <strong>Sagas</strong>
            <span>Todas las entregas de una misma historia, en orden.</span>
          </span>
        </router-link>
        <router-link to="/general" class="door">
          <img v-if="puertas.profesionales" :src="puertas.profesionales" alt="" loading="lazy" @error="ocultar" />
          <span class="door-body">
            <strong>Profesionales</strong>
            <span>Actores, directores y equipo, con su filmografía.</span>
          </span>
        </router-link>
      </div>
    </section>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: 'HomePage',
  props: { darkMode: { type: Boolean, default: true } },
  data() {
    return {
      todas: [],
      destacadas: [],
      totales: { producciones: 0, profesionales: 0, sagas: 0 },
      puertas: { producciones: '', sagas: '', profesionales: '' },
    };
  },
  computed: {
    // Tres columnas de pósters para el muro de la portada
    muro() {
      const conImagen = this.todas.filter(p => p.imagen);
      const cols = [[], [], []];
      conImagen.slice(0, 18).forEach((p, i) => cols[i % 3].push(p));
      return cols.map(c => [...c, ...c]); // duplicado para que el desplazamiento no tenga saltos
    },
  },
  methods: {
    ocultar(e) { e.target.style.visibility = 'hidden'; },
    anio(f) { return f ? new Date(f).getFullYear() : ''; },
    tipo(t) { return ({ PELICULA: 'Película', SERIE: 'Serie', CORTO: 'Corto' })[t] || t; },
    sorprendeme() {
      if (!this.todas.length) return;
      const p = this.todas[Math.floor(Math.random() * this.todas.length)];
      this.$router.push(`/produccion/${p.id}`);
    },
    async cargar() {
      try {
        const [prod, top, pro, sagas] = await Promise.all([
          axios.get('/api/producciones/filtrar', { params: { page: 0, size: 60, sortField: 'estreno', sortDirection: 'DESC' } }),
          axios.get('/api/producciones/filtrar', { params: { page: 0, size: 12, sortField: 'puntuacion', sortDirection: 'DESC' } }),
          axios.get('/api/profesionales', { params: { page: 0, size: 1 } }),
          axios.get('/api/sagas'),
        ]);
        this.todas = prod.data?.data || [];
        this.destacadas = (top.data?.data || []).filter(p => p.imagen);
        this.totales = {
          producciones: prod.data?.totalItems || this.todas.length,
          profesionales: pro.data?.totalItems || 0,
          sagas: Array.isArray(sagas.data) ? sagas.data.length : 0,
        };
        const lista = Array.isArray(sagas.data) ? sagas.data : [];
        this.puertas.producciones = this.destacadas[0]?.imagen || '';
        this.puertas.sagas = (lista.find(s => s.imagen) || {}).imagen || '';
        const fotos = await axios.get('/api/profesionales', { params: { page: 0, size: 6 } });
        this.puertas.profesionales = ((fotos.data?.data || []).find(p => p.foto) || {}).foto || '';
      } catch (e) {
        console.error('No se pudo cargar la portada', e);
      }
    },
  },
  mounted() { this.cargar(); },
};
</script>

<style scoped>
.home { background: var(--mt-ground); color: var(--mt-ink); }

/* ── Portada ─────────────────────────────── */
.hero {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
  gap: clamp(24px, 4vw, 72px);
  align-items: center;
  min-height: calc(100vh - 66px);
  max-height: 920px;
  padding: clamp(32px, 6vh, 80px) clamp(20px, 4vw, 56px);
  overflow: hidden;
}
.hero-text h1 {
  font-size: clamp(2.5rem, 5.6vw, 5.4rem);
  line-height: .98;
  font-weight: 800;
  letter-spacing: -0.045em;
  margin: 0 0 1.4rem;
  max-width: 14ch;
}
.hero-lead { font-size: clamp(1.05rem, 1.5vw, 1.3rem); line-height: 1.5; color: var(--mt-ink-2); max-width: 36ch; margin: 0 0 2rem; }
.hero-actions { display: flex; flex-wrap: wrap; gap: 12px; }
.btn-fill, .btn-ghost {
  display: inline-flex; align-items: center; justify-content: center;
  min-height: 52px; padding: 0 28px; border-radius: 999px;
  font: 600 1rem var(--mt-font); text-decoration: none; cursor: pointer;
  transition: transform .18s ease, background-color .18s ease, border-color .18s ease;
}
.btn-fill { background: var(--mt-accent-fill); color: #fff; border: 2px solid var(--mt-accent-fill); }
.btn-fill:hover { background: var(--mt-accent-deep); border-color: var(--mt-accent-deep); transform: translateY(-2px); }
.btn-ghost { background: transparent; color: var(--mt-ink); border: 2px solid #3a3e46; }
.btn-ghost:hover:not(:disabled) { border-color: var(--mt-accent); color: var(--mt-accent); transform: translateY(-2px); }
.btn-ghost:disabled { opacity: .5; cursor: default; }
.btn-fill:active, .btn-ghost:active { transform: scale(.97); }

.hero-figures { display: flex; gap: clamp(20px, 3vw, 44px); margin: 3rem 0 0; padding: 0; }
.hero-figures div { display: flex; flex-direction: column-reverse; }
.hero-figures dt { font-size: .95rem; color: var(--mt-ink-3); }
.hero-figures dd { margin: 0; font-size: clamp(1.8rem, 3vw, 2.8rem); font-weight: 700; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }

/* Muro de pósters */
.hero-wall {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: clamp(8px, 1vw, 16px);
  height: min(78vh, 760px);
  -webkit-mask-image: linear-gradient(to bottom, transparent, #000 12%, #000 88%, transparent);
          mask-image: linear-gradient(to bottom, transparent, #000 12%, #000 88%, transparent);
  overflow: hidden;
}
.wall-col { display: flex; flex-direction: column; gap: clamp(8px, 1vw, 16px); animation: sube 70s linear infinite; will-change: transform; }
.wall-col-b { animation-direction: reverse; animation-duration: 85s; margin-top: -9%; }
.wall-col-c { animation-duration: 95s; margin-top: -4%; }
.wall-col img { width: 100%; aspect-ratio: 2 / 3; object-fit: cover; border-radius: 10px; background: var(--mt-raised); display: block; }
@keyframes sube { from { transform: translateY(0); } to { transform: translateY(-50%); } }

/* ── Estantería ──────────────────────────── */
.shelf { padding: clamp(56px, 9vw, 120px) 0 0; }
.shelf-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; padding: 0 clamp(20px, 4vw, 56px); margin-bottom: 28px; }
.shelf h2, .doors-title { font-size: clamp(1.9rem, 4vw, 3.4rem); font-weight: 750; letter-spacing: -0.035em; margin: 0; line-height: 1.05; }
.link-more { color: var(--mt-accent); text-decoration: none; font-weight: 600; white-space: nowrap; }
.link-more:hover { text-decoration: underline; }
.shelf-row {
  display: flex; gap: clamp(12px, 1.6vw, 24px); list-style: none; margin: 0; padding: 0 clamp(20px, 4vw, 56px) 8px;
  overflow-x: auto; scroll-snap-type: x proximity; scroll-padding-inline: clamp(20px, 4vw, 56px);
}
.shelf-row li { flex: 0 0 clamp(150px, 17vw, 250px); scroll-snap-align: start; }
.poster { display: flex; flex-direction: column; gap: 4px; color: inherit; text-decoration: none; }
.poster-img { position: relative; display: block; aspect-ratio: 2 / 3; border-radius: 12px; overflow: hidden; background: var(--mt-raised); margin-bottom: 8px; }
.poster-img img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .5s cubic-bezier(.2, .7, .2, 1); }
.poster:hover .poster-img img { transform: scale(1.05); }
.poster-score { position: absolute; left: 10px; bottom: 10px; display: inline-flex; gap: 5px; align-items: center; padding: 4px 10px; border-radius: 999px; background: rgba(12, 13, 16, .82); font-weight: 650; font-size: .85rem; font-variant-numeric: tabular-nums; }
.poster-score i { color: var(--mt-amber); font-size: .75rem; }
.poster-title { font-weight: 650; font-size: 1.05rem; line-height: 1.25; }
.poster-meta { color: var(--mt-ink-3); font-size: .9rem; }

/* ── Tres puertas ────────────────────────── */
.doors { padding: clamp(72px, 10vw, 150px) clamp(20px, 4vw, 56px) clamp(72px, 10vw, 150px); }
.doors-title { margin-bottom: 32px; max-width: 14ch; }
.doors-grid { display: grid; grid-template-columns: 1.4fr 1fr; grid-template-rows: 1fr 1fr; gap: clamp(12px, 1.6vw, 24px); min-height: clamp(420px, 56vw, 640px); }
.door { position: relative; display: flex; align-items: flex-end; overflow: hidden; border-radius: 18px; background: var(--mt-surface); color: #fff; text-decoration: none; isolation: isolate; }
.door-big { grid-row: 1 / span 2; }
.door img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: -2; transition: transform .7s cubic-bezier(.2, .7, .2, 1); }
.door::after { content: ''; position: absolute; inset: 0; z-index: -1; background: rgba(8, 9, 11, .55); transition: background-color .3s ease; }
.door:hover img { transform: scale(1.05); }
.door:hover::after { background: rgba(8, 9, 11, .38); }
.door-body { display: flex; flex-direction: column; gap: 6px; padding: clamp(18px, 2.4vw, 36px); max-width: 38ch; }
.door-body strong { font-size: clamp(1.6rem, 3vw, 2.8rem); letter-spacing: -0.035em; line-height: 1; }
.door-body span { color: #e6e3dc; font-size: 1rem; line-height: 1.45; }

/* ── Móvil ───────────────────────────────── */
@media (max-width: 900px) {
  .hero { grid-template-columns: 1fr; min-height: 0; max-height: none; padding-top: 28px; }
  .hero-wall { height: 340px; order: -1; }
  .hero-text h1 { max-width: 12ch; }
  .doors-grid { grid-template-columns: 1fr; grid-template-rows: none; min-height: 0; }
  .door, .door-big { grid-row: auto; min-height: 220px; }
  .door-big { min-height: 320px; }
}
@media (prefers-reduced-motion: reduce) { .wall-col { animation: none; } }
</style>
