import { useEffect, useMemo, useRef, useState } from 'react'

const APP_NUM = '192'
const SLUG = 'it-cert-plan'
const TITLE = 'IT系資格学習計画'
const KIND = 'ROADMAP'
const KEY = (k) => `LN_${APP_NUM}_${SLUG}_${k}`

function pingMeta() {
  try {
    const k = KEY('meta')
    const cur = JSON.parse(localStorage.getItem(k) || '{}')
    const now = new Date().toISOString()
    const next = {
      app: APP_NUM,
      slug: SLUG,
      title: TITLE,
      kind: KIND,
      firstUsed: cur.firstUsed || now,
      lastUsed: now,
      count: (cur.count || 0) + 1,
    }
    localStorage.setItem(k, JSON.stringify(next))
  } catch {}
}

function useLocalState(name, initial) {
  const k = KEY(name)
  const [v, setV] = useState(() => {
    try {
      const r = localStorage.getItem(k)
      return r ? JSON.parse(r) : initial
    } catch { return initial }
  })
  useEffect(() => {
    try { localStorage.setItem(k, JSON.stringify(v)) } catch {}
  }, [k, v])
  return [v, setV]
}

function exportData() {
  const out = {}
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (k && k.startsWith(`LN_${APP_NUM}_${SLUG}_`)) {
      try { out[k] = JSON.parse(localStorage.getItem(k)) } catch { out[k] = localStorage.getItem(k) }
    }
  }
  const blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `learn-note-${APP_NUM}-${SLUG}.json`
  a.click()
  URL.revokeObjectURL(url)
}

const styles = {
  page: { minHeight: '100vh', background: 'linear-gradient(135deg, #0f0f23 0%, #1a1a3e 50%, #2d1b69 100%)', color: '#fff', fontFamily: '-apple-system, BlinkMacSystemFont, system-ui, sans-serif', padding: '20px 16px 80px' },
  wrap: { maxWidth: 720, margin: '0 auto' },
  h: { fontSize: 24, fontWeight: 800, margin: '8px 0 4px', letterSpacing: 0.5 },
  sub: { fontSize: 12, color: '#c4b5fd', marginBottom: 18 },
  card: { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, padding: 16, marginBottom: 14, backdropFilter: 'blur(8px)' },
  btn: { background: 'linear-gradient(90deg,#7c3aed,#ec4899)', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: 12, fontWeight: 700, cursor: 'pointer', fontSize: 14 },
  btnAlt: { background: 'rgba(255,255,255,0.1)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', padding: '8px 14px', borderRadius: 10, cursor: 'pointer', fontSize: 13 },
  input: { width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: 10, borderRadius: 10, fontSize: 14, fontFamily: 'inherit', boxSizing: 'border-box' },
  ta: { width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.15)', color: '#fff', padding: 10, borderRadius: 10, fontSize: 14, fontFamily: 'inherit', minHeight: 80, resize: 'vertical', boxSizing: 'border-box' },
  row: { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' },
  badge: { display: 'inline-block', padding: '2px 8px', background: 'rgba(124,58,237,0.3)', borderRadius: 6, fontSize: 11, marginRight: 6 },
  small: { fontSize: 11, color: '#a78bfa', marginTop: 4 },
}

const STAGES = [{"name": "全体像", "items": ["分野配分の確認", "出題形式", "学習計画"]}, {"name": "テクノロジ", "items": ["基礎理論", "アルゴリズム", "ネットワーク / DB / セキュリティ"]}, {"name": "マネジメント", "items": ["プロジェクト管理", "サービスマネジメント", "システム監査"]}, {"name": "ストラテジ / 演習", "items": ["経営", "システム企画", "過去問"]}]
function Widget() {
  const [done, setDone] = useLocalState('done', {})
  const total = STAGES.reduce((s,x)=>s+x.items.length,0)
  const ok = Object.values(done).filter(Boolean).length
  return (
    <div>
      <div style={styles.card}>
        <div>進捗 {ok}/{total} ({total?Math.round(ok/total*100):0}%)</div>
        <div style={{height:10, background:'rgba(255,255,255,0.1)', borderRadius:5, marginTop:8, overflow:'hidden'}}>
          <div style={{height:'100%', width: (total?ok/total*100:0)+'%', background:'linear-gradient(90deg,#7c3aed,#ec4899)'}} />
        </div>
      </div>
      {STAGES.map((s,i)=>(
        <div key={i} style={styles.card}>
          <div style={{fontSize:14, fontWeight:700, marginBottom:8}}>STAGE {i+1}: {s.name}</div>
          {s.items.map((it,j)=>{
            const k = `${i}-${j}`
            return (
              <label key={k} style={{display:'flex',gap:8,alignItems:'center', padding:'4px 0', cursor:'pointer'}}>
                <input type="checkbox" checked={!!done[k]} onChange={()=>setDone(d=>({...d, [k]: !d[k]}))} />
                <span style={{textDecoration: done[k]?'line-through':'none', opacity: done[k]?0.5:1}}>{it}</span>
              </label>
            )
          })}
        </div>
      ))}
    </div>
  )
}

function App() {
  useEffect(() => { pingMeta() }, [])
  return (
    <div style={styles.page}>
      <div style={styles.wrap}>
        <div style={{...styles.row, justifyContent: 'space-between'}}>
          <span style={styles.badge}>app192</span>
          <span style={styles.badge}>{KIND}</span>
        </div>
        <h1 style={styles.h}>{TITLE}</h1>
        <div style={styles.sub}>学習Note 200本｜APIゼロ・永久動作｜happyhappy</div>
        <Widget />
        <div style={{...styles.card, marginTop: 24}}>
          <div style={{fontSize: 13, marginBottom: 8}}>📤 データをエクスポート（app000で集計に使えます）</div>
          <button style={styles.btnAlt} onClick={exportData}>JSONダウンロード</button>
        </div>
        <div style={styles.small}>このアプリのデータは端末内（localStorage）にのみ保存されます。</div>
      </div>
    </div>
  )
}

export default App
