// public/app.js
const form = document.getElementById('login-form');
const messageEl = document.getElementById('message');

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();

  messageEl.textContent = 'Procesando...';

  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (!response.ok) {
      messageEl.textContent = data.message || 'Error al iniciar sesión';
      messageEl.style.color = 'red';
    } else {
      messageEl.textContent = data.message;
      messageEl.style.color = 'green';

    //Guardamos el token para futuras peticiones
      if (data.token) {
        localStorage.setItem('token', data.token);
      }

      //Redirigimos al home
      window.location.href = '/home.html';
    }
  } catch (error) {
    console.error(error);
    messageEl.textContent = 'Error de conexión con el servidor';
    messageEl.style.color = 'red';
  }
});


