import { useEffect, useId, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  BookOpenCheck,
  Check,
  Copy,
  FileSpreadsheet,
  RotateCcw,
  Search,
} from 'lucide-react'
import mark from './assets/mark.svg'

const MODES = [
  { id: 'lookup', code: 'FR-004', icon: Search },
  { id: 'import', code: 'FR-053', icon: FileSpreadsheet },
  { id: 'ledger', code: 'FR-038', icon: BookOpenCheck },
]

const VALID_PANELS = new Set(['lookup', 'import', 'ledger'])
const VALID_CASES = new Set(['partial', 'multi', 'paid'])

const STUDENTS = {
  partial: {
    nim: '044000101',
    initials: 'RP',
    name: 'Rina Pratama',
    program: 'Manajemen (S1)',
    period: '2026.2',
    status: 'partial',
    total: 1300000,
    paid: 800000,
    remaining: 500000,
    bills: [
      { id: 'b1', type: 'UKT BRIVA', amount: 1300000, va: '88001-044000101', dueId: '30 Des 2026', dueEn: '30 Dec 2026', status: 'partial' },
    ],
  },
  multi: {
    nim: '044000202',
    initials: 'BS',
    name: 'Budi Santoso',
    program: 'Sistem Informasi (S1)',
    period: '2026.2',
    status: 'unpaid',
    total: 1650000,
    paid: 0,
    remaining: 1650000,
    bills: [
      { id: 'b2', type: 'UKT BRIVA', amount: 1300000, va: '88001-044000202', dueId: '30 Des 2026', dueEn: '30 Dec 2026', status: 'unpaid' },
      { id: 'b3', type: 'MK TAMBAHAN', amount: 350000, va: '88002-044000202', dueId: '10 Jan 2027', dueEn: '10 Jan 2027', status: 'unpaid' },
    ],
  },
  paid: {
    nim: '044000303',
    initials: 'SR',
    name: 'Siti Rahmawati',
    program: 'PGSD (S1)',
    period: '2026.2',
    status: 'paid',
    total: 1300000,
    paid: 1300000,
    remaining: 0,
    bills: [
      { id: 'b4', type: 'UKT BRIVA', amount: 1300000, va: '88001-044000303', dueId: '30 Des 2026', dueEn: '30 Dec 2026', status: 'paid' },
    ],
  },
}

const NIM_TO_KEY = {
  '044000101': 'partial',
  '044000202': 'multi',
  '044000303': 'paid',
}

function formatRupiah(value) {
  return 'Rp ' + new Intl.NumberFormat('id-ID').format(value)
}

export default function Simulator({ t, language = 'id', flat = false, showEdgeBar = false }) {
  const uid = useId()
  const [params, setParams] = useSearchParams()
  const s = t.sim

  const initialPanel = flat && VALID_PANELS.has(params.get('panel')) ? params.get('panel') : 'lookup'
  const initialCase = flat && VALID_CASES.has(params.get('case')) ? params.get('case') : 'partial'

  const [mode, setMode] = useState(initialPanel)
  const [simState, setSimState] = useState(initialCase)
  const [nim, setNim] = useState(STUDENTS[initialCase].nim)
  const [copiedId, setCopiedId] = useState(null)

  const [ledgerRem, setLedgerRem] = useState(500000)
  const [ledgerExtra, setLedgerExtra] = useState([])
  const [ledgerSeq, setLedgerSeq] = useState(148)

  const inputRef = useRef(null)
  const tabRefs = useRef({})
  const lookupTimer = useRef(null)
  const copyTimer = useRef(null)

  // Keep synced with URL params on /demo when user navigates via links
  useEffect(() => {
    if (!flat) return
    const p = params.get('panel')
    const c = params.get('case')
    if (VALID_PANELS.has(p) && p !== mode) setMode(p)
    if (VALID_CASES.has(c) && c !== simState && mode === 'lookup') {
      setSimState(c)
      setNim(STUDENTS[c].nim)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flat, params])

  useEffect(() => {
    return () => {
      clearTimeout(lookupTimer.current)
      clearTimeout(copyTimer.current)
    }
  }, [])

  function updateMode(nextMode) {
    setMode(nextMode)
    if (flat) {
      const next = new URLSearchParams(params)
      if (nextMode === 'lookup') next.delete('panel')
      else next.set('panel', nextMode)
      setParams(next, { replace: true })
    }
  }

  function handleTabKeyDown(event, index) {
    const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End']
    if (!keys.includes(event.key)) return
    event.preventDefault()
    const nextIndex =
      event.key === 'ArrowRight'
        ? (index + 1) % MODES.length
        : event.key === 'ArrowLeft'
          ? (index - 1 + MODES.length) % MODES.length
          : event.key === 'Home'
            ? 0
            : MODES.length - 1
    const nextMode = MODES[nextIndex].id
    updateMode(nextMode)
    tabRefs.current[nextMode]?.focus()
  }

  function pickPreset(key) {
    clearTimeout(lookupTimer.current)
    setSimState(key)
    setNim(STUDENTS[key].nim)
    if (mode !== 'lookup') updateMode('lookup')
    if (flat) {
      const next = new URLSearchParams(params)
      next.delete('panel')
      next.set('case', key)
      setParams(next, { replace: true })
    }
  }

  function applyEdgeState(stateKey) {
    clearTimeout(lookupTimer.current)
    if (mode !== 'lookup') updateMode('lookup')
    if (VALID_CASES.has(stateKey)) {
      pickPreset(stateKey)
      return
    }
    setSimState(stateKey)
    if (stateKey === 'empty') setNim('')
    if (stateKey === 'invalid') setNim('12345')
    if (stateKey === 'not-found') setNim('999999999')
    if (stateKey === 'loading' && !nim) setNim('044000101')
    if (stateKey === 'rate-limited' && !nim) setNim('044000101')
  }

  function handleSubmit(event) {
    event.preventDefault()
    clearTimeout(lookupTimer.current)
    const trimmed = nim.trim()
    setNim(trimmed)
    if (!/^\d{9}$/.test(trimmed)) {
      setSimState('invalid')
      inputRef.current?.focus()
      return
    }
    setSimState('loading')
    lookupTimer.current = setTimeout(() => {
      const matched = NIM_TO_KEY[trimmed]
      if (matched) {
        setSimState(matched)
        if (flat) {
          const next = new URLSearchParams(params)
          next.set('case', matched)
          setParams(next, { replace: true })
        }
      } else {
        setSimState('not-found')
      }
    }, 420)
  }

  function handleBlur() {
    if (simState === 'loading') return
    const trimmed = nim.trim()
    if (!trimmed) return
    if (!/^\d{9}$/.test(trimmed)) {
      setSimState('invalid')
    }
  }

  async function copyVa(id, va) {
    const clean = va.replaceAll('-', '')
    try {
      await navigator.clipboard.writeText(clean)
    } catch {
      /* Clipboard may be unavailable in insecure contexts. */
    }
    setCopiedId(id)
    clearTimeout(copyTimer.current)
    copyTimer.current = setTimeout(() => setCopiedId(null), 1800)
  }

  function recordInstallment() {
    if (ledgerRem <= 0) return
    const amt = Math.min(250000, ledgerRem)
    const nextSeq = ledgerSeq + 1
    setLedgerRem(prev => prev - amt)
    setLedgerSeq(nextSeq)
    setLedgerExtra(prev => [
      ...prev,
      {
        id: `new-${nextSeq}`,
        type: 'new',
        ref: `PAY-0${nextSeq}`,
        key: `ik_new${nextSeq}`,
        amount: amt,
      },
    ])
  }

  function simulateRetry() {
    const allRecorded = [
      ...s.ledgerInitial,
      ...ledgerExtra.filter(item => item.type === 'new'),
    ]
    const last = allRecorded[allRecorded.length - 1]
    setLedgerExtra(prev => [
      ...prev,
      {
        id: `retry-${prev.length}-${last.key}`,
        type: 'retry',
        ref: last.ref,
        key: last.key,
        amount: 0,
      },
    ])
  }

  function resetLedger() {
    setLedgerRem(500000)
    setLedgerExtra([])
    setLedgerSeq(148)
  }

  const ledgerRows = [
    ...s.ledgerInitial.map(row => ({
      ...row,
      amountText: '+' + formatRupiah(row.amount),
    })),
    ...ledgerExtra.map(item => ({
      date: s.ledgerNewDate,
      ref: item.ref,
      desc: item.type === 'new' ? s.ledgerNewDesc : s.ledgerRetryDesc,
      key: item.key,
      tone: item.type === 'new' ? 'paid' : 'partial',
      status: item.type === 'new' ? s.ledgerRecorded : s.ledgerReplayed,
      amountText: item.type === 'new' ? '+' + formatRupiah(item.amount) : formatRupiah(0),
      id: item.id,
    })),
  ]

  const pathText =
    mode === 'lookup'
      ? `salutku.local / lookup / ${nim.trim() || 'empty'}`
      : mode === 'import'
        ? 'salutku.local / admin / imports / preview-2026.2'
        : 'salutku.local / admin / ledger / payment_transactions'

  const inputId = `${uid}-nim`
  const hintId = `${uid}-nim-hint`
  const errorId = `${uid}-nim-error`
  const isInvalid = simState === 'invalid'
  const isLoading = simState === 'loading'
  const activeStudent = VALID_CASES.has(simState) ? STUDENTS[simState] : null

  return (
    <>
      {showEdgeBar && (
        <div className="preset-row edge-state-bar" role="group" aria-label={s.tablistLabel}>
          {t.edgeStates.map(item => (
            <button
              key={item.key}
              type="button"
              className="chip"
              aria-pressed={mode === 'lookup' && simState === item.key}
              onClick={() => applyEdgeState(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      <section className={flat ? 'stage stage-flat' : 'stage'} aria-label={s.stageLabel}>
        <div className={flat ? 'app-window is-flat' : 'app-window'}>
          <div className="win-chrome">
            <div className="win-dots" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <div className="win-path">{pathText}</div>
            <div className="tablist" role="tablist" aria-label={s.tablistLabel}>
              {MODES.map((item, index) => (
                <button
                  key={item.id}
                  ref={el => { tabRefs.current[item.id] = el }}
                  id={`${uid}-tab-${item.id}`}
                  type="button"
                  role="tab"
                  className="tab-btn"
                  tabIndex={mode === item.id ? 0 : -1}
                  aria-selected={mode === item.id}
                  aria-controls={`${uid}-panel-${item.id}`}
                  onClick={() => updateMode(item.id)}
                  onKeyDown={event => handleTabKeyDown(event, index)}
                >
                  {s.tabs[item.id]}
                </button>
              ))}
            </div>
          </div>

          <div className="win-grid">
            <aside className="win-sidebar" aria-label={s.sidebarLabel}>
              <div className="ws-head">
                <img src={mark} alt="" width="24" height="24" />
                <div>
                  <strong>SALUTKU</strong>
                  <span>{s.version}</span>
                </div>
              </div>
              {MODES.map(item => {
                const Icon = item.icon
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={mode === item.id ? 'ws-nav-btn is-active' : 'ws-nav-btn'}
                    aria-current={mode === item.id ? 'true' : undefined}
                    onClick={() => updateMode(item.id)}
                  >
                    <span className="ws-nav-label">
                      <Icon size={15} aria-hidden="true" />
                      {s.nav[item.id]}
                    </span>
                    <code>{item.code}</code>
                  </button>
                )
              })}
              <p className="ws-footnote">{s.local}</p>
            </aside>

            <div
              className="win-panel"
              role="tabpanel"
              id={`${uid}-panel-${mode}`}
              aria-labelledby={`${uid}-tab-${mode}`}
              tabIndex={0}
            >
              {mode === 'lookup' && (
                <>
                  <form className="lookup-bar" onSubmit={handleSubmit} noValidate>
                    <div className="field">
                      <label htmlFor={inputId}>{s.nimLabel}</label>
                      <input
                        ref={inputRef}
                        id={inputId}
                        className="input"
                        type="text"
                        inputMode="numeric"
                        maxLength={9}
                        value={nim}
                        placeholder={s.nimPlaceholder}
                        disabled={isLoading}
                        aria-invalid={isInvalid}
                        aria-describedby={isInvalid ? errorId : hintId}
                        onChange={event => {
                          setNim(event.target.value)
                          if (simState === 'invalid') setSimState('empty')
                        }}
                        onBlur={handleBlur}
                      />
                      {isInvalid ? (
                        <span id={errorId} className="field-error" role="alert">
                          {s.nimError}
                        </span>
                      ) : (
                        <span id={hintId} className="field-hint">
                          {s.nimHint}
                        </span>
                      )}
                    </div>
                    <button
                      type="submit"
                      className="btn btn-primary lookup-submit"
                      disabled={isLoading}
                      aria-busy={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <span className="spinner" aria-hidden="true" />
                          {s.checking}
                        </>
                      ) : (
                        <>
                          <Search size={16} aria-hidden="true" />
                          {s.submit}
                        </>
                      )}
                    </button>
                  </form>

                  <div className="preset-row">
                    {Object.keys(STUDENTS).map(key => (
                      <button
                        key={key}
                        type="button"
                        className="chip"
                        aria-pressed={simState === key}
                        onClick={() => pickPreset(key)}
                      >
                        {s.presets[key]}
                      </button>
                    ))}
                  </div>

                  {isLoading && (
                    <div className="state-box" role="status" aria-live="polite">
                      <span className="spinner state-box-spinner" aria-hidden="true" />
                      <strong>{s.loadingTitle}</strong>
                      <p>{s.loadingDesc}</p>
                    </div>
                  )}

                  {simState === 'empty' && (
                    <div className="state-box" role="status">
                      <Search size={22} className="state-box-icon" aria-hidden="true" />
                      <strong>{s.emptyTitle}</strong>
                      <p>{s.emptyDesc}</p>
                    </div>
                  )}

                  {simState === 'not-found' && (
                    <div className="state-box is-error" role="alert">
                      <AlertCircle size={22} className="state-box-icon" aria-hidden="true" />
                      <strong>{s.notFoundTitle}</strong>
                      <p>{s.notFoundDesc}</p>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => pickPreset('partial')}>
                        {s.loadValid}
                      </button>
                    </div>
                  )}

                  {simState === 'rate-limited' && (
                    <div className="state-box is-error" role="alert">
                      <AlertCircle size={22} className="state-box-icon" aria-hidden="true" />
                      <strong>{s.rateLimitTitle}</strong>
                      <p>{s.rateLimitDesc}</p>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => pickPreset('partial')}>
                        {s.resetSim}
                      </button>
                    </div>
                  )}

                  {activeStudent && (
                    <>
                      <div className="panel-head">
                        <div className="student-id">
                          <div className="avatar" aria-hidden="true">{activeStudent.initials}</div>
                          <div>
                            <strong>{activeStudent.name}</strong>
                            <span className="mono">
                              {activeStudent.nim} · {activeStudent.program} · {activeStudent.period}
                            </span>
                          </div>
                        </div>
                        <span className={`badge badge-${activeStudent.status}`}>
                          {s.statuses[activeStudent.status]}
                        </span>
                      </div>

                      <div className="kpi-grid">
                        <div className="kpi">
                          <span>{s.labels.total}</span>
                          <strong>{formatRupiah(activeStudent.total)}</strong>
                        </div>
                        <div className="kpi">
                          <span>{s.labels.paid}</span>
                          <strong>{formatRupiah(activeStudent.paid)}</strong>
                        </div>
                        <div className="kpi is-emphasis">
                          <span>{s.labels.remaining}</span>
                          <strong>{formatRupiah(activeStudent.remaining)}</strong>
                        </div>
                      </div>

                      <div className="table-wrap">
                        <table className="data-table">
                          <thead>
                            <tr>
                              <th scope="col">{s.billCols.type}</th>
                              <th scope="col">{s.billCols.va}</th>
                              <th scope="col">{s.billCols.due}</th>
                              <th scope="col">{s.billCols.status}</th>
                              <th scope="col" className="num">{s.billCols.amount}</th>
                              <th scope="col"><span className="sr-only">{s.billCols.action}</span></th>
                            </tr>
                          </thead>
                          <tbody>
                            {activeStudent.bills.map(bill => (
                              <tr key={bill.id}>
                                <td className="mono col-primary">{bill.type}</td>
                                <td className="mono">{bill.va}</td>
                                <td>{language === 'en' ? bill.dueEn : bill.dueId}</td>
                                <td>
                                  <span className={`badge badge-${bill.status}`}>
                                    {s.shortStatuses[bill.status]}
                                  </span>
                                </td>
                                <td className="num">{formatRupiah(bill.amount)}</td>
                                <td>
                                  <button
                                    type="button"
                                    className="btn btn-ghost btn-sm"
                                    onClick={() => copyVa(bill.id, bill.va)}
                                  >
                                    {copiedId === bill.id ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                                    {copiedId === bill.id ? s.copied : s.copy}
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <p className="panel-note">{s.channels}</p>
                    </>
                  )}
                </>
              )}

              {mode === 'import' && (
                <>
                  <div className="panel-head">
                    <div>
                      <strong className="panel-head-title">{s.importTitle}</strong>
                      <span className="field-hint">{s.importSub}</span>
                    </div>
                    <span className="badge badge-paid">{s.importBadge}</span>
                  </div>

                  <div className="import-meta">
                    <span>{s.importMeta.period}: <code>2026.2 (2026 Genap)</code></span>
                    <span>{s.importMeta.deadline}: <code>2026-12-30</code></span>
                    <span>{s.importMeta.key}: <code>(NIM, periode, jenis_tagihan)</code></span>
                  </div>

                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th scope="col">{s.importCols.row}</th>
                          <th scope="col">NIM</th>
                          <th scope="col">{s.importCols.type}</th>
                          <th scope="col">{s.importCols.status}</th>
                          <th scope="col">{s.importCols.action}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {s.importRows.map(row => (
                          <tr key={row.row}>
                            <td className="mono">{row.row}</td>
                            <td className="mono col-primary">{row.nim}</td>
                            <td>{row.type}</td>
                            <td><span className={`badge badge-${row.tone}`}>{row.status}</span></td>
                            <td>{row.action}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <p className="panel-note">{s.importNote}</p>
                </>
              )}

              {mode === 'ledger' && (
                <>
                  <div className="panel-head">
                    <div>
                      <strong className="panel-head-title">{s.ledgerTitle}</strong>
                      <span className="field-hint">
                        {s.ledgerRemaining}: <strong className="ledger-rem">{formatRupiah(ledgerRem)}</strong>
                      </span>
                    </div>
                    <div className="panel-head-actions">
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={ledgerRem <= 0}
                        aria-describedby={ledgerRem <= 0 ? `${uid}-ledger-reason` : undefined}
                        onClick={recordInstallment}
                      >
                        {ledgerRem <= 0 ? s.ledgerPaidLabel : s.ledgerAdd}
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={simulateRetry}
                      >
                        {s.ledgerRetry}
                      </button>
                      {ledgerExtra.length > 0 && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={resetLedger}
                        >
                          <RotateCcw size={14} aria-hidden="true" />
                          {s.ledgerReset}
                        </button>
                      )}
                    </div>
                  </div>

                  {ledgerRem <= 0 && (
                    <p id={`${uid}-ledger-reason`} className="ledger-disabled-reason" role="status">
                      {s.ledgerDisabledReason}
                    </p>
                  )}

                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th scope="col">{s.ledgerCols.date}</th>
                          <th scope="col">{s.ledgerCols.ref}</th>
                          <th scope="col">{s.ledgerCols.desc}</th>
                          <th scope="col">{s.ledgerCols.key}</th>
                          <th scope="col">{s.ledgerCols.status}</th>
                          <th scope="col" className="num">{s.ledgerCols.amount}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ledgerRows.map((row, idx) => (
                          <tr key={row.id || `${row.ref}-${idx}`}>
                            <td>{row.date}</td>
                            <td className="mono col-primary">{row.ref}</td>
                            <td>{row.desc}</td>
                            <td className="mono">{row.key}</td>
                            <td><span className={`badge badge-${row.tone}`}>{row.status}</span></td>
                            <td className="num">{row.amountText}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
