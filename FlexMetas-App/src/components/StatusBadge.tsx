import type { FC } from 'react';
import type { InspectionStatus } from '../types';

const cfg: Record<InspectionStatus, { label: string; color: string; bg: string; dot: string }> = {
  aprovado:     { label: 'Aprovado',      color: '#15803d', bg: '#dcfce7', dot: '#16a34a' },
  reprovado:    { label: 'Reprovado',     color: '#b91c1c', bg: '#fee2e2', dot: '#dc2626' },
  em_andamento: { label: 'Em Andamento',  color: '#1d4ed8', bg: '#dbeafe', dot: '#2563eb' },
  aguardando:   { label: 'Aguardando',    color: '#92400e', bg: '#fef3c7', dot: '#d97706' },
  liberado:     { label: 'Liberado',      color: '#0f766e', bg: '#ccfbf1', dot: '#0d9488' },
};

const StatusBadge: FC<{ status: InspectionStatus }> = ({ status }) => {
  const c = cfg[status];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '3px 10px', borderRadius: 20,
      background: c.bg, color: c.color,
      fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap',
    }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: c.dot, flexShrink: 0 }} />
      {c.label}
    </span>
  );
};

export default StatusBadge;
