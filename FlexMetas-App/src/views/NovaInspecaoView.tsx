import { useState, type FC } from 'react';
import { Package, FileUp, ClipboardList, FileCheck } from 'lucide-react';
import type { Inspection, InspectionType } from '../types';
import { inspectionsApi } from '../services/api';

interface Props { onAdd: (ins: Inspection) => void; onNavigate: (v: string) => void }

type Step = 1 | 2 | 3 | 4;

const STEPS = [
  { n: 1 as Step, label: 'Entrada',    sub: 'Dados do material',    Icon: Package       },
  { n: 2 as Step, label: 'Documentos', sub: 'NF, OP, Certificado',  Icon: FileUp        },
  { n: 3 as Step, label: 'Inspeção',   sub: 'Visual e dimensional', Icon: ClipboardList },
  { n: 4 as Step, label: 'Laudo',      sub: 'Geração automática',   Icon: FileCheck     },
];

const UNIDADES = ['un', 'kg', 'm', 'L', 'cx', 'pc', 'rolo', 'm²', 'm³'];

const Label: FC<{ text: string; required?: boolean }> = ({ text, required }) => (
  <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--tx-2)', marginBottom: 5 }}>
    {text} {required && <span style={{ color: '#dc2626' }}>*</span>}
  </label>
);

const Field: FC<{ label: string; required?: boolean; error?: string; children: React.ReactNode; full?: boolean }> = ({ label, required, error, children, full }) => (
  <div style={{ gridColumn: full ? 'span 2' : 'span 1' }}>
    <Label text={label} required={required} />
    {children}
    {error && <p style={{ fontSize: 11, color: '#dc2626', marginTop: 3 }}>{error}</p>}
  </div>
);

const NovaInspecaoView: FC<Props> = ({ onAdd, onNavigate }) => {
  const [step, setStep]   = useState<Step>(1);
  const [saving, setSaving] = useState(false);
  const [done, setDone]   = useState<Inspection | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [tipo, setTipo]   = useState<InspectionType>('obrigatoria');
  const [form, setForm]   = useState({
    material: '', fornecedor: '', quantidade: '', unidade: 'un',
    nf: '', op: '', data: new Date().toISOString().split('T')[0],
    responsavel: '', certificado: '', observacoes: '',
    dimensoes: '', resultado: 'aprovado',
  });

  const set = (k: string, v: string) => {
    setForm(f => ({ ...f, [k]: v }));
    setErrors(e => ({ ...e, [k]: '' }));
  };

  const validateStep1 = () => {
    const e: Record<string, string> = {};
    if (!form.material.trim())   e.material   = 'Campo obrigatório';
    if (!form.fornecedor.trim()) e.fornecedor = 'Campo obrigatório';
    if (!form.quantidade || isNaN(Number(form.quantidade)) || Number(form.quantidade) <= 0) e.quantidade = 'Informe uma quantidade válida';
    if (!form.nf.trim())         e.nf         = 'Campo obrigatório';
    if (!form.data)              e.data       = 'Campo obrigatório';
    if (!form.responsavel.trim()) e.responsavel = 'Campo obrigatório';
    return e;
  };

  const next = () => {
    if (step === 1) {
      const e = validateStep1();
      if (Object.keys(e).length) { setErrors(e); return; }
    }
    setStep(s => (s + 1) as Step);
  };

  const submit = async () => {
    setSaving(true);
    try {
      const created = await inspectionsApi.create({
        material:    form.material,
        fornecedor:  form.fornecedor,
        quantidade:  Number(form.quantidade),
        unidade:     form.unidade,
        nf:          form.nf,
        op:          form.op || undefined,
        data:        form.data,
        responsavel: form.responsavel,
        tipo,
        certificado: form.certificado || undefined,
        observacoes: form.observacoes || undefined,
      } as any);
      onAdd(created);
      setDone(created);
    } finally {
      setSaving(false);
    }
  };

  // ── Success screen ──────────────────────────────────────────────────────────
  if (done) return (
    <div className="page-content" style={{ alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <div style={{ textAlign: 'center', maxWidth: 400 }}>
        <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--green-8)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: 32 }}>✓</div>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--tx-1)', marginBottom: 8 }}>Inspeção Registrada!</h2>
        <p style={{ color: 'var(--tx-2)', fontSize: 13, marginBottom: 6 }}>
          <strong style={{ color: 'var(--green-4)' }}>{done.numero}</strong> criada com sucesso.
        </p>
        <p style={{ color: 'var(--tx-2)', fontSize: 13, marginBottom: 24 }}>Status inicial: <strong>Aguardando</strong></p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button className="btn-primary" onClick={() => { setDone(null); setStep(1); setForm({ material: '', fornecedor: '', quantidade: '', unidade: 'un', nf: '', op: '', data: new Date().toISOString().split('T')[0], responsavel: '', certificado: '', observacoes: '', dimensoes: '', resultado: 'aprovado' }); }}>
            + Nova Inspeção
          </button>
          <button className="btn-secondary" onClick={() => onNavigate('inspecoes')}>Ver Inspeções</button>
        </div>
      </div>
    </div>
  );

  // ── Step indicator ──────────────────────────────────────────────────────────
  const StepBar = () => (
    <div style={{ display: 'flex', alignItems: 'flex-start', marginBottom: 28 }}>
      {STEPS.map((s, i) => {
        const done = step > s.n;
        const active = step === s.n;
        return (
          <div key={s.n} style={{ display: 'flex', alignItems: 'flex-start', flex: i < STEPS.length - 1 ? 1 : 'none' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <div style={{
                width: 38, height: 38, borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: done || active ? 'var(--green-4)' : 'var(--bg-app)',
                border: `2px solid ${done || active ? 'var(--green-4)' : 'var(--border)'}`,
                color: done || active ? '#fff' : 'var(--tx-3)',
                fontWeight: 700, fontSize: 13, transition: 'all 0.2s',
              }}>
                {done
                  ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                  : <s.Icon size={16} />
                }
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: active ? 'var(--green-4)' : done ? 'var(--tx-1)' : 'var(--tx-3)' }}>{s.label}</div>
                <div style={{ fontSize: 10, color: 'var(--tx-3)' }}>{s.sub}</div>
              </div>
            </div>
            {i < STEPS.length - 1 && (
              <div style={{ flex: 1, height: 2, background: done ? 'var(--green-4)' : 'var(--border)', margin: '19px 8px 0', transition: 'background 0.2s' }} />
            )}
          </div>
        );
      })}
    </div>
  );

  const sectionTitle = (text: string) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18, paddingBottom: 12, borderBottom: '1px solid var(--border-sub)' }}>
      <span style={{ width: 4, height: 18, background: 'var(--green-4)', borderRadius: 2, display: 'inline-block' }} />
      <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--tx-1)' }}>{text}</h3>
    </div>
  );

  return (
    <div className="page-content">
      <div style={{ maxWidth: 700, width: '100%', margin: '0 auto' }}>
        <StepBar />

        <div className="card" style={{ padding: 28 }}>

          {/* ── Step 1 ── */}
          {step === 1 && (
            <>
              {sectionTitle('Dados de Entrada do Material')}

              {/* Tipo selector */}
              <div style={{ background: 'var(--bg-app)', borderRadius: 10, padding: '14px 16px', marginBottom: 20, border: '1px solid var(--border)' }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--tx-2)', marginBottom: 10 }}>Tipo de Inspeção</div>
                <div className="form-grid-2" style={{ gap: 8 }}>
                  {(['obrigatoria', 'assegurada'] as InspectionType[]).map(t => (
                    <button key={t} onClick={() => setTipo(t)} style={{
                      padding: '10px 14px', borderRadius: 8, cursor: 'pointer', fontFamily: 'inherit',
                      border: `1.5px solid ${tipo === t ? 'var(--green-4)' : 'var(--border)'}`,
                      background: tipo === t ? 'var(--green-9)' : 'var(--bg-card)',
                      color: tipo === t ? 'var(--green-3)' : 'var(--tx-2)',
                      fontWeight: 600, fontSize: 13, transition: 'all 0.15s',
                      display: 'flex', alignItems: 'center', gap: 8,
                    }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: tipo === t ? 'var(--green-4)' : (t === 'obrigatoria' ? 'var(--green-4)' : '#d97706'), flexShrink: 0 }} />
                      {t === 'obrigatoria' ? 'Inspeção Obrigatória' : 'Inspeção Assegurada'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-grid-2">
                <Field label="Material" required error={errors.material} full>
                  <input placeholder="Ex: Parafuso M8x30 Inox A2" value={form.material} onChange={e => set('material', e.target.value)} style={{ borderColor: errors.material ? '#fca5a5' : undefined }} />
                </Field>
                <Field label="Fornecedor" required error={errors.fornecedor} full>
                  <input placeholder="Ex: Metalúrgica São Paulo Ltda" value={form.fornecedor} onChange={e => set('fornecedor', e.target.value)} style={{ borderColor: errors.fornecedor ? '#fca5a5' : undefined }} />
                </Field>
                <Field label="Quantidade Recebida" required error={errors.quantidade}>
                  <input type="number" min="0.01" step="any" placeholder="0" value={form.quantidade} onChange={e => set('quantidade', e.target.value)} style={{ borderColor: errors.quantidade ? '#fca5a5' : undefined }} />
                </Field>
                <Field label="Unidade">
                  <select value={form.unidade} onChange={e => set('unidade', e.target.value)}>
                    {UNIDADES.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </Field>
                <Field label="Número da NF" required error={errors.nf}>
                  <input placeholder="Ex: NF-12345" value={form.nf} onChange={e => set('nf', e.target.value)} style={{ borderColor: errors.nf ? '#fca5a5' : undefined }} />
                </Field>
                <Field label="Número da OP">
                  <input placeholder="Ex: OP-8801" value={form.op} onChange={e => set('op', e.target.value)} />
                </Field>
                <Field label="Data de Entrada" required error={errors.data}>
                  <input type="date" value={form.data} onChange={e => set('data', e.target.value)} style={{ borderColor: errors.data ? '#fca5a5' : undefined }} />
                </Field>
                <Field label="Responsável" required error={errors.responsavel}>
                  <input placeholder="Nome do inspetor" value={form.responsavel} onChange={e => set('responsavel', e.target.value)} style={{ borderColor: errors.responsavel ? '#fca5a5' : undefined }} />
                </Field>
              </div>
            </>
          )}

          {/* ── Step 2 ── */}
          {step === 2 && (
            <>
              {sectionTitle('Documentos')}
              <div className="form-grid-2">
                <Field label="Certificado de Qualidade" full>
                  <input placeholder="Nº do certificado" value={form.certificado} onChange={e => set('certificado', e.target.value)} />
                </Field>
                <Field label="Observações iniciais" full>
                  <textarea rows={3} placeholder="Informações adicionais sobre o recebimento..." value={form.observacoes} onChange={e => set('observacoes', e.target.value)} style={{ resize: 'vertical' }} />
                </Field>
              </div>
              <div style={{ marginTop: 16, border: '2px dashed var(--border)', borderRadius: 10, padding: 28, textAlign: 'center', color: 'var(--tx-3)', cursor: 'pointer' }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--green-4)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
              >
                <FileUp size={28} style={{ margin: '0 auto 8px', display: 'block', opacity: 0.5 }} />
                <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--tx-2)' }}>Arraste arquivos ou clique para anexar</div>
                <div style={{ fontSize: 11, marginTop: 4 }}>PDF, JPG, PNG até 10 MB</div>
              </div>
            </>
          )}

          {/* ── Step 3 ── */}
          {step === 3 && (
            <>
              {sectionTitle('Inspeção Visual e Dimensional')}
              <div className="form-grid-2">
                <Field label="Dimensões verificadas" full>
                  <input placeholder="Ex: 8mm × 30mm — conforme" value={form.dimensoes} onChange={e => set('dimensoes', e.target.value)} />
                </Field>
                <Field label="Observações da inspeção" full>
                  <textarea rows={4} placeholder="Descreva o resultado da inspeção visual..." value={form.observacoes} onChange={e => set('observacoes', e.target.value)} style={{ resize: 'vertical' }} />
                </Field>
                <Field label="Resultado preliminar" full>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                    {[
                      { v: 'aprovado',     label: 'Aprovado',      bg: '#f0fdf4', border: '#bbf7d0', color: '#15803d' },
                      { v: 'em_andamento', label: 'Em Andamento',  bg: '#eff6ff', border: '#bfdbfe', color: '#1d4ed8' },
                      { v: 'reprovado',    label: 'Reprovado',     bg: '#fef2f2', border: '#fecaca', color: '#b91c1c' },
                    ].map(opt => (
                      <button key={opt.v} onClick={() => set('resultado', opt.v)} style={{
                        padding: '9px', borderRadius: 8, cursor: 'pointer', fontFamily: 'inherit',
                        border: `1.5px solid ${form.resultado === opt.v ? opt.border : 'var(--border)'}`,
                        background: form.resultado === opt.v ? opt.bg : 'var(--bg-card)',
                        color: form.resultado === opt.v ? opt.color : 'var(--tx-2)',
                        fontWeight: 600, fontSize: 12, transition: 'all 0.15s',
                      }}>
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </Field>
              </div>
            </>
          )}

          {/* ── Step 4 ── */}
          {step === 4 && (
            <>
              {sectionTitle('Revisão e Geração do Laudo')}
              <div style={{ background: 'var(--bg-app)', borderRadius: 10, padding: '18px 20px', border: '1px solid var(--border)', marginBottom: 16 }}>
                <div className="form-grid-2" style={{ gap: '10px 20px' }}>
                  {[
                    ['Material',    form.material    || '—'],
                    ['Fornecedor',  form.fornecedor  || '—'],
                    ['NF',          form.nf          || '—'],
                    ['OP',          form.op          || '—'],
                    ['Quantidade',  `${form.quantidade || 0} ${form.unidade}`],
                    ['Tipo',        tipo === 'obrigatoria' ? 'Obrigatória' : 'Assegurada'],
                    ['Data',        form.data ? new Date(form.data).toLocaleDateString('pt-BR') : '—'],
                    ['Responsável', form.responsavel || '—'],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--tx-3)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 2 }}>{k}</div>
                      <div style={{ fontSize: 13, color: 'var(--tx-1)', fontWeight: 500 }}>{v}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ background: 'var(--green-9)', borderRadius: 10, padding: '14px 16px', border: '1px solid var(--green-7)', display: 'flex', alignItems: 'center', gap: 10 }}>
                <FileCheck size={18} color="var(--green-4)" />
                <span style={{ fontSize: 13, color: 'var(--green-3)', fontWeight: 500 }}>O laudo será gerado automaticamente após a confirmação.</span>
              </div>
            </>
          )}

          {/* Navigation */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24, paddingTop: 20, borderTop: '1px solid var(--border-sub)' }}>
            <button className="btn-secondary" onClick={() => step > 1 ? setStep(s => (s - 1) as Step) : onNavigate('dashboard')}>
              ← Voltar
            </button>
            {step < 4
              ? <button className="btn-primary" onClick={next}>Próximo: {STEPS[step].label} →</button>
              : <button className="btn-primary" onClick={submit} disabled={saving} style={{ opacity: saving ? 0.7 : 1 }}>
                  {saving ? <><span className="spinner" style={{ width: 14, height: 14, borderTopColor: '#fff' }} /> Salvando...</> : 'Confirmar e Registrar'}
                </button>
            }
          </div>
        </div>
      </div>
    </div>
  );
};

export default NovaInspecaoView;
