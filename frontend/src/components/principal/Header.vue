<template>
  <header class="mt-header">
    <nav class="navbar navbar-expand-lg navbar-dark" aria-label="Principal">
      <div class="mt-bar">
        <router-link class="mt-brand" to="/" aria-label="MovieTrip, inicio">
          <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
            <path fill="currentColor" d="M18,9H16V7H18M18,13H16V11H18M18,17H16V15H18M8,9H6V7H8M8,13H6V11H8M8,17H6V15H8M18,3V5H16V3H8V5H6V3H4V21H6V19H8V21H16V19H18V21H20V3H18Z" />
          </svg>
          <span>MovieTrip</span>
        </router-link>

        <button class="navbar-toggler mt-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarContent"
                aria-controls="navbarContent" aria-expanded="false" aria-label="Abrir menú">
          <span class="mt-burger" aria-hidden="true"></span>
        </button>

        <div id="navbarContent" class="collapse navbar-collapse mt-collapse">
          <ul class="mt-links">
            <li v-for="item in menuItems" :key="item.link">
              <router-link class="mt-link" :to="item.link">{{ item.text }}</router-link>
            </li>
          </ul>

          <div class="mt-user">
            <router-link v-if="!authStore.isAuthenticated" to="/auth/login" class="mt-cta">Iniciar sesión</router-link>
            <div v-else class="dropdown">
              <button class="mt-cta mt-cta-user" type="button" id="userDropdown" data-bs-toggle="dropdown" aria-expanded="false">
                <span class="mt-avatar" aria-hidden="true">{{ inicial }}</span>
                {{ authStore.user?.nombre || 'Mi perfil' }}
              </button>
              <ul class="dropdown-menu dropdown-menu-end mt-menu" aria-labelledby="userDropdown">
                <li><router-link class="dropdown-item" to="/myprofile">Mi perfil</router-link></li>
                <li v-if="authStore.isAdmin"><router-link class="dropdown-item" to="/admin">Panel de administración</router-link></li>
                <li><button class="dropdown-item" @click="handleLogout">Cerrar sesión</button></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </nav>
  </header>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

const authStore = useAuthStore()
const router = useRouter()

defineProps({ darkMode: { type: Boolean, default: true } })
defineEmits(['toggle-dark-mode'])

const menuItems = [
  { text: 'General', link: '/general' },
  { text: 'Producciones', link: '/producciones' },
  { text: 'Profesionales', link: '/profesionales' },
  { text: 'Sagas', link: '/sagas' }
]

const inicial = computed(() => (authStore.user?.nombre || 'M').trim().charAt(0).toUpperCase())

const handleLogout = async () => {
  try {
    await authStore.logout()
    router.push('/')
  } catch (error) {
    console.error('Error al cerrar sesión:', error)
  }
}
</script>

<style scoped>
.mt-header { position: sticky; top: 0; z-index: 1030; background: rgba(12, 13, 16, .92); backdrop-filter: saturate(1.4) blur(10px); }
.mt-header .navbar { padding: 0; }
.mt-bar { width: 100%; display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 0 clamp(20px, 4vw, 56px); min-height: 66px; }
.mt-brand { display: inline-flex; align-items: center; gap: 10px; color: var(--mt-ink); font-weight: 800; font-size: 1.3rem; letter-spacing: -0.03em; text-decoration: none; }
.mt-brand svg { color: var(--mt-accent); }
.mt-collapse { flex: 1; align-items: center; }
.mt-links { display: flex; gap: clamp(4px, 1.4vw, 20px); list-style: none; margin: 0 auto; padding: 0; }
.mt-link { display: block; padding: 10px 14px; border-radius: 999px; color: var(--mt-ink-2); font-weight: 560; text-decoration: none; transition: color .15s ease, background-color .15s ease; }
.mt-link:hover { color: var(--mt-ink); background: var(--mt-raised); }
.mt-link.router-link-active { color: var(--mt-ink); background: var(--mt-raised); }
.mt-cta { display: inline-flex; align-items: center; gap: 10px; min-height: 44px; padding: 0 20px; border: 0; border-radius: 999px; background: var(--mt-accent-fill); color: #fff; font: 600 .95rem var(--mt-font); text-decoration: none; cursor: pointer; transition: background-color .15s ease, transform .15s ease; }
.mt-cta:hover { background: var(--mt-accent-deep); color: #fff; }
.mt-cta:active { transform: scale(.97); }
.mt-cta-user { background: var(--mt-raised); color: var(--mt-ink); padding-left: 6px; }
.mt-cta-user:hover { background: #262a31; color: var(--mt-ink); }
.mt-avatar { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; background: var(--mt-accent-fill); color: #fff; font-weight: 700; }
.mt-menu { background: var(--mt-raised); border: 0; border-radius: 14px; padding: 8px; margin-top: 10px !important; box-shadow: 0 18px 40px rgba(0, 0, 0, .5); }
.mt-menu .dropdown-item { color: var(--mt-ink); border-radius: 8px; padding: 10px 14px; }
.mt-menu .dropdown-item:hover { background: #262a31; color: var(--mt-ink); }
.mt-toggler { margin-left: auto; border: 0; width: 44px; height: 44px; display: grid; place-items: center; }
.mt-toggler:focus { box-shadow: none; }
.mt-burger, .mt-burger::before, .mt-burger::after { display: block; width: 22px; height: 2px; background: var(--mt-ink); border-radius: 2px; content: ''; position: relative; }
.mt-burger::before { position: absolute; top: -7px; }
.mt-burger::after { position: absolute; top: 7px; }

@media (max-width: 991.98px) {
  .mt-collapse { flex-basis: 100%; padding: 4px 0 16px; }
  .mt-links { flex-direction: column; margin: 0 0 12px; gap: 0; }
  .mt-link { padding: 14px 4px; border-radius: 0; font-size: 1.1rem; }
  .mt-link.router-link-active { background: none; color: var(--mt-accent); }
  .mt-user .mt-cta { width: 100%; justify-content: center; }
}
</style>
