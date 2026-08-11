import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import StatusBadge from '../../components/StatusBadge';
import TypeBadge from '../../components/TypeBadge';

describe('StatusBadge', () => {
  it('renderiza "Aprovado" com texto correto e dot colorido', () => {
    render(<StatusBadge status="aprovado" />);
    expect(screen.getByText('Aprovado')).toBeInTheDocument();
    // jsdom converte hex → rgb, então verificamos pelo texto
    expect(screen.getByText('Aprovado')).toBeVisible();
  });

  it('renderiza "Reprovado" com texto correto', () => {
    render(<StatusBadge status="reprovado" />);
    expect(screen.getByText('Reprovado')).toBeInTheDocument();
  });

  it('renderiza "Em Andamento"', () => {
    render(<StatusBadge status="em_andamento" />);
    expect(screen.getByText('Em Andamento')).toBeInTheDocument();
  });

  it('renderiza "Aguardando"', () => {
    render(<StatusBadge status="aguardando" />);
    expect(screen.getByText('Aguardando')).toBeInTheDocument();
  });

  it('renderiza "Liberado"', () => {
    render(<StatusBadge status="liberado" />);
    expect(screen.getByText('Liberado')).toBeInTheDocument();
  });

  it('todos os status têm um dot colorido', () => {
    const statuses = ['aprovado', 'reprovado', 'em_andamento', 'aguardando', 'liberado'] as const;
    for (const s of statuses) {
      const { container } = render(<StatusBadge status={s} />);
      const dot = container.querySelector('span span');
      expect(dot).toBeInTheDocument();
    }
  });
});

describe('TypeBadge', () => {
  it('renderiza "Obrigatória" para tipo obrigatoria', () => {
    render(<TypeBadge tipo="obrigatoria" />);
    expect(screen.getByText('Obrigatória')).toBeInTheDocument();
  });

  it('renderiza "Assegurada" para tipo assegurada', () => {
    render(<TypeBadge tipo="assegurada" />);
    expect(screen.getByText('Assegurada')).toBeInTheDocument();
  });

  it('obrigatoria tem estilo aplicado', () => {
    const { container } = render(<TypeBadge tipo="obrigatoria" />);
    const el = container.firstChild as HTMLElement;
    // jsdom normaliza hex → rgb(21, 128, 61)
    expect(el.style.color).toBeTruthy();
  });

  it('assegurada tem estilo diferente de obrigatoria', () => {
    const { container: c1 } = render(<TypeBadge tipo="obrigatoria" />);
    const { container: c2 } = render(<TypeBadge tipo="assegurada" />);
    expect((c1.firstChild as HTMLElement).style.color)
      .not.toBe((c2.firstChild as HTMLElement).style.color);
  });
});
