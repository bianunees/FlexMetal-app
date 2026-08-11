import type { FC } from 'react';
import type { InspectionType } from '../types';

const TypeBadge: FC<{ tipo: InspectionType }> = ({ tipo }) => (
  <span style={{
    display: 'inline-block', padding: '3px 10px', borderRadius: 6,
    fontSize: 11, fontWeight: 600,
    background: tipo === 'obrigatoria' ? '#f0fdf4' : '#fefce8',
    color:      tipo === 'obrigatoria' ? '#15803d' : '#92400e',
    border: `1px solid ${tipo === 'obrigatoria' ? '#bbf7d0' : '#fde68a'}`,
    whiteSpace: 'nowrap',
  }}>
    {tipo === 'obrigatoria' ? 'Obrigatória' : 'Assegurada'}
  </span>
);

export default TypeBadge;
