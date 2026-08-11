const express = require('express');
const bcrypt  = require('bcryptjs');
const { db, save, uuidv4 } = require('../db');
const { authMiddleware, requireRole } = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

const safe = u => { const { password: _, ...rest } = u; return rest; };

router.get('/me', (req, res) => {
  const u = db.data.users.find(u => u.id === req.user.id);
  if (!u) return res.status(404).json({ error: 'Não encontrado' });
  res.json(safe(u));
});

router.put('/me', (req, res) => {
  const idx = db.data.users.findIndex(u => u.id === req.user.id);
  if (idx < 0) return res.status(404).json({ error: 'Não encontrado' });
  const u = db.data.users[idx];
  const { nome, cargo, email, email_notif, sys_notif, auto_laudo } = req.body;
  const initials = (nome || u.nome).split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  db.data.users[idx] = { ...u, nome: nome ?? u.nome, cargo: cargo ?? u.cargo, email: email ?? u.email, initials,
    email_notif: email_notif !== undefined ? (email_notif ? 1 : 0) : u.email_notif,
    sys_notif:   sys_notif   !== undefined ? (sys_notif   ? 1 : 0) : u.sys_notif,
    auto_laudo:  auto_laudo  !== undefined ? (auto_laudo  ? 1 : 0) : u.auto_laudo,
  };
  save();
  res.json(safe(db.data.users[idx]));
});

router.put('/me/password', (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) return res.status(400).json({ error: 'Campos obrigatórios' });
  const idx = db.data.users.findIndex(u => u.id === req.user.id);
  if (!bcrypt.compareSync(currentPassword, db.data.users[idx].password))
    return res.status(400).json({ error: 'Senha atual incorreta' });
  db.data.users[idx].password = bcrypt.hashSync(newPassword, 10);
  save();
  res.json({ message: 'Senha alterada' });
});

router.get('/', requireRole('admin'), (req, res) => {
  res.json(db.data.users.map(safe));
});

router.post('/', requireRole('admin'), (req, res) => {
  const { nome, cargo, email, password, role } = req.body;
  if (!nome || !email || !password) return res.status(400).json({ error: 'Campos obrigatórios' });
  if (db.data.users.find(u => u.email === email)) return res.status(409).json({ error: 'Email já cadastrado' });
  const id = uuidv4();
  const initials = nome.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const user = { id, nome, cargo: cargo || 'Inspetor', email, password: bcrypt.hashSync(password, 10), role: role || 'inspetor', initials, email_notif: 1, sys_notif: 1, auto_laudo: 1, active: 1, created_at: new Date().toISOString() };
  db.data.users.push(user);
  save();
  res.status(201).json(safe(user));
});

module.exports = router;
