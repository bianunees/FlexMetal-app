import { useState, useEffect, useRef, type FC, type ReactNode } from 'react';
import { Moon, Sun, Bell, LogOut } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { notificationsApi } from '../services/api';
import type { Notification } from '../types';

interface Props {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  menuButton?: ReactNode;
}

const Header: FC<Props> = ({ title, subtitle, action, menuButton }) => {
  const { theme, toggle } = useTheme();
  const { user, logout }  = useAuth();
  const [notifs, setNotifs]     = useState<Notification[]>([]);
  const [unread, setUnread]     = useState(0);
  const [showNotifs, setShowNotifs] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    notificationsApi.list().then(r => { setNotifs(r.data); setUnread(r.unread); }).catch(() => {});
    const t = setInterval(() => {
      notificationsApi.list().then(r => { setNotifs(r.data); setUnread(r.unread); }).catch(() => {});
    }, 30000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const fn = (e: MouseEvent) => { if (bellRef.current && !bellRef.current.contains(e.target as Node)) setShowNotifs(false); };
    document.addEventListener('mousedown', fn);
    return () => document.removeEventListener('mousedown', fn);
  }, []);

  const markAll = async () => {
    await notificationsApi.markAllRead();
    setUnread(0);
    setNotifs(p => p.map(n => ({ ...n, read: 1 })));
  };

  const typeColor: Record<string, string> = { error: '#dc2626', warning: '#d97706', success: '#16a34a', info: '#2563eb' };

  return (
    <header style={{
      background: 'var(--bg-card)', borderBottom: '1px solid var(--border)',
      padding: '0 28px', height: 60,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      position: 'sticky', top: 0, zIndex: 100,
      boxShadow: 'var(--sh-xs)', flexShrink: 0, gap: 12,
    }}>
      {/* Left */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
        {menuButton}
        <div style={{ minWidth: 0 }}>
          <h1 style={{ fontSize: 17, fontWeight: 700, color: 'var(--tx-1)', lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{title}</h1>
          {subtitle && <p style={{ fontSize: 12, color: 'var(--tx-2)', marginTop: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{subtitle}</p>}
        </div>
      </div>

      {/* Right */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
        {/* Theme */}
        <button onClick={toggle} title={theme === 'light' ? 'Modo escuro' : 'Modo claro'} style={{
          width: 36, height: 36, borderRadius: 8, border: '1px solid var(--border)',
          background: 'var(--bg-card)', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--tx-2)',
        }}>
          {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
        </button>

        {/* Notifications */}
        <div ref={bellRef} style={{ position: 'relative' }}>
          <button onClick={() => setShowNotifs(s => !s)} style={{
            width: 36, height: 36, borderRadius: 8, border: '1px solid var(--border)',
            background: 'var(--bg-card)', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--tx-2)',
            position: 'relative',
          }}>
            <Bell size={15} />
            {unread > 0 && (
              <span style={{
                position: 'absolute', top: 6, right: 6, width: 8, height: 8,
                borderRadius: '50%', background: '#dc2626',
                border: '1.5px solid var(--bg-card)',
              }} />
            )}
          </button>

          {showNotifs && (
            <div style={{
              position: 'absolute', top: 44, right: 0, width: 320,
              background: 'var(--bg-card)', border: '1px solid var(--border)',
              borderRadius: 12, boxShadow: 'var(--sh-lg)', zIndex: 200, overflow: 'hidden',
            }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-sub)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--tx-1)' }}>Notificações {unread > 0 && <span style={{ background: '#dc2626', color: '#fff', borderRadius: 10, padding: '1px 6px', fontSize: 10, marginLeft: 4 }}>{unread}</span>}</span>
                {unread > 0 && <button onClick={markAll} style={{ fontSize: 11, color: 'var(--green-4)', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>Marcar todas como lidas</button>}
              </div>
              <div style={{ maxHeight: 320, overflowY: 'auto' }}>
                {notifs.length === 0 ? (
                  <div style={{ padding: 24, textAlign: 'center', color: 'var(--tx-3)', fontSize: 13 }}>Nenhuma notificação</div>
                ) : notifs.map(n => (
                  <div key={n.id} style={{
                    padding: '12px 16px', borderBottom: '1px solid var(--border-sub)',
                    background: n.read ? 'transparent' : 'var(--green-9)',
                    display: 'flex', gap: 10, alignItems: 'flex-start',
                  }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: typeColor[n.type] || '#9ca3af', flexShrink: 0, marginTop: 4 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--tx-1)' }}>{n.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--tx-2)', marginTop: 2 }}>{n.message}</div>
                      <div style={{ fontSize: 11, color: 'var(--tx-3)', marginTop: 4 }}>{new Date(n.created_at).toLocaleString('pt-BR')}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User + logout */}
        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 8, borderLeft: '1px solid var(--border)' }}>
            <div style={{
              width: 30, height: 30, borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--green-6), var(--green-4))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontWeight: 700, fontSize: 11, flexShrink: 0,
            }}>{user.initials}</div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--tx-1)', lineHeight: 1.2 }}>{user.nome.split(' ')[0]}</span>
              <span style={{ fontSize: 10, color: 'var(--tx-3)' }}>{user.role}</span>
            </div>
            <button onClick={logout} title="Sair" style={{
              width: 30, height: 30, borderRadius: 6, border: '1px solid var(--border)',
              background: 'var(--bg-card)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--tx-3)',
            }}>
              <LogOut size={13} />
            </button>
          </div>
        )}

        {action}
      </div>
    </header>
  );
};

export default Header;
