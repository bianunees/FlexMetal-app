import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import type { Inspection } from './types';
import { useAuth } from './context/AuthContext';
import { usePermissions } from './hooks/usePermissions';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import LoginView from './views/LoginView';
import DashboardView from './views/DashboardView';
import InspecoesView from './views/InspecoesView';
import NovaInspecaoView from './views/NovaInspecaoView';
import LaudosView from './views/LaudosView';
import ConfiguracoesView from './views/ConfiguracoesView';

type View = 'dashboard' | 'inspecoes' | 'nova' | 'laudos' | 'configuracoes';

const META: Record<View, { title: string; subtitle: string; action?: boolean }> = {
  dashboard:     { title: 'Dashboard',                subtitle: 'Visão geral das inspeções de recebimento', action: true },
  inspecoes:     { title: 'Inspeções de Recebimento', subtitle: 'Gerencie todas as inspeções',              action: true },
  nova:          { title: 'Nova Inspeção',             subtitle: 'Registro de entrada de material'                       },
  laudos:        { title: 'Laudos Emitidos',           subtitle: 'Laudos gerados pelo sistema'                           },
  configuracoes: { title: 'Configurações',             subtitle: 'Gerencie seu perfil e preferências'                    },
};

export default function App() {
  const { user, loading } = useAuth();
  const perms = usePermissions();
  const [view, setView] = useState<View>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile]       = useState(window.innerWidth <= 768);

  useEffect(() => {
    const fn = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', fn);
    return () => window.removeEventListener('resize', fn);
  }, []);

  if (loading) return (
    <div style={{ minHeight: '100svh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-app)', gap: 12, color: 'var(--tx-2)' }}>
      <span className="spinner" /> Carregando...
    </div>
  );

  if (!user) return <LoginView />;

  const navigate = (v: string) => {
    // Bloquear acesso à Nova Inspeção para visualizador
    if (v === 'nova' && !perms.canCreate) return;
    setView(v as View);
    setSidebarOpen(false);
  };
  const handleAdd = (_ins: Inspection) => navigate('inspecoes');
  const meta = META[view];

  return (
    <>
      {/* Sidebar mobile overlay */}
      {isMobile && sidebarOpen && (
        <div className="sidebar-overlay" style={{ display: 'block' }} onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      {isMobile ? (
        <div className={`sidebar-drawer${sidebarOpen ? ' open' : ''}`} style={{ position: 'fixed', top: 0, left: 0, zIndex: 200, height: '100vh' }}>
          <Sidebar active={view} onNav={navigate} user={user} />
        </div>
      ) : (
        <div style={{ position: 'fixed', top: 0, left: 0, height: '100vh', zIndex: 200, width: 'var(--sidebar-w)' }}>
          <Sidebar active={view} onNav={navigate} user={user} />
        </div>
      )}

      {/* Main area */}
      <div className="app-shell">
        <div className="main-area">
        <Header
          title={meta.title}
          subtitle={meta.subtitle}
          menuButton={isMobile
            ? <button onClick={() => setSidebarOpen(o => !o)} style={{ width: 36, height: 36, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-card)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--tx-2)' }}>
                {sidebarOpen ? <X size={16} /> : <Menu size={16} />}
              </button>
            : undefined
          }
          action={meta.action && perms.canSeeNewButton
            ? <button className="btn-primary" onClick={() => navigate('nova')}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
                Nova Inspeção
              </button>
            : undefined
          }
        />
        <main>
          {view === 'dashboard'     && <DashboardView onNavigate={navigate} />}
          {view === 'inspecoes'     && <InspecoesView />}
          {view === 'nova'          && <NovaInspecaoView onAdd={handleAdd} onNavigate={navigate} />}
          {view === 'laudos'        && <LaudosView />}
          {view === 'configuracoes' && <ConfiguracoesView />}
        </main>
        </div>
      </div>
    </>
  );
}
