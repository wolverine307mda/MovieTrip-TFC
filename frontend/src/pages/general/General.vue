<template>
  <Header :dark-mode="darkMode" @toggle-dark-mode="toggleDarkMode" />

  <div class="general-container" :class="{ 'dark-mode': darkMode }">

    <!-- Hero Section Simplificada -->
    <section class="hero-section">
      <div class="hero-content">
        <h1 class="hero-title">Explora el Universo Cinematográfico</h1>
        <p class="hero-subtitle">Descubre lo mejor del cine y la televisión en un solo lugar</p>
      </div>
      <div class="hero-overlay"></div>
    </section>

    <!-- Sección de Producciones (Izquierda) -->
    <section class="category-section left-layout" data-aos="fade-up">
      <div class="section-intro">
        <h2 class="section-title">Producciones</h2>
        <div class="section-description">
          <p>Explora nuestras películas y series más destacadas. Desde los últimos estrenos hasta clásicos atemporales.</p>
          <p>Calificaciones reales de usuarios y críticos para ayudarte a encontrar tu próxima historia favorita.</p>
        </div>
        <button class="view-more-btn" @click="viewMore('productions')">
          Ver más <i class="fas fa-chevron-right"></i>
        </button>
      </div>

      <div class="items-wrapper">
        <div class="items-container" ref="productionsContainer">
          <div class="items-scroll">
            <MovieCard
                v-for="(production, index) in productions"
                :key="production.id"
                :movie="production"
                :dark-mode="darkMode"
                class="production-card"
                :style="`--delay: ${index * 0.05}s`"
                @toggle-favorite="toggleFavorite(production.id, 'PRODUCCION')"
            />
          </div>
        </div>
        <div class="scroll-controls">
          <button class="nav-btn" @click="scrollLeft('productions')" aria-label="Scroll left">
            <i class="fas fa-chevron-left"></i>
          </button>
          <button class="nav-btn" @click="scrollRight('productions')" aria-label="Scroll right">
            <i class="fas fa-chevron-right"></i>
          </button>
        </div>
      </div>
    </section>

    <!-- Sección de Sagas (Derecha) -->
    <section class="category-section right-layout" data-aos="fade-up">
      <div class="section-intro">
        <h2 class="section-title">Sagas</h2>
        <div class="section-description">
          <p>Sumérgete en universos narrativos expandidos. Colecciones de historias que trascienden una sola película.</p>
          <p>Descubre el orden cronológico, personajes recurrentes y conexiones entre producciones.</p>
        </div>
        <button class="view-more-btn" @click="viewMore('sagas')">
          Ver más <i class="fas fa-chevron-right"></i>
        </button>
      </div>

      <div class="items-wrapper">
        <div class="items-container" ref="sagasContainer">
          <div class="items-scroll">
            <SagaCard
                v-for="(saga, index) in sagas"
                :key="saga.id"
                :saga="saga"
                :dark-mode="darkMode"
                class="saga-card"
                :style="`--delay: ${index * 0.05}s`"
            />
          </div>
        </div>
        <div class="scroll-controls">
          <button class="nav-btn" @click="scrollLeft('sagas')" aria-label="Scroll left">
            <i class="fas fa-chevron-left"></i>
          </button>
          <button class="nav-btn" @click="scrollRight('sagas')" aria-label="Scroll right">
            <i class="fas fa-chevron-right"></i>
          </button>
        </div>
      </div>
    </section>

    <!-- Sección de Profesionales (Izquierda) -->
    <section class="category-section left-layout" data-aos="fade-up">
      <div class="section-intro">
        <h2 class="section-title">Profesionales</h2>
        <div class="section-description">
          <p>Conoce a los talentos creativos detrás de cámaras y en pantalla. Directores, actores, guionistas y más.</p>
          <p>Explora sus filmografías completas y descubre cómo han dado forma a la industria.</p>
        </div>
        <button class="view-more-btn" @click="viewMore('professionals')">
          Ver más <i class="fas fa-chevron-right"></i>
        </button>
      </div>

      <div class="items-wrapper">
        <div class="items-container" ref="professionalsContainer">
          <div class="items-scroll">
            <ProfessionalCard
                v-for="(professional, index) in professionals"
                :key="professional.id"
                :professional="professional"
                :dark-mode="darkMode"
                class="professional-card"
                :style="`--delay: ${index * 0.05}s`"
                @toggle-favorite="toggleFavorite(professional.id, 'PROFESIONAL')"
            />
          </div>
        </div>
        <div class="scroll-controls">
          <button class="nav-btn" @click="scrollLeft('professionals')" aria-label="Scroll left">
            <i class="fas fa-chevron-left"></i>
          </button>
          <button class="nav-btn" @click="scrollRight('professionals')" aria-label="Scroll right">
            <i class="fas fa-chevron-right"></i>
          </button>
        </div>
      </div>
    </section><br>

  </div>

  <Footer :dark-mode="darkMode" />
</template>

<script>
import Header from "@/components/principal/Header.vue";
import Footer from "@/components/principal/Footer.vue";
import MovieCard from "@/components/cards/MovieCard.vue";
import ProfessionalCard from "@/components/cards/ProfessionalCard.vue";
import SagaCard from "@/components/cards/SagaCard.vue";
import axios from 'axios';
import AOS from 'aos';
import 'aos/dist/aos.css';

export default {
  name: 'GeneralPage',
  components: { Footer, Header, MovieCard, ProfessionalCard, SagaCard },
  data() {
    return {
      darkMode: false,
      productions: [],
      sagas: [],
      professionals: [],
      favoritos: [],
      pagination: {
        productions: {page: 0, size: 10},
        sagas: {page: 0, size: 10},
        professionals: {page: 0, size: 10}
      },
      scrollIntervals: {
        productions: null,
        sagas: null,
        professionals: null
      }
    }
  },
  created() {
    const savedMode = localStorage.getItem('darkMode');
    if (savedMode) {
      this.darkMode = savedMode === 'true';
    }

    this.fetchProductions();
    this.fetchSagas();
    this.fetchProfessionals();
  },
  mounted() {
    AOS.init({
      duration: 800,
      easing: 'ease-in-out',
      once: false,
      offset: 120
    });

    // Iniciar auto-scroll
    this.startAutoScroll('productions');
    this.startAutoScroll('sagas');
    this.startAutoScroll('professionals');

    // Pausar auto-scroll al hacer hover
    const sections = ['productions', 'sagas', 'professionals'];
    sections.forEach(section => {
      const container = this.$refs[`${section}Container`];
      if (container) {
        container.addEventListener('mouseenter', () => this.stopAutoScroll(section));
        container.addEventListener('mouseleave', () => this.startAutoScroll(section));
      }
    });
  },
  beforeUnmount() {
    // Limpiar intervalos al desmontar
    Object.keys(this.scrollIntervals).forEach(section => {
      this.stopAutoScroll(section);
    });
  },
  methods: {
    toggleDarkMode() {
      this.darkMode = !this.darkMode;
      localStorage.setItem('darkMode', this.darkMode);
    },
    scrollLeft(section) {
      const container = this.$refs[`${section}Container`];
      container.scrollBy({left: -300, behavior: 'smooth'});
    },
    scrollRight(section) {
      const container = this.$refs[`${section}Container`];
      container.scrollBy({left: 300, behavior: 'smooth'});
    },
    startAutoScroll(section) {
      this.stopAutoScroll(section); // Limpiar cualquier intervalo existente
      this.scrollIntervals[section] = setInterval(() => {
        const container = this.$refs[`${section}Container`];
        if (container) {
          // Verificar si hemos llegado al final
          if (container.scrollLeft + container.clientWidth >= container.scrollWidth - 10) {
            container.scrollTo({left: 0, behavior: 'smooth'});
          } else {
            container.scrollBy({left: 300, behavior: 'smooth'});
          }
        }
      }, 5000); // Desplazamiento cada 5 segundos
    },
    stopAutoScroll(section) {
      if (this.scrollIntervals[section]) {
        clearInterval(this.scrollIntervals[section]);
        this.scrollIntervals[section] = null;
      }
    },
    viewMore(section) {
      this.pagination[section].page++;
      if (section === 'productions') this.fetchProductions();
      else if (section === 'sagas') this.fetchSagas();
      else if (section === 'professionals') this.fetchProfessionals();
    },
    toggleFavorite(id, type) {
      const index = this.favoritos.findIndex(f => f.referenciaId === id && f.tipo === type);
      if (index >= 0) {
        this.favoritos.splice(index, 1);
      } else {
        this.favoritos.push({
          id: Date.now().toString(),
          usuarioId: 'current-user',
          tipo: type,
          referenciaId: id,
          fecha: new Date()
        });
      }
    },
    isFavorite(id, type) {
      return this.favoritos.some(f => f.referenciaId === id && f.tipo === type);
    },
    async fetchProductions() {
      try {
        const {page, size} = this.pagination.productions;
        const response = await axios.get('/api/producciones/filtrar', {
          params: {page, size}
        });
        this.productions = response.data.data.map(item => ({
          id: item.id,
          title: item.titulo,
          type: item.tipo,
          year: item.estreno ? new Date(item.estreno).getFullYear() : 'N/A',
          duration: item.duracion || 0,
          plot: item.sinopsis || 'Sin descripción disponible',
          poster: item.imagen || 'https://via.placeholder.com/300x450?text=' + item.titulo,
          puntuacion: item.puntuacion || 0,
          clasificacionEdad: item.clasificacionEdad || 0,
          genres: item.categorias || [],
          isFavorite: this.isFavorite(item.id, 'PRODUCCION')
        }));
      } catch (error) {
        console.error('Error fetching productions:', error);
      }
    },
    async fetchSagas() {
      try {
        const {page, size} = this.pagination.sagas;
        const response = await axios.get('/api/sagas/filter', {
          params: {page, size}
        });
        this.sagas = response.data.data.map(item => ({
          id: item.id,
          nombre: item.nombre,
          descripcion: item.descripcion || 'Sin descripción disponible',
          isAcabada: item.isAcabada || false,
          fechaInicio: item.fechaInicio ? new Date(item.fechaInicio) : null,
          fechaFin: item.fechaFin ? new Date(item.fechaFin) : null,
          imagen: item.imagen || 'https://via.placeholder.com/300x450?text=' + item.nombre,
          producciones: item.producciones || []
        }));
      } catch (error) {
        console.error('Error fetching sagas:', error);
      }
    },
    async fetchProfessionals() {
      try {
        const {page, size} = this.pagination.professionals;
        const response = await axios.get('/api/profesionales/filtrar', {
          params: {page, size}
        });
        this.professionals = response.data.data.map(item => ({
          id: item.id,
          nombre: item.nombre,
          foto: item.foto || 'https://via.placeholder.com/300x450?text=' + item.nombre,
          fechaNacimiento: item.fechaNacimiento ? new Date(item.fechaNacimiento) : null,
          lugarNacimiento: item.lugarNacimiento || 'Desconocido',
          biografia: item.biografia || 'Sin biografía disponible',
          fechaInicio: item.fechaInicio ? new Date(item.fechaInicio) : null,
          participacionesCount: item.participacionesCount || 0,
          isFavorite: this.isFavorite(item.id, 'PROFESIONAL')
        }));
      } catch (error) {
        console.error('Error fetching professionals:', error);
      }
    }
  }
}
</script>

<style scoped>
.general-container { background: var(--mt-ground); color: var(--mt-ink); min-height: 100vh; }

/* Cabecera de la página */
.hero-section { position: relative; padding: clamp(48px, 9vw, 120px) clamp(20px, 4vw, 56px) clamp(24px, 4vw, 56px); background: none; height: auto; }
.hero-overlay { display: none; }
.hero-content { max-width: 1100px; text-align: left; padding: 0; position: static; }
.hero-title { font-size: clamp(2.4rem, 6vw, 5.2rem); line-height: .98; font-weight: 800; letter-spacing: -0.045em; margin: 0 0 1rem; max-width: 16ch; color: var(--mt-ink); }
.hero-subtitle { font-size: clamp(1.05rem, 1.6vw, 1.35rem); color: var(--mt-ink-2); max-width: 40ch; margin: 0; }

/* Secciones: texto a un lado, carrusel al otro; se alternan */
.category-section { display: grid; grid-template-columns: minmax(240px, 1fr) minmax(0, 2.4fr); gap: clamp(24px, 4vw, 64px); align-items: start; padding: clamp(40px, 6vw, 88px) clamp(20px, 4vw, 56px); }
.category-section.right-layout { grid-template-columns: minmax(0, 2.4fr) minmax(240px, 1fr); }
.category-section.right-layout .section-intro { order: 2; }
.section-title { font-size: clamp(2rem, 4vw, 3.4rem); font-weight: 750; letter-spacing: -0.04em; line-height: 1; margin: 0 0 1.2rem; color: var(--mt-ink); }
.section-title::after { display: none; }
.section-description p { color: var(--mt-ink-2); line-height: 1.55; margin: 0 0 .8rem; max-width: 38ch; }
.view-more-btn { display: inline-flex; align-items: center; gap: 10px; margin-top: 1rem; min-height: 48px; padding: 0 24px; border-radius: 999px; border: 2px solid #3a3e46; background: transparent; color: var(--mt-ink); font: 600 1rem var(--mt-font); cursor: pointer; transition: border-color .15s ease, color .15s ease, transform .15s ease; }
.view-more-btn:hover { border-color: var(--mt-accent); color: var(--mt-accent); }
.view-more-btn:active { transform: scale(.97); }

.items-wrapper { position: relative; min-width: 0; }
.items-container { overflow-x: auto; scroll-snap-type: x proximity; padding-bottom: 10px; }
.items-scroll { display: flex; gap: clamp(12px, 1.6vw, 22px); width: max-content; }
.items-scroll > * { flex: 0 0 clamp(160px, 16vw, 230px); scroll-snap-align: start; }
.scroll-controls { display: flex; gap: 10px; margin-top: 16px; }
.nav-btn { width: 48px; height: 48px; border-radius: 50%; border: 0; background: var(--mt-raised); color: var(--mt-ink); cursor: pointer; transition: background-color .15s ease, transform .15s ease; }
.nav-btn:hover { background: var(--mt-accent-fill); }
.nav-btn:active { transform: scale(.94); }

@media (max-width: 900px) {
  .category-section, .category-section.right-layout { grid-template-columns: 1fr; }
  .category-section.right-layout .section-intro { order: 0; }
}
</style>