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
    email: 'admin@flexmetal.com.br',
    password: 'admin123'
  });
  const token = auth.token;
  if (!token) { console.error('Login falhou:', auth); process.exit(1); }
  console.log('Login OK -', auth.user.nome);

  const inspections = [
    { material: 'Eixo de Aco SAE 4340', nf: 'NF-20001', op: 'OP-9001', fornecedor: 'Acos Villares S.A.', quantidade: 25, unidade: 'un', tipo: 'obrigatoria', data: '2024-04-02', responsavel: 'Carlos Mendes', certificado: 'CERT-20001', observacoes: 'Dureza verificada conforme especificacao HRC 58-62.' },
    { material: 'Bucha de Bronze TM23', nf: 'NF-20002', op: 'OP-9002', fornecedor: 'Metalurgica Sao Paulo Ltda', quantidade: 200, unidade: 'un', tipo: 'assegurada', data: '2024-04-03', responsavel: 'Ana Rodrigues', certificado: 'CERT-20002', observacoes: 'Fornecedor qualificado. Amostragem realizada.' },
    { material: 'Chapa Xadrez 3/16 pol', nf: 'NF-20003', op: 'OP-9003', fornecedor: 'Siderurgica Nacional S.A.', quantidade: 40, unidade: 'chapas', tipo: 'obrigatoria', data: '2024-04-05', responsavel: 'Roberto Lima', observacoes: null },
    { material: 'Parafuso Allen M12x80', nf: 'NF-20004', op: 'OP-9004', fornecedor: 'Metalurgica Sao Paulo Ltda', quantidade: 1500, unidade: 'un', tipo: 'obrigatoria', data: '2024-04-07', responsavel: 'Mariana Costa', certificado: 'CERT-20004', observacoes: 'Classe 12.9 verificada.' },
    { material: 'Vedacao O-Ring NBR 70', nf: 'NF-20005', op: 'OP-9005', fornecedor: 'Parker Hannifin', quantidade: 500, unidade: 'un', tipo: 'assegurada', data: '2024-04-08', responsavel: 'Lucas Ferreira', observacoes: null },
    { material: 'Tubo Quadrado 50x50x3mm', nf: 'NF-20006', op: 'OP-9006', fornecedor: 'Siderurgica Nacional S.A.', quantidade: 120, unidade: 'm', tipo: 'obrigatoria', data: '2024-04-10', responsavel: 'Carlos Mendes', observacoes: 'Espessura verificada em 5 amostras.' },
    { material: 'Rolamento Conico 32210', nf: 'NF-20007', op: 'OP-9007', fornecedor: 'SKF Brasil', quantidade: 60, unidade: 'un', tipo: 'assegurada', data: '2024-04-12', responsavel: 'Ana Rodrigues', certificado: 'CERT-20007', observacoes: null },
    { material: 'Chave de Fenda Isolada 6mm', nf: 'NF-20008', op: 'OP-9008', fornecedor: 'Tramontina Industrial', quantidade: 30, unidade: 'un', tipo: 'assegurada', data: '2024-04-14', responsavel: 'Patricia Souza', observacoes: null },
    { material: 'Cabo de Aco 3/8 pol 6x19', nf: 'NF-20009', op: 'OP-9009', fornecedor: 'Acos Villares S.A.', quantidade: 500, unidade: 'm', tipo: 'obrigatoria', data: '2024-04-15', responsavel: 'Roberto Lima', certificado: 'CERT-20009', observacoes: 'Carga de ruptura testada conforme ABNT.' },
    { material: 'Pino Elastico DIN 1481 8x50', nf: 'NF-20010', op: 'OP-9010', fornecedor: 'Metalurgica Sao Paulo Ltda', quantidade: 2000, unidade: 'un', tipo: 'obrigatoria', data: '2024-04-17', responsavel: 'Mariana Costa', observacoes: null },
    { material: 'Mancal de Rolamento UCF 205', nf: 'NF-20011', op: 'OP-9011', fornecedor: 'SKF Brasil', quantidade: 40, unidade: 'un', tipo: 'assegurada', data: '2024-04-18', responsavel: 'Lucas Ferreira', certificado: 'CERT-20011', observacoes: null },
    { material: 'Tinta Epoxi Industrial Cinza', nf: 'NF-20012', op: 'OP-9012', fornecedor: 'Sherwin-Williams', quantidade: 200, unidade: 'L', tipo: 'obrigatoria', data: '2024-04-20', responsavel: 'Carlos Mendes', observacoes: 'Viscosidade e aderencia verificadas.' },
    { material: 'Corrente Simples ANSI 50', nf: 'NF-20013', op: 'OP-9013', fornecedor: 'Tsubaki do Brasil', quantidade: 30, unidade: 'm', tipo: 'obrigatoria', data: '2024-04-22', responsavel: 'Ana Rodrigues', certificado: 'CERT-20013', observacoes: null },
    { material: 'Luva de Acoplamento Elastica', nf: 'NF-20014', op: 'OP-9014', fornecedor: 'Rexnord Brasil', quantidade: 15, unidade: 'un', tipo: 'assegurada', data: '2024-04-23', responsavel: 'Patricia Souza', observacoes: null },
    { material: 'Eletrodo Revestido E7018 3,25mm', nf: 'NF-20015', op: 'OP-9015', fornecedor: 'Lincoln Electric', quantidade: 50, unidade: 'kg', tipo: 'obrigatoria', data: '2024-04-25', responsavel: 'Roberto Lima', certificado: 'CERT-20015', observacoes: 'Lote dentro do prazo de validade.' },
    { material: 'Graxa Lubrificante NLGI 2', nf: 'NF-20016', op: 'OP-9016', fornecedor: 'Petrobras Distribuidora', quantidade: 100, unidade: 'kg', tipo: 'assegurada', data: '2024-05-02', responsavel: 'Carlos Mendes', observacoes: null },
    { material: 'Chapa de Aluminio 6061 T6', nf: 'NF-20017', op: 'OP-9017', fornecedor: 'Alcan Brasil', quantidade: 20, unidade: 'chapas', tipo: 'obrigatoria', data: '2024-05-05', responsavel: 'Ana Rodrigues', certificado: 'CERT-20017', observacoes: 'Composicao quimica conforme laudo do fornecedor.' },
    { material: 'Valvula de Retencao 1 pol', nf: 'NF-20018', op: 'OP-9018', fornecedor: 'SMC Pneumatics', quantidade: 20, unidade: 'un', tipo: 'obrigatoria', data: '2024-05-07', responsavel: 'Mariana Costa', observacoes: null },
    { material: 'Fita Isolante 19mm x 20m', nf: 'NF-20019', op: 'OP-9019', fornecedor: '3M do Brasil', quantidade: 200, unidade: 'rolos', tipo: 'assegurada', data: '2024-05-08', responsavel: 'Lucas Ferreira', observacoes: null },
    { material: 'Disco de Corte Inox 7 pol', nf: 'NF-20020', op: 'OP-9020', fornecedor: 'Norton Abrasivos', quantidade: 100, unidade: 'un', tipo: 'obrigatoria', data: '2024-05-10', responsavel: 'Roberto Lima', certificado: 'CERT-20020', observacoes: 'Velocidade maxima verificada conforme marcacao.' },
  ];

  const created = [];
  for (const ins of inspections) {
    const r = await req('POST', '/api/inspections', ins, token);
    if (r.id) { created.push(r); process.stdout.write('.'); }
    else { console.log('\nErro ao criar:', ins.nf, r); }
  }
  console.log('\n' + created.length + ' inspecoes criadas');

  // Aprovar
  const approveIdx = [0, 1, 3, 6, 8, 11, 12, 15, 16, 19];
  for (const i of approveIdx) {
    if (created[i]) {
      await req('PATCH', '/api/inspections/' + created[i].id + '/status', { status: 'aprovado', observacoes: 'Material aprovado apos inspecao completa.' }, token);
      process.stdout.write('A');
    }
  }

  // Reprovar
  const rejectIdx = [2, 9, 17];
  for (const i of rejectIdx) {
    if (created[i]) {
      await req('PATCH', '/api/inspections/' + created[i].id + '/status', { status: 'reprovado', observacoes: 'Nao conformidade identificada. Material devolvido ao fornecedor.' }, token);
      process.stdout.write('R');
    }
  }

  // Em andamento
  const progressIdx = [4, 7, 13, 18];
  for (const i of progressIdx) {
    if (created[i]) {
      await req('PATCH', '/api/inspections/' + created[i].id + '/status', { status: 'em_andamento', observacoes: 'Analise em andamento no laboratorio.' }, token);
      process.stdout.write('P');
    }
  }

  // Liberado
  const liberadoIdx = [5, 10, 14];
  for (const i of liberadoIdx) {
    if (created[i]) {
      await req('PATCH', '/api/inspections/' + created[i].id + '/status', { status: 'liberado', observacoes: 'Material liberado para uso em producao.' }, token);
      process.stdout.write('L');
    }
  }

  console.log('\nStatus atualizados');

  const stats = await req('GET', '/api/inspections/stats', null, token);
  console.log('\n=== STATS FINAIS ===');
  console.log('Total:', stats.total);
  console.log('Aprovados:', stats.aprovados, '(' + stats.taxaAprovacao + '%)');
  console.log('Reprovados:', stats.reprovados);
  console.log('Em Andamento:', stats.emAndamento);
  console.log('Aguardando:', stats.aguardando);
  console.log('Liberados:', stats.liberados);
  console.log('Laudos gerados:', stats.laudos);
}

main().catch(console.error);
