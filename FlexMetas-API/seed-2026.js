const http = require('http');

function req(method, path, body, token) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const opts = {
      hostname: 'localhost', port: 3001, path, method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
        ...(data ? { 'Content-Length': Buffer.byteLength(data) } : {})
      }
    };
    const r = http.request(opts, res => {
      let b = ''; res.on('data', c => b += c);
      res.on('end', () => { try { resolve(JSON.parse(b)); } catch(e) { resolve(b); } });
    });
    r.on('error', reject);
    if (data) r.write(data);
    r.end();
  });
}

async function main() {
  const auth = await req('POST', '/api/auth/login', {
    email: 'admin@flexmetal.com.br', password: 'admin123'
  });
  const token = auth.token;
  if (!token) { console.error('Login falhou:', auth); process.exit(1); }
  console.log('Login OK -', auth.user.nome);

  // Dados dos ultimos 6 meses: Dez/2025, Jan/2026, Fev/2026, Mar/2026, Abr/2026, Mai/2026
  const inspections = [
    // Dezembro 2025
    { material: 'Parafuso Sextavado M16x60 Gr8.8', nf: 'NF-25001', op: 'OP-7001', fornecedor: 'Metalurgica Sao Paulo Ltda', quantidade: 3000, unidade: 'un', tipo: 'obrigatoria', data: '2025-12-03', responsavel: 'Carlos Mendes', certificado: 'CERT-25001', observacoes: 'Dimensional conforme.' },
    { material: 'Chapa de Aco ASTM A36 6mm', nf: 'NF-25002', op: 'OP-7002', fornecedor: 'Siderurgica Nacional S.A.', quantidade: 60, unidade: 'chapas', tipo: 'obrigatoria', data: '2025-12-05', responsavel: 'Ana Rodrigues', observacoes: null },
    { material: 'Rolamento Rigido 6308 2RS', nf: 'NF-25003', op: 'OP-7003', fornecedor: 'SKF Brasil', quantidade: 80, unidade: 'un', tipo: 'assegurada', data: '2025-12-10', responsavel: 'Roberto Lima', certificado: 'CERT-25003', observacoes: null },
    { material: 'Tubo de Aco Galvanizado 2 pol', nf: 'NF-25004', op: 'OP-7004', fornecedor: 'Siderurgica Nacional S.A.', quantidade: 200, unidade: 'm', tipo: 'obrigatoria', data: '2025-12-12', responsavel: 'Mariana Costa', observacoes: 'Espessura de galvanizacao verificada.' },
    { material: 'Valvula Esfera Inox 1/2 pol', nf: 'NF-25005', op: 'OP-7005', fornecedor: 'SMC Pneumatics', quantidade: 30, unidade: 'un', tipo: 'obrigatoria', data: '2025-12-15', responsavel: 'Lucas Ferreira', certificado: 'CERT-25005', observacoes: null },
    { material: 'Correia em V SPA 1250', nf: 'NF-25006', op: 'OP-7006', fornecedor: 'Gates Industrial', quantidade: 40, unidade: 'un', tipo: 'assegurada', data: '2025-12-18', responsavel: 'Carlos Mendes', observacoes: null },

    // Janeiro 2026
    { material: 'Aco Inox 316L Barra Redonda 25mm', nf: 'NF-26001', op: 'OP-8001', fornecedor: 'Acos Villares S.A.', quantidade: 50, unidade: 'barras', tipo: 'obrigatoria', data: '2026-01-06', responsavel: 'Ana Rodrigues', certificado: 'CERT-26001', observacoes: 'Composicao quimica conforme ASTM A276.' },
    { material: 'Mola de Compressao D=25mm', nf: 'NF-26002', op: 'OP-8002', fornecedor: 'Rexnord Brasil', quantidade: 100, unidade: 'un', tipo: 'obrigatoria', data: '2026-01-08', responsavel: 'Roberto Lima', observacoes: null },
    { material: 'Filtro Hidraulico 10 microns', nf: 'NF-26003', op: 'OP-8003', fornecedor: 'Parker Hannifin', quantidade: 24, unidade: 'un', tipo: 'assegurada', data: '2026-01-13', responsavel: 'Mariana Costa', certificado: 'CERT-26003', observacoes: null },
    { material: 'Chave Combinada 17mm', nf: 'NF-26004', op: 'OP-8004', fornecedor: 'Tramontina Industrial', quantidade: 50, unidade: 'un', tipo: 'assegurada', data: '2026-01-15', responsavel: 'Lucas Ferreira', observacoes: null },
    { material: 'Cabo Eletrico 10mm2 Flexivel', nf: 'NF-26005', op: 'OP-8005', fornecedor: 'Prysmian Cabos', quantidade: 500, unidade: 'm', tipo: 'obrigatoria', data: '2026-01-20', responsavel: 'Carlos Mendes', certificado: 'CERT-26005', observacoes: 'Resistencia eletrica verificada conforme NBR.' },
    { material: 'Porca Sextavada M20 Gr10', nf: 'NF-26006', op: 'OP-8006', fornecedor: 'Metalurgica Sao Paulo Ltda', quantidade: 2000, unidade: 'un', tipo: 'obrigatoria', data: '2026-01-22', responsavel: 'Ana Rodrigues', observacoes: null },

    // Fevereiro 2026
    { material: 'Chapa Perfurada Inox 304 2mm', nf: 'NF-26007', op: 'OP-8007', fornecedor: 'Siderurgica Nacional S.A.', quantidade: 15, unidade: 'chapas', tipo: 'obrigatoria', data: '2026-02-03', responsavel: 'Roberto Lima', certificado: 'CERT-26007', observacoes: 'Perfuracao conforme desenho tecnico.' },
    { material: 'Sensor Indutivo M18 NPN', nf: 'NF-26008', op: 'OP-8008', fornecedor: 'Omega Engineering', quantidade: 20, unidade: 'un', tipo: 'assegurada', data: '2026-02-05', responsavel: 'Mariana Costa', certificado: 'CERT-26008', observacoes: null },
    { material: 'Lubrificante Sintetico ISO 46', nf: 'NF-26009', op: 'OP-8009', fornecedor: 'Petrobras Distribuidora', quantidade: 200, unidade: 'L', tipo: 'assegurada', data: '2026-02-10', responsavel: 'Lucas Ferreira', observacoes: null },
    { material: 'Anel de Seguranca DIN 471 40mm', nf: 'NF-26010', op: 'OP-8010', fornecedor: 'Metalurgica Sao Paulo Ltda', quantidade: 500, unidade: 'un', tipo: 'obrigatoria', data: '2026-02-12', responsavel: 'Carlos Mendes', observacoes: 'Dureza e dimensoes verificadas.' },
    { material: 'Mangueira Pneumatica 8mm Azul', nf: 'NF-26011', op: 'OP-8011', fornecedor: 'SMC Pneumatics', quantidade: 300, unidade: 'm', tipo: 'assegurada', data: '2026-02-17', responsavel: 'Ana Rodrigues', certificado: 'CERT-26011', observacoes: null },
    { material: 'Disco de Lixa Grao 80 7 pol', nf: 'NF-26012', op: 'OP-8012', fornecedor: 'Norton Abrasivos', quantidade: 200, unidade: 'un', tipo: 'assegurada', data: '2026-02-20', responsavel: 'Roberto Lima', observacoes: null },

    // Marco 2026
    { material: 'Barra Chata Aco 1020 50x10mm', nf: 'NF-26013', op: 'OP-8013', fornecedor: 'Acos Villares S.A.', quantidade: 100, unidade: 'barras', tipo: 'obrigatoria', data: '2026-03-04', responsavel: 'Mariana Costa', certificado: 'CERT-26013', observacoes: 'Dimensional e composicao conforme.' },
    { material: 'Redutor de Velocidade 1:20', nf: 'NF-26014', op: 'OP-8014', fornecedor: 'Rexnord Brasil', quantidade: 8, unidade: 'un', tipo: 'obrigatoria', data: '2026-03-06', responsavel: 'Lucas Ferreira', certificado: 'CERT-26014', observacoes: 'Teste de folga e temperatura realizados.' },
    { material: 'Tela de Aco Soldada 50x50mm', nf: 'NF-26015', op: 'OP-8015', fornecedor: 'Siderurgica Nacional S.A.', quantidade: 200, unidade: 'm2', tipo: 'obrigatoria', data: '2026-03-10', responsavel: 'Carlos Mendes', observacoes: null },
    { material: 'Conector Eletrico RJ45 Cat6', nf: 'NF-26016', op: 'OP-8016', fornecedor: 'Prysmian Cabos', quantidade: 500, unidade: 'un', tipo: 'assegurada', data: '2026-03-13', responsavel: 'Ana Rodrigues', observacoes: null },
    { material: 'Parafuso Autoatarrachante M5x20', nf: 'NF-26017', op: 'OP-8017', fornecedor: 'Metalurgica Sao Paulo Ltda', quantidade: 5000, unidade: 'un', tipo: 'obrigatoria', data: '2026-03-17', responsavel: 'Roberto Lima', certificado: 'CERT-26017', observacoes: 'Torque de instalacao verificado.' },
    { material: 'Valvula Solenoide 24VDC 1/4 pol', nf: 'NF-26018', op: 'OP-8018', fornecedor: 'SMC Pneumatics', quantidade: 12, unidade: 'un', tipo: 'obrigatoria', data: '2026-03-20', responsavel: 'Mariana Costa', certificado: 'CERT-26018', observacoes: null },

    // Abril 2026
    { material: 'Chapa de Aco Xadrez 4,75mm', nf: 'NF-26019', op: 'OP-8019', fornecedor: 'Siderurgica Nacional S.A.', quantidade: 30, unidade: 'chapas', tipo: 'obrigatoria', data: '2026-04-02', responsavel: 'Lucas Ferreira', observacoes: 'Espessura e aderencia do padrao verificados.' },
    { material: 'Rolamento de Esferas 6205 ZZ', nf: 'NF-26020', op: 'OP-8020', fornecedor: 'SKF Brasil', quantidade: 120, unidade: 'un', tipo: 'assegurada', data: '2026-04-04', responsavel: 'Carlos Mendes', certificado: 'CERT-26020', observacoes: null },
    { material: 'Tubo de Cobre Rigido 15mm', nf: 'NF-26021', op: 'OP-8021', fornecedor: 'Cobre Brasil Industria', quantidade: 150, unidade: 'm', tipo: 'obrigatoria', data: '2026-04-07', responsavel: 'Ana Rodrigues', observacoes: null },
    { material: 'Graxa de Litio NLGI 3', nf: 'NF-26022', op: 'OP-8022', fornecedor: 'Petrobras Distribuidora', quantidade: 50, unidade: 'kg', tipo: 'assegurada', data: '2026-04-10', responsavel: 'Roberto Lima', observacoes: null },
    { material: 'Eixo Estriado SAE 1045 30mm', nf: 'NF-26023', op: 'OP-8023', fornecedor: 'Acos Villares S.A.', quantidade: 20, unidade: 'un', tipo: 'obrigatoria', data: '2026-04-14', responsavel: 'Mariana Costa', certificado: 'CERT-26023', observacoes: 'Perfil de estrias verificado com calibrador.' },
    { material: 'Corrente Duplex ANSI 60', nf: 'NF-26024', op: 'OP-8024', fornecedor: 'Tsubaki do Brasil', quantidade: 20, unidade: 'm', tipo: 'obrigatoria', data: '2026-04-17', responsavel: 'Lucas Ferreira', certificado: 'CERT-26024', observacoes: null },

    // Maio 2026 (mes atual)
    { material: 'Parafuso Cab Cilindrica M8x30 Inox', nf: 'NF-26025', op: 'OP-8025', fornecedor: 'Metalurgica Sao Paulo Ltda', quantidade: 2000, unidade: 'un', tipo: 'obrigatoria', data: '2026-05-02', responsavel: 'Carlos Mendes', certificado: 'CERT-26025', observacoes: 'Dimensional e acabamento superficial OK.' },
    { material: 'Chapa Inox 304 1,5mm', nf: 'NF-26026', op: 'OP-8026', fornecedor: 'Siderurgica Nacional S.A.', quantidade: 25, unidade: 'chapas', tipo: 'obrigatoria', data: '2026-05-05', responsavel: 'Ana Rodrigues', observacoes: null },
    { material: 'Rolamento Autocompensador 1210', nf: 'NF-26027', op: 'OP-8027', fornecedor: 'SKF Brasil', quantidade: 30, unidade: 'un', tipo: 'assegurada', data: '2026-05-07', responsavel: 'Roberto Lima', certificado: 'CERT-26027', observacoes: null },
    { material: 'Valvula de Alivio 150 PSI', nf: 'NF-26028', op: 'OP-8028', fornecedor: 'Parker Hannifin', quantidade: 10, unidade: 'un', tipo: 'obrigatoria', data: '2026-05-09', responsavel: 'Mariana Costa', certificado: 'CERT-26028', observacoes: 'Pressao de abertura verificada em bancada.' },
    { material: 'Cabo de Aco Inox 7x7 4mm', nf: 'NF-26029', op: 'OP-8029', fornecedor: 'Acos Villares S.A.', quantidade: 300, unidade: 'm', tipo: 'obrigatoria', data: '2026-05-12', responsavel: 'Lucas Ferreira', observacoes: null },
    { material: 'Sensor de Temperatura PT100 4 fios', nf: 'NF-26030', op: 'OP-8030', fornecedor: 'Omega Engineering', quantidade: 15, unidade: 'un', tipo: 'assegurada', data: '2026-05-14', responsavel: 'Carlos Mendes', certificado: 'CERT-26030', observacoes: 'Calibracao verificada com certificado rastreavel.' },
    { material: 'Tubo Estrutural Retangular 80x40x3', nf: 'NF-26031', op: 'OP-8031', fornecedor: 'Siderurgica Nacional S.A.', quantidade: 80, unidade: 'm', tipo: 'obrigatoria', data: '2026-05-16', responsavel: 'Ana Rodrigues', observacoes: null },
    { material: 'Acoplamento Rigido 25mm', nf: 'NF-26032', op: 'OP-8032', fornecedor: 'Rexnord Brasil', quantidade: 12, unidade: 'un', tipo: 'obrigatoria', data: '2026-05-19', responsavel: 'Roberto Lima', certificado: 'CERT-26032', observacoes: 'Concentricidade verificada conforme tolerancia.' },
    { material: 'Eletrodo TIG ER308L 2,4mm', nf: 'NF-26033', op: 'OP-8033', fornecedor: 'Lincoln Electric', quantidade: 20, unidade: 'kg', tipo: 'obrigatoria', data: '2026-05-20', responsavel: 'Mariana Costa', certificado: 'CERT-26033', observacoes: 'Composicao quimica conforme AWS A5.9.' },
    { material: 'Mancal Bipartido SNL 508', nf: 'NF-26034', op: 'OP-8034', fornecedor: 'SKF Brasil', quantidade: 6, unidade: 'un', tipo: 'assegurada', data: '2026-05-21', responsavel: 'Lucas Ferreira', observacoes: null },
  ];

  const created = [];
  for (const ins of inspections) {
    const r = await req('POST', '/api/inspections', ins, token);
    if (r.id) { created.push(r); process.stdout.write('.'); }
    else console.log('\nErro:', ins.nf, JSON.stringify(r));
  }
  console.log('\n' + created.length + ' inspecoes criadas');

  // Status por indice
  // Aprovados: Dez(0,2,4), Jan(6,8,10), Fev(12,14,16), Mar(18,20,22), Abr(24,26,28), Mai(30,32)
  const aprovados = [0,2,4,6,8,10,12,14,16,18,20,22,24,26,28,30,32];
  for (const i of aprovados) {
    if (created[i]) {
      await req('PATCH', '/api/inspections/' + created[i].id + '/status', { status: 'aprovado', observacoes: 'Aprovado apos inspecao completa.' }, token);
      process.stdout.write('A');
    }
  }

  // Reprovados
  const reprovados = [1, 13, 25, 33];
  for (const i of reprovados) {
    if (created[i]) {
      await req('PATCH', '/api/inspections/' + created[i].id + '/status', { status: 'reprovado', observacoes: 'Nao conformidade identificada. Devolvido ao fornecedor.' }, token);
      process.stdout.write('R');
    }
  }

  // Em andamento
  const emAndamento = [3, 9, 19, 27, 31];
  for (const i of emAndamento) {
    if (created[i]) {
      await req('PATCH', '/api/inspections/' + created[i].id + '/status', { status: 'em_andamento', observacoes: 'Analise laboratorial em andamento.' }, token);
      process.stdout.write('P');
    }
  }

  // Liberados
  const liberados = [5, 11, 17, 23, 29];
  for (const i of liberados) {
    if (created[i]) {
      await req('PATCH', '/api/inspections/' + created[i].id + '/status', { status: 'liberado', observacoes: 'Liberado para uso em producao.' }, token);
      process.stdout.write('L');
    }
  }

  console.log('\nStatus atualizados');

  const stats = await req('GET', '/api/inspections/stats', null, token);
  console.log('\n=== STATS FINAIS ===');
  console.log('Total geral:', stats.total);
  console.log('Aprovados:', stats.aprovados, '(' + stats.taxaAprovacao + '%)');
  console.log('Reprovados:', stats.reprovados);
  console.log('Em Andamento:', stats.emAndamento);
  console.log('Aguardando:', stats.aguardando);
  console.log('Liberados:', stats.liberados);
  console.log('Laudos:', stats.laudos);
  console.log('\nPor mes (ultimos 6):');
  stats.porMes.forEach(m => console.log(' ', m.mes, '- Total:', m.total, '| Aprovados:', m.aprovados, '| Reprovados:', m.reprovados));
}

main().catch(console.error);
