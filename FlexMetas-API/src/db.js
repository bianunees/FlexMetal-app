const { Low } = require('lowdb');
const { JSONFileSync } = require('lowdb/node');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const fs = require('fs');

const dataDir = process.env.TEST_DB_DIR || path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const dbFile = process.env.TEST_DB_PATH || path.join(dataDir, 'db.json');
const adapter = new JSONFileSync(dbFile);
const db = new Low(adapter, {
  users: [],
  inspections: [],
  documents: [],
  audit_log: [],
  notifications: [],
});

db.read();

// ── Seed ─────────────────────────────────────────────────────────────────────
if (db.data.users.length === 0) {
  const adminId = uuidv4();
  const inspId  = uuidv4();

  db.data.users.push(
    { id: adminId, nome: 'Carlos Mendes', cargo: 'Inspetor de Qualidade', email: 'admin@flexmetal.com.br', password: bcrypt.hashSync('admin123', 10), role: 'admin', initials: 'CM', email_notif: 1, sys_notif: 1, auto_laudo: 1, active: 1, created_at: new Date().toISOString() },
    { id: inspId,  nome: 'Ana Rodrigues', cargo: 'Inspetora',             email: 'ana@flexmetal.com.br',   password: bcrypt.hashSync('insp123',  10), role: 'inspetor', initials: 'AR', email_notif: 1, sys_notif: 1, auto_laudo: 1, active: 1, created_at: new Date().toISOString() }
  );

  const now = new Date().toISOString();
  const ins = (id, numero, material, nf, op, fornecedor, quantidade, unidade, tipo, data, responsavel, docs, status, observacoes, laudoGerado, laudoData, certificado, createdBy) => ({
    id, numero, material, nf, op, fornecedor, quantidade, unidade, tipo, data,
    responsavel, docs, status, observacoes: observacoes || null,
    laudo_gerado: laudoGerado ? 1 : 0, laudo_data: laudoData || null,
    certificado: certificado || null, dimensoes: null, resultado_inspecao: null,
    created_by: createdBy, created_at: now, updated_at: now,
  });

  db.data.inspections.push(
    ins(uuidv4(),'IR-2024-0045','Parafuso M8x30 Inox A2','NF-12345','OP-8801','Metalúrgica São Paulo Ltda',5000,'un','obrigatoria','2024-02-14','Carlos Mendes',3,'aprovado','Material conforme especificação técnica.',true,'2024-02-15T14:00:00','CERT-2024-0045',adminId),
    ins(uuidv4(),'IR-2024-0046','Chapa de Aço ABNT 1020','NF-67890','OP-8802','Siderúrgica Nacional S.A.',250,'kg','obrigatoria','2024-02-15','Ana Rodrigues',2,'em_andamento','Análise de composição química em andamento.',false,null,null,inspId),
    ins(uuidv4(),'IR-2024-0047','Rolamento 6205-2RS','NF-11111','OP-8803','SKF Brasil',100,'un','assegurada','2024-02-15','Roberto Lima',2,'aprovado','Inspeção assegurada conforme histórico do fornecedor.',true,'2024-02-16T11:30:00','CERT-2024-0047',adminId),
    ins(uuidv4(),'IR-2024-0048','Tubo de Cobre 1/2"','NF-22222','OP-8804','Cobre Brasil Indústria',300,'m','obrigatoria','2024-02-16','Mariana Costa',1,'reprovado','Não conformidade: espessura da parede fora do especificado.',true,'2024-02-17T12:00:00',null,adminId),
    ins(uuidv4(),'IR-2024-0049','Óleo Lubrificante ISO VG 68','NF-33333','OP-8805','Petrobras Distribuidora',200,'L','assegurada','2024-02-17','Lucas Ferreira',0,'aguardando',null,false,null,null,inspId),
    ins(uuidv4(),'IR-2024-0050','Válvula Solenóide 24VDC','NF-44444','OP-8806','SMC Pneumatics',20,'un','obrigatoria','2024-02-17','Patricia Souza',3,'liberado','Material liberado para uso após inspeção completa.',true,'2024-02-18T13:00:00','CERT-2024-0050',adminId),
    ins(uuidv4(),'IR-2024-0051','Correia Dentada HTD 5M','NF-55555','OP-8807','Gates Industrial',50,'un','obrigatoria','2024-02-19','Carlos Mendes',1,'aguardando',null,false,null,null,adminId),
    ins(uuidv4(),'IR-2024-0052','Sensor de Temperatura PT100','NF-66666','OP-8808','Omega Engineering',10,'un','assegurada','2024-02-20','Ana Rodrigues',2,'aprovado','Calibração verificada.',true,'2024-02-20T16:00:00','CERT-2024-0052',inspId),
    ins(uuidv4(),'IR-2024-0053','Parafuso M10x50 Zincado','NF-77777','OP-8809','Metalúrgica São Paulo Ltda',2000,'un','obrigatoria','2024-03-01','Carlos Mendes',2,'aprovado','Dimensional conforme.',true,'2024-03-02T09:00:00','CERT-2024-0053',adminId),
    ins(uuidv4(),'IR-2024-0054','Chapa Inox 304 2mm','NF-88888','OP-8810','Siderúrgica Nacional S.A.',80,'kg','obrigatoria','2024-03-05','Ana Rodrigues',1,'reprovado','Superfície com marcas de oxidação.',true,'2024-03-06T10:00:00',null,inspId),
    ins(uuidv4(),'IR-2024-0055','Mangueira Hidráulica 3/4"','NF-99999','OP-8811','Parker Hannifin',30,'m','assegurada','2024-03-10','Roberto Lima',2,'aprovado','OK.',true,'2024-03-11T14:00:00','CERT-2024-0055',adminId),
    ins(uuidv4(),'IR-2024-0056','Filtro de Ar Comprimido','NF-10101','OP-8812','SMC Pneumatics',15,'un','obrigatoria','2024-03-15','Mariana Costa',1,'em_andamento','Aguardando teste de pressão.',false,null,null,inspId),
  );

  db.write();
  console.log('✅ Database seeded');
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function save() { db.write(); }

function nextNumero() {
  const all = db.data.inspections;
  if (!all.length) return 'IR-2024-0001';
  const last = all[all.length - 1].numero;
  const m = last.match(/IR-(\d{4})-(\d+)/);
  if (!m) return 'IR-2024-0001';
  return `IR-${m[1]}-${String(parseInt(m[2]) + 1).padStart(4, '0')}`;
}

function audit(inspection_id, user, action, details) {
  db.data.audit_log.push({ id: uuidv4(), inspection_id, user_id: user.id, user_nome: user.nome, action, details: details || null, created_at: new Date().toISOString() });
  save();
}

module.exports = { db, save, nextNumero, audit, uuidv4 };
