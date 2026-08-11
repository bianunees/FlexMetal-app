const request = require('supertest');
let app, adminToken, inspToken;

beforeAll(async () => {
  app = require('../src/server-test');
  const r1 = await request(app).post('/api/auth/login').send({ email: 'admin@flexmetal.com.br', password: 'admin123' });
  adminToken = r1.body.token;
  const r2 = await request(app).post('/api/auth/login').send({ email: 'ana@flexmetal.com.br', password: 'insp123' });
  inspToken = r2.body.token;
});

const auth = (t) => ({ Authorization: `Bearer ${t}` });

describe('GET /api/users/me', () => {
  it('retorna dados do usuário admin', async () => {
    const res = await request(app).get('/api/users/me').set(auth(adminToken));
    expect(res.status).toBe(200);
    expect(res.body.email).toBe('admin@flexmetal.com.br');
    expect(res.body.role).toBe('admin');
    expect(res.body.password).toBeUndefined();
  });

  it('retorna dados do usuário inspetor', async () => {
    const res = await request(app).get('/api/users/me').set(auth(inspToken));
    expect(res.status).toBe(200);
    expect(res.body.role).toBe('inspetor');
  });

  it('sem token retorna 401', async () => {
    const res = await request(app).get('/api/users/me');
    expect(res.status).toBe(401);
  });
});

describe('PUT /api/users/me', () => {
  it('atualiza nome do usuário', async () => {
    const res = await request(app).put('/api/users/me').set(auth(adminToken)).send({ nome: 'Carlos M. Editado' });
    expect(res.status).toBe(200);
    expect(res.body.nome).toBe('Carlos M. Editado');
    expect(res.body.initials).toBe('CM');
  });

  it('atualiza cargo', async () => {
    const res = await request(app).put('/api/users/me').set(auth(adminToken)).send({ cargo: 'Gerente de Qualidade' });
    expect(res.status).toBe(200);
    expect(res.body.cargo).toBe('Gerente de Qualidade');
  });

  it('atualiza preferências de notificação', async () => {
    const res = await request(app).put('/api/users/me').set(auth(adminToken)).send({ email_notif: 0, sys_notif: 0 });
    expect(res.status).toBe(200);
    expect(res.body.email_notif).toBe(0);
    expect(res.body.sys_notif).toBe(0);
  });

  it('recalcula initials com novo nome', async () => {
    const res = await request(app).put('/api/users/me').set(auth(adminToken)).send({ nome: 'Roberto Lima' });
    expect(res.body.initials).toBe('RL');
  });
});

describe('PUT /api/users/me/password', () => {
  it('altera senha com senha atual correta', async () => {
    // Login com credenciais originais para ter token fresh
    const r = await request(app).post('/api/auth/login').send({ email: 'ana@flexmetal.com.br', password: 'insp123' });
    const t = r.body.token;
    const res = await request(app).put('/api/users/me/password').set(auth(t)).send({ currentPassword: 'insp123', newPassword: 'nova_senha_456' });
    expect(res.status).toBe(200);
    // Restaurar senha
    const r2 = await request(app).post('/api/auth/login').send({ email: 'ana@flexmetal.com.br', password: 'nova_senha_456' });
    const t2 = r2.body.token;
    await request(app).put('/api/users/me/password').set(auth(t2)).send({ currentPassword: 'nova_senha_456', newPassword: 'insp123' });
  });

  it('senha atual incorreta retorna 400', async () => {
    const res = await request(app).put('/api/users/me/password').set(auth(adminToken)).send({ currentPassword: 'errada', newPassword: 'nova123' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Senha atual incorreta');
  });

  it('body incompleto retorna 400', async () => {
    const res = await request(app).put('/api/users/me/password').set(auth(adminToken)).send({ currentPassword: 'admin123' });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/users (admin only)', () => {
  it('admin consegue listar usuários', async () => {
    const res = await request(app).get('/api/users').set(auth(adminToken));
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
    res.body.forEach(u => expect(u.password).toBeUndefined());
  });

  it('inspetor não consegue listar usuários (403)', async () => {
    const res = await request(app).get('/api/users').set(auth(inspToken));
    expect(res.status).toBe(403);
  });
});

describe('POST /api/users (admin only)', () => {
  it('admin cria novo usuário', async () => {
    const res = await request(app).post('/api/users').set(auth(adminToken)).send({
      nome: 'Novo Usuário', cargo: 'Técnico', email: `novo${Date.now()}@test.com`, password: 'senha123', role: 'inspetor',
    });
    expect(res.status).toBe(201);
    expect(res.body.role).toBe('inspetor');
    expect(res.body.password).toBeUndefined();
  });

  it('email duplicado retorna 409', async () => {
    const email = `dup${Date.now()}@test.com`;
    await request(app).post('/api/users').set(auth(adminToken)).send({ nome: 'A', email, password: '123', role: 'inspetor' });
    const res = await request(app).post('/api/users').set(auth(adminToken)).send({ nome: 'B', email, password: '456', role: 'inspetor' });
    expect(res.status).toBe(409);
  });

  it('campos obrigatórios ausentes retorna 400', async () => {
    const res = await request(app).post('/api/users').set(auth(adminToken)).send({ nome: 'Teste' });
    expect(res.status).toBe(400);
  });

  it('inspetor não pode criar usuário (403)', async () => {
    const res = await request(app).post('/api/users').set(auth(inspToken)).send({ nome: 'X', email: 'x@x.com', password: '123' });
    expect(res.status).toBe(403);
  });
});
