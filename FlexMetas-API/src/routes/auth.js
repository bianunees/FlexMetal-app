const express = require('express');
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const { db }  = require('../db');
const { JWT_SECRET, authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email e senha obrigatórios' });
  const user = db.data.users.find(u => u.email === email.toLowerCase().trim() && u.active);
  if (!user || !bcrypt.compareSync(password, user.password))
    return res.status(401).json({ error: 'Credenciais inválidas' });
  const token = jwt.sign({ id: user.id, email: user.email, nome: user.nome, role: user.role, initials: user.initials }, JWT_SECRET, { expiresIn: '8h' });
  const { password: _, ...safe } = user;
  res.json({ token, user: safe });
});

router.get('/me', authMiddleware, (req, res) => {
  const user = db.data.users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });
  const { password: _, ...safe } = user;
  res.json(safe);
});

router.post('/refresh', authMiddleware, (req, res) => {
  const token = jwt.sign({ id: req.user.id, email: req.user.email, nome: req.user.nome, role: req.user.role, initials: req.user.initials }, JWT_SECRET, { expiresIn: '8h' });
  res.json({ token });
});

module.exports = router;
