import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Moon, Sun, Eye, EyeOff, ShieldCheck } from 'lucide-react';

export default function LoginView() {
  const { login }  = useAuth();
  const { theme, toggle } = useTheme();
  const [email, setEmail]       = useState('admin@flexmetal.com.br');
  const [password, setPassword] = useState('admin123');
  const [showPw, setShowPw]     = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Credenciais inválidas');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-shell">

      {/* ── Painel esquerdo — verde ── */}
      <div className="login-left" style={{
        background: 'linear-gradient(160deg, #14532d 0%, #166534 50%, #15803d 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '60px 56px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Círculos decorativos */}
        <div style={{ position: 'absolute', top: -100, right: -100, width: 350, height: 350, borderRadius: '50%', background: 'rgba(255,255,255,0.04)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: -80, left: -80, width: 280, height: 280, borderRadius: '50%', background: 'rgba(255,255,255,0.04)', pointerEvents: 'none' }} />

        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', maxWidth: 400, width: '100%' }}>
          {/* Logo */}
          <div style={{
            width: 88, height: 88, borderRadius: 22,
            background: 'rgba(255,255,255,0.15)',
            border: '1px solid rgba(255,255,255,0.25)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 32px',
            boxShadow: '0 12px 40px rgba(0,0,0,0.25)',
          }}>
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="12 2 2 7 12 12 22 7 12 2"/>
              <polyline points="2 17 12 22 22 17"/>
              <polyline points="2 12 12 17 22 12"/>
            </svg>
          </div>

          <h1 style={{ fontSize: 40, fontWeight: 800, color: '#fff', marginBottom: 14, letterSpacing: '-1px', lineHeight: 1.1 }}>
            FlexMetal
          </h1>
          <p style={{ fontSize: 17, color: 'rgba(255,255,255,0.72)', lineHeight: 1.6, marginBottom: 48 }}>
            Sistema de Inspeção de<br />Recebimento de Materiais
          </p>

          {/* Features */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { icon: '📋', text: 'Controle completo de inspeções' },
              { icon: '📄', text: 'Geração automática de laudos PDF' },
              { icon: '📊', text: 'Dashboard com gráficos em tempo real' },
              { icon: '🔔', text: 'Notificações de não conformidades' },
            ].map(f => (
              <div key={f.text} style={{
                display: 'flex', alignItems: 'center', gap: 14,
                padding: '13px 18px', borderRadius: 12,
                background: 'rgba(255,255,255,0.09)',
                border: '1px solid rgba(255,255,255,0.1)',
                textAlign: 'left',
              }}>
                <span style={{ fontSize: 20, flexShrink: 0 }}>{f.icon}</span>
                <span style={{ fontSize: 15, color: 'rgba(255,255,255,0.88)', fontWeight: 500 }}>{f.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Painel direito — formulário ── */}
      <div className="login-right" style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 72px',
        background: 'var(--bg-card)',
        position: 'relative',
      }}>
        {/* Theme toggle */}
        <button onClick={toggle} title="Alternar tema" style={{
          position: 'absolute', top: 24, right: 24,
          width: 42, height: 42, borderRadius: 10,
          border: '1px solid var(--border)',
          background: 'var(--bg-app)', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'var(--tx-2)',
        }}>
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        <div style={{ width: '100%', maxWidth: 420 }}>
          {/* Header */}
          <div style={{ marginBottom: 40 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <ShieldCheck size={20} color="var(--green-4)" />
              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--green-4)' }}>Acesso Seguro</span>
            </div>
            <h2 style={{ fontSize: 32, fontWeight: 800, color: 'var(--tx-1)', marginBottom: 8, letterSpacing: '-0.5px', lineHeight: 1.1 }}>
              Bem-vindo de volta
            </h2>
            <p style={{ fontSize: 16, color: 'var(--tx-2)', lineHeight: 1.5 }}>
              Entre com suas credenciais para acessar o sistema
            </p>
          </div>

          {/* Error */}
          {error && (
            <div style={{
              background: '#fef2f2', border: '1px solid #fecaca',
              borderRadius: 10, padding: '13px 16px', marginBottom: 24,
              fontSize: 14, color: '#b91c1c',
              display: 'flex', alignItems: 'center', gap: 8,
            }}>
              ⚠️ {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div>
              <label style={{ display: 'block', fontSize: 14, fontWeight: 600, color: 'var(--tx-1)', marginBottom: 8 }}>
                E-mail
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="seu@email.com"
                required
                autoFocus
                style={{ fontSize: 15, padding: '13px 16px' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 14, fontWeight: 600, color: 'var(--tx-1)', marginBottom: 8 }}>
                Senha
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  style={{ fontSize: 15, padding: '13px 48px 13px 16px' }}
                />
                <button type="button" onClick={() => setShowPw(s => !s)} style={{
                  position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'var(--tx-3)', display: 'flex', padding: 4,
                }}>
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary"
              style={{
                width: '100%', justifyContent: 'center',
                padding: '15px', fontSize: 16, fontWeight: 700,
                borderRadius: 12, marginTop: 4,
                boxShadow: '0 6px 20px rgba(22,163,74,0.4)',
              }}
            >
              {loading
                ? <><span className="spinner" style={{ width: 18, height: 18, borderTopColor: '#fff' }} /> Entrando...</>
                : 'Entrar no Sistema'
              }
            </button>
          </form>

          {/* Credenciais de teste */}
          <div style={{
            marginTop: 32,
            padding: '18px 20px',
            background: 'var(--bg-app)',
            borderRadius: 12,
            border: '1px solid var(--border)',
          }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--tx-3)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 12 }}>
              Credenciais de demonstração
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { role: 'Admin', email: 'admin@flexmetal.com.br', pass: 'admin123', color: '#15803d', bg: '#dcfce7' },
                { role: 'Inspetor', email: 'ana@flexmetal.com.br', pass: 'insp123', color: '#1d4ed8', bg: '#dbeafe' },
              ].map(c => (
                <button
                  key={c.email}
                  type="button"
                  onClick={() => { setEmail(c.email); setPassword(c.pass); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '10px 14px', borderRadius: 10,
                    border: '1px solid var(--border)',
                    background: 'var(--bg-card)', cursor: 'pointer',
                    textAlign: 'left', fontFamily: 'inherit',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--green-4)'; (e.currentTarget as HTMLButtonElement).style.background = 'var(--green-9)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLButtonElement).style.background = 'var(--bg-card)'; }}
                >
                  <span style={{ fontSize: 11, fontWeight: 700, color: c.color, background: c.bg, padding: '3px 9px', borderRadius: 6, flexShrink: 0 }}>{c.role}</span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13, color: 'var(--tx-1)', fontWeight: 500 }}>{c.email}</div>
                    <div style={{ fontSize: 12, color: 'var(--tx-3)' }}>Senha: {c.pass}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
