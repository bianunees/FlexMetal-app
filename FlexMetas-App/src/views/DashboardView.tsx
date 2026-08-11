import { useState, useEffect, type FC } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { ClipboardCheck, CheckCircle, Clock, AlertTriangle, FileText, Users, TrendingUp, Download } from 'lucide-react';
import type { Inspection, Stats } from '../types';
import { inspectionsApi } from '../services/api';
import { usePermissions } from '../hooks/usePermissions';
import StatusBadge from '../components/StatusBadge';
import TypeBadge from '../components/TypeBadge';
import InspectionModal from '../components/InspectionModal';

interface Props { onNavigate: (v: string) => void }

const KpiCard: FC<{ label: string; value: string | number; sub: string; color: string; bg: string; border: string; Icon: any }> =
  ({ label, value, sub, color, bg, border, Icon }) => (
  <div style={{ background: bg, border: `1px solid ${border}`, borderRadius: 12, padding: '20px 22px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', boxShadow: 'var(--sh-sm)' }}>
    <div>
      <div style={{ fontSize: 11, fontWeight: 700, color, textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 34, fontWeight: 800, color, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 12, color, opacity: 0.7, marginTop: 5 }}>{sub}</div>
    </div>
    <div style={{ opacity: 0.6 }}><Icon size={30} color={color} /></div>
  </div>
);

const SmallKpi: FC<{ label: string; value: number; Icon: any }> = ({ label, value, Icon }) => (
  <div className="card" style={{ padding: '18px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
    <div>
      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--tx-2)', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 30, fontWeight: 800, color: 'var(--tx-1)' }}>{value}</div>
    </div>
    <div style={{ color: 'var(--tx-3)' }}><Icon size={26} /></div>
  </div>
);

const PIE_COLORS = ['#16a34a','#dc2626','#2563eb','#d97706','#0d9488'];

const DashboardView: FC<Props> = ({ onNavigate }) => {
  const perms = usePermissions();
  const [stats, setStats]       = useState<Stats | null>(null);
  const [recentes, setRecentes] = useState<Inspection[]>([]);
  const [selected, setSelected] = useState<Inspection | null>(null);
  const [loading, setLoading]   = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [s, list] = await Promise.all([inspectionsApi.stats(), inspectionsApi.list({ limit: 6 })]);
      setStats(s); setRecentes(list.data);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleUpdated = (u: Inspection) => { setRecentes(p => p.map(i => i.id === u.id ? u : i)); setSelected(u); load(); };

  const pieData = stats ? [
    { name: 'Aprovados',    value: stats.aprovados   },
    { name: 'Reprovados',   value: stats.reprovados  },
    { name: 'Em Andamento', value: stats.emAndamento },
    { name: 'Aguardando',   value: stats.aguardando  },
    { name: 'Liberados',    value: stats.liberados   },
  ].filter(d => d.value > 0) : [];

  const barData = stats?.porMes.map(m => ({
    mes: m.mes.slice(5), // MM
    Aprovados: m.aprovados,
    Reprovados: m.reprovados,
    Total: m.total,
  })) || [];

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', gap: 12, color: 'var(--tx-2)' }}>
      <span className="spinner" /> Carregando...
    </div>
  );

  return (
    <div className="page-content">
      {/* KPI row 1 */}
      <div className="kpi-grid-4">
        <KpiCard label="Total de Inspeções" value={stats?.total ?? 0} sub="Período atual" color="#15803d" bg="#f0fdf4" border="#bbf7d0" Icon={ClipboardCheck} />
        <KpiCard label="Taxa de Aprovação" value={`${stats?.taxaAprovacao ?? 0}%`} sub="Aprovados / Total" color="#1d4ed8" bg="#eff6ff" border="#bfdbfe" Icon={TrendingUp} />
        <KpiCard label="Em Andamento" value={stats?.emAndamento ?? 0} sub="Aguardando inspeção" color="#92400e" bg="#fef3c7" border="#fde68a" Icon={Clock} />
        <KpiCard label="Reprovados" value={stats?.reprovados ?? 0} sub="Requer ação" color="#b91c1c" bg="#fee2e2" border="#fecaca" Icon={AlertTriangle} />
      </div>

      {/* KPI row 2 */}
      <div className="kpi-grid-3">
        <SmallKpi label="Aprovados"       value={stats?.aprovados ?? 0}  Icon={CheckCircle} />
        <SmallKpi label="Aguardando"      value={stats?.aguardando ?? 0} Icon={Users} />
        <SmallKpi label="Laudos Emitidos" value={stats?.laudos ?? 0}     Icon={FileText} />
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Bar chart */}
        <div className="card" style={{ padding: '20px 20px 12px' }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--tx-1)', marginBottom: 16 }}>Inspeções por Mês</h3>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={barData} barSize={14}>
                <XAxis dataKey="mes" tick={{ fontSize: 11, fill: 'var(--tx-3)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--tx-3)' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="Aprovados" fill="#16a34a" radius={[4,4,0,0]} />
                <Bar dataKey="Reprovados" fill="#dc2626" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--tx-3)', fontSize: 13 }}>Sem dados suficientes</div>
          )}
        </div>

        {/* Pie chart */}
        <div className="card" style={{ padding: '20px 20px 12px' }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--tx-1)', marginBottom: 16 }}>Distribuição por Status</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--tx-3)', fontSize: 13 }}>Sem dados</div>
          )}
        </div>
      </div>

      {/* Tabela recentes */}
      <div className="card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-sub)' }}>
          <div>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--tx-1)' }}>Inspeções Recentes</h3>
            <p style={{ fontSize: 12, color: 'var(--tx-2)', marginTop: 2 }}>Últimas entradas de material</p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {/* Exportar CSV — só admin e inspetor */}
            {perms.canExport && (
              <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: 12, gap: 5 }} onClick={() => inspectionsApi.exportCSV()}>
                <Download size={13} /> Exportar CSV
              </button>
            )}
            <button className="btn-ghost" onClick={() => onNavigate('inspecoes')}>Ver todas →</button>
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="fm-table">
            <thead><tr>
              <th>Nº Inspeção</th><th>Material</th><th>Fornecedor</th>
              <th>Tipo</th><th>Data Entrada</th><th>Status</th><th></th>
            </tr></thead>
            <tbody>
              {recentes.map(ins => (
                <tr key={ins.id}>
                  <td><span style={{ fontWeight: 700, color: 'var(--green-4)', fontSize: 13 }}>{ins.numero}</span></td>
                  <td>
                    <div style={{ fontWeight: 500, color: 'var(--tx-1)' }}>{ins.material}</div>
                    <div style={{ fontSize: 11, color: 'var(--tx-3)' }}>{ins.quantidade} {ins.unidade}</div>
                  </td>
                  <td style={{ color: 'var(--tx-2)' }}>{ins.fornecedor}</td>
                  <td><TypeBadge tipo={ins.tipo} /></td>
                  <td style={{ color: 'var(--tx-2)', whiteSpace: 'nowrap' }}>{new Date(ins.data).toLocaleDateString('pt-BR')}</td>
                  <td><StatusBadge status={ins.status} /></td>
                  <td><button className="btn-ghost" onClick={() => setSelected(ins)}>Ver →</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selected && <InspectionModal inspection={selected} onClose={() => setSelected(null)} onUpdated={handleUpdated} />}
    </div>
  );
};

export default DashboardView;
