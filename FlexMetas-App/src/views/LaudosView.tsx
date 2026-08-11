import { useState, useEffect, type FC } from 'react';
import { FileText, Download, RefreshCw } from 'lucide-react';
import type { Inspection } from '../types';
import { inspectionsApi } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import InspectionModal from '../components/InspectionModal';
import { toast } from 'sonner';

const LaudosView: FC = () => {
  const [items, setItems]       = useState<Inspection[]>([]);
  const [loading, setLoading]   = useState(true);
  const [selected, setSelected] = useState<Inspection | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await inspectionsApi.list({ limit: 200 });
      setItems(res.data.filter(i => i.laudo_gerado));
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleUpdated = (u: Inspection) => { setItems(p => p.map(i => i.id === u.id ? u : i)); setSelected(u); };

  return (
    <div className="page-content">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <p style={{ fontSize: 13, color: 'var(--tx-2)' }}>
          <strong style={{ color: 'var(--tx-1)' }}>{items.length}</strong> laudo(s) gerado(s)
        </p>
        <button onClick={load} style={{ width: 34, height: 34, borderRadius: 7, border: '1px solid var(--border)', background: 'var(--bg-card)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--tx-2)' }}>
          <RefreshCw size={14} />
        </button>
      </div>

      {loading ? (
        <div style={{ padding: 48, textAlign: 'center', color: 'var(--tx-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
          <span className="spinner" /> Carregando...
        </div>
      ) : items.length === 0 ? (
        <div className="card" style={{ padding: 48, textAlign: 'center', color: 'var(--tx-3)' }}>
          <FileText size={36} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
          <div style={{ fontSize: 14, fontWeight: 500 }}>Nenhum laudo emitido ainda</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {items.map(ins => (
            <div key={ins.id} className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16, transition: 'box-shadow 0.15s' }}
              onMouseEnter={e => (e.currentTarget.style.boxShadow = 'var(--sh-md)')}
              onMouseLeave={e => (e.currentTarget.style.boxShadow = 'var(--sh-sm)')}
            >
              <div style={{ width: 40, height: 40, borderRadius: 8, background: 'var(--bg-app)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--tx-3)', flexShrink: 0 }}>
                <FileText size={20} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                  <span style={{ fontWeight: 700, color: 'var(--green-4)', fontSize: 13 }}>{ins.numero}</span>
                  <StatusBadge status={ins.status} />
                </div>
                <div style={{ fontWeight: 600, color: 'var(--tx-1)', fontSize: 14, marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ins.material}</div>
                <div style={{ fontSize: 12, color: 'var(--tx-3)', display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                  <span>Fornecedor: {ins.fornecedor}</span>
                  {ins.laudo_data && <span>Gerado: {new Date(ins.laudo_data).toLocaleString('pt-BR')}</span>}
                  {ins.responsavel && <span>Por: {ins.responsavel}</span>}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                <button
                  onClick={() => { inspectionsApi.downloadPDF(ins.id, ins.numero); toast.success('Download iniciado'); }}
                  className="btn-secondary" style={{ padding: '7px 14px', fontSize: 12, gap: 5 }}
                >
                  <Download size={13} /> PDF
                </button>
                <button className="btn-ghost" onClick={() => setSelected(ins)}>Ver →</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && <InspectionModal inspection={selected} onClose={() => setSelected(null)} onUpdated={handleUpdated} />}
    </div>
  );
};

export default LaudosView;
