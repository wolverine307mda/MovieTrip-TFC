<template>
  <footer class="mt-footer">
    <div class="mt-footer-grid">
      <div class="mt-footer-brand">
        <router-link to="/" class="mt-footer-logo" aria-label="MovieTrip, inicio">
          <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true">
            <path fill="currentColor" d="M18,9H16V7H18M18,13H16V11H18M18,17H16V15H18M8,9H6V7H8M8,13H6V11H8M8,17H6V15H8M18,3V5H16V3H8V5H6V3H4V21H6V19H8V21H16V19H18V21H20V3H18Z" />
          </svg>
          MovieTrip
        </router-link>
        <p>Descubre dónde se rodaron tus películas y series favoritas, con el sitio exacto en el mapa.</p>
      </div>

      <nav class="mt-footer-col" aria-label="Explorar">
        <h2>Explorar</h2>
        <router-link to="/producciones">Producciones</router-link>
        <router-link to="/sagas">Sagas</router-link>
        <router-link to="/profesionales">Profesionales</router-link>
        <router-link to="/general">General</router-link>
      </nav>

      <nav class="mt-footer-col" aria-label="Cuenta">
        <h2>Tu cuenta</h2>
        <template v-if="authStore.isAuthenticated">
          <router-link to="/myprofile">Mi perfil</router-link>
          <router-link v-if="authStore.isAdmin" to="/admin">Administración</router-link>
        </template>
        <template v-else>
          <router-link to="/auth/login">Iniciar sesión</router-link>
          <router-link to="/auth/register">Crear cuenta</router-link>
        </template>
      </nav>
    </div>

    <div class="mt-footer-bottom">
      <p>© {{ year }} MovieTrip</p>
      <button type="button" class="mt-footer-top" @click="arriba">
        Volver arriba <i class="fas fa-arrow-up" aria-hidden="true"></i>
      </button>
    </div>
  </footer>
</template>

<script setup>
import { useAuthStore } from '@/stores/auth'

defineProps({ darkMode: { type: Boolean, default: true } })
const authStore = useAuthStore()
const year = new Date().getFullYear()
const arriba = () => window.scrollTo({ top: 0, behavior: 'smooth' })
</script>

<style scoped>
.mt-footer { background: var(--mt-surface); color: var(--mt-ink); padding: clamp(40px, 6vw, 80px) clamp(20px, 4vw, 56px) 0; }
.mt-footer-grid { display: grid; grid-template-columns: minmax(0, 1.6fr) repeat(2, minmax(0, 1fr)); gap: clamp(28px, 5vw, 80px); padding-bottom: clamp(32px, 5vw, 64px); }
.mt-footer-logo { display: inline-flex; align-items: center; gap: 10px; color: var(--mt-ink); font-size: 1.5rem; font-weight: 800; letter-spacing: -0.03em; text-decoration: none; }
.mt-footer-logo svg { color: var(--mt-accent); }
.mt-footer-brand p { color: var(--mt-ink-2); line-height: 1.55; max-width: 34ch; margin: 14px 0 0; }
.mt-footer-col { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; }
.mt-footer-col h2 { font-size: 1rem; font-weight: 700; color: var(--mt-ink); margin: 0 0 10px; letter-spacing: 0; }
.mt-footer-col a { color: var(--mt-ink-2); text-decoration: none; padding: 7px 0; font-weight: 500; transition: color .15s ease; }
.mt-footer-col a:hover { color: var(--mt-accent); }
.mt-footer-bottom { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin: 0 calc(-1 * clamp(20px, 4vw, 56px)); padding: 18px clamp(20px, 4vw, 56px); background: var(--mt-ground); }
.mt-footer-bottom p { margin: 0; color: var(--mt-ink-3); font-size: .92rem; }
.mt-footer-top { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 16px; border: 0; border-radius: 999px; background: var(--mt-raised); color: var(--mt-ink); font: 600 .92rem var(--mt-font); cursor: pointer; transition: background-color .15s ease, transform .15s ease; }
.mt-footer-top:hover { background: #262a31; }
.mt-footer-top:active { transform: scale(.97); }

@media (max-width: 700px) {
  .mt-footer-grid { grid-template-columns: 1fr 1fr; }
  .mt-footer-brand { grid-column: 1 / -1; }
}
</style>
