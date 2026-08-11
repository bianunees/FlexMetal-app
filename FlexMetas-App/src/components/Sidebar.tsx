import type { FC } from 'react';
import { LayoutDashboard, ClipboardCheck, PlusCircle, FileText, Settings } from 'lucide-react';
import type { UserProfile } from '../types';
import { usePermissions } from '../hooks/usePermissions';

interface Props {
  active: string;
  onNav: (v: string) => void;
  user: UserProfile | null;
}

const NAV = [
  { id: 'dashboard', label: 'Dashboard',    Icon: LayoutDashboard, onlyCreate: false },
  { id: 'inspecoes', label: 'Inspeções',     Icon: ClipboardCheck,  onlyCreate: false },
  { id: 'nova',      label: 'Nova Inspeção', Icon: PlusCircle,      onlyCreate: true  },
  { id: 'laudos',    label: 'Laudos',        Icon: FileText,        onlyCreate: false },
];

const roleLabel: Record<string, string> = {
  admin:        '👑 Administrador',
  inspetor:     '🔍 Inspetor',
  visualizador: '👁 Visualizador',
};

const Sidebar: FC<Props> = ({ active, onNav, user }) => {
  const perms = usePermissions();

  const navItems = NAV.filter(item => !item.onlyCreate || perms.canCreate);

  const btnStyle = (on: boolean) => ({
    width: '100%', display: 'flex', alignItems: 'center', gap: 10,
    padding: '9px 10px', borderRadius: 8, border: 'none', cursor: 'pointer',
    marginBottom: 2, transition: 'all 0.15s',
    background: on ? 'var(--sb-active)' : 'transparent',
    color: on ? 'var(--sb-tx-on)' : 'var(--sb-tx)',
    fontWeight: on ? 600 : 400, fontSize: 13, textAlign: 'left' as const,
    fontFamily: 'inherit',
  });

  return (
    <aside style={{
      width: 'var(--sidebar-w)', minHeight: '100vh',
      background: 'var(--bg-sidebar)',
      display: 'flex', flexDirection: 'column',
      position: 'fixed', top: 0, left: 0, zIndex: 200,
      borderRight: '1px solid rgba(255,255,255,0.04)',
    }}>
      {/* Logo */}
      <div style={{ padding: '20px 18px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 9, background: 'var(--green-4)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="12 2 2 7 12 12 22 7 12 2"/>
              <polyline points="2 17 12 22 22 17"/>
              <polyline points="2 12 12 17 22 12"/>
            </svg>
          </div>
          <div>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 14, lineHeight: 1.2 }}>FlexMetal</div>
            <div style={{ color: 'var(--sb-label)', fontSize: 10, lineHeight: 1.4 }}>Inspeção de Recebimento</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '14px 10px' }}>
        <div style={{ fontSize: 10, color: 'var(--sb-label)', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', padding: '0 8px', marginBottom: 8 }}>
          Menu Principal
        </div>
        {navItems.map(({ id, label, Icon }) => {
          const on = active === id;
          return (
            <button key={id} onClick={() => onNav(id)} style={btnStyle(on)}
              onMouseEnter={e => { if (!on) (e.currentTarget as HTMLButtonElement).style.background = 'var(--sb-hover)'; }}
              onMouseLeave={e => { if (!on) (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
            >
              {on && <span style={{ position: 'absolute', left: 10, width: 3, height: 22, background: 'var(--green-6)', borderRadius: 2 }} />}
              <Icon size={16} strokeWidth={on ? 2.5 : 2} style={{ flexShrink: 0 }} />
              {label}
              {on && <svg style={{ marginLeft: 'auto' }} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>}
            </button>
          );
        })}
      </nav>

      {/* Configurações */}
      <div style={{ padding: '0 10px 8px' }}>
        <button onClick={() => onNav('configuracoes')} style={btnStyle(active === 'configuracoes')}
          onMouseEnter={e => { if (active !== 'configuracoes') (e.currentTarget as HTMLButtonElement).style.background = 'var(--sb-hover)'; }}
          onMouseLeave={e => { if (active !== 'configuracoes') (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
        >
          <Settings size={16} strokeWidth={2} style={{ flexShrink: 0 }} />
          Configurações
        </button>
      </div>

      {/* User */}
      <div style={{ padding: '12px 16px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ fontSize: 10, color: 'var(--sb-label)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 8 }}>
          Usuário Atual
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <div style={{ width: 30, height: 30, borderRadius: '50%', flexShrink: 0, background: 'linear-gradient(135deg, var(--green-6), var(--green-4))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 11 }}>
            {user?.initials ?? '??'}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ color: '#fff', fontSize: 12, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.nome ?? 'Carregando...'}
            </div>
            <div style={{ color: 'var(--sb-label)', fontSize: 10 }}>
              {user?.role ? roleLabel[user.role] : user?.cargo ?? ''}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
