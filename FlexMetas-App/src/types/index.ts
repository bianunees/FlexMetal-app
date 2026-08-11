export type InspectionStatus = 'aprovado' | 'reprovado' | 'em_andamento' | 'aguardando' | 'liberado';
export type InspectionType   = 'obrigatoria' | 'assegurada';
export type UserRole         = 'admin' | 'inspetor' | 'visualizador';

export interface Inspection {
  id: string;
  numero: string;
  material: string;
  nf: string;
  op?: string;
  fornecedor: string;
  quantidade: number;
  unidade: string;
  tipo: InspectionType;
  data: string;
  responsavel: string;
  docs: number;
  status: InspectionStatus;
  observacoes?: string;
  laudo_gerado: number;
  laudo_data?: string;
  certificado?: string;
  dimensoes?: string;
  resultado_inspecao?: string;
  created_at: string;
  updated_at: string;
  documents?: AppDocument[];
  history?: AuditLog[];
}

export interface AppDocument {
  id: string;
  inspection_id: string;
  nome: string;
  tipo: string;
  tamanho?: number;
  created_at: string;
}

export interface AuditLog {
  id: string;
  inspection_id: string;
  user_nome: string;
  action: string;
  details?: string;
  created_at: string;
}

export interface UserProfile {
  id: string;
  nome: string;
  cargo: string;
  email: string;
  role: UserRole;
  initials: string;
  email_notif: number;
  sys_notif: number;
  auto_laudo: number;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: number;
  inspection_id?: string;
  created_at: string;
}

export interface Stats {
  total: number;
  aprovados: number;
  reprovados: number;
  emAndamento: number;
  aguardando: number;
  liberados: number;
  laudos: number;
  taxaAprovacao: number;
  porMes: { mes: string; total: number; aprovados: number; reprovados: number }[];
  porFornecedor: { fornecedor: string; total: number; aprovados: number }[];
}
