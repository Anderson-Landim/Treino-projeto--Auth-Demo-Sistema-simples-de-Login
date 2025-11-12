// login.js
document.getElementById('loginForm').addEventListener('submit', async e => {
    e.preventDefault();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
  
    const msg = document.getElementById('msg');
    msg.textContent = '';
  
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Erro no login');
      localStorage.setItem('token', data.token);
      window.location.href = '/dashboard.html';
    } catch (err) {
      msg.textContent = err.message;
    }
  });
  