import { useState, type CSSProperties, type ReactNode } from 'react'
import {
  BookOpen,
  CircuitBoard,
  Cpu,
  ExternalLink,
  FlaskConical,
  Gamepad2,
  Gauge,
  Github,
  ListChecks,
  Menu,
  Network,
  X
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts'
import '../App.css'
import {
  architectureNodes,
  comparisonRows,
  costRows,
  games,
  hardwareCustom,
  hardwarePrototype,
  literature,
  oneTimeCost,
  placements,
  processingSteps,
  repositoryUrl,
  simulationSetup,
  sourceLinks,
  workflowSteps
} from '../data/reportData'

type HardwareView = 'pcb' | 'schematic'
type DemoView = 'overview' | 'combat'

const navItems = [
  ['overview', 'Overview'],
  ['architecture', 'Architecture'],
  ['hardware', 'Hardware'],
  ['workflow', 'Workflow'],
  ['method', 'Method'],
  ['results', 'Results'],
  ['games', 'Games'],
  ['literature', 'Research'],
  ['sources', 'Sources']
] as const

const accentMap = {
  cyan: '#22d3ee',
  mint: '#34d399',
  amber: '#fbbf24',
  red: '#f87171'
}

const demoAssets = {
  overview: {
    src: `${import.meta.env.BASE_URL}assets/aetherpose-overview.webp`,
    title: '網頁與遊戲選單',
    caption: '3D 人體、追蹤器狀態、校正入口與遊戲選單在同一個本機網頁。'
  },
  combat: {
    src: `${import.meta.env.BASE_URL}assets/aetherpose-combat.webp`,
    title: 'Combat',
    caption: '出拳、踢腿與防守動作的判定與回合結果。'
  }
}

function SectionHeading({ index, title, children }: { index: string; title: string; children: ReactNode }) {
  return (
    <div className="section-heading">
      <div className="section-index">{index}</div>
      <div>
        <h2>{title}</h2>
        <p>{children}</p>
      </div>
    </div>
  )
}

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="panel" style={{ padding: 12, borderRadius: 8 }}>
      <b style={{ display: 'block', color: '#f4fbfc', marginBottom: 6 }}>{label}</b>
      {payload.map((entry: any) => (
        <div key={entry.dataKey} style={{ color: entry.color, fontFamily: 'var(--font-mono)', fontSize: 12 }}>
          {entry.name}: {typeof entry.value === 'number' ? `${entry.value.toFixed(2)}°` : entry.value}
        </div>
      ))}
    </div>
  )
}

export default function Home() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [selectedNodeId, setSelectedNodeId] = useState(architectureNodes[0].id)
  const [selectedLiteratureId, setSelectedLiteratureId] = useState(literature[0].id)
  const [trackerCount, setTrackerCount] = useState(6)
  const [hardwareView, setHardwareView] = useState<HardwareView>('pcb')
  const [demoView, setDemoView] = useState<DemoView>('overview')

  const selectedNode = architectureNodes.find((node) => node.id === selectedNodeId) ?? architectureNodes[0]
  const selectedLiterature = literature.find((item) => item.id === selectedLiteratureId) ?? literature[0]

  const variableLow = costRows.reduce((sum, row) => sum + row.low, 0)
  const variableHigh = costRows.reduce((sum, row) => sum + row.high, 0)
  const totalLow = variableLow * trackerCount + oneTimeCost.low
  const totalHigh = variableHigh * trackerCount + oneTimeCost.high

  const nodeButton = (id: string) => {
    const node = architectureNodes.find((item) => item.id === id)!
    return (
      <button
        type="button"
        className="node-button"
        aria-pressed={selectedNode.id === node.id}
        onClick={() => setSelectedNodeId(node.id)}
        style={{ '--node-accent': accentMap[node.accent] } as CSSProperties}
      >
        <small>{node.eyebrow}</small>
        <strong>{node.label}</strong>
      </button>
    )
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#overview" aria-label="回到 AetherPose 總覽">
            <span className="brand-mark" aria-hidden="true" />
            <span className="brand-text">
              <strong>AetherPose</strong>
              <span>Full-body motion capture</span>
            </span>
          </a>
          <nav className={`topnav ${mobileNavOpen ? 'open' : ''}`} aria-label="報告章節">
            {navItems.map(([id, label]) => (
              <a key={id} className="nav-link" href={`#${id}`} onClick={() => setMobileNavOpen(false)}>
                {label}
              </a>
            ))}
          </nav>
          <div className="system-status" aria-label="系統配置">
            <span className="status-pill"><span className="status-dot" /> 6 IMU</span>
            <span className="status-pill"><span className="status-dot" /> 2 cameras</span>
          </div>
          <button
            type="button"
            className="mobile-nav-toggle"
            aria-label={mobileNavOpen ? '關閉章節導覽' : '開啟章節導覽'}
            aria-expanded={mobileNavOpen}
            onClick={() => setMobileNavOpen((open) => !open)}
          >
            {mobileNavOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      <main>
        <section id="overview" className="hero">
          <div className="hero-inner hero-grid">
            <div className="hero-copy">
              <div className="kicker">Camera × IMU full-body motion capture</div>
              <h1>
                AetherPose
                <span>攝影機與慣性感測器融合之全身動作捕捉</span>
              </h1>
              <p className="hero-lede">
                六顆穿戴式追蹤器與兩台相機量測全身動作。資料經藍牙傳到電腦，完成部位指派與身體校正後，由姿態服務算出全身骨架，直接驅動網頁上的 3D 人體與 16 種體感遊戲。
              </p>
              <div className="hero-actions">
                <a className="primary-action" href="#architecture">
                  系統架構
                </a>
                <a className="secondary-action" href={repositoryUrl} target="_blank" rel="noreferrer">
                  GitHub 專案 <Github size={16} />
                </a>
              </div>
              <div className="metric-rack" aria-label="核心數據">
                <div className="metric-tile"><b>6 顆</b><span>追蹤器：頭、骨盆、雙前臂、雙小腿</span></div>
                <div className="metric-tile"><b>100 Hz</b><span>追蹤器 BLE 傳送</span></div>
                <div className="metric-tile"><b>7–13%</b><span>相機＋IMU 比純 IMU 降低的四肢方向誤差（模擬評估）</span></div>
                <div className="metric-tile"><b>16 種</b><span>體感遊戲，另有 Combat 攻防</span></div>
              </div>
            </div>
            <div className="hero-visual">
              <div className="visual-frame">
                <img src={`${import.meta.env.BASE_URL}assets/aetherpose-overview.webp`} alt="AetherPose 網頁介面與遊戲場景" />
                <div className="visual-overlay">
                  <span className="tag"><span className="status-dot" /> 9009 backend</span>
                  <span className="tag"><span className="status-dot" /> 9010 pose</span>
                  <span className="tag"><span className="status-dot" /> 18080 web</span>
                </div>
              </div>
              <div className="live-strip">
                <div className="radar" aria-hidden="true" />
                <p><strong>END-TO-END</strong>　追蹤器硬體 → 韌體與 BLE → Rust 後端 → Python 姿態服務 → 網頁與體感遊戲。</p>
              </div>
            </div>
          </div>
        </section>

        <section id="architecture" className="section">
          <div className="section-inner">
            <SectionHeading index="01 / System map" title="系統架構：從感測輸入到網頁互動">
              點選各節點，檢視該段的輸入、輸出與實作內容。
            </SectionHeading>
            <div className="architecture-layout">
              <div className="architecture-map" aria-label="AetherPose 系統架構圖">
                <div className="flow-column spread">
                  {nodeButton('tracker')}
                  {nodeButton('camera')}
                </div>
                <div className="flow-arrow" aria-hidden="true" />
                <div className="flow-column spread">
                  {nodeButton('backend')}
                  {nodeButton('pose')}
                </div>
                <div className="flow-arrow" aria-hidden="true" />
                <div className="flow-column spread">
                  {nodeButton('webui')}
                  {nodeButton('outputs')}
                </div>
              </div>
              <aside className="panel node-inspector" aria-live="polite">
                <div>
                  <span className="kicker">{selectedNode.eyebrow}</span>
                  <h3>{selectedNode.label}</h3>
                </div>
                <p>{selectedNode.summary}</p>
                <div className="mini-metrics">
                  {selectedNode.metrics.map(([value, label]) => (
                    <div key={label}><b>{value}</b><span>{label}</span></div>
                  ))}
                </div>
                <ul className="detail-list">
                  {selectedNode.details.map((detail) => <li key={detail}>{detail}</li>)}
                </ul>
              </aside>
            </div>
          </div>
        </section>

        <section id="hardware" className="section section-alt">
          <div className="section-inner">
            <SectionHeading index="02 / Hardware" title="追蹤器硬體：Nano 原型與自製電路板設計">
              現有追蹤器以 Arduino Nano 33 BLE 為核心，裝進 3D 列印外殼；另完成整合運算、九軸感測與電源的自製電路板設計。
            </SectionHeading>
            <div className="grid-2" style={{ marginBottom: 18 }}>
              <div className="panel">
                <div className="panel-header">
                  <div>
                    <span className="kicker"><Cpu size={14} /> prototype</span>
                    <h3>現有追蹤器</h3>
                  </div>
                </div>
                <ul className="detail-list panel-body">
                  {hardwarePrototype.map((part) => (
                    <li key={part.label}><strong>{part.label}</strong>：{part.detail}</li>
                  ))}
                </ul>
              </div>
              <div className="panel">
                <div className="panel-header">
                  <div>
                    <span className="kicker"><CircuitBoard size={14} /> custom PCB</span>
                    <h3>自製追蹤器電路板</h3>
                  </div>
                </div>
                <ul className="detail-list panel-body">
                  {hardwareCustom.map((part) => (
                    <li key={part.label}><strong>{part.label}</strong>：{part.detail}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="hardware-layout">
              <div className="panel">
                <div className="panel-header">
                  <div>
                    <span className="kicker"><CircuitBoard size={14} /> design files</span>
                    <h3>PCB／電路圖</h3>
                  </div>
                  <div className="segmented" aria-label="切換硬體圖">
                    <button type="button" className="control-button" aria-pressed={hardwareView === 'pcb'} onClick={() => setHardwareView('pcb')}>PCB</button>
                    <button type="button" className="control-button" aria-pressed={hardwareView === 'schematic'} onClick={() => setHardwareView('schematic')}>Schematic</button>
                  </div>
                </div>
                <div className="hardware-image">
                  <img
                    src={`${import.meta.env.BASE_URL}assets/${hardwareView === 'pcb' ? 'custom-tracker-pcb.webp' : 'custom-tracker-schematic.webp'}`}
                    alt={hardwareView === 'pcb' ? 'AetherPose 自製追蹤器 PCB 佈線圖' : 'AetherPose 自製追蹤器電路圖'}
                  />
                </div>
              </div>
              <div className="cost-calculator">
                <div>
                  <span className="kicker"><Gauge size={14} /> budget model</span>
                  <h3>自製電路板首輪成本估算</h3>
                </div>
                <div className="slider-row">
                  <div className="slider-label"><span>Tracker count</span><span>{trackerCount} 顆</span></div>
                  <input
                    aria-label="追蹤器數量"
                    type="range"
                    min="1"
                    max="12"
                    value={trackerCount}
                    onChange={(event) => setTrackerCount(Number(event.target.value))}
                  />
                </div>
                <div className="cost-total">
                  <span>Estimated total</span>
                  <b>NT${totalLow.toLocaleString('zh-TW')}–{totalHigh.toLocaleString('zh-TW')}</b>
                  <span>含一次性工具與預備成本</span>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr><th>項目</th><th>說明</th><th>單顆估算</th></tr>
                    </thead>
                    <tbody>
                      {costRows.map((row) => (
                        <tr key={row.item}>
                          <td>{row.item}</td>
                          <td>{row.note}</td>
                          <td>NT${row.low}–{row.high}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="status-note">估算依參考價，不是供應商正式報價。</div>
              </div>
            </div>
          </div>
        </section>

        <section id="workflow" className="section">
          <div className="section-inner">
            <SectionHeading index="03 / Workflow" title="穿戴與使用流程：連線、部位指派與身體校正">
              每筆資料都帶著裝置 ID；後端依使用者指派的部位，把每顆追蹤器的資料對到正確的骨骼。
            </SectionHeading>
            <div className="grid-4" style={{ marginBottom: 18 }}>
              {workflowSteps.map((item) => (
                <div className="metric-card" key={item.step}>
                  <span>{item.step}</span>
                  <strong>{item.title}</strong>
                  <span>{item.detail}</span>
                </div>
              ))}
            </div>
            <div className="panel">
              <div className="panel-header">
                <div>
                  <span className="kicker"><ListChecks size={14} /> placement</span>
                  <h3>六個配戴部位</h3>
                </div>
              </div>
              <div className="metric-rack">
                {placements.map((place) => (
                  <div className="metric-tile" key={place}><b>{place}</b><span>1 顆追蹤器</span></div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="method" className="section section-alt">
          <div className="section-inner">
            <SectionHeading index="04 / Method" title="姿態服務的三項處理">
              GlobalPose 由六顆 IMU 推出全身骨架後，依序進行時間差補償、感測器方向修正與相機修正。時間差補償採用既有方法；後兩項為本專題提出。
            </SectionHeading>
            <div className="grid-3">
              {processingSteps.map((step) => (
                <div className="panel" key={step.id}>
                  <div className="panel-header">
                    <div>
                      <span className="kicker"><Network size={14} /> {step.origin}</span>
                      <h3>{step.title}</h3>
                    </div>
                  </div>
                  <p className="panel-body" style={{ paddingBottom: 0 }}>{step.summary}</p>
                  <ul className="detail-list panel-body">
                    {step.items.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="results" className="section">
          <div className="section-inner">
            <SectionHeading index="05 / Results" title="模擬評估：三種輸入的四肢方向誤差">
              以公開動作資料的真值合成感測資料，比較純雙相機、純 IMU 與相機＋IMU。五組動作中，相機＋IMU 都比純 IMU 低 0.9–1.9°（7–13%），也比純雙相機低 56–65%。
            </SectionHeading>
            <div className="grid-2">
              <div className="chart-panel">
                <div className="panel-header">
                  <div>
                    <span className="kicker"><Gauge size={14} /> limb direction error</span>
                    <h3>各組平均四肢方向誤差（°），越低越好</h3>
                  </div>
                </div>
                <div className="chart-wrap">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={comparisonRows} margin={{ top: 18, right: 12, left: -12, bottom: 4 }}>
                      <CartesianGrid stroke="#1a2540" vertical={false} />
                      <XAxis dataKey="group" tick={{ fill: '#9fb2bf', fontSize: 11, fontFamily: 'var(--font-mono)' }} tickLine={false} axisLine={{ stroke: '#2a3d5c' }} />
                      <YAxis domain={[0, 35]} tick={{ fill: '#9fb2bf', fontSize: 12, fontFamily: 'var(--font-mono)' }} tickLine={false} axisLine={false} />
                      <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(34,211,238,0.06)' }} />
                      <Legend wrapperStyle={{ color: '#9fb2bf', fontSize: 12 }} />
                      <Bar dataKey="camera" name="純雙相機" fill="#f87171" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="imu" name="純 IMU" fill="#22d3ee" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="combined" name="相機＋IMU" fill="#fbbf24" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="panel">
                <div className="panel-header">
                  <div>
                    <span className="kicker"><FlaskConical size={14} /> per group</span>
                    <h3>相機＋IMU 與純 IMU 的差距</h3>
                  </div>
                </div>
                <div className="table-wrap" style={{ margin: '18px' }}>
                  <table className="data-table">
                    <thead>
                      <tr><th>動作組</th><th>純 IMU</th><th>相機＋IMU</th><th>降低</th><th>30 次中較低</th></tr>
                    </thead>
                    <tbody>
                      {comparisonRows.map((row) => (
                        <tr key={row.group}>
                          <td>{row.group}</td>
                          <td>{row.imu.toFixed(2)}°</td>
                          <td>{row.combined.toFixed(2)}°</td>
                          <td>{(row.imu - row.combined).toFixed(2)}°</td>
                          <td>{row.wins} 次</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <ul className="detail-list panel-body">
                  {simulationSetup.map((item) => <li key={item}>{item}</li>)}
                </ul>
                <div className="status-note" style={{ margin: '0 18px 18px' }}>純雙相機：兩台相機三角定位的骨骼方向。純 IMU：GlobalPose 加 IMU 處理，不用相機。相機＋IMU：同一路徑再以雙相機修正。</div>
              </div>
            </div>
          </div>
        </section>

        <section id="games" className="section section-alt">
          <div className="section-inner">
            <SectionHeading index="06 / Games" title="網頁與體感遊戲：同一組關節驅動人體與判定">
              玩家在網頁選擇遊戲、開始回合；畫面顯示目標、剩餘時間與即時分數，3D 人體跟著玩家動作。16 種遊戲共用同一副骨架，各自定義動作與得分方式。
            </SectionHeading>
            <div className="grid-2" style={{ marginBottom: 18 }}>
              {games.map((game) => (
                <div className="panel" key={game.title}>
                  <div className="panel-header">
                    <div>
                      <span className="kicker"><Gamepad2 size={14} /> game</span>
                      <h3>{game.title}</h3>
                    </div>
                  </div>
                  <p className="panel-body">{game.detail}</p>
                </div>
              ))}
            </div>
            <div className="demo-tabs">
              <div className="segmented" aria-label="切換展示畫面">
                {(Object.keys(demoAssets) as DemoView[]).map((key) => (
                  <button key={key} type="button" className="control-button" aria-pressed={demoView === key} onClick={() => setDemoView(key)}>
                    {demoAssets[key].title}
                  </button>
                ))}
              </div>
              <div className="demo-stage">
                <img src={demoAssets[demoView].src} alt={demoAssets[demoView].title} />
                <div className="demo-caption"><strong>{demoAssets[demoView].title}</strong><br />{demoAssets[demoView].caption}</div>
              </div>
            </div>
          </div>
        </section>

        <section id="literature" className="section">
          <div className="section-inner">
            <SectionHeading index="07 / Research" title="相關研究與採用的方法">
              點選各篇，檢視研究內容與本系統的關係。
            </SectionHeading>
            <div className="literature-layout">
              <div className="literature-list" role="list" aria-label="相關研究列表">
                {literature.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="literature-button"
                    aria-pressed={selectedLiterature.id === item.id}
                    onClick={() => setSelectedLiteratureId(item.id)}
                  >
                    <b>{item.title}</b>
                    <span>{item.year} · {item.role}</span>
                  </button>
                ))}
              </div>
              <article className="panel literature-detail" aria-live="polite">
                <div>
                  <span className="kicker"><BookOpen size={14} /> {selectedLiterature.venue}</span>
                  <h3>{selectedLiterature.title}</h3>
                </div>
                <div className="quote-block">{selectedLiterature.evidence}</div>
                <div className="relation-box"><strong>與本系統的關係：</strong>{selectedLiterature.relation}</div>
                <a className="external-link" href={selectedLiterature.url} target="_blank" rel="noreferrer">
                  開啟論文來源 <ExternalLink size={14} />
                </a>
              </article>
            </div>
          </div>
        </section>

        <section id="sources" className="section section-alt">
          <div className="section-inner">
            <SectionHeading index="08 / Sources" title="原始碼、硬體與資料集">
              程式碼、硬體設計與評估使用的動作資料集。
            </SectionHeading>
            <div className="source-grid">
              {sourceLinks.map((link) => (
                <a key={link.url} className="source-card" href={link.url} target="_blank" rel="noreferrer">
                  <span>{link.url.includes('/hardware/') ? 'HARDWARE' : link.url.startsWith(repositoryUrl) ? 'REPOSITORY' : 'EXTERNAL'}</span>
                  <strong>{link.label}</strong>
                  <span>{link.url.replace(repositoryUrl, 'GitHub')} <ExternalLink size={12} /></span>
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <span>AetherPose · Camera + IMU full-body motion capture</span>
        <span>國立臺東大學資訊工程學系 · 115 學年度資訊專題</span>
      </footer>
    </div>
  )
}
