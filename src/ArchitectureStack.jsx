const GEOMETRY = {
  face: 'M-179 -5 -9 -91 Q0 -95 9 -91 L179 -5 Q189 0 179 5 L9 91 Q0 95 -9 91 L-179 5 Q-189 0 -179 -5Z',
  lip: 'M-184 0 Q-184 2.5 -179 5 L-9 91 Q0 95 9 91 L179 5 Q184 2.5 184 0 V18 Q184 20.5 179 23 L9 109 Q0 113 -9 109 L-179 23 Q-184 20.5 -184 18Z',
  front: 'M-184 0 Q-184 2.5 -179 5 L-9 91 Q0 95 9 91 L179 5 Q184 2.5 184 0',
  pins: 'M-115 -68V14 M-23 -22V61 M0 -11V76 M98 -60V11',
  board: 'M-156 10 -118 -9H-93L-62 -25V-49 M-130 26 -100 11H-77L-50 -3V-35 M-107 38 -78 23H-61L-30 7V-6 M-77 53 -56 42V29L-17 9 M-53 65 -36 56V43L18 16V-11 M-28 78 -11 69V49L49 19V-26 M3 86 19 78V62L64 39V25L82 16V-10 M145 19 119 6V-5L87 -21',
  circuits: 'M-164 10 -133 -6H-109L-68 -27V-45 M-142 20 -121 10 -102 20 -81 10V-2L-47 -19 M-109 38 -86 26 -67 36 -49 27V10L-18 -5 M-83 51 -22 20V6 M-55 65 -33 54V40L0 23V6 M-26 79 11 60V44L33 33V8 M11 84 53 63V40L15 21 M83 51 65 42V25L48 16V-13 M111 37 77 20V-7L50 -21 M142 20 112 5H95L90 2V-26',
  pinDots: [[-115, 14, 2.6], [-23, 61, 2.4], [0, 76, 2.6], [98, 11, 2.6]],
  flares: [[-115, -66], [-23, -20], [0, -9], [98, -58]],
  boardDots: [[-77, 11, 3], [-61, 23, 2.6], [64, 39, 3]],
  circuitDots: [[-102, 20, 3.1], [-67, 36, 3.1], [112, 5, 3.1]],
  callouts: [['01', 116], ['02', 237], ['03', 358]],
}

const THEMES = {
  dark: {
    prefix: 'skd',
    top: { color: '#d4af37', bloomFill: '#d4af37', bloomY: 0, bloomOpacity: '.48' },
    mid: {
      color: '#198765', bloomY: 0, bloomOpacity: '.42', faceOpacity: '.92',
      boardGlow: 'url(#skd-mid-edge)', boardGlowWidth: '2', boardGlowOpacity: '.6',
      boardLine: '#a7f3d0', boardLineWidth: '1', boardLineOpacity: '.78',
      linksColor: '#6ee7b7',
    },
    bot: {
      color: '#0d9488', bloomY: 0, bloomOpacity: '.46',
      circuitGlow: '#2dd4bf', circuitGlowWidth: '2', circuitGlowOpacity: '.55',
      circuitLine: '#99f6e4', circuitLineWidth: '1.05', circuitLineOpacity: '.82',
      linksColor: '#5eead4',
    },
    pinWidth: '2',
    pinHighlight: false,
    rimInner: { stroke: 'currentColor', opacity: '.38' },
    calloutDotStroke: null,
    topGrad: { cx: '.5', cy: '.34', r: '.68', stops: [[0, '#103c2e'], ['.54', '#0b2d22'], ['.84', '#072219'], [1, '#1a4f3d']] },
    midGrad: { x1: '0', y1: '.45', x2: '1', y2: '.55', stops: [[0, '#0a3326'], ['.4', '#144d3a'], ['.75', '#2c3d22'], [1, '#4f4216']] },
    midEdgeGrad: [[0, '#10b981'], ['.52', '#34d399'], [1, '#e2c16a']],
    botGrad: { cx: '.47', cy: '.3', r: '.74', stops: [[0, '#06201c'], ['.56', '#083630'], ['.9', '#0b534a'], [1, '#0f766e']] },
    glass: [[0, 'white', '.52'], ['.025', '#04120e', '.28'], ['.14', '#04120e', '.65'], ['.33', '#071c16', '.62'], ['.46', '#04120e', '.22'], ['.5', 'white', '.46'], ['.54', '#04120e', '.18'], ['.7', '#04120e', '.62'], ['.96', '#04120e', '.45'], [1, 'white', '.52']],
    shine: [[0, '.28'], ['.14', '0'], ['.46', '0'], ['.59', '.045'], ['.61', '0'], ['.86', '0'], [1, '.22']],
  },
  light: {
    prefix: 'skl',
    top: { color: '#0b3d2e', bloomFill: '#0b3d2e', bloomY: 5, bloomOpacity: '.36' },
    mid: {
      color: undefined, bloomY: 4, bloomOpacity: '.48', faceOpacity: '.94',
      boardGlow: '#0b3d2e', boardGlowWidth: '2.8', boardGlowOpacity: '.32',
      boardLine: '#ffffff', boardLineWidth: '1.35', boardLineOpacity: '1',
      linksColor: '#c49835',
    },
    bot: {
      color: '#0f766e', bloomY: 6, bloomOpacity: '.42',
      circuitGlow: '#0b4f49', circuitGlowWidth: '2.6', circuitGlowOpacity: '.4',
      circuitLine: '#ffffff', circuitLineWidth: '1.3', circuitLineOpacity: '1',
      linksColor: '#0f766e',
    },
    pinWidth: '2.3',
    pinHighlight: true,
    rimInner: { stroke: 'white', opacity: '.68' },
    calloutDotStroke: 'white',
    topGrad: { cx: '.48', cy: '.28', r: '.74', stops: [[0, '#edf5f1'], ['.58', '#cde2d8'], ['.9', '#a6cab9'], [1, '#7fb09a']] },
    midGrad: { x1: '0', y1: '0', x2: '1', y2: '0', stops: [[0, '#176b51'], ['.35', '#2b8a6b'], ['.68', '#b8963e'], [1, '#d4af37']] },
    midEdgeGrad: [[0, '#0b3d2e'], ['.5', '#15805d'], [1, '#c49835']],
    botGrad: { cx: '.45', cy: '.24', r: '.8', stops: [[0, '#0b5c55'], ['.56', '#14847a'], ['.86', '#2aa89d'], [1, '#1d978c']] },
    glass: [[0, 'white', '.78'], ['.04', 'white', '.12'], ['.19', '#07291f', '.22'], ['.39', '#07291f', '.12'], ['.47', 'white', '.12'], ['.5', 'white', '.75'], ['.54', 'white', '.1'], ['.69', '#07291f', '.18'], ['.95', '#07291f', '.12'], [1, 'white', '.78']],
    shine: [[0, '.68'], ['.14', '0'], ['.44', '0'], ['.58', '.22'], ['.6', '0'], ['.86', '0'], [1, '.4']],
  },
}

function renderStops(stops) {
  return stops.map(([offset, color, opacity]) => (
    <stop key={offset} offset={offset || undefined} stopColor={color} stopOpacity={opacity} />
  ))
}

export default function ArchitectureStack({ dark, active, onHover, onToggle }) {
  const theme = dark ? THEMES.dark : THEMES.light
  const id = name => `${theme.prefix}-${name}`
  const ref = name => `#${id(name)}`
  const url = name => `url(#${id(name)})`

  const planeProps = layer => ({
    className: active === layer ? 'stack-plane is-active' : 'stack-plane',
    onMouseEnter: () => onHover(layer),
    onMouseLeave: () => onHover(null),
    onClick: () => onToggle(layer),
  })

  return (
    <svg
      className={active ? 'stack-svg has-active' : 'stack-svg'}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 440 488"
      width="440"
      height="488"
      aria-hidden="true"
    >
      <defs>
        <filter id={id('bloom')} x="-50%" y="-70%" width="200%" height="240%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        <filter id={id('glow')} x="-40%" y="-60%" width="180%" height="220%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <radialGradient id={id('top')} cx={theme.topGrad.cx} cy={theme.topGrad.cy} r={theme.topGrad.r}>
          {renderStops(theme.topGrad.stops)}
        </radialGradient>
        <linearGradient id={id('mid')} x1={theme.midGrad.x1} y1={theme.midGrad.y1} x2={theme.midGrad.x2} y2={theme.midGrad.y2}>
          {renderStops(theme.midGrad.stops)}
        </linearGradient>
        <linearGradient id={id('mid-edge')} x2="1" y2="0">
          {renderStops(theme.midEdgeGrad)}
        </linearGradient>
        <radialGradient id={id('bot')} cx={theme.botGrad.cx} cy={theme.botGrad.cy} r={theme.botGrad.r}>
          {renderStops(theme.botGrad.stops)}
        </radialGradient>
        <linearGradient id={id('glass')} x2="1" y2="0">
          {renderStops(theme.glass)}
        </linearGradient>
        <linearGradient id={id('shine')} x1=".06" y1=".2" x2=".94" y2=".8">
          {theme.shine.map(([offset, opacity]) => (
            <stop key={offset} offset={offset || undefined} stopColor="white" stopOpacity={opacity} />
          ))}
        </linearGradient>

        {/* Varian B2 Hexagonal Folio Crest Gradients */}
        <clipPath id={id('hex-clip')}>
          <path d="M 30 5.2 Q 32 4 34 5.2 L 55 17.3 Q 57 18.4 57 20.8 L 57 43.2 Q 57 45.6 55 46.7 L 34 58.8 Q 32 60 30 58.8 L 9 46.7 Q 7 45.6 7 43.2 L 7 20.8 Q 7 18.4 9 17.3 Z" />
        </clipPath>
        <linearGradient id={id('hex-em')} x1="15%" y1="5%" x2="85%" y2="95%">
          <stop offset="0%" stopColor={dark ? '#1a7559' : '#135944'} />
          <stop offset="55%" stopColor={dark ? '#0f4d3a' : '#0b3d2e'} />
          <stop offset="100%" stopColor="#07291f" />
        </linearGradient>
        <linearGradient id={id('hex-gold')} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#faf0c8" />
          <stop offset="48%" stopColor="#e2c16a" />
          <stop offset="100%" stopColor="#a67e24" />
        </linearGradient>

        <path id={id('face')} d={GEOMETRY.face} />
        <path id={id('lip')} d={GEOMETRY.lip} />
        <path id={id('front')} fill="none" d={GEOMETRY.front} />
        <g id={id('edge')}>
          <use href={ref('lip')} fill="currentColor" opacity=".82" />
          <use href={ref('lip')} fill={url('glass')} stroke="currentColor" />
          <use href={ref('front')} y="18" stroke="currentColor" strokeWidth="2.5" filter={url('glow')} />
          <use href={ref('front')} y="18" stroke="white" strokeOpacity=".48" strokeWidth=".9" />
          <path d="M-184 0V18 M0 93V111 M184 0V18" stroke="white" strokeOpacity=".72" strokeWidth="1.6" />
        </g>
        <g id={id('rim')} fill="none">
          <use href={ref('face')} fill={url('shine')} stroke="currentColor" strokeWidth="6" filter={url('glow')} opacity=".72" />
          <use href={ref('face')} stroke="currentColor" strokeWidth="2.5" />
          <use href={ref('face')} stroke="white" strokeOpacity=".68" strokeWidth=".95" />
          <use href={ref('face')} transform="scale(.936)" stroke={theme.rimInner.stroke} opacity={theme.rimInner.opacity} strokeWidth=".8" />
          <use href={ref('front')} stroke="currentColor" strokeWidth="9" filter={url('bloom')} opacity=".7" />
          <use href={ref('front')} stroke="white" strokeOpacity=".68" strokeWidth="1.2" />
        </g>
        <g id={id('flare')}>
          <circle r="8" fill="currentColor" opacity=".68" filter={url('glow')} />
          <circle r="3.2" fill="#fff" />
        </g>
        <g id={id('pins')} fill="none" stroke="currentColor" strokeWidth={theme.pinWidth}>
          <path d={GEOMETRY.pins} />
          <g fill="white" stroke="none">
            {GEOMETRY.pinDots.map(([cx, cy, r]) => <circle key={`${cx}-${cy}`} cx={cx || undefined} cy={cy} r={r} />)}
          </g>
        </g>
        <g id={id('links')}>
          <use href={ref('pins')} filter={url('glow')} />
          <use href={ref('pins')} />
          {theme.pinHighlight && <use href={ref('pins')} color="#fff" opacity=".7" />}
          {GEOMETRY.flares.map(([x, y]) => <use key={`${x}-${y}`} href={ref('flare')} x={x || undefined} y={y} />)}
        </g>
        <g id={id('board')} fill="none" strokeLinejoin="round">
          <path d={GEOMETRY.board} />
          {GEOMETRY.boardDots.map(([cx, cy, r]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />)}
        </g>
        <g id={id('circuits')} fill="none">
          <path d={GEOMETRY.circuits} />
          {GEOMETRY.circuitDots.map(([cx, cy, r]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />)}
        </g>
        <g id={id('callout')}>
          <path d="M0 0 47 -36H78" stroke="currentColor" strokeWidth="1.6" fill="none" />
          <circle r="3.8" fill="currentColor" stroke={theme.calloutDotStroke || undefined} strokeWidth={theme.calloutDotStroke ? '1.35' : undefined} />
        </g>
      </defs>

      {/* Layer 03: SQLite v11 & Immutable Ledger */}
      <g transform="translate(212 356)" color={theme.bot.color} {...planeProps('03')}>
        <g className="stack-plane-inner">
          <use href={ref('lip')} fill="currentColor" y={theme.bot.bloomY || undefined} opacity={theme.bot.bloomOpacity} filter={url('bloom')} />
          <use href={ref('face')} fill={url('bot')} />
          <use href={ref('circuits')} stroke={theme.bot.circuitGlow} strokeWidth={theme.bot.circuitGlowWidth} opacity={theme.bot.circuitGlowOpacity} filter={url('glow')} />
          <use href={ref('circuits')} stroke={theme.bot.circuitLine} strokeWidth={theme.bot.circuitLineWidth} opacity={theme.bot.circuitLineOpacity} />
          <use href={ref('edge')} />
          <use href={ref('rim')} />
          <use href={ref('links')} color={theme.bot.linksColor} />
        </g>
      </g>

      {/* Layer 02: FastAPI & Clean Services */}
      <g transform="translate(212 235)" color={theme.mid.color} {...planeProps('02')}>
        <g className="stack-plane-inner">
          <use href={ref('lip')} fill={url('mid-edge')} y={theme.mid.bloomY || undefined} opacity={theme.mid.bloomOpacity} filter={url('bloom')} />
          <use href={ref('face')} fill={url('mid')} opacity={theme.mid.faceOpacity} />
          <use href={ref('board')} stroke={theme.mid.boardGlow} strokeWidth={theme.mid.boardGlowWidth} opacity={theme.mid.boardGlowOpacity} filter={url('glow')} />
          <use href={ref('board')} stroke={theme.mid.boardLine} strokeWidth={theme.mid.boardLineWidth} opacity={theme.mid.boardLineOpacity} />
          <use href={ref('lip')} fill={url('mid-edge')} opacity=".5" />
          <use href={ref('lip')} fill={url('glass')} stroke={url('mid-edge')} />
          <use href={ref('front')} y="18" stroke={url('mid-edge')} strokeWidth="2.8" filter={url('glow')} />
          <use href={ref('front')} y="18" stroke="white" strokeOpacity=".62" />
          <path d="M-184 0V18 M0 93V111 M184 0V18" stroke="white" strokeWidth="1.6" />
          <use href={ref('face')} fill={url('shine')} stroke={url('mid-edge')} strokeWidth="6" filter={url('glow')} opacity=".75" />
          <use href={ref('face')} fill="none" stroke={url('mid-edge')} strokeWidth="2.6" />
          <use href={ref('front')} stroke="white" strokeWidth="1.25" strokeOpacity=".8" />
          <use href={ref('links')} color={theme.mid.linksColor} />
        </g>
      </g>

      {/* Layer 01: Public Portal & Admin SPA with Varian B2 Hexagonal Crest */}
      <g transform="translate(212 114)" color={theme.top.color} {...planeProps('01')}>
        <g className="stack-plane-inner">
          <use href={ref('lip')} fill={theme.top.bloomFill} y={theme.top.bloomY || undefined} opacity={theme.top.bloomOpacity} filter={url('bloom')} />
          <use href={ref('face')} fill={url('top')} />
          <use href={ref('edge')} />
          <use href={ref('rim')} />
          <use href={ref('flare')} y="93" />
          {/* Varian B2 Hexagonal Folio Crest mapped cleanly onto isometric top plane */}
          <g transform="translate(0 -2) scale(1 0.56) rotate(-45) translate(-32 -32) scale(1.65) translate(-12.5 -12.5)">
            <g clipPath={url('hex-clip')}>
              <rect x="4" y="2" width="56" height="60" fill={url('hex-em')} />
              <polygon points="32,3 59,18.6 59,32.6" fill={url('hex-gold')} />
            </g>
            <path d="M 30.2 5.9 Q 32 4.8 33.8 5.9 L 54.3 17.7 Q 56.1 18.8 56.1 21.0 L 56.1 43.0 Q 56.1 45.2 54.3 46.3 L 33.8 58.1 Q 32 59.2 30.2 58.1 L 9.7 46.3 Q 7.9 45.2 7.9 43.0 L 7.9 21.0 Q 7.9 18.8 9.7 17.7 Z" fill="none" stroke="#faf0c8" strokeOpacity=".8" strokeWidth="1.2" />
            <path d="M 30.8 14.8 L 18 22.2 L 18 32.2 L 36.2 41.2 L 36.2 43.4 L 33.2 45.1 L 33.2 50.6 L 46 43.2 L 46 33.2 L 27.8 24.2 L 27.8 22.0 L 30.8 20.3 Z" fill="#ffffff" />
            <polygon points="33.2,14.8 46,22.2 46,29.4 33.2,22.0" fill="#efece2" />
            <polygon points="30.8,50.6 18,43.2 18,36.0 30.8,43.4" fill={url('hex-gold')} />
          </g>
        </g>
      </g>

      {GEOMETRY.callouts.map(([layer, y]) => (
        <g
          key={layer}
          className={active === layer ? 'stack-callout is-active' : 'stack-callout'}
          transform={`translate(362 ${y})`}
        >
          <use href={ref('callout')} />
        </g>
      ))}
    </svg>
  )
}
