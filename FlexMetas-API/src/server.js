const express = require('express');
const cors    = require('cors');
const helmet  = require('helmet');
const morgan  = require('morgan');
const path    = require('path');

const authRouter          = require('./routes/auth');
const inspectionsRouter   = require('./routes/inspections');
const usersRouter         = require('./routes/users');
const notificationsRouter = require('./routes/notifications');

const app  = express();
const PORT = process.env.PORT || 3001;

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: ['http://localhost:5173','http://localhost:5174','http://localhost:5175'] }));
app.use(morgan('dev'));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api/auth',          authRouter);
app.use('/api/inspections',   inspectionsRouter);
app.use('/api/users',         usersRouter);
app.use('/api/notifications', notificationsRouter);

app.get('/api/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));
app.use((_req, res) => res.status(404).json({ error: 'Rota não encontrada' }));
app.use((err, _req, res, _next) => { console.error(err); res.status(500).json({ error: err.message }); });

app.listen(PORT, () => {
  console.log(`\n🚀 FlexMetal API → http://localhost:${PORT}`);
  console.log(`   Login: admin@flexmetal.com.br / admin123`);
  console.log(`   Login: ana@flexmetal.com.br / insp123\n`);
});
