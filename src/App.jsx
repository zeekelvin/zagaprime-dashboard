import { useState, useEffect, useCallback } from 'react'
import { supabase } from './supabase'
import { BRANDS, STATUS, INIT_PROJECTS, INIT_SUBS, INIT_TOOLS } from './data'

const today = () => new Date().toISOString().split('T')[0]

const statusCls = (s) => ({
  active: 'badge-active',
  'in-progress': 'badge-inprogress',
  blocked: 'badge-blocked',
  paused: 'badge-paused',
}[s] || 'badge-paused')

/* ─── Modal field definitions ─── */
const FIELDS = {
  projects: [
    { key: 'name',        label: 'Project Name',         type: 'text',     req: true },
    { key: 'url',         label: 'URL',                   type: 'text' },
    { key: 'brand',       label: 'Brand',                 type: 'select',   opts: Object.keys(BRANDS) },
    { key: 'type',        label: 'Type',                  type: 'select',   opts: ['webapp','workflow','brand','service','other'] },
    { key: 'status',      label: 'Status',                type: 'select',   opts: Object.keys(STATUS) },
    { key: 'description', label: 'Description / Notes',   type: 'textarea' },
  ],
  subscriptions: [
    { key: 'name',     label: 'Service Name',  type: 'text',   req: true },
    { key: 'url',      label: 'URL',           type: 'text' },
    { key: 'login',    label: 'Login / Email', type: 'text' },
    { key: 'cost',     label: 'Cost ($)',       type: 'number' },
    { key: 'period',   label: 'Period',         type: 'select', opts: ['monthly','yearly'] },
    { key: 'category', label: 'Category',       type: 'select', opts: ['paid','trial'] },
    { key: 'notes',    label: 'Notes',          type: 'text' },
  ],
  tools: [
    { key: 'name',     label: 'Tool Name',  type: 'text',     req: true },
    { key: 'url',      label: 'URL',        type: 'text' },
    { key: 'category', label: 'Category',   type: 'text' },
    { key: 'notes',    label: 'Notes',      type: 'textarea' },
  ],
  sessions: [
    { key: 'title',   label: 'Session Title',                   type: 'text',     req: true },
    { key: 'summary', label: 'What was built / discussed',       type: 'textarea' },
    { key: 'tags',    label: 'Tags  (comma-separated)',          type: 'text' },
  ],
}

const MODAL_TITLES = {
  projects:      '+ New Project',
  subscriptions: '+ Add Subscription',
  tools:         '+ Add Tool',
  sessions:      '+ Log Claude Session',
}

/* ─────────────────────────── App ─────────────────────────── */
export default function App() {
  const [tab,      setTab]      = useState('overview')
  const [projects, setProjects] = useState([])
  const [subs,     setSubs]     = useState([])
  const [tools,    setTools]    = useState([])
  const [sessions, setSessions] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [syncing,  setSyncing]  = useState(false)
  const [modal,    setModal]    = useState(null)   // table name string
  const [form,     setForm]     = useState({})
  const [fBrand,   setFBrand]   = useState('all')
  const [fStatus,  setFStatus]  = useState('all')
  const [expanded, setExpanded] = useState(null)
  const [conDel,   setConDel]   = useState(null)   // "table-id"
  const [toast,    setToast]    = useState(null)
  const [dark,     setDark]     = useState(() => localStorage.getItem('zp-dark') !== 'false')

  /* Theme */
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
    localStorage.setItem('zp-dark', dark)
  }, [dark])

  /* Toast helper */
  const showToast = (msg, ms = 2600) => {
    setToast(msg)
    setTimeout(() => setToast(null), ms)
  }

  /* ── Load & seed ── */
  const loadAll = useCallback(async () => {
    setSyncing(true)
    const [rP, rS, rT, rSe] = await Promise.all([
      supabase.from('projects').select('*').order('id'),
      supabase.from('subscriptions').select('*').order('id'),
      supabase.from('tools').select('*').order('id'),
      supabase.from('sessions').select('*').order('created_at', { ascending: false }),
    ])

    /* Seed once if tables are empty */
    if (!rP.error && rP.data?.length === 0) {
      await supabase.from('projects').insert(INIT_PROJECTS)
      await supabase.from('subscriptions').insert(INIT_SUBS)
      await supabase.from('tools').insert(INIT_TOOLS)
      const [p2, s2, t2] = await Promise.all([
        supabase.from('projects').select('*').order('id'),
        supabase.from('subscriptions').select('*').order('id'),
        supabase.from('tools').select('*').order('id'),
      ])
      setProjects(p2.data || [])
      setSubs(s2.data || [])
      setTools(t2.data || [])
    } else {
      if (!rP.error)  setProjects(rP.data  || [])
      if (!rS.error)  setSubs(rS.data      || [])
      if (!rT.error)  setTools(rT.data     || [])
    }
    if (!rSe.error) setSessions(rSe.data || [])
    setSyncing(false)
    setLoading(false)
  }, [])

  useEffect(() => { loadAll() }, [loadAll])

  /* ── Real-time subscriptions ── */
  useEffect(() => {
    const refresh = (table, setter, order = 'id') => {
      supabase.from(table).select('*').order(order, table === 'sessions' ? { ascending: false } : undefined)
        .then(({ data }) => { if (data) setter(data) })
    }

    const ch = supabase.channel('zp-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' },      () => refresh('projects',      setProjects))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'subscriptions' }, () => refresh('subscriptions',  setSubs))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tools' },         () => refresh('tools',         setTools))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sessions' },      () => refresh('sessions',      setSessions, 'created_at'))
      .subscribe()

    return () => supabase.removeChannel(ch)
  }, [])

  /* ── CRUD ── */
  const openModal = (type) => { setModal(type); setForm({}) }
  const closeModal = ()   => { setModal(null);  setForm({}) }

  const addItem = async () => {
    const reqKey = modal === 'sessions' ? 'title' : 'name'
    if (!form[reqKey]?.trim()) { showToast('Please fill in the required field.'); return }

    let payload = { ...form }

    if (modal === 'projects') {
      payload.last_updated = today()
      payload.status = payload.status || 'active'
      payload.type   = payload.type   || 'webapp'
    }
    if (modal === 'subscriptions') {
      payload.cost     = Number(payload.cost) || 0
      payload.period   = payload.period   || 'monthly'
      payload.category = payload.category || 'paid'
    }
    if (modal === 'sessions') {
      payload.session_date = today()
      payload.tags = payload.tags
        ? payload.tags.split(',').map(t => t.trim()).filter(Boolean)
        : []
    }

    const { error } = await supabase.from(modal).insert(payload)
    if (error) { showToast('Error: ' + error.message); return }
    showToast('Saved ✓')
    closeModal()
  }

  const deleteItem = async (table, id) => {
    const { error } = await supabase.from(table).delete().eq('id', id)
    if (!error) showToast('Deleted')
    setConDel(null)
  }

  const setProjectStatus = async (id, status) => {
    await supabase.from('projects').update({ status, last_updated: today() }).eq('id', id)
  }

  /* ── Computed ── */
  const monthlyEst = subs
    .filter(s => s.category === 'paid')
    .reduce((sum, s) => sum + (s.period === 'yearly' ? (s.cost || 0) / 12 : (s.cost || 0)), 0)

  const filtered = projects.filter(p =>
    (fBrand === 'all' || p.brand === fBrand) &&
    (fStatus === 'all' || p.status === fStatus)
  )

  const toolCats = [...new Set(tools.map(t => t.category).filter(Boolean))]

  /* ─────── Subcomponents ─────── */

  const Badge = ({ status }) => (
    <span className={`badge ${statusCls(status)}`}>
      {STATUS[status]?.label || status}
    </span>
  )

  const DelBtn = ({ table, id }) => conDel === `${table}-${id}` ? (
    <div className="del-confirm">
      <button className="btn btn-xs btn-danger" onClick={() => deleteItem(table, id)}>Confirm</button>
      <button className="btn btn-xs btn-ghost"  onClick={() => setConDel(null)}>No</button>
    </div>
  ) : (
    <button className="btn btn-ghost btn-icon btn-sm"
      title="Delete"
      onClick={() => setConDel(`${table}-${id}`)}>✕</button>
  )

  const StatCard = ({ label, value, sub, accent }) => (
    <div className={`stat-card ${accent || ''}`}>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  )

  /* ─────── Tab: Overview ─────── */
  const Overview = () => (
    <div>
      <div className="stats-grid">
        <StatCard label="Projects"    value={projects.length} sub={`${projects.filter(p=>p.status==='active').length} active`} accent="al" />
        <StatCard label="Blocked"     value={projects.filter(p=>p.status==='blocked').length} sub="need attention" accent="dr" />
        <StatCard label="In Progress" value={projects.filter(p=>p.status==='in-progress').length} sub="active builds" accent="aw" />
        <StatCard label="Monthly"     value={`$${Math.round(monthlyEst)}`} sub="paid subs est." />
        <StatCard label="Annual"      value={`$${Math.round(monthlyEst*12)}`} sub="annualized" />
        <StatCard label="Subs"        value={subs.filter(s=>s.category==='paid').length} sub="paid services" />
        <StatCard label="Tools"       value={tools.length} sub="integrated" />
        <StatCard label="Sessions"    value={sessions.length} sub="logged" accent="gs" />
      </div>

      <div className="section-title">Brands & Ventures</div>
      <div className="brand-grid">
        {[
          { name: 'ZagaPrime AI Hub', desc: 'AI tools & automation' },
          { name: 'Apex Builders',    desc: 'PPC / Google Ads' },
          { name: 'Zaga Vibez',       desc: 'Events & nightlife' },
          { name: 'StyleByZaga',      desc: 'Luxury fashion' },
          { name: 'Tinash',           desc: 'Homecare & consulting' },
          { name: 'MMD',              desc: 'Tech & IT management' },
          { name: 'Client',           desc: 'Client projects' },
        ].map(b => {
          const cnt = projects.filter(p => p.brand === b.name).length
          return (
            <div key={b.name} className="brand-card"
              style={{ borderLeftColor: BRANDS[b.name] || '#888' }}
              onClick={() => { setFBrand(b.name); setTab('projects') }}>
              <div className="brand-card-name" style={{ color: BRANDS[b.name] }}>{b.name}</div>
              <div className="brand-card-desc">{b.desc}</div>
              <div className="brand-card-count">{cnt} project{cnt !== 1 ? 's' : ''} →</div>
            </div>
          )
        })}
      </div>

      <div className="section-title">Recent Sessions</div>
      {sessions.slice(0, 5).map(s => (
        <div key={s.id} className="session-card">
          <div className="session-header">
            <div className="session-title">{s.title}</div>
            <span className="session-date">{s.session_date}</span>
          </div>
          {s.summary && <div className="session-summary">{s.summary}</div>}
          {s.tags?.length > 0 && (
            <div className="tags">{s.tags.map(t => <span key={t} className="tag">{t}</span>)}</div>
          )}
        </div>
      ))}
      <button className="btn btn-primary" style={{ marginTop: 8 }} onClick={() => openModal('sessions')}>
        + Log New Session
      </button>
    </div>
  )

  /* ─────── Tab: Projects ─────── */
  const Projects = () => (
    <div>
      <div className="filters">
        <select value={fBrand} onChange={e => setFBrand(e.target.value)}>
          <option value="all">All Brands</option>
          {[...new Set(projects.map(p => p.brand).filter(Boolean))].map(b =>
            <option key={b} value={b}>{b}</option>
          )}
        </select>
        <select value={fStatus} onChange={e => setFStatus(e.target.value)}>
          <option value="all">All Status</option>
          {Object.entries(STATUS).map(([k, v]) =>
            <option key={k} value={k}>{v.label}</option>
          )}
        </select>
        {(fBrand !== 'all' || fStatus !== 'all') && (
          <button className="btn btn-sm btn-ghost" onClick={() => { setFBrand('all'); setFStatus('all') }}>Clear ✕</button>
        )}
        <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--text-3)' }}>
          {filtered.length} of {projects.length}
        </span>
      </div>

      {filtered.length === 0 && <div className="empty">No projects match the current filters.</div>}

      {filtered.map(p => {
        const bc   = BRANDS[p.brand] || '#666'
        const isEx = expanded === p.id
        return (
          <div key={p.id} className="project-card" style={{ borderLeftColor: bc }}>
            <div className="project-header">
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="project-meta">
                  <span style={{ color: bc, fontWeight: 600 }}>{p.brand}</span>
                  {p.type && <><span>·</span><span>{p.type}</span></>}
                  {p.last_updated && <><span>·</span><span>{p.last_updated}</span></>}
                </div>
                <div className="project-title">
                  {p.name}
                  <Badge status={p.status} />
                </div>
                <div className="project-desc">
                  {isEx ? p.description : `${(p.description || '').slice(0, 130)}${(p.description || '').length > 130 ? '…' : ''}`}
                </div>
              </div>
              <div className="project-actions">
                {p.url && (
                  <a href={p.url} target="_blank" rel="noopener noreferrer" className="btn btn-sm">
                    Open ↗
                  </a>
                )}
                <button className="btn btn-sm btn-ghost" onClick={() => setExpanded(isEx ? null : p.id)}>
                  {isEx ? 'Less ↑' : 'More ↓'}
                </button>
                <DelBtn table="projects" id={p.id} />
              </div>
            </div>

            {isEx && (
              <div className="project-expand">
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
                  <span className="section-title" style={{ margin: 0 }}>Status:</span>
                  {Object.entries(STATUS).map(([k, v]) => (
                    <button key={k}
                      className={`btn btn-xs ${p.status === k ? 'btn-primary' : 'btn-ghost'}`}
                      onClick={() => setProjectStatus(p.id, k)}>
                      {v.label}
                    </button>
                  ))}
                  <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--text-3)' }}>id: {p.id}</span>
                </div>
                {p.url && <div className="mono">{p.url}</div>}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )

  /* ─────── Tab: Subscriptions ─────── */
  const Subscriptions = () => {
    const paid   = subs.filter(s => s.category === 'paid')
    const trials = subs.filter(s => s.category === 'trial')
    const paidMo = paid.reduce((sum, s) => sum + (s.period === 'yearly' ? (s.cost||0)/12 : (s.cost||0)), 0)

    const SubTable = ({ items }) => (
      <div className="card">
        <table className="tbl">
          <thead>
            <tr>
              <th>Service</th>
              <th>Login</th>
              <th>Cost</th>
              <th>Period</th>
              <th>Est./mo</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map(s => (
              <tr key={s.id}>
                <td>
                  <div style={{ fontWeight: 500 }}>
                    {s.url
                      ? <a href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a>
                      : s.name}
                  </div>
                  {s.notes && <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{s.notes}</div>}
                </td>
                <td><span className="mono">{s.login || '—'}</span></td>
                <td style={{ fontWeight: 500 }}>{s.cost ? `$${s.cost}` : '—'}</td>
                <td style={{ color: 'var(--text-2)' }}>{s.period}</td>
                <td style={{ color: 'var(--text-2)' }}>
                  {s.cost
                    ? (s.period === 'yearly' ? `$${Math.round(s.cost / 12)}` : `$${s.cost}`)
                    : '—'}
                </td>
                <td><DelBtn table="subscriptions" id={s.id} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )

    return (
      <div>
        <div className="sub-stats">
          <StatCard label="Monthly (est.)"  value={`$${paidMo.toFixed(0)}`} sub="paid subs" accent="al" />
          <StatCard label="Annual (est.)"   value={`$${Math.round(paidMo*12)}`} sub="annualized" />
          <StatCard label="Paid services"   value={paid.length} />
          <StatCard label="Trials"          value={trials.length} accent="aw" />
        </div>

        {paid.length > 0 && (
          <>
            <div className="section-title">Paid Subscriptions</div>
            <SubTable items={paid} />
          </>
        )}

        {trials.length > 0 && (
          <>
            <div className="section-title" style={{ marginTop: 8 }}>Trial / Free Tier</div>
            <SubTable items={trials} />
          </>
        )}
      </div>
    )
  }

  /* ─────── Tab: Tools ─────── */
  const Tools = () => (
    <div>
      {toolCats.map(cat => (
        <div key={cat} style={{ marginBottom: 22 }}>
          <div className="section-title">{cat}</div>
          <div className="tool-grid">
            {tools.filter(t => t.category === cat).map(t => (
              <div key={t.id} className="tool-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div className="tool-name">
                    {t.url
                      ? <a href={t.url} target="_blank" rel="noopener noreferrer">{t.name}</a>
                      : t.name}
                  </div>
                  <DelBtn table="tools" id={t.id} />
                </div>
                {t.notes && <div className="tool-notes">{t.notes}</div>}
                {t.url && <div className="tool-url">{t.url.replace('https://', '')}</div>}
              </div>
            ))}
          </div>
        </div>
      ))}
      {tools.length === 0 && <div className="empty">No tools added yet.</div>}
    </div>
  )

  /* ─────── Tab: Sessions ─────── */
  const Sessions = () => (
    <div>
      {sessions.length === 0 && (
        <div className="empty">
          No sessions logged yet.<br />
          <span style={{ fontSize: 12, marginTop: 6, display: 'block' }}>
            After each Claude chat, hit "+ Log Session" to keep a running record of every project and build.
          </span>
        </div>
      )}
      {sessions.map(s => (
        <div key={s.id} className="session-card">
          <div className="session-header">
            <div className="session-title">{s.title}</div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span className="session-date">{s.session_date}</span>
              <DelBtn table="sessions" id={s.id} />
            </div>
          </div>
          {s.summary && <div className="session-summary">{s.summary}</div>}
          {s.tags?.length > 0 && (
            <div className="tags">{s.tags.map(t => <span key={t} className="tag">{t}</span>)}</div>
          )}
        </div>
      ))}
    </div>
  )

  /* ─────── Modal ─────── */
  const Modal = () => (
    <div className="modal-ov" onClick={e => { if (e.target === e.currentTarget) closeModal() }}>
      <div className="modal-box">
        <div className="modal-header">
          <div className="modal-title">{MODAL_TITLES[modal]}</div>
          <button className="btn btn-ghost btn-icon" onClick={closeModal}>✕</button>
        </div>

        {(FIELDS[modal] || []).map(f => (
          <div className="form-group" key={f.key}>
            <label className="form-label">{f.label}{f.req ? ' *' : ''}</label>
            {f.type === 'textarea' ? (
              <textarea
                value={form[f.key] || ''}
                onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                placeholder={f.placeholder || ''}
              />
            ) : f.type === 'select' ? (
              <select
                value={form[f.key] || ''}
                onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}>
                <option value="">Select…</option>
                {(f.opts || []).map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            ) : (
              <input
                type={f.type}
                value={form[f.key] || ''}
                onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
              />
            )}
          </div>
        ))}

        <div className="modal-foot">
          <button className="btn" onClick={closeModal}>Cancel</button>
          <button className="btn btn-primary" onClick={addItem}>Save</button>
        </div>
      </div>
    </div>
  )

  /* ─────── Sidebar nav ─────── */
  const NAV = [
    { id: 'overview',       icon: '⊞', label: 'Overview' },
    { id: 'projects',       icon: '◈', label: 'Projects',      count: projects.length },
    { id: 'subscriptions',  icon: '⊡', label: 'Subscriptions', count: subs.length },
    { id: 'tools',          icon: '⊕', label: 'Tools & Apps',  count: tools.length },
    { id: 'sessions',       icon: '◎', label: 'Session Log',   count: sessions.length },
  ]

  const PAGE_TITLE = {
    overview:      'Overview',
    projects:      'Projects',
    subscriptions: 'Subscriptions',
    tools:         'Tools & Apps',
    sessions:      'Session Log',
  }

  /* ─────── Loading ─────── */
  if (loading) return (
    <div className="loading" data-theme={dark ? 'dark' : 'light'}>
      <div className="spinner" />
      <span>Loading ZagaPrime…</span>
    </div>
  )

  /* ─────── Main render ─────── */
  return (
    <div className="layout" data-theme={dark ? 'dark' : 'light'}>

      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-mark">Zaga<span>Prime</span></div>
          <div className="logo-sub">command center · kzee</div>
        </div>

        <nav className="nav">
          <div className="nav-section">Navigation</div>
          {NAV.map(item => (
            <button key={item.id}
              className={`nav-item ${tab === item.id ? 'active' : ''}`}
              onClick={() => setTab(item.id)}>
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
              {item.count != null && <span className="nav-count">{item.count}</span>}
            </button>
          ))}

          <div className="nav-section brand-section" style={{ marginTop: 10 }}>Brands</div>
          <div className="brand-section">
            {Object.entries(BRANDS).map(([name, color]) => (
              <button key={name}
                className={`nav-item ${fBrand === name && tab === 'projects' ? 'active' : ''}`}
                onClick={() => { setFBrand(name); setTab('projects') }}>
                <span className="brand-dot" style={{ background: color }} />
                <span className="nav-label" style={{ fontSize: 12 }}>{name}</span>
                <span className="nav-count">{projects.filter(p => p.brand === name).length}</span>
              </button>
            ))}
          </div>
        </nav>

        <div className="sidebar-foot">
          <span className={`sync-dot ${syncing ? 'syncing' : ''}`} />
          <span>{syncing ? 'Syncing…' : 'Live sync'}</span>
          <button className="btn btn-ghost btn-sm btn-icon" style={{ marginLeft: 'auto' }}
            onClick={() => setDark(!dark)} title="Toggle theme">
            {dark ? '☀' : '◑'}
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="main">
        <div className="topbar">
          <div className="page-title">{PAGE_TITLE[tab]}</div>
          <div className="topbar-right">
            {tab === 'projects'      && <button className="btn btn-primary btn-sm" onClick={() => openModal('projects')}>+ Project</button>}
            {tab === 'subscriptions' && <button className="btn btn-primary btn-sm" onClick={() => openModal('subscriptions')}>+ Subscription</button>}
            {tab === 'tools'         && <button className="btn btn-primary btn-sm" onClick={() => openModal('tools')}>+ Tool</button>}
            {tab === 'sessions'      && <button className="btn btn-primary btn-sm" onClick={() => openModal('sessions')}>+ Session</button>}
            <button className="btn btn-sm" onClick={() => openModal('sessions')}>Log Session</button>
          </div>
        </div>

        <div className="content">
          {tab === 'overview'      && <Overview />}
          {tab === 'projects'      && <Projects />}
          {tab === 'subscriptions' && <Subscriptions />}
          {tab === 'tools'         && <Tools />}
          {tab === 'sessions'      && <Sessions />}
        </div>
      </div>

      {/* ── Modal ── */}
      {modal && <Modal />}

      {/* ── Toast ── */}
      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
