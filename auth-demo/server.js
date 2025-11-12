// server.js
const express = require('express');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const PORT = 3000;
const USERS_FILE = path.join(__dirname, 'users.json');
const JWT_SECRET = 'troque_esse_seguro_para_prod'; // em produção use variáveis de ambiente

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// helpers simples para ler/escrever usuários
function readUsers() {
  if (!fs.existsSync(USERS_FILE)) return [];
  return JSON.parse(fs.readFileSync(USERS_FILE, 'utf8') || '[]');
}
function writeUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

// registro
app.post('/api/register', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email e senha são obrigatórios.' });

  const users = readUsers();
  if (users.find(u => u.email === email)) return res.status(409).json({ message: 'Usuário já existe.' });

  const hash = await bcrypt.hash(password, 10);
  users.push({ id: Date.now(), email, passwordHash: hash });
  writeUsers(users);
  res.status(201).json({ message: 'Registrado com sucesso.' });
});

// login
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  const users = readUsers();
  const user = users.find(u => u.email === email);
  if (!user) return res.status(401).json({ message: 'Credenciais inválidas.' });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: 'Credenciais inválidas.' });

  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '2h' });
  res.json({ token });
});

// middleware de proteção
function authenticate(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ message: 'Token não fornecido.' });
  const parts = auth.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') return res.status(401).json({ message: 'Formato de token inválido.' });
  const token = parts[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token inválido ou expirado.' });
  }
}

// rota protegida exemplo
app.get('/api/dashboard', authenticate, (req, res) => {
  res.json({ message: `Bem-vindo, ${req.user.email}! Este é um conteúdo de teste para pratica.` });
});

app.listen(PORT, () => console.log(`Servidor rodando em http://localhost:${PORT}`));
