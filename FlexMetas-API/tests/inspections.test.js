const request = require('supertest');
let app, token, adminToken, inspToken;

beforeAll(async () => {
  app = require('../src/server-test');
  const adminRes = await request(app).post('/api/auth/login').send({ email: 'admin@flexmetal.com.br', password: 'admin123' });
  adminToken = adminRes.body.token;
  const inspRes = await request(app).post('/api/auth/login').send({ email: 'ana@flexmetal.com.br', password: 'insp123' });
  inspToken = inspRes.body.token;
  token = adminToken;
});

const auth = (t) => ({ Authorization: `Bearer ${t || token}` });

const newInspection = (overrides = {}) => ({
  material: 'Parafuso M8x30 Inox A2',
  nf: `NF-TEST-${Date.now()}`,
  op: 'OP-TEST',
  fornecedor: 'Fornecedor Teste Ltda',
  quantidade: 100,
  unidade: 'un',
  tipo: 'obrigatoria',
  data: '2026-05-21',
  responsavel: 'Carlos Mendes',
  ...overrides,
});

describe('GET /api/inspections', () => {
  it('retorna lista paginada', async () => {
    const res = await request(app).get('/api/inspections').set(auth());
    expect(res.status).toBe(200);
    expect(res.body.data).toBeInstanceOf(Array);
    expect(res.body.total).toBeGreaterThan(0);
    expect(res.body.page).toBe(1);
  });

  it('filtra por status=aprovado', async () => {
    const res = await request(app).get('/api/inspections?status=aprovado').set(auth());
    expect(res.status).toBe(200);
    res.body.data.forEach(i => expect(i.status).toBe('aprovado'));
  });

  it('filtra por tipo=assegurada', async () => {
    const res = await request(app).get('/api/inspections?tipo=assegurada').set(auth());
    res.body.data.forEach(i => expect(i.tipo).toBe('assegurada'));
  });

  it('busca por texto', async () => {
    const res = await request(app).get('/api/inspections?search=parafuso').set(auth());
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
    res.body.data.forEach(i =>
      expect(i.material.toLowerCase() + i.fornecedor.toLowerCase() + i.nf.toLowerCase() + i.numero.toLowerCase())
        .toContain('parafuso')
    );
  });

  it('paginação funciona', async () => {
    const res = await request(app).get('/api/inspections?page=1&limit=5').set(auth());
    expect(res.body.data.length).toBeLessThanOrEqual(5);
    expect(res.body.limit).toBe(5);
  });

  it('sem token retorna 401', async () => {
    const res = await request(app).get('/api/inspections');
    expect(res.status).toBe(401);
  });
});

describe('GET /api/inspections/stats', () => {
  it('retorna KPIs completos', async () => {
    const res = await request(app).get('/api/inspections/stats').set(auth());
    expect(res.status).toBe(200);
    expect(res.body.total).toBeGreaterThan(0);
    expect(res.body.aprovados).toBeGreaterThanOrEqual(0);
    expect(res.body.reprovados).toBeGreaterThanOrEqual(0);
    expect(res.body.taxaAprovacao).toBeGreaterThanOrEqual(0);
    expect(res.body.taxaAprovacao).toBeLessThanOrEqual(100);
    expect(res.body.porMes).toBeInstanceOf(Array);
    expect(res.body.porFornecedor).toBeInstanceOf(Array);
  });

  it('taxa de aprovação = aprovados/total * 100', async () => {
    const res = await request(app).get('/api/inspections/stats').set(auth());
    const expected = Math.round((res.body.aprovados / res.body.total) * 100);
    expect(res.body.taxaAprovacao).toBe(expected);
  });
});

describe('GET /api/inspections/export', () => {
  it('retorna CSV com header correto', async () => {
    const res = await request(app).get('/api/inspections/export').set(auth());
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
    expect(res.headers['content-disposition']).toContain('inspecoes.csv');
  });

  it('CSV contém cabeçalho das colunas', async () => {
    const res = await request(app).get('/api/inspections/export').set(auth());
    expect(res.text).toContain('Número');
    expect(res.text).toContain('Material');
    expect(res.text).toContain('Fornecedor');
    expect(res.text).toContain('Status');
  });
});

describe('POST /api/inspections', () => {
  it('cria inspeção com campos obrigatórios', async () => {
    const res = await request(app).post('/api/inspections').set(auth()).send(newInspection());
    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
    expect(res.body.numero).toMatch(/IR-\d{4}-\d+/);
    expect(res.body.status).toBe('aguardando');
    expect(res.body.laudo_gerado).toBe(0);
  });

  it('número gerado é único e sequencial', async () => {
    const r1 = await request(app).post('/api/inspections').set(auth()).send(newInspection());
    const r2 = await request(app).post('/api/inspections').set(auth()).send(newInspection());
    expect(r1.body.numero).not.toBe(r2.body.numero);
  });

  it('campo material ausente retorna 400', async () => {
    const { material, ...sem } = newInspection();
    const res = await request(app).post('/api/inspections').set(auth()).send(sem);
    expect(res.status).toBe(400);
  });

  it('campo nf ausente retorna 400', async () => {
    const { nf, ...sem } = newInspection();
    const res = await request(app).post('/api/inspections').set(auth()).send(sem);
    expect(res.status).toBe(400);
  });

  it('campo fornecedor ausente retorna 400', async () => {
    const { fornecedor, ...sem } = newInspection();
    const res = await request(app).post('/api/inspections').set(auth()).send(sem);
    expect(res.status).toBe(400);
  });

  it('inspetor pode criar inspeção', async () => {
    const res = await request(app).post('/api/inspections').set(auth(inspToken)).send(newInspection());
    expect(res.status).toBe(201);
  });

  it('cria registro de audit_log ao criar', async () => {
    const r = await request(app).post('/api/inspections').set(auth()).send(newInspection());
    const detail = await request(app).get(`/api/inspections/${r.body.id}`).set(auth());
    expect(detail.body.history.some(h => h.action === 'CRIADO')).toBe(true);
  });
});

describe('GET /api/inspections/:id', () => {
  let insId;
  beforeAll(async () => {
    const r = await request(app).post('/api/inspections').set(auth()).send(newInspection());
    insId = r.body.id;
  });

  it('retorna inspeção com histórico e documentos', async () => {
    const res = await request(app).get(`/api/inspections/${insId}`).set(auth());
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(insId);
    expect(res.body.history).toBeInstanceOf(Array);
    expect(res.body.documents).toBeInstanceOf(Array);
  });

  it('id inexistente retorna 404', async () => {
    const res = await request(app).get('/api/inspections/id-nao-existe').set(auth());
    expect(res.status).toBe(404);
  });
});

describe('PATCH /api/inspections/:id/status', () => {
  let insId;
  beforeEach(async () => {
    const r = await request(app).post('/api/inspections').set(auth()).send(newInspection());
    insId = r.body.id;
  });

  it('muda status para em_andamento', async () => {
    const res = await request(app).patch(`/api/inspections/${insId}/status`).set(auth()).send({ status: 'em_andamento' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('em_andamento');
  });

  it('muda status para aprovado e gera laudo automaticamente', async () => {
    const res = await request(app).patch(`/api/inspections/${insId}/status`).set(auth()).send({ status: 'aprovado' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('aprovado');
    expect(res.body.laudo_gerado).toBe(1);
    expect(res.body.laudo_data).toBeDefined();
  });

  it('muda status para reprovado e gera laudo + notificação', async () => {
    const res = await request(app).patch(`/api/inspections/${insId}/status`).set(auth()).send({ status: 'reprovado', observacoes: 'Não conforme' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('reprovado');
    expect(res.body.laudo_gerado).toBe(1);
    // Notificação para admin
    const notifs = await request(app).get('/api/notifications').set(auth());
    expect(notifs.body.data.some(n => n.type === 'error')).toBe(true);
  });

  it('muda status para liberado', async () => {
    const res = await request(app).patch(`/api/inspections/${insId}/status`).set(auth()).send({ status: 'liberado' });
    expect(res.body.status).toBe('liberado');
    expect(res.body.laudo_gerado).toBe(1);
  });

  it('status inválido retorna 400', async () => {
    const res = await request(app).patch(`/api/inspections/${insId}/status`).set(auth()).send({ status: 'invalido' });
    expect(res.status).toBe(400);
  });

  it('inspetor pode mudar status', async () => {
    const res = await request(app).patch(`/api/inspections/${insId}/status`).set(auth(inspToken)).send({ status: 'aprovado' });
    expect(res.status).toBe(200);
  });

  it('grava observações no audit_log', async () => {
    await request(app).patch(`/api/inspections/${insId}/status`).set(auth()).send({ status: 'aprovado', observacoes: 'Testado OK' });
    const detail = await request(app).get(`/api/inspections/${insId}`).set(auth());
    const log = detail.body.history.find(h => h.action.includes('APROVADO'));
    expect(log?.details).toBe('Testado OK');
  });
});

describe('POST /api/inspections/:id/laudo', () => {
  let insId;
  beforeEach(async () => {
    const r = await request(app).post('/api/inspections').set(auth()).send(newInspection());
    insId = r.body.id;
  });

  it('gera laudo manualmente', async () => {
    const res = await request(app).post(`/api/inspections/${insId}/laudo`).set(auth());
    expect(res.status).toBe(200);
    expect(res.body.laudo_gerado).toBe(1);
    expect(res.body.laudo_data).toBeDefined();
  });
});

describe('GET /api/inspections/:id/laudo/pdf', () => {
  let insId;
  beforeAll(async () => {
    const r = await request(app).post('/api/inspections').set(auth()).send(newInspection());
    insId = r.body.id;
    await request(app).post(`/api/inspections/${insId}/laudo`).set(auth());
  });

  it('retorna PDF binário', async () => {
    const res = await request(app).get(`/api/inspections/${insId}/laudo/pdf`).set(auth());
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('application/pdf');
    expect(res.headers['content-disposition']).toContain('.pdf');
  });

  it('PDF tem tamanho razoável (> 1KB)', async () => {
    const res = await request(app).get(`/api/inspections/${insId}/laudo/pdf`).set(auth()).buffer(true);
    expect(res.body.length).toBeGreaterThan(1000);
  });
});

describe('DELETE /api/inspections/:id', () => {
  it('admin pode excluir inspeção', async () => {
    const r = await request(app).post('/api/inspections').set(auth()).send(newInspection());
    const del = await request(app).delete(`/api/inspections/${r.body.id}`).set(auth());
    expect(del.status).toBe(204);
    const check = await request(app).get(`/api/inspections/${r.body.id}`).set(auth());
    expect(check.status).toBe(404);
  });

  it('id inexistente retorna 404', async () => {
    const res = await request(app).delete('/api/inspections/id-fantasma').set(auth());
    expect(res.status).toBe(404);
  });
});
