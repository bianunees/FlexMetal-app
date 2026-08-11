const express = require('express');
const { db, save } = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

router.get('/', (req, res) => {
  const data = db.data.notifications
    .filter(n => n.user_id === req.user.id)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 50);
  const unread = data.filter(n => !n.read).length;
  res.json({ data, unread });
});

router.patch('/read-all', (req, res) => {
  db.data.notifications.forEach(n => { if (n.user_id === req.user.id) n.read = 1; });
  save();
  res.json({ ok: true });
});

router.patch('/:id/read', (req, res) => {
  const n = db.data.notifications.find(n => n.id === req.params.id && n.user_id === req.user.id);
  if (n) { n.read = 1; save(); }
  res.json({ ok: true });
});

module.exports = router;
