import { useState, type FC } from 'react';
import { X, FileText, CheckCircle, XCircle, Loader2, Download, Clock, Upload, Trash2 } from 'lucide-react';
import type { Inspection, InspectionStatus } from '../types';
import StatusBadge from './StatusBadge';
import TypeBadge from './TypeBadge';
import { inspectionsApi } from '../services/api';
import { usePermissions } from '../hooks/usePermissions';
import { toast } from 'sonner';

interface Props {
  inspection: Inspection;
  onClose: () => void;
  onUpdated: (ins: Inspection) => void;
  onDeleted?: (id: string) => void;
}

const Row: FC<{ label: string; value?: string | number | null; full?: boolean }> = ({ label, value, full }) => (
  <div style={{ gridColumn: full ? 'span 2' : 'span 1' }}>
    <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--tx-3)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 3 }}>{label}</div>
    <div style={{ fontSize: 13, color: 'var(--tx-1)', fontWeight: 500 }}>{value || '—'}</div>
  </div>
);

const InspectionModal: FC<Props> = ({ inspection: initial, onClose, onUpdated, onDeleted }) => {
  const perms = usePermissions();
  const [ins, setIns]         = useState(initial);
  const [loading, setLoading] = useState<string | null>(null);
  const [obs, setObs]         = useState('');
  const [tab, setTab]         = useState<'info' | 'history' | 'docs'>('info');
  const [history, setHistory] = useState(initial.history || []);
  const [uploading, setUploading] = useState(false);

  const canAct = (ins.status === 'aguardando' || ins.status === 'em_andamento') && perms.canChangeStatus;

  const act = async (status: InspectionStatus) => {
    setLoading(status);
    try {
      const updated = await inspectionsApi.updateStatus(ins.id, status, obs || undefined);
      setIns(updated); onUpdated(updated); setObs('');
      toast.success(`Status atualizado: ${status}`);
      const full = await inspectionsApi.get(ins.id);
      setHistory(full.history || []);
    } catch { toast.error('Erro ao atualizar status'); }
    finally { setLoading(null); }
  };

  const gerarLaudo = async () => {
    setLoading('laudo');
    try {
      const updated = await inspectionsApi.gerarLaudo(ins.id);
      setIns(updated); onUpdated(updated);
      toast.success('Laudo gerado!');
    } catch { toast.error('Erro ao gerar laudo'); }
    finally { setLoading(null); }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Excluir inspeção ${ins.numero}? Esta ação não pode ser desfeita.`)) return;
    setLoading('delete');
    try {
      await inspectionsApi.delete(ins.id);
      toast.success('Inspeção excluída');
      onDeleted?.(ins.id);
      onClose();
    } catch { toast.error('Erro ao excluir'); }
    finally { setLoading(null); }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      await inspectionsApi.uploadDocuments(ins.id, files);
      const updated = await inspectionsApi.get(ins.id);
      setIns(updated); onUpdated(updated);
      toast.success(`${files.length} arquivo(s) enviado(s)`);
    } catch { toast.error('Erro ao enviar arquivos'); }
    finally { setUploading(false); }
  };

  const TABS = [
    { id: 'info'    as const, label: 'Informações' },
    { id: 'history' as const, label: `Histórico (${history.length})` },
    { id: 'docs'    as const, label: `Documentos (${ins.docs})` },
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" style={{ maxWidth: 660 }} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={{ padding: '20px 24px 0', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
                <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--green-4)' }}>{ins.numero}</span>
                <StatusBadge status={ins.status} />
                <TypeBadge tipo={ins.tipo} />
              </div>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--tx-1)' }}>{ins.material}</h2>
              <p style={{ fontSize: 12, color: 'var(--tx-2)', marginTop: 2 }}>{ins.fornecedor}</p>
            </div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              {/* Excluir — só admin */}
              {perms.canDelete && (
                <button onClick={handleDelete} disabled={!!loading} title="Excluir inspeção" style={{
                  width: 32, height: 32, borderRadius: 7, border: '1px solid #fecaca',
                  background: '#fef2f2', cursor: 'pointer', display: 'flex',
                  alignItems: 'center', justifyContent: 'center', color: '#dc2626',
                }}>
                  {loading === 'delete' ? <span className="spinner" style={{ width: 12, height: 12 }} /> : <Trash2 size={14} />}
                </button>
              )}
              <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--tx-3)', padding: 4, borderRadius: 6, display: 'flex' }}>
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex' }}>
            {TABS.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)} style={{
                padding: '8px 16px', border: 'none', background: 'none', cursor: 'pointer',
                fontSize: 13, fontWeight: tab === t.id ? 700 : 400,
                color: tab === t.id ? 'var(--green-4)' : 'var(--tx-2)',
                borderBottom: `2px solid ${tab === t.id ? 'var(--green-4)' : 'transparent'}`,
                fontFamily: 'inherit', transition: 'all 0.15s',
              }}>{t.label}</button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: '20px 24px', maxHeight: '55vh', overflowY: 'auto' }}>

          {/* ── Info ── */}
          {tab === 'info' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="form-grid-2" style={{ gap: '14px 20px' }}>
                <Row label="Nota Fiscal"       value={ins.nf} />
                <Row label="Ordem de Produção" value={ins.op} />
                <Row label="Quantidade"        value={`${ins.quantidade} ${ins.unidade}`} />
                <Row label="Data de Entrada"   value={new Date(ins.data).toLocaleDateString('pt-BR')} />
                <Row label="Responsável"       value={ins.responsavel} />
                <Row label="Certificado"       value={ins.certificado} />
                {ins.dimensoes && <Row label="Dimensões" value={ins.dimensoes} full />}
              </div>

              {ins.observacoes && (
                <div style={{ background: 'var(--bg-app)', borderRadius: 10, padding: '12px 14px', border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--tx-3)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 5 }}>Observações</div>
                  <p style={{ fontSize: 13, color: 'var(--tx-2)', lineHeight: 1.6 }}>{ins.observacoes}</p>
                </div>
              )}

              {/* Laudo */}
              {ins.laudo_gerado ? (
                <div style={{ background: 'var(--green-9)', borderRadius: 10, padding: '12px 14px', border: '1px solid var(--green-7)', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <FileText size={18} color="var(--green-4)" />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--green-3)' }}>Laudo emitido</div>
                    {ins.laudo_data && <div style={{ fontSize: 12, color: 'var(--green-4)' }}>{new Date(ins.laudo_data).toLocaleString('pt-BR')}</div>}
                  </div>
                  <button onClick={() => { inspectionsApi.downloadPDF(ins.id, ins.numero); toast.success('Download iniciado'); }} className="btn-primary" style={{ padding: '6px 14px', fontSize: 12, gap: 5 }}>
                    <Download size={13} /> PDF
                  </button>
                </div>
              ) : (
                <div style={{ background: 'var(--bg-app)', borderRadius: 10, padding: '12px 14px', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <FileText size={18} color="var(--tx-3)" />
                  <span style={{ fontSize: 13, color: 'var(--tx-2)', flex: 1 }}>Laudo ainda não gerado</span>
                  {perms.canGerarLaudo && !canAct && (
                    <button onClick={gerarLaudo} disabled={!!loading} className="btn-primary" style={{ padding: '6px 14px', fontSize: 12 }}>
                      {loading === 'laudo' ? <span className="spinner" style={{ width: 14, height: 14 }} /> : 'Gerar Laudo'}
                    </button>
                  )}
                </div>
              )}

              {/* Ações de status — admin e inspetor */}
              {canAct && (
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--tx-2)', marginBottom: 8 }}>Observações da decisão (opcional)</div>
                  <textarea rows={2} placeholder="Descreva o motivo..." value={obs} onChange={e => setObs(e.target.value)} style={{ marginBottom: 12, resize: 'vertical' }} />
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => act('aprovado')} disabled={!!loading} style={{ flex: 1, padding: 10, borderRadius: 8, border: 'none', cursor: 'pointer', background: '#16a34a', color: '#fff', fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontFamily: 'inherit', opacity: loading ? 0.7 : 1 }}>
                      {loading === 'aprovado' ? <span className="spinner" style={{ width: 14, height: 14, borderTopColor: '#fff' }} /> : <CheckCircle size={15} />} Aprovar
                    </button>
                    <button onClick={() => act('em_andamento')} disabled={!!loading} style={{ flex: 1, padding: 10, borderRadius: 8, border: '1px solid #bfdbfe', cursor: 'pointer', background: '#eff6ff', color: '#1d4ed8', fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontFamily: 'inherit', opacity: loading ? 0.7 : 1 }}>
                      {loading === 'em_andamento' ? <span className="spinner" style={{ width: 14, height: 14 }} /> : <Loader2 size={15} />} Em Andamento
                    </button>
                    <button onClick={() => act('reprovado')} disabled={!!loading} style={{ flex: 1, padding: 10, borderRadius: 8, border: 'none', cursor: 'pointer', background: '#dc2626', color: '#fff', fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontFamily: 'inherit', opacity: loading ? 0.7 : 1 }}>
                      {loading === 'reprovado' ? <span className="spinner" style={{ width: 14, height: 14, borderTopColor: '#fff' }} /> : <XCircle size={15} />} Reprovar
                    </button>
                  </div>
                </div>
              )}

              {/* Mensagem para visualizador */}
              {!perms.canChangeStatus && (ins.status === 'aguardando' || ins.status === 'em_andamento') && (
                <div style={{ background: 'var(--bg-app)', borderRadius: 10, padding: '12px 14px', border: '1px solid var(--border)', fontSize: 13, color: 'var(--tx-3)', textAlign: 'center' }}>
                  🔒 Você não tem permissão para alterar o status desta inspeção
                </div>
              )}
            </div>
          )}

          {/* ── Histórico ── */}
          {tab === 'history' && (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {history.length === 0 ? (
                <div style={{ padding: 32, textAlign: 'center', color: 'var(--tx-3)', fontSize: 13 }}>Nenhum histórico registrado</div>
              ) : history.map((h, i) => (
                <div key={h.id} style={{ display: 'flex', gap: 12, paddingBottom: 16, position: 'relative' }}>
                  {i < history.length - 1 && <div style={{ position: 'absolute', left: 11, top: 24, bottom: 0, width: 1, background: 'var(--border)' }} />}
                  <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--green-9)', border: '2px solid var(--green-7)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Clock size={11} color="var(--green-4)" />
                  </div>
                  <div style={{ flex: 1, paddingTop: 2 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--tx-1)' }}>{h.action}</span>
                      <span style={{ fontSize: 11, color: 'var(--tx-3)', whiteSpace: 'nowrap', marginLeft: 8 }}>{new Date(h.created_at).toLocaleString('pt-BR')}</span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--tx-2)', marginTop: 2 }}>por {h.user_nome}</div>
                    {h.details && <div style={{ fontSize: 12, color: 'var(--tx-3)', marginTop: 4, fontStyle: 'italic' }}>{h.details}</div>}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── Documentos ── */}
          {tab === 'docs' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {/* Upload — só admin e inspetor */}
              {perms.canCreate && (
                <label style={{ border: '2px dashed var(--border)', borderRadius: 10, padding: 20, textAlign: 'center', cursor: 'pointer', display: 'block', color: 'var(--tx-3)', transition: 'border-color 0.15s' }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--green-4)')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
                >
                  <Upload size={22} style={{ margin: '0 auto 8px', display: 'block', opacity: 0.5 }} />
                  <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--tx-2)' }}>{uploading ? 'Enviando...' : 'Clique para anexar arquivos'}</div>
                  <div style={{ fontSize: 11, marginTop: 3 }}>PDF, JPG, PNG até 10 MB</div>
                  <input type="file" multiple accept=".pdf,.jpg,.jpeg,.png" onChange={handleUpload} style={{ display: 'none' }} />
                </label>
              )}

              {(ins.documents || []).length === 0 ? (
                <div style={{ padding: 20, textAlign: 'center', color: 'var(--tx-3)', fontSize: 13 }}>Nenhum documento anexado</div>
              ) : (ins.documents || []).map(doc => (
                <div key={doc.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: 'var(--bg-app)', borderRadius: 8, border: '1px solid var(--border)' }}>
                  <FileText size={16} color="var(--tx-3)" />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--tx-1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{doc.nome}</div>
                    {doc.tamanho && <div style={{ fontSize: 11, color: 'var(--tx-3)' }}>{(doc.tamanho / 1024).toFixed(1)} KB</div>}
                  </div>
                  <Download size={14} color="var(--tx-3)" style={{ cursor: 'pointer', flexShrink: 0 }} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: '12px 24px', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 11, color: 'var(--tx-3)' }}>Criado em {new Date(ins.created_at).toLocaleString('pt-BR')}</div>
          <button onClick={onClose} className="btn-secondary" style={{ padding: '7px 16px', fontSize: 12 }}>Fechar</button>
        </div>
      </div>
    </div>
  );
};

export default InspectionModal;
