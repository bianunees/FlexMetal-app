import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock do axios antes de qualquer import
vi.mock('axios', () => {
  const mockFn = vi.fn();
  const instance = {
    get:   vi.fn(),
    post:  vi.fn(),
    put:   vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
    interceptors: {
      request:  { use: vi.fn() },
      response: { use: vi.fn() },
    },
    defaults: { headers: { common: {} } },
  };
  (instance as any).create = vi.fn(() => instance);
  return { default: { create: vi.fn(() => instance), ...instance } };
});

import axios from 'axios';

// Helper para criar respostas mock
const ok  = (data: any) => Promise.resolve({ data });
const err = (status: number, error: string) => Promise.reject({ response: { status, data: { error } } });

const mockAxios = axios as any;

describe('API service — authApi', () => {
  beforeEach(() => vi.clearAllMocks());

  it('login com credenciais válidas', async () => {
    mockAxios.post.mockResolvedValueOnce({ data: { token: 'jwt-token', user: { nome: 'Carlos', role: 'admin' } } });
    const { authApi } = await import('../../services/api');
    const result = await authApi.login('admin@flexmetal.com.br', 'admin123');
    expect(result.token).toBe('jwt-token');
    expect(result.user.role).toBe('admin');
  });

  it('login inválido rejeita com 401', async () => {
    mockAxios.post.mockRejectedValueOnce({ response: { status: 401, data: { error: 'Credenciais inválidas' } } });
    const { authApi } = await import('../../services/api');
    await expect(authApi.login('x@x.com', 'errada'))
      .rejects.toMatchObject({ response: { status: 401 } });
  });

  it('me() retorna UserProfile', async () => {
    mockAxios.get.mockResolvedValueOnce({ data: { nome: 'Carlos', role: 'admin', initials: 'CM' } });
    const { authApi } = await import('../../services/api');
    const user = await authApi.me();
    expect(user.nome).toBe('Carlos');
    expect(user.role).toBe('admin');
  });
});

describe('API service — inspectionsApi', () => {
  beforeEach(() => vi.clearAllMocks());

  const mockIns = { id: '1', numero: 'IR-2024-0045', material: 'Parafuso', status: 'aguardando', laudo_gerado: 0 };

  it('list() retorna { data, total, page, limit }', async () => {
    mockAxios.get.mockResolvedValueOnce({ data: { data: [mockIns], total: 1, page: 1, limit: 15 } });
    const { inspectionsApi } = await import('../../services/api');
    const r = await inspectionsApi.list({ page: 1, limit: 15 });
    expect(r.data).toHaveLength(1);
    expect(r.total).toBe(1);
    expect(r.data[0].numero).toBe('IR-2024-0045');
  });

  it('stats() retorna KPIs com taxaAprovacao', async () => {
    mockAxios.get.mockResolvedValueOnce({ data: { total: 72, aprovados: 32, taxaAprovacao: 44, porMes: [], porFornecedor: [] } });
    const { inspectionsApi } = await import('../../services/api');
    const s = await inspectionsApi.stats();
    expect(s.total).toBe(72);
    expect(s.taxaAprovacao).toBe(44);
  });

  it('get() retorna inspeção com history e documents', async () => {
    mockAxios.get.mockResolvedValueOnce({ data: { ...mockIns, history: [], documents: [] } });
    const { inspectionsApi } = await import('../../services/api');
    const ins = await inspectionsApi.get('1');
    expect(ins.history).toBeInstanceOf(Array);
    expect(ins.documents).toBeInstanceOf(Array);
  });

  it('create() retorna inspeção criada com status aguardando', async () => {
    mockAxios.post.mockResolvedValueOnce({ data: { ...mockIns, numero: 'IR-2026-0100', status: 'aguardando' } });
    const { inspectionsApi } = await import('../../services/api');
    const r = await inspectionsApi.create({ material: 'Novo', nf: 'NF-1', fornecedor: 'F', quantidade: 1, tipo: 'obrigatoria', data: '2026-05-21', responsavel: 'Carlos' } as any);
    expect(r.status).toBe('aguardando');
    expect(r.numero).toBe('IR-2026-0100');
  });

  it('updateStatus() retorna inspeção com novo status', async () => {
    mockAxios.patch.mockResolvedValueOnce({ data: { ...mockIns, status: 'aprovado', laudo_gerado: 1 } });
    const { inspectionsApi } = await import('../../services/api');
    const r = await inspectionsApi.updateStatus('1', 'aprovado', 'OK');
    expect(r.status).toBe('aprovado');
    expect(r.laudo_gerado).toBe(1);
  });

  it('updateStatus() reprovado', async () => {
    mockAxios.patch.mockResolvedValueOnce({ data: { ...mockIns, status: 'reprovado', laudo_gerado: 1 } });
    const { inspectionsApi } = await import('../../services/api');
    const r = await inspectionsApi.updateStatus('1', 'reprovado');
    expect(r.status).toBe('reprovado');
  });

  it('gerarLaudo() marca laudo_gerado=1', async () => {
    mockAxios.post.mockResolvedValueOnce({ data: { ...mockIns, laudo_gerado: 1, laudo_data: '2026-05-21T10:00:00' } });
    const { inspectionsApi } = await import('../../services/api');
    const r = await inspectionsApi.gerarLaudo('1');
    expect(r.laudo_gerado).toBe(1);
    expect(r.laudo_data).toBeDefined();
  });

  it('delete() resolve sem erro', async () => {
    mockAxios.delete.mockResolvedValueOnce({ data: null });
    const { inspectionsApi } = await import('../../services/api');
    await expect(inspectionsApi.delete('1')).resolves.not.toThrow();
  });

  it('list() aceita filtro de status', async () => {
    mockAxios.get.mockResolvedValueOnce({ data: { data: [], total: 0, page: 1, limit: 15 } });
    const { inspectionsApi } = await import('../../services/api');
    await inspectionsApi.list({ status: 'aprovado' });
    expect(mockAxios.get).toHaveBeenCalledWith('/inspections', expect.objectContaining({
      params: expect.objectContaining({ status: 'aprovado' }),
    }));
  });

  it('list() aceita busca por texto', async () => {
    mockAxios.get.mockResolvedValueOnce({ data: { data: [], total: 0, page: 1, limit: 15 } });
    const { inspectionsApi } = await import('../../services/api');
    await inspectionsApi.list({ search: 'parafuso' });
    expect(mockAxios.get).toHaveBeenCalledWith('/inspections', expect.objectContaining({
      params: expect.objectContaining({ search: 'parafuso' }),
    }));
  });
});

describe('API service — usersApi', () => {
  beforeEach(() => vi.clearAllMocks());

  it('me() retorna UserProfile', async () => {
    mockAxios.get.mockResolvedValueOnce({ data: { nome: 'Carlos', initials: 'CM', role: 'admin' } });
    const { usersApi } = await import('../../services/api');
    const u = await usersApi.me();
    expect(u.nome).toBe('Carlos');
    expect(u.initials).toBe('CM');
  });

  it('update() retorna perfil atualizado', async () => {
    mockAxios.put.mockResolvedValueOnce({ data: { nome: 'Carlos Editado', initials: 'CE' } });
    const { usersApi } = await import('../../services/api');
    const u = await usersApi.update({ nome: 'Carlos Editado' });
    expect(u.nome).toBe('Carlos Editado');
  });

  it('changePassword() com senha correta resolve', async () => {
    mockAxios.put.mockResolvedValueOnce({ data: { message: 'Senha alterada' } });
    const { usersApi } = await import('../../services/api');
    const r = await usersApi.changePassword('admin123', 'nova_senha');
    expect(r).toMatchObject({ message: 'Senha alterada' });
  });

  it('changePassword() com senha errada rejeita com 400', async () => {
    mockAxios.put.mockRejectedValueOnce({ response: { status: 400, data: { error: 'Senha atual incorreta' } } });
    const { usersApi } = await import('../../services/api');
    await expect(usersApi.changePassword('errada', 'nova'))
      .rejects.toMatchObject({ response: { status: 400 } });
  });
});

describe('API service — notificationsApi', () => {
  beforeEach(() => vi.clearAllMocks());

  it('list() retorna { data, unread }', async () => {
    mockAxios.get.mockResolvedValueOnce({
      data: { data: [{ id: 'n1', type: 'error', read: 0, title: 'Reprovada' }], unread: 1 },
    });
    const { notificationsApi } = await import('../../services/api');
    const r = await notificationsApi.list();
    expect(r.data).toHaveLength(1);
    expect(r.unread).toBe(1);
    expect(r.data[0].type).toBe('error');
  });

  it('markAllRead() resolve', async () => {
    mockAxios.patch.mockResolvedValueOnce({ data: { ok: true } });
    const { notificationsApi } = await import('../../services/api');
    await expect(notificationsApi.markAllRead()).resolves.not.toThrow();
  });

  it('markRead() resolve', async () => {
    mockAxios.patch.mockResolvedValueOnce({ data: { ok: true } });
    const { notificationsApi } = await import('../../services/api');
    await expect(notificationsApi.markRead('n1')).resolves.not.toThrow();
  });
});
