import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowLeft, ArrowRight, Download, Maximize2, Minus, Network, Plus, Printer, X } from 'lucide-react'

import './requirements.css'
import sizes from './assets/diagrams/sizes.json'

const documents = import.meta.glob('./documents/{BRD,PRD}-{id,en}.md', { eager: true, import: 'default', query: '?raw' })
const gallery = import.meta.glob('./assets/diagrams/{id,en}-{1,2,3,4}.svg', { eager: true, import: 'default', query: '?url' })
const sectionNumbers = { 1: 'DFD-0', 2: 'UML-C', 3: 'SEQ-IMP', 4: 'ACT-LKP' }
const sources = {
  1: { fr: 'FR-004', tests: 'TC-LOOKUP-01, E2E-PORTAL-01' },
  2: { fr: 'FR-053', tests: 'TC-IMP-01, TC-IMP-04' },
  3: { fr: 'FR-038', tests: 'TC-PAY-02, E2E-RETRY-01' },
  4: { fr: 'FR-028', tests: 'TC-RBAC-01, E2E-ADMIN-02' },
}

const keys = ['brd', 'prd', 'srs', 'diagrams']
const diagramsByRequirement = { 1: [1, 4], 2: [2, 3], 3: [2], 4: [1, 2] }
const requirements = [1, 2, 3, 4]
const diagrams = [1, 2, 3, 4]

function code(key, number) {
  if (key === 'diagrams') return 'D' + number
  return key[0].toUpperCase() + 'R-0' + number
}

function reference(key, number) {
  if (key === 'diagrams') return sectionNumbers[number]
  if (key === 'srs') return sources[number].fr
  return code(key, number)
}

function DocList({ p }) {
  return (
    <div className="doc-list">
      {keys.map(key => (
        <Link key={key} to={'/project/' + key}>
          <span>{key === 'diagrams' ? <Network size={18} aria-hidden="true" /> : key.toUpperCase()}</span>
          {p.docs[key][0]}
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      ))}
    </div>
  )
}

export function ProjectStory({ p, t }) {
  return (
    <article className="project-story">
      <span className="sec-kicker">{t.project}</span>
      <h1 tabIndex={-1}>{p.storyTitle}</h1>
      <Link className="inline-link" to="#docs">
        {p.index} <ArrowDown size={16} aria-hidden="true" />
      </Link>
      {p.story.map(line => <p key={line}>{line}</p>)}
      <section id="docs" tabIndex={-1}>
        <h2>{p.index}</h2>
        <p>{p.intro}</p>
        <DocList p={p} />
        <p>{p.scenario} {p.detail}</p>
        <div className="page-footer-nav">
          <Link className="btn btn-primary" to="/case-study">
            {p.studyLink} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </article>
  )
}

function Diagram({ p, number, language }) {
  const dialog = useRef(null)
  const viewport = useRef(null)
  const [zoom, setZoom] = useState(100)
  const [title, summary] = p.diagrams[number]
  const key = language + '-' + number
  const url = gallery['./assets/diagrams/' + key + '.svg']
  const [width, height] = sizes[key]

  function open() {
    setZoom(100)
    dialog.current.showModal()
    viewport.current.scrollTo(0, 0)
  }

  return (
    <>
      <p>{summary}</p>
      <figure className="doc-diagram">
        <button type="button" aria-haspopup="dialog" onClick={open} aria-label={p.zoom + ' · ' + title}>
          <img src={url} alt={title} width={width} height={height} loading="lazy" />
          <span><Maximize2 size={16} aria-hidden="true" />{p.zoom}</span>
        </button>
      </figure>
      <dialog ref={dialog} className="diagram-zoom" aria-label={title}>
        <form method="dialog">
          <strong>{title}</strong>
          <button type="submit" className="btn btn-ghost btn-icon" aria-label={p.close}>
            <X size={18} aria-hidden="true" />
          </button>
        </form>
        <div className="zoom-tools">
          <button
            type="button"
            className="btn btn-secondary btn-icon"
            aria-label={p.zoomOut}
            disabled={zoom <= 25}
            onClick={() => setZoom(Math.max(25, zoom - 25))}
          >
            <Minus size={16} aria-hidden="true" />
          </button>
          <output>{zoom}%</output>
          <button
            type="button"
            className="btn btn-secondary btn-icon"
            aria-label={p.zoomIn}
            disabled={zoom >= 300}
            onClick={() => setZoom(Math.min(300, zoom + 25))}
          >
            <Plus size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setZoom(Math.min(300, Math.floor((viewport.current.clientWidth - 40) * 100 / width)))}
          >
            {p.fit}
          </button>
        </div>
        <div ref={viewport} className="diagram-scroll" tabIndex={0} role="region" aria-label={title}>
          <img src={url} alt={title} width={width} height={height} loading="lazy" style={{ width: width * zoom / 100 }} />
        </div>
      </dialog>
    </>
  )
}

function TraceLinks({ p, kind, number }) {
  const links = kind === 'diagrams'
    ? requirements.filter(n => diagramsByRequirement[n].includes(number)).map(n => ['srs', n])
    : [
        ...keys.slice(0, 3).filter(key => key !== kind && (key !== 'srs' || sources[number])).map(key => [key, number]),
        ...(diagramsByRequirement[number] || []).map(n => ['diagrams', n]),
      ]
  return (
    <div className="trace-links">
      <span>{p.related}</span>
      {links.map(([key, n]) => {
        const id = code(key, n)
        return (
          <Link key={id} to={'/project/' + key + '#' + id}>
            {reference(key, n)}
            <ArrowRight size={13} aria-hidden="true" />
          </Link>
        )
      })}
    </div>
  )
}

function chapters(markdown) {
  const [header, ...parts] = markdown.trim().replaceAll('\r\n', '\n').split('\n## ')
  const [, edition, intro] = header.split('\n\n')
  const rows = parts.map((part, i) => {
    const [title, ...blocks] = part.trim().split('\n\n')
    const label = title.match(/^(?:BR|PR)-\d{2}/)?.[0]
    return {
      id: label || (i === 0 ? 'overview' : 'evaluation'),
      name: label ? title.slice(label.length + 1) : title,
      label,
      number: label && Number(label.slice(3)),
      blocks,
    }
  })
  return { edition, intro, rows }
}

function DocumentText({ blocks }) {
  return blocks.map(block => {
    if (block.startsWith('### ')) return <h3 key={block}>{block.slice(4)}</h3>
    if (block.startsWith('- ')) {
      return (
        <ul key={block}>
          {block.slice(2).split('\n- ').map(item => {
            const ac = item.match(/^AC-\d{2}[A-Z]\. /)?.[0]
            return <li key={item}>{ac && <strong>{ac}</strong>}{item.slice(ac?.length || 0)}</li>
          })}
        </ul>
      )
    }
    if (/^(Rujukan|Reference) /.test(block)) return <p className="requirement-source" key={block}>{block}</p>
    return <p key={block}>{block}</p>
  })
}

export function ProjectReader({ p, kind, language }) {
  const index = keys.indexOf(kind)
  const [title, summary] = p.docs[kind]
  const filename = kind.toUpperCase() + '-' + language + '.md'
  const markdown = documents['./documents/' + filename]
  const doc = markdown && chapters(markdown)
  const isDiagram = kind === 'diagrams'
  const rows = doc?.rows ?? (isDiagram ? diagrams : requirements).map(n => ({
    number: n,
    id: code(kind, n),
    label: reference(kind, n),
    name: isDiagram ? p.diagrams[n][0] : p.srs[n][0],
  }))
  const date = new Intl.DateTimeFormat(language, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date('2026-12-18'))

  return (
    <article className={doc ? 'reader requirements' : 'reader'}>
      <div className="page-head">
        <Link className="reader-back" to="/project#docs">
          <ArrowLeft size={16} aria-hidden="true" />
          {p.index}
        </Link>
        <span className="sec-kicker">
          {doc ? (
            <>{kind.toUpperCase()} · {doc.edition}</>
          ) : (
            <>{isDiagram ? p.diagramsLabel : kind.toUpperCase()} · {p.edition} · <time dateTime="2026-12-18">{date}</time></>
          )}
        </span>
        <h1 tabIndex={-1}>{title}</h1>
        <p className="intro">{doc?.intro ?? summary}</p>
        <div className="preset-row doc-tabs">
          {keys.map(k => (
            <Link
              key={k}
              to={'/project/' + k}
              className={k === kind ? 'chip is-active' : 'chip'}
              aria-current={k === kind ? 'page' : undefined}
            >
              {k === 'diagrams' ? p.diagramsLabel : k.toUpperCase()}
            </Link>
          ))}
        </div>
        {doc && (
          <div className="document-actions">
            <a
              className="btn btn-secondary btn-sm"
              href={'data:text/markdown;charset=utf-8,' + encodeURIComponent(markdown)}
              download={'SALUTKU-' + filename}
            >
              <Download size={15} aria-hidden="true" />
              {p.download}
            </a>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => window.print()}>
              <Printer size={15} aria-hidden="true" />
              {p.print}
            </button>
          </div>
        )}
      </div>

      <div className="reader-body">
        <aside className="reader-toc" aria-label={p.contents}>
          <strong>{p.contents}</strong>
          {rows.map(({ id, name, label }) => (
            <Link key={id} to={'#' + id}>
              {label && <span>{label}</span>}
              {name}
            </Link>
          ))}
        </aside>
        <div className="reader-content">
          {isDiagram && <p className="doc-example">{p.sourceNote}</p>}
          {rows.map(({ id, name, label, number, blocks }) => (
            <section key={id} id={id} tabIndex={-1}>
              <h2 data-code={label}>
                {label && <Link to={'#' + id}>{label}</Link>}
                {name}
              </h2>
              {doc ? (
                <DocumentText blocks={blocks} />
              ) : isDiagram ? (
                <Diagram p={p} number={number} language={language} />
              ) : (
                <>
                  {kind === 'srs' && <div className="source-ref">{p.priority} · {p.testRef}: {sources[number].tests}</div>}
                  <p>{p.srs[number][1]}</p>
                  <h3>{p.exampleTest}</h3>
                  <p>{p.srs[number][2]}</p>
                </>
              )}
              {number && <TraceLinks kind={kind} number={number} p={p} />}
            </section>
          ))}
          <Link className="btn btn-secondary reader-next" to={isDiagram ? '/case-study' : '/project/' + keys[index + 1]}>
            {isDiagram ? p.studyLink : p.docs[keys[index + 1]][0]} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  )
}
