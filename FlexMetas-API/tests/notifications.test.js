const request = require('supertest');
let app, adminToken;

beforeAll(async () => {
  app = require('../src/server-test');
  const r = await request(app).post('/api/auth/login').send({ email: 'admin@flexmetal.com.br', password: 'admin123' });
  adminToken = r.body.token;
  // Criar notificação reprovando inspeção
  const ins = await request(app).post('/api/inspections')
    .set({ Authorization: `Bearer ${adminToken}` })
    .send({ material: 'Mat Notif', nf: 'NF-NOTIF-01', fornecedor: 'F', quantidade: 1, unidade: 'un', tipo: 'obrigatoria', data: '2026-05-21', responsavel: 'Carlos' });
  await request(app).patch(`/api/inspections/${ins.body.id}/status`)
    .set({ Authorization: `Bearer ${adminToken}` })
    .send({ status: 'reprovado' });
});

const auth = () => ({ Authorization: `Bearer ${adminToken}` });

describe('GET /api/notifications', () => {
  it('retorna lista e contagem de não lidas', async () => {
    const res = await request(app).get('/api/notifications').set(auth());
    expect(res.status).toBe(200);
    expect(res.body.data).toBeInstanceOf(Array);
    expect(typeof res.body.unread).toBe('number');
    expect(res.body.unread).toBeGreaterThan(0);
  });

  it('notificação de reprovação tem type=error', async () => {
    const res = await request(app).get('/api/notifications').set(auth());
    const errorNotif = res.body.data.find(n => n.type === 'error');
    expect(errorNotif).toBeDefined();
    expect(errorNotif.title).toContain('Reprovada');
  });

  it('sem token retorna 401', async () => {
    const res = await request(app).get('/api/notifications');
    expect(res.status).toBe(401);
  });
});

describe('PATCH /api/notifications/read-all', () => {
  it('marca todas como lidas', async () => {
    await request(app).patch('/api/notifications/read-all').set(auth());
    const res = await request(app).get('/api/notifications').set(auth());
    expect(res.body.unread).toBe(0);
    res.body.data.forEach(n => expect(n.read).toBe(1));
  });
});
