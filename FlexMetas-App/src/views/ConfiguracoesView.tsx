import { useState, useEffect, type FC } from 'react';
import { User, Bell, Shield, Check, Eye, EyeOff } from 'lucide-react';
import { usersApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { toast } from 'sonner';

const Toggle: FC<{ checked: boolean; onChange: () => void }> = ({ checked, onChange }) => (
  <button onClick={onChange} role="switch" aria-checked={checked} style={{
    width: 44, height: 24, borderRadius: 12, border: 'none', cursor: 'pointer',
    background: checked ? 'var(--green-4)' : 'var(--border)',
    position: 'relative', transition: 'background 0.2s', flexShrink: 0,
  }}>
    <span style={{ position: 'absolute', top: 3, left: checked ? 23 : 3, width: 18, height: 18, borderRadius: '50%', background: '#fff', transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
  </button>
);

const SectionHeader: FC<{ icon: React.ReactNode; title: string; sub: string }> = ({ icon, title, sub }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 22, paddingBottom: 16, borderBottom: '1px solid var(--border-sub)' }}>
    <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--bg-app)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--tx-2)', flexShrink: 0 }}>{icon}</div>
    <div>
      <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--tx-1)' }}>{title}</h3>
      <p style={{ fontSize: 12, color: 'var(--tx-2)' }}>{sub}</p>
    </div>
  </div>
);

const ConfiguracoesView: FC = () => {
  const { user, setUser } = useAuth();
  const { theme, toggle } = useTheme();
  const [form, setForm]   = useState({ nome: '', cargo: '', email: '' });
  const [prefs, setPrefs] = useState({ email_notif: true, sys_notif: true, auto_laudo: true });
  const [pw, setPw]       = useState({ current: '', next: '', show: false });
  const [saving, setSaving] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({ nome: user.nome, cargo: user.cargo, email: user.email });
      setPrefs({ email_notif: !!user.email_notif, sys_notif: !!user.sys_notif, auto_laudo: !!user.auto_laudo });
    }
  }, [user]);

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));
  const togglePref = (k: keyof typeof prefs) => setPrefs(p => ({ ...p, [k]: !p[k] }));

  const saveProfile = async () => {
    setSaving(true);
    try {
      const updated = await usersApi.update({ ...form, email_notif: prefs.email_notif ? 1 : 0, sys_notif: prefs.sys_notif ? 1 : 0, auto_laudo: prefs.auto_laudo ? 1 : 0 });
      setUser(updated);
      toast.success('Perfil salvo com sucesso!');
    } catch { toast.error('Erro ao salvar perfil'); }
    finally { setSaving(false); }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.next.length < 6) { toast.error('A nova senha deve ter pelo menos 6 caracteres'); return; }
    setSavingPw(true);
    try {
      await usersApi.changePassword(pw.current, pw.next);
      setPw({ current: '', next: '', show: false });
      toast.success('Senha alterada com sucesso!');
    } catch (err: any) { toast.error(err.response?.data?.error || 'Erro ao alterar senha'); }
    finally { setSavingPw(false); }
  };

  const initials = form.nome.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '??';

  return (
    <div className="page-content">
      <div style={{ maxWidth: 680, width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* Perfil */}
        <div className="card" style={{ padding: 28 }}>
          <SectionHeader icon={<User size={18} />} title="Perfil do Usuário" sub="Suas informações pessoais" />
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, marginBottom: 24 }}>
            <div style={{ width: 76, height: 76, borderRadius: '50%', background: 'linear-gradient(135deg, var(--green-6), var(--green-4))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 24, boxShadow: '0 4px 16px rgba(22,163,74,0.35)' }}>
              {initials}
            </div>
            <div style={{ fontSize: 12, color: 'var(--tx-3)', background: 'var(--bg-app)', padding: '3px 10px', borderRadius: 20, border: '1px solid var(--border)' }}>
              {user?.role === 'admin' ? '👑 Administrador' : user?.role === 'inspetor' ? '🔍 Inspetor' : '👁 Visualizador'}
            </div>
          </div>
          <div className="form-grid-2">
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--tx-2)', marginBottom: 5 }}>Nome completo</label>
              <input value={form.nome} onChange={e => set('nome', e.target.value)} placeholder="Seu nome" />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--tx-2)', marginBottom: 5 }}>Cargo</label>
              <input value={form.cargo} onChange={e => set('cargo', e.target.value)} placeholder="Seu cargo" />
            </div>
            <div style={{ gridColumn: 'span 2' }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--tx-2)', marginBottom: 5 }}>E-mail</label>
              <input type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="seu@email.com" />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
            <button onClick={saveProfile} disabled={saving} className="btn-primary" style={{ minWidth: 130 }}>
              {saving ? <><span className="spinner" style={{ width: 14, height: 14, borderTopColor: '#fff' }} /> Salvando...</> : <><Check size={14} /> Salvar Perfil</>}
            </button>
          </div>
        </div>

        {/* Senha */}
        <div className="card" style={{ padding: 28 }}>
          <SectionHeader icon={<Shield size={18} />} title="Segurança" sub="Altere sua senha de acesso" />
          <form onSubmit={changePassword} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--tx-2)', marginBottom: 5 }}>Senha atual</label>
              <div style={{ position: 'relative' }}>
                <input type={pw.show ? 'text' : 'password'} value={pw.current} onChange={e => setPw(p => ({ ...p, current: e.target.value }))} placeholder="••••••••" style={{ paddingRight: 40 }} />
                <button type="button" onClick={() => setPw(p => ({ ...p, show: !p.show }))} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--tx-3)', display: 'flex' }}>
                  {pw.show ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--tx-2)', marginBottom: 5 }}>Nova senha</label>
              <input type={pw.show ? 'text' : 'password'} value={pw.next} onChange={e => setPw(p => ({ ...p, next: e.target.value }))} placeholder="Mínimo 6 caracteres" />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" disabled={savingPw || !pw.current || !pw.next} className="btn-primary" style={{ minWidth: 130 }}>
                {savingPw ? <><span className="spinner" style={{ width: 14, height: 14, borderTopColor: '#fff' }} /> Salvando...</> : 'Alterar Senha'}
              </button>
            </div>
          </form>
        </div>

        {/* Preferências */}
        <div className="card" style={{ padding: 28 }}>
          <SectionHeader icon={<Bell size={18} />} title="Preferências" sub="Notificações e comportamento do sistema" />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {[
              { key: 'email_notif' as const, label: 'Notificações por e-mail', sub: 'Receber alertas de inspeções reprovadas' },
              { key: 'sys_notif'   as const, label: 'Notificações do sistema',  sub: 'Mostrar notificações dentro do app' },
              { key: 'auto_laudo'  as const, label: 'Gerar laudo automaticamente', sub: 'Criar laudo ao finalizar uma inspeção' },
            ].map((item, i, arr) => (
              <div key={item.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: i < arr.length - 1 ? '1px solid var(--border-sub)' : 'none' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--tx-1)' }}>{item.label}</div>
                  <div style={{ fontSize: 12, color: 'var(--tx-2)', marginTop: 2 }}>{item.sub}</div>
                </div>
                <Toggle checked={prefs[item.key]} onChange={() => togglePref(item.key)} />
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0' }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--tx-1)' }}>Modo escuro</div>
                <div style={{ fontSize: 12, color: 'var(--tx-2)', marginTop: 2 }}>Alternar entre tema claro e escuro</div>
              </div>
              <Toggle checked={theme === 'dark'} onChange={toggle} />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border-sub)' }}>
            <button onClick={saveProfile} disabled={saving} className="btn-primary" style={{ minWidth: 130 }}>
              {saving ? <><span className="spinner" style={{ width: 14, height: 14, borderTopColor: '#fff' }} /> Salvando...</> : <><Check size={14} /> Salvar</>}
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="card" style={{ padding: '14px 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--tx-1)' }}>FlexMetal — Inspeção de Recebimento</div>
              <div style={{ fontSize: 12, color: 'var(--tx-3)', marginTop: 2 }}>Versão 2.0.0 · API: http://localhost:3001</div>
            </div>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--green-4)', boxShadow: '0 0 0 3px rgba(22,163,74,0.2)' }} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfiguracoesView;
