/**
 * Servidor Express para testes — usa um db.json separado
 * e não chama app.listen() para que supertest possa controlar a porta
 */
const express = require('express');
const cors    = require('cors');
const path    = require('path');

// Carregar módulos de rota
const authRouter          = require('./routes/auth');
const inspectionsRouter   = require('./routes/inspections');
const usersRouter         = require('./routes/users');
const notificationsRouter = require('./routes/notifications');

const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api/auth',          authRouter);
app.use('/api/inspections',   inspectionsRouter);
app.use('/api/users',         usersRouter);
app.use('/api/notifications', notificationsRouter);

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use((_req, res) => res.status(404).json({ error: 'Rota não encontrada' }));
app.use((err, _req, res, _next) => res.status(500).json({ error: err.message }));

module.exports = app;
