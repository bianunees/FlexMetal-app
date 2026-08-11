import { useState, useEffect, useCallback, type FC } from 'react';
import { Search, RefreshCw, Download } from 'lucide-react';
import type { Inspection, InspectionStatus } from '../types';
import { inspectionsApi } from '../services/api';
import { usePermissions } from '../hooks/usePermissions';
import StatusBadge from '../components/StatusBadge';
import TypeBadge from '../components/TypeBadge';
import InspectionModal from '../components/InspectionModal';

type Tab = 'todos' | InspectionStatus;
const TABS: { key: Tab; label: string }[] = [
  { key: 'todos',        label: 'Todos'        },
  { key: 'aguardando',   label: 'Aguardando'   },
  { key: 'em_andamento', label: 'Em Andamento' },
  { key: 'aprovado',     label: 'Aprovados'    },
  { key: 'liberado',     label: 'Liberados'    },
  { key: 'reprovado',    label: 'Reprovados'   },
];

const PAGE_SIZE = 15;

const InspecoesView: FC = () => {
  const perms = usePermissions();
  const [items, setItems]       = useState<Inspection[]>([]);
  const [total, setTotal]       = useState(0);
  const [tab, setTab]           = useState<Tab>('todos');
  const [search, setSearch]     = useState('');
  const [page, setPage]         = useState(1);
  const [selected, setSelected] = useState<Inspection | null>(null);
  const [loading, setLoading]   = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await inspectionsApi.list({ status: tab !== 'todos' ? tab : undefined, search: search || undefined, page, limit: PAGE_SIZE });
      setItems(res.data); setTotal(res.total);
    } finally { setLoading(false); }
  }, [tab, search, page]);

  useEffect(() => { setPage(1); }, [tab, search]);
  useEffect(() => { const t = setTimeout(load, search ? 300 : 0); return () => clearTimeout(t); }, [load]);

  const handleUpdated = (u: Inspection) => { setItems(p => p.map(i => i.id === u.id ? u : i)); setSelected(u); };
  const handleDeleted = (id: string) => { setItems(p => p.filter(i => i.id !== id)); setSelected(null); load(); };

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="page-content">
      {/* Toolbar */}
      <div className="card" style={{ padding: '14px 18px' }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: '1 1 260px' }}>
            <Search size={14} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--tx-3)', pointerEvents: 'none' }} />
            <input placeholder="Buscar por nº, material, fornecedor, NF..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 32 }} />
          </div>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {TABS.map(t => (
              <button key={t.key} onClick={() => setTab(t.key)} style={{
                padding: '7px 14px', borderRadius: 7, border: 'none', cursor: 'pointer',
                fontSize: 12, fontWeight: 600, fontFamily: 'inherit',
                background: tab === t.key ? 'var(--green-4)' : 'var(--bg-app)',
                color: tab === t.key ? '#fff' : 'var(--tx-2)',
              }}>{t.label}</button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 6, marginLeft: 'auto' }}>
            {/* Exportar CSV — admin e inspetor */}
            {perms.canExport && (
              <button onClick={() => inspectionsApi.exportCSV()} className="btn-secondary" style={{ padding: '7px 12px', fontSize: 12, gap: 5 }}>
                <Download size={13} /> CSV
              </button>
            )}
            <button onClick={load} style={{ width: 34, height: 34, borderRadius: 7, border: '1px solid var(--border)', background: 'var(--bg-card)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--tx-2)' }}>
              <RefreshCw size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Count + badge de permissão */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ fontSize: 13, color: 'var(--tx-2)' }}>
          <strong style={{ color: 'var(--tx-1)' }}>{total}</strong> registro(s) encontrado(s)
        </div>
        {perms.isViewer && (
          <div style={{ fontSize: 12, color: '#92400e', background: '#fef3c7', border: '1px solid #fde68a', padding: '4px 12px', borderRadius: 20, fontWeight: 600 }}>
            👁 Modo visualização — sem permissão para editar
          </div>
        )}
      </div>

      {/* Table */}
      <div className="card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 48, textAlign: 'center', color: 'var(--tx-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
            <span className="spinner" /> Carregando...
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="fm-table">
              <thead><tr>
                <th>Nº Inspeção</th><th>Material / NF</th><th>Fornecedor</th>
                <th>Qtd</th><th>Tipo</th><th>Data</th><th>Responsável</th>
                <th style={{ textAlign: 'center' }}>Docs</th><th>Status</th><th></th>
              </tr></thead>
              <tbody>
                {items.length === 0 ? (
                  <tr><td colSpan={10} style={{ padding: 48, textAlign: 'center', color: 'var(--tx-3)' }}>
                    <div style={{ fontSize: 28, marginBottom: 8 }}>🔍</div>Nenhuma inspeção encontrada
                  </td></tr>
                ) : items.map(ins => (
                  <tr key={ins.id}>
                    <td><span style={{ fontWeight: 700, color: 'var(--green-4)', fontSize: 13 }}>{ins.numero}</span></td>
                    <td>
                      <div style={{ fontWeight: 500, color: 'var(--tx-1)' }}>{ins.material}</div>
                      <div style={{ fontSize: 11, color: 'var(--tx-3)' }}>{ins.nf}{ins.op ? ` · ${ins.op}` : ''}</div>
                    </td>
                    <td style={{ color: 'var(--tx-2)', whiteSpace: 'nowrap' }}>{ins.fornecedor}</td>
                    <td style={{ color: 'var(--tx-2)', whiteSpace: 'nowrap' }}>{ins.quantidade} {ins.unidade}</td>
                    <td><TypeBadge tipo={ins.tipo} /></td>
                    <td style={{ color: 'var(--tx-2)', whiteSpace: 'nowrap' }}>{new Date(ins.data).toLocaleDateString('pt-BR')}</td>
                    <td style={{ color: 'var(--tx-2)', whiteSpace: 'nowrap' }}>{ins.responsavel}</td>
                    <td style={{ textAlign: 'center', color: 'var(--tx-3)', fontSize: 12 }}>📄 {ins.docs}</td>
                    <td><StatusBadge status={ins.status} /></td>
                    <td><button className="btn-ghost" onClick={() => setSelected(ins)}>Ver →</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Paginação */}
        {totalPages > 1 && (
          <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border-sub)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: 'var(--tx-2)' }}>Página {page} de {totalPages} · {total} registros</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary" style={{ padding: '5px 12px', fontSize: 12 }}>← Anterior</button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const p = Math.max(1, Math.min(page - 2, totalPages - 4)) + i;
                return (
                  <button key={p} onClick={() => setPage(p)} style={{ width: 32, height: 32, borderRadius: 6, border: '1px solid var(--border)', background: p === page ? 'var(--green-4)' : 'var(--bg-card)', color: p === page ? '#fff' : 'var(--tx-2)', fontWeight: p === page ? 700 : 400, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>{p}</button>
                );
              })}
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="btn-secondary" style={{ padding: '5px 12px', fontSize: 12 }}>Próxima →</button>
            </div>
          </div>
        )}
      </div>

      {selected && (
        <InspectionModal
          inspection={selected}
          onClose={() => setSelected(null)}
          onUpdated={handleUpdated}
          onDeleted={handleDeleted}
        />
      )}
    </div>
  );
};

export default InspecoesView;
