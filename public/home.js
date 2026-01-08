// public/home.js

const welcomeText = document.getElementById('welcome-text');
const profileOutput = document.getElementById('profile-output');
const btnRefreshProfile = document.getElementById('btn-refresh-profile');
const btnLogout = document.getElementById('btn-logout');

function getToken() {
  return localStorage.getItem('token');
}

function redirectToLogin() {
  window.location.href = '/';
}

// Chequear token al cargar la página
document.addEventListener('DOMContentLoaded', async () => {
  const token = getToken();

  if (!token) {
    // No hay sesión, volvemos al login
    redirectToLogin();
    return;
  }

  // Si hay token, intentamos obtener el perfil
  await loadProfile();
});

// Función para cargar perfil desde la API protegida
async function loadProfile() {
  const token = getToken();

  if (!token) {
    welcomeText.textContent = 'No se encontró token. Inicia sesión nuevamente.';
    profileOutput.textContent = '';
    return;
  }

  try {
    const response = await fetch('/api/profile', {
      method: 'GET',
      headers: {
        'Authorization': 'Bearer ' + token
      }
    });

    const data = await response.json();

    if (!response.ok) {
      welcomeText.textContent = 'No autorizado. Inicia sesión nuevamente.';
      profileOutput.textContent = 'Error: ' + (data.message || 'No autorizado');
      // Si el token es inválido o expiró, conviene limpiar y mandar al login
      localStorage.removeItem('token');
      setTimeout(() => redirectToLogin(), 1500);
    } else {
      // Mostramos algo más amigable
      welcomeText.textContent = `Hola, ${data.user.email}`;
      profileOutput.textContent = JSON.stringify(data, null, 2);
    }
  } catch (error) {
    console.error(error);
    welcomeText.textContent = 'Error de conexión con el servidor.';
    profileOutput.textContent = '';
  }
}

// Botón para refrescar el perfil manualmente
btnRefreshProfile.addEventListener('click', () => {
  loadProfile();
});

// Botón de cerrar sesión
btnLogout.addEventListener('click', () => {
  localStorage.removeItem('token');
  redirectToLogin();
});
