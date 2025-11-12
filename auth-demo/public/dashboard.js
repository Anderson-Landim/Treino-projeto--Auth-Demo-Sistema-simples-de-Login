// dashboard.js
(async () => {
    const token = localStorage.getItem('token');
    const content = document.getElementById('content');
    if (!token) {
      content.textContent = 'Não autenticado. Redirecionando...';
      setTimeout(() => location.href = '/index.html', 1200);
      return;
    }
  
    try {
      const res = await fetch('/api/dashboard', {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Erro ao carregar');
      content.textContent = data.message;
    } catch (err) {
      content.textContent = 'Sessão inválida. Redirecionando para login...';
      setTimeout(() => {
        localStorage.removeItem('token');
        location.href = '/index.html';
      }, 1200);
    }
  
    document.getElementById('logout').addEventListener('click', () => {
      localStorage.removeItem('token');
      location.href = '/index.html';
    });
  })();
  