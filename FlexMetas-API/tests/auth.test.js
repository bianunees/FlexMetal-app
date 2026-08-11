const request = require('supertest');
const path    = require('path');
const fs      = require('fs');

// Use a temp db for tests
const TEST_DB = path.join(__dirname, 'test-db.json');
process.env.TEST_DB_PATH = TEST_DB;

// Clean up before tests
beforeAll(() => {
  if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB);
});
afterAll(() => {
  if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB);
});

let app;
beforeAll(() => {
  app = require('../src/server-test');
});

describe('POST /api/auth/login', () => {
  it('login com credenciais válidas retorna 200 e token', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@flexmetal.com.br', password: 'admin123' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe('admin@flexmetal.com.br');
    expect(res.body.user.role).toBe('admin');
    expect(res.body.user.password).toBeUndefined();
  });

  it('login como inspetor retorna role inspetor', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ana@flexmetal.com.br', password: 'insp123' });
    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe('inspetor');
  });

  it('senha errada retorna 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@flexmetal.com.br', password: 'senha_errada' });
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Credenciais inválidas');
  });

  it('email inexistente retorna 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'naoexiste@test.com', password: '12345' });
    expect(res.status).toBe(401);
  });

  it('body vazio retorna 400', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({});
    expect(res.status).toBe(400);
  });

  it('token JWT contém dados do usuário', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@flexmetal.com.br', password: 'admin123' });
    const token = res.body.token;
    const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
    expect(payload.email).toBe('admin@flexmetal.com.br');
    expect(payload.role).toBe('admin');
    expect(payload.exp).toBeDefined();
  });
});

describe('GET /api/auth/me', () => {
  let token;
  beforeAll(async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'admin@flexmetal.com.br', password: 'admin123' });
    token = res.body.token;
  });

  it('retorna dados do usuário logado', async () => {
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.email).toBe('admin@flexmetal.com.br');
    expect(res.body.password).toBeUndefined();
  });

  it('sem token retorna 401', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('token inválido retorna 401', async () => {
    const res = await request(app).get('/api/auth/me').set('Authorization', 'Bearer token_invalido');
    expect(res.status).toBe(401);
  });
});
