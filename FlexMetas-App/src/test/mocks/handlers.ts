import { http, HttpResponse } from 'msw';

const BASE = 'http://localhost:3001/api';

export const mockUser = {
  id: 'user-1',
  nome: 'Carlos Mendes',
  cargo: 'Inspetor de Qualidade',
  email: 'admin@flexmetal.com.br',
  role: 'admin' as const,
  initials: 'CM',
  email_notif: 1,
  sys_notif: 1,
  auto_laudo: 1,
};

export const mockInspectorUser = {
  id: 'user-2',
  nome: 'Ana Rodrigues',
  cargo: 'Inspetora',
  email: 'ana@flexmetal.com.br',
  role: 'inspetor' as const,
  initials: 'AR',
  email_notif: 1,
  sys_notif: 1,
  auto_laudo: 1,
};

export const mockInspection = {
  id: 'ins-1',
  numero: 'IR-2024-0045',
  material: 'Parafuso M8x30 Inox A2',
  nf: 'NF-12345',
  op: 'OP-8801',
  fornecedor: 'Metalúrgica São Paulo Ltda',
  quantidade: 5000,
  unidade: 'un',
  tipo: 'obrigatoria' as const,
  data: '2024-02-14',
  responsavel: 'Carlos Mendes',
  docs: 3,
  status: 'aprovado' as const,
  observacoes: 'Material conforme.',
  laudo_gerado: 1,
  laudo_data: '2024-02-15T14:00:00',
  certificado: 'CERT-2024-0045',
  dimensoes: null,
  resultado_inspecao: null,
  created_at: '2024-02-14T10:00:00',
  updated_at: '2024-02-15T14:00:00',
  documents: [],
  history: [
    { id: 'h1', inspection_id: 'ins-1', user_nome: 'Carlos Mendes', action: 'CRIADO', details: null, created_at: '2024-02-14T10:00:00' },
    { id: 'h2', inspection_id: 'ins-1', user_nome: 'Carlos Mendes', action: 'STATUS → APROVADO', details: 'Material conforme.', created_at: '2024-02-15T14:00:00' },
  ],
};

export const mockStats = {
  total: 72, aprovados: 32, reprovados: 9,
  emAndamento: 11, aguardando: 11, liberados: 9,
  laudos: 50, taxaAprovacao: 44,
  porMes: [
    { mes: '2025-12', total: 6, aprovados: 3, reprovados: 1 },
    { mes: '2026-01', total: 6, aprovados: 3, reprovados: 0 },
    { mes: '2026-02', total: 6, aprovados: 3, reprovados: 1 },
    { mes: '2026-03', total: 6, aprovados: 3, reprovados: 0 },
    { mes: '2026-04', total: 6, aprovados: 3, reprovados: 1 },
    { mes: '2026-05', total: 10, aprovados: 2, reprovados: 1 },
  ],
  porFornecedor: [
    { fornecedor: 'Metalúrgica São Paulo Ltda', total: 15, aprovados: 8 },
    { fornecedor: 'SKF Brasil', total: 12, aprovados: 7 },
  ],
};

export const handlers = [
  // Auth
  http.post(`${BASE}/auth/login`, async ({ request }) => {
    const body = await request.json() as any;
    if (body.email === 'admin@flexmetal.com.br' && body.password === 'admin123') {
      return HttpResponse.json({ token: 'mock-jwt-token-admin', user: mockUser });
    }
    if (body.email === 'ana@flexmetal.com.br' && body.password === 'insp123') {
      return HttpResponse.json({ token: 'mock-jwt-token-insp', user: mockInspectorUser });
    }
    return HttpResponse.json({ error: 'Credenciais inválidas' }, { status: 401 });
  }),

  http.get(`${BASE}/auth/me`, () =>
    HttpResponse.json(mockUser)
  ),

  // Inspections
  http.get(`${BASE}/inspections`, () =>
    HttpResponse.json({ data: [mockInspection], total: 1, page: 1, limit: 15 })
  ),

  http.get(`${BASE}/inspections/stats`, () =>
    HttpResponse.json(mockStats)
  ),

  http.get(`${BASE}/inspections/export`, () =>
    new HttpResponse('num,material\nIR-0001,test', { headers: { 'Content-Type': 'text/csv' } })
  ),

  http.get(`${BASE}/inspections/:id`, ({ params }) =>
    HttpResponse.json({ ...mockInspection, id: params.id as string })
  ),

  http.post(`${BASE}/inspections`, async ({ request }) => {
    const body = await request.json() as any;
    return HttpResponse.json({
      ...mockInspection,
      id: 'ins-new',
      numero: 'IR-2026-0100',
      status: 'aguardando',
      laudo_gerado: 0,
      ...body,
    }, { status: 201 });
  }),

  http.patch(`${BASE}/inspections/:id/status`, async ({ request, params }) => {
    const body = await request.json() as any;
    return HttpResponse.json({ ...mockInspection, id: params.id as string, status: body.status });
  }),

  http.post(`${BASE}/inspections/:id/laudo`, ({ params }) =>
    HttpResponse.json({ ...mockInspection, id: params.id as string, laudo_gerado: 1, laudo_data: new Date().toISOString() })
  ),

  http.delete(`${BASE}/inspections/:id`, () =>
    new HttpResponse(null, { status: 204 })
  ),

  // Users
  http.get(`${BASE}/users/me`, () =>
    HttpResponse.json(mockUser)
  ),

  http.put(`${BASE}/users/me`, async ({ request }) => {
    const body = await request.json() as any;
    return HttpResponse.json({ ...mockUser, ...body });
  }),

  http.put(`${BASE}/users/me/password`, async ({ request }) => {
    const body = await request.json() as any;
    if (body.currentPassword !== 'admin123') {
      return HttpResponse.json({ error: 'Senha atual incorreta' }, { status: 400 });
    }
    return HttpResponse.json({ message: 'Senha alterada' });
  }),

  // Notifications
  http.get(`${BASE}/notifications`, () =>
    HttpResponse.json({
      data: [
        { id: 'n1', user_id: 'user-1', title: 'Inspeção Reprovada', message: 'IR-2024-0048 foi reprovada.', type: 'error', read: 0, created_at: new Date().toISOString() },
      ],
      unread: 1,
    })
  ),

  http.patch(`${BASE}/notifications/read-all`, () =>
    HttpResponse.json({ ok: true })
  ),

  http.patch(`${BASE}/notifications/:id/read`, () =>
    HttpResponse.json({ ok: true })
  ),
];
