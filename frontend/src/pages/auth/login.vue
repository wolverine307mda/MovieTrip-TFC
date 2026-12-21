<template>
  <AuthLayout v-slot="{ darkMode, toggleDarkMode }">
    <div class="login-container">
      <div class="login-card">
        <!-- Theme toggle -->
        <button class="theme-toggle" @click="toggleDarkMode" :aria-label="darkMode ? 'Switch to light mode' : 'Switch to dark mode'">
          <i :class="darkMode ? 'fas fa-sun' : 'fas fa-moon'" />
        </button>

        <!-- Logo and welcome -->
        <div class="login-header">
          <div class="logo">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="48" height="48">
              <path fill="currentColor" d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14z"/>
              <path fill="currentColor" d="M12 17c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2s-2 .9-2 2v6c0 1.1.9 2 2 2z"/>
            </svg>
            <h1>Movie<span>Trip</span></h1>
          </div>
          <h2>Inicia sesión en tu cuenta</h2>
          <p>Gestiona tus películas y listas favoritas</p>
        </div>

        <!-- Error message -->
        <div v-if="loginError" class="error-message">
          <i class="fas fa-exclamation-circle"></i> {{ loginError }}
        </div>

        <!-- Login form -->
        <form @submit.prevent="handleLogin" class="login-form">
          <!-- Email field -->
          <div class="form-group">
            <label for="email">Correo electrónico</label>
            <div class="input-group">
              <input
                  id="email"
                  v-model.trim="email"
                  type="email"
                  placeholder="tu@email.com"
                  required
                  autocomplete="username"
                  :class="{ 'invalid': loginError }"
                  @input="clearError"
              >
              <i class="fas fa-envelope input-icon" />
            </div>
          </div>

          <!-- Password field -->
          <div class="form-group">
            <div class="password-header">
              <label for="password">Contraseña</label>
              <a href="/auth/forgot-password" class="forgot-password">¿Olvidaste tu contraseña?</a>
            </div>
            <div class="input-group">
              <input
                  id="password"
                  v-model.trim="password"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="••••••••"
                  required
                  autocomplete="current-password"
                  :class="{ 'invalid': loginError }"
                  @input="clearError"
              >
              <button
                  type="button"
                  class="password-toggle"
                  @click="showPassword = !showPassword"
                  :aria-label="showPassword ? 'Hide password' : 'Show password'"
              >
                <i :class="showPassword ? 'fas fa-eye-slash' : 'fas fa-eye'" />
              </button>
            </div>
          </div>

          <!-- Remember me checkbox -->
          <div class="remember-me">
            <input type="checkbox" id="remember" v-model="rememberMe">
            <label for="remember">Mantener sesión iniciada</label>
          </div>

          <!-- Submit button -->
          <button type="submit" class="login-button" :disabled="loading">
            <span v-if="!loading">Iniciar sesión</span>
            <span v-else><i class="fas fa-spinner fa-spin" /> Procesando...</span>
          </button>

          <!-- Sign up link -->
          <div class="signup-link">
            ¿No tienes una cuenta? <a href="/auth/register">Regístrate</a>
          </div>
        </form>
      </div>
    </div>
  </AuthLayout>
</template>

<script>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import AuthLayout from "@/layouts/AuthLayout.vue";
import { useDeviceStore } from '@/stores/device';
import toast from "@/utils/toast.js";

export default {
  components: { AuthLayout },
  setup() {
    const authStore = useAuthStore();
    const deviceStore = useDeviceStore();
    const router = useRouter();

    const email = ref('');
    const password = ref('');
    const showPassword = ref(false);
    const rememberMe = ref(false);
    const loading = ref(false);
    const loginError = ref('');

    const clearError = () => {
      loginError.value = '';
    };

    const detectDeviceInfo = () => {
      const userAgent = navigator.userAgent;
      let deviceType = 'Desktop';

      if (/Mobile|Android|iPhone|iPad|iPod/i.test(userAgent)) {
        deviceType = /Tablet|iPad/i.test(userAgent) ? 'Tablet' : 'Mobile';
      }

      return {
        type: deviceType,
        os: /Windows/i.test(userAgent) ? 'Windows' :
            /Mac/i.test(userAgent) ? 'MacOS' :
                /Linux/i.test(userAgent) ? 'Linux' :
                    /Android/i.test(userAgent) ? 'Android' :
                        /iOS|iPhone|iPad|iPod/i.test(userAgent) ? 'iOS' : 'Unknown',
        browser: /Chrome/i.test(userAgent) ? 'Chrome' :
            /Firefox/i.test(userAgent) ? 'Firefox' :
                /Safari/i.test(userAgent) ? 'Safari' :
                    /Edge/i.test(userAgent) ? 'Edge' :
                        /Opera/i.test(userAgent) ? 'Opera' : 'Unknown'
      };
    };

    const handleLogin = async () => {
      try {
        loading.value = true;
        loginError.value = '';

        // Validación básica del frontend
        if (!email.value || !password.value) {
          throw new Error('Por favor completa todos los campos');
        }

        // Detectar información del dispositivo
        const deviceInfo = detectDeviceInfo();
        deviceStore.setDeviceInfo(deviceInfo);

        // Llamar al servicio de autenticación
        await authStore.login(email.value, password.value);

        // Redirigir según el rol
        const targetRoute = authStore.isAdmin ? '/admin' : '/dashboard';
        await router.push(targetRoute);

      } catch (error) {
        if (error.response) {
          const status = error.response.status;
          const message = error.response.data?.message || '';

          if (status === 401) {
            loginError.value = 'Correo electrónico o contraseña incorrectos';
          } else if (status === 403) {
            if (message === 'Usuario desactivado') {
              toast.error('Tu cuenta ha sido desactivada. Contacta con soporte.');
              loginError.value = 'Tu cuenta ha sido desactivada. Contacta con soporte.';
            } else {
              toast.error('Acceso denegado. Verifica tu cuenta.');
              loginError.value = 'Acceso denegado. Verifica tu cuenta.';
            }
          } else {
            toast.error('Error en el servidor. Por favor intenta más tarde.');
            loginError.value = 'Error en el servidor. Por favor intenta más tarde.';
          }
        }
      } finally {
        loading.value = false;
      }
    };

    const socialLogin = (provider) => {
      window.location.href = `/api/v1/auth/${provider}`;
    };

    return {
      email,
      password,
      showPassword,
      rememberMe,
      loading,
      loginError,
      handleLogin,
      socialLogin,
      clearError
    };
  }
};
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  padding: 2rem;
  min-height: 100vh;
}

.login-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  padding: 3rem;
  width: 100%;
  max-width: 480px;
  position: relative;
  transition: all 0.3s ease;
}

.dark-mode .login-card {
  background: rgba(12, 13, 16, 0.95);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.theme-toggle {
  position: absolute;
  top: 1.5rem;
  right: 1.5rem;
  background: none;
  border: none;
  color: #64748b;
  cursor: pointer;
  font-size: 1.25rem;
  transition: all 0.3s ease;
  padding: 0.5rem;
  border-radius: 50%;
}

.theme-toggle:hover {
  background: rgba(0, 0, 0, 0.05);
  transform: scale(1.1);
}

.dark-mode .theme-toggle {
  color: #2dd4bf;
}

.dark-mode .theme-toggle:hover {
  background: rgba(255, 255, 255, 0.05);
}

.login-header {
  text-align: center;
  margin-bottom: 2.5rem;
}

.logo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}

.logo svg {
  color: #0e8c82;
}

.dark-mode .logo svg {
  color: #2dd4bf;
}

.logo h1 {
  font-size: 1.75rem;
  font-weight: 700;
  color: #16181c;
  margin: 0;
}

.dark-mode .logo h1 {
  color: #f8fafc;
}

.logo span {
  color: #0e8c82;
}

.dark-mode .logo span {
  color: #2dd4bf;
}

.login-header h2 {
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: #16181c;
}

.dark-mode .login-header h2 {
  color: #f8fafc;
}

.login-header p {
  color: #64748b;
  margin: 0;
}

.dark-mode .login-header p {
  color: #94a3b8;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #16181c;
}

.dark-mode .form-group label {
  color: #e2e8f0;
}

.input-group {
  position: relative;
}

.input-group input {
  width: 100%;
  padding: 0.875rem 2.5rem 0.875rem 1rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px !important;
  font-size: 0.9375rem;
  transition: all 0.2s ease;
  background-color: white;
  color: #16181c;
}

.dark-mode .input-group input {
  background-color: #16181c;
  border-color: #262a31;
  color: #f8fafc;
}

.input-group input:focus {
  outline: none;
  border-color: #0e8c82;
  box-shadow: 0 0 0 3px rgba(14, 140, 130, 0.2);
}

.dark-mode .input-group input:focus {
  border-color: #2dd4bf;
  box-shadow: 0 0 0 3px rgba(45, 212, 191, 0.3);
}

.input-group input.invalid {
  border-color: #ef4444 !important;
}

.dark-mode .input-group input.invalid {
  border-color: #dc2626 !important;
}

.input-icon {
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
  pointer-events: none;
}

.password-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.forgot-password {
  font-size: 0.8125rem;
  color: #0e8c82;
  text-decoration: none;
  transition: color 0.2s ease;
}

.dark-mode .forgot-password {
  color: #2dd4bf;
}

.forgot-password:hover {
  text-decoration: underline;
}

.password-toggle {
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  padding: 0.25rem;
}

.password-toggle:hover {
  color: #64748b;
}

.dark-mode .password-toggle:hover {
  color: #cbd5e1;
}

.remember-me {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: #64748b;
}

.dark-mode .remember-me {
  color: #94a3b8;
}

.remember-me input {
  width: 1rem;
  height: 1rem;
  accent-color: #0e8c82;
}

.dark-mode .remember-me input {
  accent-color: #2dd4bf;
}

.login-button {
  width: 100%;
  padding: 0.875rem;
  border-radius: 8px;
  background-color: #0e8c82;
  color: white;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.9375rem;
}

.dark-mode .login-button {
  background-color: #2dd4bf;
}

.login-button:hover {
  background-color: #0b7068;
  transform: translateY(-1px);
}

.dark-mode .login-button:hover {
  background-color: #0e8c82;
}

.login-button:disabled {
  background-color: #cbd5e1;
  transform: none;
  cursor: not-allowed;
}

.dark-mode .login-button:disabled {
  background-color: #3a3e46;
}

.error-message {
  background-color: #fee2e2;
  color: #dc2626;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
}

.dark-mode .error-message {
  background-color: rgba(220, 38, 38, 0.2);
}

.divider {
  display: flex;
  align-items: center;
  color: #94a3b8;
  font-size: 0.8125rem;
  margin: 1rem 0;
}

.divider::before,
.divider::after {
  content: "";
  flex: 1;
  border-bottom: 1px solid #e2e8f0;
}

.dark-mode .divider::before,
.dark-mode .divider::after {
  border-bottom-color: #262a31;
}

.divider span {
  padding: 0 1rem;
}

.social-login {
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.social-button {
  flex: 1;
  padding: 0.75rem;
  border-radius: 8px;
  font-weight: 500;
  font-size: 0.875rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: all 0.2s ease;
  border: 1px solid #e2e8f0;
  background-color: white;
  color: #64748b;
}

.dark-mode .social-button {
  background-color: #16181c;
  border-color: #262a31;
  color: #e2e8f0;
}

.social-button.google:hover {
  background-color: #f8fafc;
  border-color: #cbd5e1;
}

.dark-mode .social-button.google:hover {
  background-color: #262a31;
}

.social-button.facebook {
  background-color: #3b5998;
  color: white;
  border: none;
}

.social-button.facebook:hover {
  background-color: #344e86;
}

.signup-link {
  text-align: center;
  font-size: 0.875rem;
  color: #64748b;
}

.dark-mode .signup-link {
  color: #94a3b8;
}

.signup-link a {
  color: #0e8c82;
  text-decoration: none;
  font-weight: 500;
}

.dark-mode .signup-link a {
  color: #2dd4bf;
}

.signup-link a:hover {
  text-decoration: underline;
}

@media (max-width: 640px) {
  .login-card {
    padding: 2rem 1.5rem;
  }

  .social-login {
    flex-direction: column;
  }
}
</style>