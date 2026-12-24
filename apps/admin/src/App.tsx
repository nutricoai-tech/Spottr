import React, { useEffect, useState } from 'react';
import { Activity, Database, Dumbbell, ShieldAlert, Sliders, Upload, Users } from 'lucide-react';

type Section = 'overview' | 'exercises' | 'foods' | 'safety' | 'config';

const cardStyle: React.CSSProperties = {
  background: '#12161C',
  border: '1px solid #26303F',
  borderRadius: 14,
  padding: 18,
};

const inputStyle: React.CSSProperties = {
  background: '#181E27',
  color: '#F4F7FA',
  border: '1px solid #26303F',
  borderRadius: 10,
  padding: '8px 10px',
  fontSize: 13,
  width: '100%',
  boxSizing: 'border-box',
};

const btnLime: React.CSSProperties = {
  background: '#C8FF00',
  color: '#090B0E',
  border: 'none',
  borderRadius: 10,
  padding: '9px 14px',
  fontWeight: 800,
  fontSize: 13,
  cursor: 'pointer',
};

export const App: React.FC = () => {
  const [section, setSection] = useState<Section>('overview');
  const [token, setToken] = useState<string>('');
  const [overview, setOverview] = useState<any>(null);
  const [exercises, setExercises] = useState<any[]>([]);
  const [foods, setFoods] = useState<any[]>([]);
  const [toast, setToast] = useState('');

  // New exercise form
  const [exNameEn, setExNameEn] = useState('');
  const [exNameAr, setExNameAr] = useState('');
  const [exMuscle, setExMuscle] = useState('chest');
  const [exEquip, setExEquip] = useState('dumbbells');

  // New food form
  const [foodNameEn, setFoodNameEn] = useState('');
  const [foodNameAr, setFoodNameAr] = useState('');
  const [foodKcal, setFoodKcal] = useState(185);
  const [foodProtein, setFoodProtein] = useState(24);
  const [foodBarcode, setFoodBarcode] = useState('');

  const api = async (path: string, opts: RequestInit = {}, authToken = token) => {
    const res = await fetch(path, {
      ...opts,
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'API error');
    return data;
  };

  const loadData = async (tok: string) => {
    const [ov, ex, fd] = await Promise.all([
      api('/v1/admin/overview', {}, tok),
      api('/v1/exercises', {}, tok),
      api('/v1/foods/search?q=', {}, tok),
    ]);
    setOverview(ov);
    setExercises(ex.exercises || []);
    setFoods(fd.foods || []);
  };

  useEffect(() => {
    api('/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@athleos.ae', password: 'AdminAthleOS123!' }),
    })
      .then((res) => {
        setToken(res.token);
        return loadData(res.token);
      })
      .catch((e) => setToast(e.message));
  }, []);

  const addExercise = async () => {
    if (!exNameEn || !exNameAr) return;
    await api('/v1/admin/exercises', {
      method: 'POST',
      body: JSON.stringify({
        nameEn: exNameEn,
        nameAr: exNameAr,
        primaryMuscle: exMuscle,
        equipment: exEquip,
        cuesEn: ['Control eccentric tempo', 'Full range of motion'],
        cuesAr: ['تحكم في النزول', 'مدى حركي كامل'],
      }),
    });
    setExNameEn('');
    setExNameAr('');
    setToast('Exercise published to bilingual library & audit-logged.');
    await loadData(token);
  };

  const addFood = async () => {
    if (!foodNameEn || !foodNameAr) return;
    await api('/v1/admin/foods', {
      method: 'POST',
      body: JSON.stringify({
        nameEn: foodNameEn,
        nameAr: foodNameAr,
        kcalPer100g: Number(foodKcal),
        proteinPer100g: Number(foodProtein),
        carbsPer100g: 12,
        fatPer100g: 5,
        fiberPer100g: null,
        halal: true,
        barcode: foodBarcode || undefined,
      }),
    });
    setFoodNameEn('');
    setFoodNameAr('');
    setFoodBarcode('');
    setToast('Regional food item added & audit-logged.');
    await loadData(token);
  };

  const toggleFlag = async (key: string) => {
    if (!overview?.config) return;
    const nextFlags = { ...overview.config.featureFlags, [key]: !overview.config.featureFlags[key] };
    await api('/v1/admin/config', { method: 'PATCH', body: JSON.stringify({ featureFlags: nextFlags }) });
    setToast(`Feature flag "${key}" updated.`);
    await loadData(token);
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{ background: '#0D1015', borderRight: '1px solid #26303F', padding: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
          <div style={{ width: 34, height: 34, borderRadius: 10, background: '#C8FF00', color: '#090B0E', display: 'grid', placeItems: 'center', fontWeight: 900 }}>
            A
          </div>
          <div>
            <div style={{ fontWeight: 900, fontSize: 16 }}>AthleOS Admin</div>
            <div style={{ fontSize: 11, color: '#68778C' }}>Operations Console</div>
          </div>
        </div>

        {(
          [
            { id: 'overview', label: 'Overview & Telemetry', Icon: Activity },
            { id: 'exercises', label: 'Exercise CMS', Icon: Dumbbell },
            { id: 'foods', label: 'GCC Food DB', Icon: Database },
            { id: 'safety', label: 'Safety & Audits', Icon: ShieldAlert },
            { id: 'config', label: 'Pricing & Flags', Icon: Sliders },
          ] as const
        ).map(({ id, label, Icon }) => (
          <button
            key={id}
            onClick={() => setSection(id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 12px',
              borderRadius: 10,
              border: 'none',
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: 13,
              background: section === id ? 'rgba(200,255,0,0.14)' : 'transparent',
              color: section === id ? '#C8FF00' : '#9AA8BC',
              textAlign: 'left',
            }}
          >
            <Icon size={16} /> {label}
          </button>
        ))}

        <div style={{ marginTop: 'auto', fontSize: 11, color: '#68778C', borderTop: '1px solid #26303F', paddingTop: 12 }}>
          100% AI Platform · Zero Human Trainers · AWS me-central-1
        </div>
      </aside>

      {/* Main Workspace */}
      <main style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 20 }}>
        {toast && (
          <div style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid #10B981', color: '#10B981', padding: 12, borderRadius: 10, fontSize: 13 }}>
            {toast}
          </div>
        )}

        {section === 'overview' && overview && (
          <>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 900 }}>Platform Overview & AI Coach Telemetry</h1>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
              <div style={cardStyle}>
                <div style={{ fontSize: 12, color: '#9AA8BC' }}><Users size={13} /> Athletes</div>
                <div style={{ fontSize: 28, fontWeight: 900, color: '#C8FF00', marginTop: 6 }}>{overview.counts.athletes}</div>
              </div>
              <div style={cardStyle}>
                <div style={{ fontSize: 12, color: '#9AA8BC' }}>Bilingual Exercises</div>
                <div style={{ fontSize: 28, fontWeight: 900, color: '#00B4FF', marginTop: 6 }}>{overview.counts.exercises}</div>
              </div>
              <div style={cardStyle}>
                <div style={{ fontSize: 12, color: '#9AA8BC' }}>GCC & Regional Foods</div>
                <div style={{ fontSize: 28, fontWeight: 900, color: '#10B981', marginTop: 6 }}>{overview.counts.foods}</div>
              </div>
              <div style={cardStyle}>
                <div style={{ fontSize: 12, color: '#9AA8BC' }}>Safety Guardrail Hits</div>
                <div style={{ fontSize: 28, fontWeight: 900, color: '#FF5A5F', marginTop: 6 }}>{overview.counts.safetyEscalations}</div>
              </div>
            </div>

            <div style={cardStyle}>
              <h3 style={{ margin: '0 0 12px' }}>AI Routing & Action Approval Telemetry</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, fontSize: 13 }}>
                <div>Total Coach Requests: <strong>{overview.aiTelemetry.totalRequests}</strong></div>
                <div>Avg Latency: <strong>{overview.aiTelemetry.avgLatencyMs} ms</strong></div>
                <div>Action Approval Rate: <strong style={{ color: '#C8FF00' }}>{overview.aiTelemetry.approvalRatePct}%</strong></div>
                <div>Model Routing: <strong>Fast + Reasoning Hybrid</strong></div>
              </div>
            </div>
          </>
        )}

        {section === 'exercises' && (
          <>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 900 }}>Bilingual Exercise Library CMS</h1>
            <div style={{ ...cardStyle, display: 'grid', gridTemplateColumns: '1fr 1fr 140px 140px auto', gap: 10, alignItems: 'center' }}>
              <input style={inputStyle} placeholder="English Name" value={exNameEn} onChange={(e) => setExNameEn(e.target.value)} />
              <input style={inputStyle} placeholder="الاسم بالعربية" value={exNameAr} onChange={(e) => setExNameAr(e.target.value)} />
              <input style={inputStyle} placeholder="Muscle" value={exMuscle} onChange={(e) => setExMuscle(e.target.value)} />
              <input style={inputStyle} placeholder="Equipment" value={exEquip} onChange={(e) => setExEquip(e.target.value)} />
              <button style={btnLime} onClick={addExercise}>+ Publish</button>
            </div>

            <div style={cardStyle}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ textAlign: 'left', color: '#9AA8BC', borderBottom: '1px solid #26303F' }}>
                    <th style={{ padding: 8 }}>English</th>
                    <th style={{ padding: 8 }}>Arabic</th>
                    <th style={{ padding: 8 }}>Primary Muscle</th>
                    <th style={{ padding: 8 }}>Equipment</th>
                    <th style={{ padding: 8 }}>Increment</th>
                  </tr>
                </thead>
                <tbody>
                  {exercises.map((ex) => (
                    <tr key={ex.id} style={{ borderBottom: '1px solid #181E27' }}>
                      <td style={{ padding: 8, fontWeight: 700 }}>{ex.nameEn}</td>
                      <td style={{ padding: 8 }}>{ex.nameAr}</td>
                      <td style={{ padding: 8 }}>{ex.primaryMuscle}</td>
                      <td style={{ padding: 8 }}>{ex.equipment}</td>
                      <td style={{ padding: 8 }}>{ex.incrementKg} kg</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {section === 'foods' && (
          <>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 900 }}>GCC & Regional Food Database</h1>
            <div style={{ ...cardStyle, display: 'grid', gridTemplateColumns: '1fr 1fr 90px 90px 140px auto', gap: 10 }}>
              <input style={inputStyle} placeholder="Food Name (EN)" value={foodNameEn} onChange={(e) => setFoodNameEn(e.target.value)} />
              <input style={inputStyle} placeholder="اسم الطعام (AR)" value={foodNameAr} onChange={(e) => setFoodNameAr(e.target.value)} />
              <input style={inputStyle} type="number" placeholder="kcal" value={foodKcal} onChange={(e) => setFoodKcal(Number(e.target.value))} />
              <input style={inputStyle} type="number" placeholder="Pro g" value={foodProtein} onChange={(e) => setFoodProtein(Number(e.target.value))} />
              <input style={inputStyle} placeholder="Barcode (opt)" value={foodBarcode} onChange={(e) => setFoodBarcode(e.target.value)} />
              <button style={btnLime} onClick={addFood}><Upload size={13} /> Add Food</button>
            </div>
            <div style={cardStyle}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ textAlign: 'left', color: '#9AA8BC', borderBottom: '1px solid #26303F' }}>
                    <th style={{ padding: 8 }}>English</th>
                    <th style={{ padding: 8 }}>Arabic</th>
                    <th style={{ padding: 8 }}>kcal/100g</th>
                    <th style={{ padding: 8 }}>Protein</th>
                    <th style={{ padding: 8 }}>Fiber</th>
                    <th style={{ padding: 8 }}>Dietary</th>
                    <th style={{ padding: 8 }}>Barcode</th>
                  </tr>
                </thead>
                <tbody>
                  {foods.map((f) => (
                    <tr key={f.id} style={{ borderBottom: '1px solid #181E27' }}>
                      <td style={{ padding: 8, fontWeight: 700 }}>{f.nameEn}</td>
                      <td style={{ padding: 8 }}>{f.nameAr}</td>
                      <td style={{ padding: 8 }}>{f.kcalPer100g}</td>
                      <td style={{ padding: 8 }}>{f.proteinPer100g}g</td>
                      <td style={{ padding: 8 }}>{f.fiberPer100g === null ? '— (missing)' : `${f.fiberPer100g}g`}</td>
                      <td style={{ padding: 8, color: f.halal ? '#10B981' : '#FF5A5F' }}>{f.halal ? 'Standard' : 'Pork/Other'}</td>
                      <td style={{ padding: 8, color: '#9AA8BC' }}>{f.barcode || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {section === 'safety' && overview && (
          <>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 900 }}>Safety Escalations & Audit Log</h1>
            <div style={cardStyle}>
              <h3 style={{ margin: '0 0 10px', color: '#FF5A5F' }}>Pre-LLM Safety Guardrail Escalations</h3>
              {overview.recentEscalations.map((e: any) => (
                <div key={e.id} style={{ padding: 10, background: '#181E27', borderRadius: 10, marginBottom: 8, fontSize: 13 }}>
                  <strong style={{ color: '#FF5A5F' }}>[{e.severity.toUpperCase()} · {e.category}]</strong> {e.message}
                  <div style={{ fontSize: 11, color: '#9AA8BC', marginTop: 4 }}>{e.createdAt}</div>
                </div>
              ))}
            </div>
            <div style={cardStyle}>
              <h3 style={{ margin: '0 0 10px' }}>Immutable Admin & Plan-Change Audit Logs</h3>
              {overview.recentAudits.map((a: any) => (
                <div key={a.id} style={{ padding: 8, borderBottom: '1px solid #181E27', fontSize: 12, display: 'flex', justifyContent: 'space-between' }}>
                  <span><strong>{a.action}</strong> ({a.entityType} · {a.entityId})</span>
                  <span style={{ color: '#68778C' }}>{a.createdAt}</span>
                </div>
              ))}
            </div>
          </>
        )}

        {section === 'config' && overview?.config && (
          <>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 900 }}>Subscriptions, Creator Codes & Feature Flags</h1>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div style={cardStyle}>
                <h3 style={{ margin: '0 0 10px' }}>GCC Pricing & Creator Promo Codes</h3>
                <div style={{ fontSize: 14, marginBottom: 12 }}>
                  Pro Monthly: <strong style={{ color: '#C8FF00' }}>AED {overview.config.proMonthlyAed}</strong> · Pro Annual:{' '}
                  <strong style={{ color: '#00B4FF' }}>AED {overview.config.proAnnualAed}</strong>
                </div>
                {overview.config.promoCodes.map((p: any) => (
                  <div key={p.code} style={{ padding: 8, background: '#181E27', borderRadius: 8, marginBottom: 6, fontSize: 13 }}>
                    <strong>{p.code}</strong> — {p.discountPct}% off ({p.creator})
                  </div>
                ))}
              </div>
              <div style={cardStyle}>
                <h3 style={{ margin: '0 0 10px' }}>Live Feature Flags</h3>
                {Object.entries(overview.config.featureFlags).map(([key, val]) => (
                  <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #181E27' }}>
                    <span style={{ fontSize: 13 }}>{key}</span>
                    <button
                      onClick={() => toggleFlag(key)}
                      style={{
                        ...btnLime,
                        padding: '5px 12px',
                        background: val ? '#C8FF00' : '#26303F',
                        color: val ? '#090B0E' : '#9AA8BC',
                      }}
                    >
                      {val ? 'ENABLED' : 'DISABLED'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};
