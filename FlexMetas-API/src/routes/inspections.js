const express = require('express');
const path    = require('path');
const multer  = require('multer');
const { db, save, nextNumero, audit, uuidv4 } = require('../db');
const { authMiddleware } = require('../middleware/auth');
const { generateLaudoPDF } = require('../services/pdf');

const router = express.Router();
router.use(authMiddleware);

const storage = multer.diskStorage({
  destination: path.join(__dirname, '../../uploads'),
  filename: (req, file, cb) => cb(null, `${uuidv4()}-${file.originalname}`),
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// ── GET /api/inspections ─────────────────────────────────────────────────────
router.get('/', (req, res) => {
  const { status, tipo, search, page = 1, limit = 20, sortBy = 'created_at', sortDir = 'desc' } = req.query;
  let items = [...db.data.inspections];

  if (status && status !== 'todos') items = items.filter(i => i.status === status);
  if (tipo)   items = items.filter(i => i.tipo === tipo);
  if (search) {
    const q = search.toLowerCase();
    items = items.filter(i =>
      i.numero.toLowerCase().includes(q) || i.material.toLowerCase().includes(q) ||
      i.fornecedor.toLowerCase().includes(q) || i.nf.toLowerCase().includes(q)
    );
  }

  items.sort((a, b) => {
    const av = a[sortBy] || '', bv = b[sortBy] || '';
    return sortDir === 'asc' ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1);
  });

  const total = items.length;
  const p = Number(page), l = Number(limit);
  const data = items.slice((p - 1) * l, p * l);
  res.json({ data, total, page: p, limit: l });
});

// ── GET /api/inspections/stats ───────────────────────────────────────────────
router.get('/stats', (req, res) => {
  const all = db.data.inspections;
  const count = s => all.filter(i => i.status === s).length;
  const total       = all.length;
  const aprovados   = count('aprovado');
  const reprovados  = count('reprovado');
  const emAndamento = count('em_andamento');
  const aguardando  = count('aguardando');
  const liberados   = count('liberado');
  const laudos      = all.filter(i => i.laudo_gerado).length;

  // Por mês (últimos 6 meses)
  const sixMonthsAgo = new Date(); sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  const mesMap = {};
  all.filter(i => new Date(i.data) >= sixMonthsAgo).forEach(i => {
    const mes = i.data.slice(0, 7);
    if (!mesMap[mes]) mesMap[mes] = { mes, total: 0, aprovados: 0, reprovados: 0 };
    mesMap[mes].total++;
    if (i.status === 'aprovado')  mesMap[mes].aprovados++;
    if (i.status === 'reprovado') mesMap[mes].reprovados++;
  });
  const porMes = Object.values(mesMap).sort((a, b) => a.mes.localeCompare(b.mes));

  // Por fornecedor top 5
  const fornMap = {};
  all.forEach(i => {
    if (!fornMap[i.fornecedor]) fornMap[i.fornecedor] = { fornecedor: i.fornecedor, total: 0, aprovados: 0 };
    fornMap[i.fornecedor].total++;
    if (i.status === 'aprovado') fornMap[i.fornecedor].aprovados++;
  });
  const porFornecedor = Object.values(fornMap).sort((a, b) => b.total - a.total).slice(0, 5);

  res.json({ total, aprovados, reprovados, emAndamento, aguardando, liberados, laudos,
    taxaAprovacao: total > 0 ? Math.round((aprovados / total) * 100) : 0,
    porMes, porFornecedor });
});

// ── GET /api/inspections/export ──────────────────────────────────────────────
router.get('/export', (req, res) => {
  const rows = [...db.data.inspections].sort((a, b) => b.created_at.localeCompare(a.created_at));
  const header = 'Número,Material,NF,OP,Fornecedor,Quantidade,Unidade,Tipo,Data,Responsável,Status,Laudo\n';
  const csv = rows.map(r =>
    [r.numero, `"${r.material}"`, r.nf, r.op || '', `"${r.fornecedor}"`, r.quantidade,
     r.unidade, r.tipo, r.data, `"${r.responsavel}"`, r.status, r.laudo_gerado ? 'Sim' : 'Não'].join(',')
  ).join('\n');
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="inspecoes.csv"');
  res.send('\uFEFF' + header + csv);
});

// ── GET /api/inspections/:id ─────────────────────────────────────────────────
router.get('/:id', (req, res) => {
  const ins = db.data.inspections.find(i => i.id === req.params.id);
  if (!ins) return res.status(404).json({ error: 'Inspeção não encontrada' });
  const documents = db.data.documents.filter(d => d.inspection_id === req.params.id);
  const history   = db.data.audit_log.filter(a => a.inspection_id === req.params.id)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  res.json({ ...ins, documents, history });
});

// ── POST /api/inspections ────────────────────────────────────────────────────
router.post('/', (req, res) => {
  const { material, nf, op, fornecedor, quantidade, unidade, tipo, data, responsavel, observacoes, certificado } = req.body;
  if (!material || !nf || !fornecedor || !quantidade || !tipo || !data || !responsavel)
    return res.status(400).json({ error: 'Campos obrigatórios faltando' });

  const id = uuidv4(), numero = nextNumero(), now = new Date().toISOString();
  const ins = { id, numero, material, nf, op: op || null, fornecedor, quantidade: Number(quantidade),
    unidade: unidade || 'un', tipo, data, responsavel, docs: 0, status: 'aguardando',
    observacoes: observacoes || null, laudo_gerado: 0, laudo_data: null,
    certificado: certificado || null, dimensoes: null, resultado_inspecao: null,
    created_by: req.user.id, created_at: now, updated_at: now };

  db.data.inspections.push(ins);
  save();
  audit(id, req.user, 'CRIADO', `Inspeção ${numero} criada`);
  res.status(201).json(ins);
});

// ── PATCH /api/inspections/:id/status ───────────────────────────────────────
router.patch('/:id/status', (req, res) => {
  const { status, observacoes } = req.body;
  const valid = ['aprovado', 'reprovado', 'em_andamento', 'aguardando', 'liberado'];
  if (!valid.includes(status)) return res.status(400).json({ error: 'Status inválido' });

  const idx = db.data.inspections.findIndex(i => i.id === req.params.id);
  if (idx < 0) return res.status(404).json({ error: 'Inspeção não encontrada' });

  const ins = db.data.inspections[idx];
  const laudoGerado = ['aprovado', 'reprovado', 'liberado'].includes(status) ? 1 : ins.laudo_gerado;
  const laudoData   = laudoGerado && !ins.laudo_data ? new Date().toISOString() : ins.laudo_data;

  db.data.inspections[idx] = { ...ins, status, observacoes: observacoes || ins.observacoes,
    laudo_gerado: laudoGerado, laudo_data: laudoData, updated_at: new Date().toISOString() };
  save();
  audit(req.params.id, req.user, `STATUS → ${status.toUpperCase()}`, observacoes || null);

  // Notificação se reprovado
  if (status === 'reprovado') {
    db.data.users.filter(u => u.role === 'admin' && u.active).forEach(a => {
      db.data.notifications.push({ id: uuidv4(), user_id: a.id, title: 'Inspeção Reprovada',
        message: `${ins.numero} — ${ins.material} foi reprovada.`, type: 'error',
        read: 0, inspection_id: ins.id, created_at: new Date().toISOString() });
    });
    save();
  }

  res.json(db.data.inspections[idx]);
});

// ── PUT /api/inspections/:id ─────────────────────────────────────────────────
router.put('/:id', (req, res) => {
  const idx = db.data.inspections.findIndex(i => i.id === req.params.id);
  if (idx < 0) return res.status(404).json({ error: 'Inspeção não encontrada' });
  const ins = db.data.inspections[idx];
  const { material, nf, op, fornecedor, quantidade, unidade, tipo, data, responsavel, observacoes, certificado, dimensoes, resultado_inspecao } = req.body;
  db.data.inspections[idx] = { ...ins,
    material: material ?? ins.material, nf: nf ?? ins.nf, op: op ?? ins.op,
    fornecedor: fornecedor ?? ins.fornecedor, quantidade: quantidade ?? ins.quantidade,
    unidade: unidade ?? ins.unidade, tipo: tipo ?? ins.tipo, data: data ?? ins.data,
    responsavel: responsavel ?? ins.responsavel, observacoes: observacoes ?? ins.observacoes,
    certificado: certificado ?? ins.certificado, dimensoes: dimensoes ?? ins.dimensoes,
    resultado_inspecao: resultado_inspecao ?? ins.resultado_inspecao,
    updated_at: new Date().toISOString() };
  save();
  audit(req.params.id, req.user, 'EDITADO', null);
  res.json(db.data.inspections[idx]);
});

// ── DELETE /api/inspections/:id ──────────────────────────────────────────────
router.delete('/:id', (req, res) => {
  const idx = db.data.inspections.findIndex(i => i.id === req.params.id);
  if (idx < 0) return res.status(404).json({ error: 'Inspeção não encontrada' });
  db.data.inspections.splice(idx, 1);
  save();
  res.status(204).end();
});

// ── POST /api/inspections/:id/laudo ─────────────────────────────────────────
router.post('/:id/laudo', (req, res) => {
  const idx = db.data.inspections.findIndex(i => i.id === req.params.id);
  if (idx < 0) return res.status(404).json({ error: 'Inspeção não encontrada' });
  db.data.inspections[idx] = { ...db.data.inspections[idx], laudo_gerado: 1, laudo_data: new Date().toISOString(), updated_at: new Date().toISOString() };
  save();
  audit(req.params.id, req.user, 'LAUDO GERADO', null);
  res.json(db.data.inspections[idx]);
});

// ── GET /api/inspections/:id/laudo/pdf ───────────────────────────────────────
router.get('/:id/laudo/pdf', async (req, res) => {
  const ins = db.data.inspections.find(i => i.id === req.params.id);
  if (!ins) return res.status(404).json({ error: 'Inspeção não encontrada' });
  try {
    const buf = await generateLaudoPDF(ins);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="laudo-${ins.numero}.pdf"`);
    res.send(buf);
  } catch (e) { res.status(500).json({ error: 'Erro ao gerar PDF', message: e.message }); }
});

// ── POST /api/inspections/:id/documents ─────────────────────────────────────
router.post('/:id/documents', upload.array('files', 10), (req, res) => {
  const idx = db.data.inspections.findIndex(i => i.id === req.params.id);
  if (idx < 0) return res.status(404).json({ error: 'Inspeção não encontrada' });
  const inserted = [];
  for (const file of req.files || []) {
    const doc = { id: uuidv4(), inspection_id: req.params.id, nome: file.originalname,
      tipo: file.mimetype, tamanho: file.size, path: file.filename, created_at: new Date().toISOString() };
    db.data.documents.push(doc);
    inserted.push(doc);
  }
  const cnt = db.data.documents.filter(d => d.inspection_id === req.params.id).length;
  db.data.inspections[idx] = { ...db.data.inspections[idx], docs: cnt };
  save();
  res.json(inserted);
});

module.exports = router;
