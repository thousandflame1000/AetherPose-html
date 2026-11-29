import { useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  BookOpen,
  CheckCircle2,
  CircuitBoard,
  ExternalLink,
  FlaskConical,
  Gauge,
  Github,
  Menu,
  MonitorPlay,
  Network,
  ShieldCheck,
  X,
  XCircle
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts'
import '../App.css'
import {
  acceptanceMetrics,
  actionEvaluation,
  architectureNodes,
  closedPipeline,
  costRows,
  coverageFailures,
  cpuBackendRows,
  globalPoseComparison,
  hardwareChecks,
  literature,
  multiviewRows,
  oneTimeCost,
  performanceRows,
  reliabilityEvidence,
  replayRows,
  repositoryUrl,
  sourceLinks,
  supportedImuCounts,
  validationLayers
} from '../data/reportData'

type MultiviewFilter = 'all' | 'clear' | 'occluded' | 'dev' | 'heldout'
type RuntimeMetric = 'hz' | 'skipped'
type HardwareView = 'pcb' | 'schematic'
type DemoView = 'overview' | 'combat'

type TrialStats = {
  tp: number
  fn: number
  fp: number
  tn: number
}

const navItems = [
  ['overview', 'Overview'],
  ['architecture', 'Architecture'],
  ['literature', 'Research'],
  ['fusion', 'Fusion'],
  ['analysis', 'Evidence'],
  ['runtime', 'Runtime'],
  ['replay', 'Replay'],
  ['hardware', 'Hardware'],
  ['validation', 'Validation'],
  ['demo', 'Demo']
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
    title: 'Three.js WebUI 與遊戲大廳',
    caption: '3D 人體、追蹤器狀態、校正入口、16 種身體遊戲與來源標示整合在同一個本機頁面。'
  },
  combat: {
    src: `${import.meta.env.BASE_URL}assets/aetherpose-combat.webp`,
    title: 'Aether Combat',
    caption: '以手腳速度、高度與碰撞判定攻擊、防禦與閃避；來源中斷會暫停計分。'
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
          {entry.name}: {typeof entry.value === 'number' ? entry.value.toFixed(entry.dataKey === 'skipped' ? 0 : 2) : entry.value}
        </div>
      ))}
    </div>
  )
}

function formatPercent(value: number) {
  if (!Number.isFinite(value)) return '—'
  return `${(value * 100).toFixed(1)}%`
}

export default function Home() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [selectedNodeId, setSelectedNodeId] = useState(architectureNodes[0].id)
  const [selectedLiteratureId, setSelectedLiteratureId] = useState(literature[0].id)
  const [multiviewFilter, setMultiviewFilter] = useState<MultiviewFilter>('all')
  const [runtimeMetric, setRuntimeMetric] = useState<RuntimeMetric>('hz')
  const [runtimeGroup, setRuntimeGroup] = useState<'all' | 'two-round' | 'isolated'>('all')
  const [selectedImu, setSelectedImu] = useState('6')
  const [cameraWeight, setCameraWeight] = useState(62)
  const [imuWeight, setImuWeight] = useState(76)
  const [trackerCount, setTrackerCount] = useState(6)
  const [hardwareView, setHardwareView] = useState<HardwareView>('pcb')
  const [demoView, setDemoView] = useState<DemoView>('overview')
  const [trialStats, setTrialStats] = useState<TrialStats>({ tp: 18, fn: 2, fp: 2, tn: 18 })

  const selectedNode = architectureNodes.find((node) => node.id === selectedNodeId) ?? architectureNodes[0]
  const selectedLiterature = literature.find((item) => item.id === selectedLiteratureId) ?? literature[0]
  const selectedReplay = replayRows.find((row) => row.imu === selectedImu) ?? replayRows[2]

  const filteredMultiview = useMemo(() => {
    return multiviewRows.filter((row) => {
      if (multiviewFilter === 'all') return true
      if (multiviewFilter === 'clear') return row.split.includes('清楚')
      if (multiviewFilter === 'occluded') return row.split.includes('遮擋')
      if (multiviewFilter === 'dev') return row.split.includes('開發')
      return row.split.includes('未見')
    })
  }, [multiviewFilter])

  const filteredRuntime = useMemo(() => {
    return performanceRows.filter((row) => runtimeGroup === 'all' || row.group === runtimeGroup)
  }, [runtimeGroup])

  const cameraShare = cameraWeight / Math.max(cameraWeight + imuWeight, 1)
  const imuShare = imuWeight / Math.max(cameraWeight + imuWeight, 1)
  const fusionState = cameraShare > 0.72 ? '影像主導，IMU 用於修正旋轉' : imuShare > 0.72 ? 'IMU 主導，影像用於修正位置' : '雙來源競爭同一 SO(3) 旋轉'

  const variableLow = costRows.reduce((sum, row) => sum + row.low, 0)
  const variableHigh = costRows.reduce((sum, row) => sum + row.high, 0)
  const totalLow = variableLow * trackerCount + oneTimeCost.low
  const totalHigh = variableHigh * trackerCount + oneTimeCost.high

  const precision = trialStats.tp / Math.max(trialStats.tp + trialStats.fp, 1)
  const recall = trialStats.tp / Math.max(trialStats.tp + trialStats.fn, 1)
  const f1 = (2 * precision * recall) / Math.max(precision + recall, Number.EPSILON)
  const falseRate = trialStats.fp / Math.max(trialStats.fp + trialStats.tn, 1)
  const recallTarget = 0.9
  const falseTarget = 0.1
  const trialPassed = recall >= recallTarget && falseRate <= falseTarget
  const cpuChartRows = cpuBackendRows.map((row) => ({
    variant: row.mode,
    avgMs: Number(row.batch3.split(' / ')[0])
  }))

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
              <span>Interactive evidence report</span>
            </span>
          </a>
          <nav className={`topnav ${mobileNavOpen ? 'open' : ''}`} aria-label="報告章節">
            {navItems.map(([id, label]) => (
              <a key={id} className="nav-link" href={`#${id}`} onClick={() => setMobileNavOpen(false)}>
                {label}
              </a>
            ))}
          </nav>
          <div className="system-status" aria-label="系統狀態">
            <span className="status-pill"><span className="status-dot" /> software pass</span>
            <span className="status-pill"><span className="status-dot warn" /> perf open</span>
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
              <div className="kicker">Camera × variable IMU fusion</div>
              <h1>
                AetherPose
                <span>攝影機與慣性感測器融合之全身動作捕捉</span>
              </h1>
              <p className="hero-lede">
                這個互動報告整合目前專題的系統架構、文獻定位、Wahba 融合方法、合成多視角結果、效能診斷、可變 IMU 重播、自製追蹤器成本與後續驗證規劃。所有數值都保留來源邊界：<strong>合成、模擬、軟體驗收與真人實測不混用。</strong>
              </p>
              <div className="hero-actions">
                <a className="primary-action" href="#analysis">
                  查看數據證據 <ArrowDownRight size={16} />
                </a>
                <a className="secondary-action" href={repositoryUrl} target="_blank" rel="noreferrer">
                  GitHub 專案 <Github size={16} />
                </a>
              </div>
              <div className="metric-rack" aria-label="核心數據">
                <div className="metric-tile"><b>144/144</b><span>多視角合成測格完成</span></div>
                <div className="metric-tile"><b>22.31%</b><span>母關節宏平均誤差改善</span></div>
                <div className="metric-tile"><b>55.4 Hz</b><span>閉合流程模型吞吐</span></div>
                <div className="metric-tile"><b>NT$710–1,072</b><span>自製追蹤器首輪估算／顆</span></div>
              </div>
            </div>
            <div className="hero-visual">
              <div className="visual-frame">
                <img src={`${import.meta.env.BASE_URL}assets/aetherpose-overview.webp`} alt="AetherPose Three.js WebUI 介面與遊戲場景" />
                <div className="visual-overlay">
                  <span className="tag"><span className="status-dot" /> 9009 backend</span>
                  <span className="tag"><span className="status-dot" /> 9010 pose</span>
                  <span className="tag"><span className="status-dot warn" /> performance watch</span>
                </div>
              </div>
              <div className="live-strip">
                <div className="radar" aria-hidden="true" />
                <p><strong>LOCAL PIPELINE</strong>　影像本機處理；IMU 可選配；WebUI、Rust backend、Python fusion 與 OSC 輸出形成完整展示路徑。</p>
              </div>
            </div>
          </div>
        </section>

        <section id="architecture" className="section">
          <div className="section-inner">
            <SectionHeading index="01 / System map" title="系統不是單一模型，而是一條可觀測、可降級的資料鏈">
              點選架構節點可檢視每段的輸入、限制與實作責任。設計重點是：任何來源失效時，系統保留已知部位並揭露狀態，而不是用假資料填滿全身。
            </SectionHeading>
            <div className="architecture-layout">
              <div className="architecture-map" aria-label="AetherPose 系統架構圖">
                <div className="flow-column spread">
                  {nodeButton('camera')}
                  {nodeButton('imu')}
                </div>
                <div className="flow-arrow" aria-hidden="true" />
                <div className="flow-column spread">
                  {nodeButton('backend')}
                  {nodeButton('fusion')}
                  {nodeButton('globalpose')}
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

        <section id="literature" className="section section-alt">
          <div className="section-inner">
            <SectionHeading index="02 / Research position" title="文獻定位：不是重現某一個模型，而是補上可變輸入與工程容錯">
              相關研究分別解決視覺關鍵點、稀疏 IMU、物理約束與單目融合。AetherPose 的位置是把這些需求收斂成一套本機可執行、可驗證的混合追蹤系統。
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
                <div className="relation-box"><strong>與本專案的關係：</strong>{selectedLiterature.relation}</div>
                <a className="external-link" href={selectedLiterature.url} target="_blank" rel="noreferrer">
                  開啟論文來源 <ExternalLink size={14} />
                </a>
              </article>
            </div>
          </div>
        </section>

        <section id="fusion" className="section">
          <div className="section-inner">
            <SectionHeading index="03 / Fusion method" title="加權 Wahba：把骨架、IMU、時間先驗轉成同一個旋轉問題">
              每個觀測先轉成 SMPL 的 body-local 目標方向，再在世界座標中競爭；SVD 求出 SO(3) 閉式解，Gauss–Newton 只做有限修正，避免小樣本誤差被無限放大。
            </SectionHeading>
            <div className="fusion-layout">
              <div className="panel">
                <div className="panel-header">
                  <div>
                    <span className="kicker"><Network size={14} /> weighted SO(3) fit</span>
                    <h3>核心公式與收斂流程</h3>
                  </div>
                </div>
                <div className="formula-block">
                  min<sub>R ∈ SO(3)</sub>&nbsp; Σ<sub>i</sub> w<sub>i</sub> ‖ v<sub>i</sub> − R d<sub>i</sub> ‖²
                </div>
                <ul className="detail-list">
                  <li><strong>方向觀測：</strong>攝影機 FK、IMU 四元數、時間先驗與 GlobalPose 先驗都轉成 <code>(v, d, w)</code>。</li>
                  <li><strong>抗異常值：</strong>Cauchy heavy-tailed residual 抑制遮擋下的長尾誤差。</li>
                  <li><strong>有限修正：</strong>Gauss–Newton 最多 5 次；失敗時回退到上一幀或已知骨架。</li>
                  <li><strong>v2 保護：</strong>24 個 SMPL 母關節的旋轉不直接被末端關鍵點覆寫。</li>
                </ul>
              </div>
              <div className="slider-lab" aria-label="融合權重互動實驗">
                <div>
                  <span className="kicker"><FlaskConical size={14} /> interactive weight lab</span>
                  <h3>模擬來源權重如何改變融合信任</h3>
                </div>
                <div className="slider-row">
                  <div className="slider-label"><span>Camera observation</span><span>{cameraWeight}%</span></div>
                  <input
                    aria-label="攝影機觀測權重"
                    type="range"
                    min="0"
                    max="100"
                    value={cameraWeight}
                    onChange={(event) => setCameraWeight(Number(event.target.value))}
                  />
                </div>
                <div className="slider-row">
                  <div className="slider-label"><span>IMU observation</span><span>{imuWeight}%</span></div>
                  <input
                    aria-label="IMU 觀測權重"
                    type="range"
                    min="0"
                    max="100"
                    value={imuWeight}
                    onChange={(event) => setImuWeight(Number(event.target.value))}
                  />
                </div>
                <div className="weight-meter" aria-label="正規化權重比例">
                  <div className="weight-segment camera" style={{ width: `${cameraShare * 100}%` }}>camera {formatPercent(cameraShare)}</div>
                  <div className="weight-segment imu" style={{ width: `${imuShare * 100}%` }}>imu {formatPercent(imuShare)}</div>
                </div>
                <div className="status-note"><strong>目前狀態：</strong>{fusionState}。這個控制器是方法解說，不代表資料中的實際權重。</div>
                <div className="limitation-banner" style={{ minHeight: 0 }}>
                  <AlertTriangle size={20} />
                  <div><strong>關鍵限制</strong><br />IMU 觀測超過 250 ms、攝影機超過 300 ms 就不使用；缺少 GlobalPose 必要位置時直接停止全域模式。</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="analysis" className="section section-alt">
          <div className="section-inner">
            <SectionHeading index="04 / Synthetic evidence" title="多視角合成資料：相對改善成立，但絕對目標尚未達成">
              144 個測格全部完成，fusion v2 對四種資料切分的母關節誤差都下降；但仍有 94 格未達研究目標，且 5 個清楚視角格的相機覆蓋率偏低。
            </SectionHeading>
            <div className="chart-grid two">
              <div className="chart-panel">
                <div className="panel-header">
                  <div>
                    <span className="kicker"><Gauge size={14} /> fusion v1 → v2</span>
                    <h3>母關節平均誤差（度）</h3>
                  </div>
                  <div className="segmented" aria-label="篩選資料切分">
                    {([
                      ['all', '全部'],
                      ['clear', '清楚'],
                      ['occluded', '遮擋'],
                      ['dev', '開發'],
                      ['heldout', '未見']
                    ] as Array<[MultiviewFilter, string]>).map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        className="control-button"
                        aria-pressed={multiviewFilter === value}
                        onClick={() => setMultiviewFilter(value)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="chart-wrap">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={filteredMultiview} margin={{ top: 18, right: 12, left: -12, bottom: 4 }}>
                      <CartesianGrid stroke="#1a2540" vertical={false} />
                      <XAxis dataKey="split" tick={{ fill: '#9fb2bf', fontSize: 12, fontFamily: 'var(--font-mono)' }} tickLine={false} axisLine={{ stroke: '#2a3d5c' }} />
                      <YAxis domain={[0, 30]} tick={{ fill: '#9fb2bf', fontSize: 12, fontFamily: 'var(--font-mono)' }} tickLine={false} axisLine={false} />
                      <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(34,211,238,0.06)' }} />
                      <Legend wrapperStyle={{ color: '#9fb2bf', fontSize: 12 }} />
                      <ReferenceLine y={15} stroke="#fbbf24" strokeDasharray="4 4" label={{ value: 'target 15°', fill: '#fbbf24', fontSize: 11 }} />
                      <Bar dataKey="before" name="v1 baseline" fill="#f87171" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="after" name="v2 protected" fill="#22d3ee" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="panel">
                <div className="panel-header">
                  <div>
                    <span className="kicker"><AlertTriangle size={14} /> evidence boundary</span>
                    <h3>這張圖不能單獨宣稱真人可用</h3>
                  </div>
                </div>
                <div className="metric-rack">
                  <div className="metric-tile"><b>94/144</b><span>未達絕對研究目標</span></div>
                  <div className="metric-tile"><b>5</b><span>低相機覆蓋測格</span></div>
                  <div className="metric-tile"><b>25.64° → 19.92°</b><span>宏平均 before → after</span></div>
                  <div className="metric-tile"><b>合成資料</b><span>非真人動作實測</span></div>
                </div>
                <div className="coverage-list">
                  {coverageFailures.map((failure) => (
                    <div className="coverage-item" key={failure.cell}>
                      <XCircle size={18} color="#f87171" />
                      <span><strong>{failure.cell}</strong>　相機覆蓋率 {failure.fraction.toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="runtime" className="section">
          <div className="section-inner">
            <SectionHeading index="05 / Runtime diagnosis" title="效能已從不可用修到可展示，但穩定 ≥15 Hz 仍是未解問題">
              閉合流程診斷確認有效輸出與模型吞吐改善；瀏覽器環境測試則顯示 FPS 仍受測量方式、WebSocket 訊息量與瀏覽器效能影響。
            </SectionHeading>
            <div className="metric-rack" aria-label="閉合流程改善">
              <div className="metric-tile"><b>{closedPipeline.before.hz} → {closedPipeline.after.hz} Hz</b><span>模型吞吐 5s → 15s 窗口</span></div>
              <div className="metric-tile"><b>{closedPipeline.before.startup} → {closedPipeline.after.startup} s</b><span>啟動至穩定輸出</span></div>
              <div className="metric-tile"><b>{closedPipeline.before.valid.toFixed(1)}% → {closedPipeline.after.valid}%</b><span>有效姿態輸出比例</span></div>
              <div className="metric-tile"><b>{globalPoseComparison.after.hz} Hz / {globalPoseComparison.after.latency} ms</b><span>GlobalPose 吞吐／延遲</span></div>
            </div>
            <div className="chart-grid two">
              <div className="chart-panel">
                <div className="panel-header">
                  <div>
                    <span className="kicker"><Activity size={14} /> browser runtime</span>
                    <h3>瀏覽器量測：FPS 與跳過幀</h3>
                  </div>
                  <div className="segmented" aria-label="切換執行組別">
                    <button type="button" className="control-button" aria-pressed={runtimeGroup === 'all'} onClick={() => setRuntimeGroup('all')}>全部</button>
                    <button type="button" className="control-button" aria-pressed={runtimeGroup === 'two-round'} onClick={() => setRuntimeGroup('two-round')}>Two-round</button>
                    <button type="button" className="control-button" aria-pressed={runtimeGroup === 'isolated'} onClick={() => setRuntimeGroup('isolated')}>Isolated</button>
                  </div>
                </div>
                <div className="segmented" style={{ margin: '0 20px 10px' }} aria-label="切換量測指標">
                  <button type="button" className="control-button" aria-pressed={runtimeMetric === 'hz'} onClick={() => setRuntimeMetric('hz')}>FPS</button>
                  <button type="button" className="control-button" aria-pressed={runtimeMetric === 'skipped'} onClick={() => setRuntimeMetric('skipped')}>Skipped frames</button>
                </div>
                <div className="chart-wrap">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={filteredRuntime} margin={{ top: 18, right: 12, left: -8, bottom: 4 }}>
                      <CartesianGrid stroke="#1a2540" vertical={false} />
                      <XAxis dataKey="phase" tick={{ fill: '#9fb2bf', fontSize: 12, fontFamily: 'var(--font-mono)' }} tickLine={false} axisLine={{ stroke: '#2a3d5c' }} />
                      <YAxis tick={{ fill: '#9fb2bf', fontSize: 12, fontFamily: 'var(--font-mono)' }} tickLine={false} axisLine={false} />
                      <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(52,211,153,0.06)' }} />
                      {runtimeMetric === 'hz' && <ReferenceLine y={15} stroke="#fbbf24" strokeDasharray="4 4" label={{ value: '15 Hz', fill: '#fbbf24', fontSize: 11 }} />}
                      <Bar dataKey={runtimeMetric} name={runtimeMetric === 'hz' ? 'FPS' : 'Skipped frames'} fill={runtimeMetric === 'hz' ? '#34d399' : '#fbbf24'} radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="chart-panel">
                <div className="panel-header">
                  <div>
                    <span className="kicker"><ShieldCheck size={14} /> CPU backend</span>
                    <h3>姿態後端 CPU 成本</h3>
                  </div>
                </div>
                <div className="chart-wrap">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={cpuChartRows} layout="vertical" margin={{ top: 12, right: 42, left: 28, bottom: 12 }}>
                      <CartesianGrid stroke="#1a2540" horizontal={false} />
                      <XAxis type="number" hide />
                      <YAxis dataKey="variant" type="category" width={128} tick={{ fill: '#9fb2bf', fontSize: 11, fontFamily: 'var(--font-mono)' }} tickLine={false} axisLine={false} />
                      <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(34,211,238,0.06)' }} />
                      <Bar dataKey="avgMs" name="平均 ms" fill="#22d3ee" radius={[0, 6, 6, 0]}>
                        <LabelList dataKey="avgMs" position="right" formatter={(value: number) => `${value.toFixed(1)} ms`} fill="#e7f4f6" fontSize={11} />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
            <div className="limitation-banner">
              <AlertTriangle size={22} />
              <div><strong>未關閉風險：</strong>瀏覽器量測仍出現 9.8／12.5 Hz 階段，穩定 ≥15 Hz 尚未達成。GlobalPose 雖在診斷中從 {globalPoseComparison.before.hz} Hz 提升到 {globalPoseComparison.after.hz} Hz、延遲降至 {globalPoseComparison.after.latency} ms；因此「軟體驗收通過」不能等同「穩定 60 FPS 成品」。</div>
            </div>
          </div>
        </section>

        <section id="replay" className="section section-alt">
          <div className="section-inner">
            <SectionHeading index="06 / Variable IMU replay" title="同一 90 幀影像來源下，2 顆以上虛擬 IMU 可補滿 540 次姿態">
              這是固定來源的軟體重播，用來驗證可變 IMU 路徑、姿態輸出與 runner 成本；它不等於真實感測器雜訊或人體動作準確率。
            </SectionHeading>
            <div className="replay-grid">
              <div className="panel">
                <div className="panel-header">
                  <div>
                    <span className="kicker"><MonitorPlay size={14} /> replay condition</span>
                    <h3>選擇 IMU 配置</h3>
                  </div>
                </div>
                <div className="imu-selector" aria-label="選擇 IMU 數量">
                  {supportedImuCounts.map((count) => (
                    <button
                      key={count}
                      type="button"
                      className="imu-button"
                      aria-pressed={String(count) === selectedReplay.imu}
                      onClick={() => setSelectedImu(String(count))}
                    >
                      {count}
                      <span>IMU</span>
                    </button>
                  ))}
                </div>
                <div className="metric-rack">
                  <div className="metric-tile"><b>{selectedReplay.poses}</b><span>輸出姿態數</span></div>
                  <div className="metric-tile"><b>{formatPercent(selectedReplay.poses / 540)}</b><span>理論 540 次覆蓋</span></div>
                  <div className="metric-tile"><b>{selectedReplay.p95.toFixed(2)} ms</b><span>runner CPU p95</span></div>
                </div>
              </div>
              <div className="panel replay-stat" aria-live="polite">
                <div>
                  <span className="kicker">{selectedReplay.poses === 540 ? 'complete output' : 'camera-only partial'}</span>
                  <h3>{selectedReplay.imu} IMU replay</h3>
                </div>
                <p>{selectedReplay.note}；median {selectedReplay.median.toFixed(2)} ms，p95 {selectedReplay.p95.toFixed(2)} ms。</p>
                <div className="metric-grid">
                  <div className="metric-card"><span>source frames</span><strong>90</strong><span>RGB frames</span></div>
                  <div className="metric-card"><span>duration</span><strong>18 s</strong><span>camera 5 Hz</span></div>
                  <div className="metric-card"><span>virtual IMU</span><strong>30 Hz</strong><span>kinematic source</span></div>
                  <div className="metric-card"><span>status</span><strong>{selectedReplay.poses === 540 ? 'PASS' : 'PARTIAL'}</strong><span>software replay</span></div>
                </div>
              </div>
            </div>
            <div className="chart-panel" style={{ marginTop: 18 }}>
              <div className="panel-header">
                <div>
                  <span className="kicker"><Gauge size={14} /> output completeness</span>
                  <h3>姿態輸出數與 p95 成本</h3>
                </div>
              </div>
              <div className="chart-wrap short">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={replayRows} margin={{ top: 20, right: 12, left: -12, bottom: 4 }}>
                    <CartesianGrid stroke="#1a2540" vertical={false} />
                    <XAxis dataKey="imu" tick={{ fill: '#9fb2bf', fontSize: 12, fontFamily: 'var(--font-mono)' }} tickLine={false} axisLine={{ stroke: '#2a3d5c' }} />
                    <YAxis yAxisId="left" domain={[0, 560]} tick={{ fill: '#9fb2bf', fontSize: 12, fontFamily: 'var(--font-mono)' }} tickLine={false} axisLine={false} />
                    <YAxis yAxisId="right" orientation="right" domain={[0, 20]} tick={{ fill: '#9fb2bf', fontSize: 12, fontFamily: 'var(--font-mono)' }} tickLine={false} axisLine={false} />
                    <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(251,191,36,0.06)' }} />
                    <Legend wrapperStyle={{ color: '#9fb2bf', fontSize: 12 }} />
                    <Bar yAxisId="left" dataKey="poses" name="輸出姿態數" fill="#22d3ee" radius={[6, 6, 0, 0]} />
                    <Bar yAxisId="right" dataKey="p95" name="p95 ms" fill="#fbbf24" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </section>

        <section id="hardware" className="section">
          <div className="section-inner">
            <SectionHeading index="07 / Hardware & cost" title="自製追蹤器：六顆首輪估算 NT$4,262–6,432，但尚未完成硬體驗收">
              目前板卡是 45 × 48 mm 的兩層 provisional design；獨立檢查已通過，KiCad ERC/DRC、打樣、焊接、韌體與實際追蹤驗證仍待完成。
            </SectionHeading>
            <div className="hardware-layout">
              <div className="panel">
                <div className="panel-header">
                  <div>
                    <span className="kicker"><CircuitBoard size={14} /> design evidence</span>
                    <h3>PCB / schematic viewer</h3>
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
                <div className="coverage-list">
                  {hardwareChecks.map((check) => (
                    <div className="coverage-item" key={check.label}>
                      {check.status === 'PASS' ? <CheckCircle2 size={18} color="#34d399" /> : <XCircle size={18} color="#f87171" />}
                      <span><strong>{check.label} · {check.status}</strong>　{check.detail}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="cost-calculator">
                <div>
                  <span className="kicker"><Gauge size={14} /> budget model</span>
                  <h3>依追蹤器數量估算首輪成本</h3>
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
                  <table>
                    <thead>
                      <tr><th>項目</th><th>規格</th><th>單價估算</th></tr>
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
                <div className="status-note"><strong>邊界：</strong>這是 engineering budget，不是供應商正式報價；未含多次改版、壞品、工時與外殼。</div>
              </div>
            </div>
          </div>
        </section>

        <section id="validation" className="section section-alt">
          <div className="section-inner">
            <SectionHeading index="08 / Validation plan" title="軟體驗收已通過；下一步需要把動作評估與真人驗證分開做">
              最新完整軟體套件以 exit code 0 通過 768 項瀏覽器檢查與環境預檢；動作品質仍要用獨立 trial protocol 驗證召回率、誤判率與 F1。
            </SectionHeading>
            <div className="chart-grid two" style={{ marginBottom: 18 }}>
              <div className="panel">
                <div className="panel-header">
                  <div>
                    <span className="kicker"><ShieldCheck size={14} /> software acceptance</span>
                    <h3>已完成的軟體證據</h3>
                  </div>
                </div>
                <div className="metric-rack">
                  {acceptanceMetrics.map((metric) => (
                    <div className="metric-tile" key={metric.label}><b>{metric.value}</b><span>{metric.label}</span></div>
                  ))}
                </div>
                <div className="coverage-list">
                  {reliabilityEvidence.map((evidence) => (
                    <div className="coverage-item" key={evidence}>
                      <CheckCircle2 size={18} color="#34d399" />
                      <span>{evidence}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="panel">
                <div className="panel-header">
                  <div>
                    <span className="kicker"><FlaskConical size={14} /> validation layers</span>
                    <h3>證據層級不能混用</h3>
                  </div>
                </div>
                {validationLayers.map((layer) => (
                  <div className="validation-item" key={layer.id}>
                    <span>{layer.target}</span>
                    <div>
                      <strong>{layer.title}</strong>
                      <p>{layer.items.join('；')}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="validation-layout">
              <div className="panel">
                <div className="panel-header">
                  <div>
                    <span className="kicker">trial protocol</span>
                    <h3>深蹲 trial 判定規格</h3>
                  </div>
                </div>
                <div className="metric-grid">
                  <div className="metric-card"><span>positive</span><strong>{actionEvaluation.positives}</strong><span>有效深蹲／每人</span></div>
                  <div className="metric-card"><span>negative</span><strong>{actionEvaluation.negatives}</strong><span>非深蹲動作／每人</span></div>
                  <div className="metric-card"><span>recall target</span><strong>{actionEvaluation.recallTarget}</strong><span>每人</span></div>
                  <div className="metric-card"><span>false target</span><strong>{actionEvaluation.falseRateTarget}</strong><span>每人</span></div>
                </div>
                <ul className="detail-list">
                  <li><strong>參與者：</strong>{actionEvaluation.participants}</li>
                  <li><strong>限制：</strong>{actionEvaluation.note}</li>
                </ul>
              </div>
              <div className="trial-lab" aria-label="動作評估指標互動計算">
                <div>
                  <span className="kicker">interactive confusion matrix</span>
                  <h3>調整 trial 結果，立即檢查是否達標</h3>
                </div>
                <div className="trial-inputs">
                  {([
                    ['TP', 'tp'],
                    ['FN', 'fn'],
                    ['FP', 'fp'],
                    ['TN', 'tn']
                  ] as Array<[string, keyof TrialStats]>).map(([label, key]) => (
                    <label key={key}>
                      <span>{label}</span>
                      <input
                        aria-label={`${label} trial count`}
                        type="number"
                        min="0"
                        max="40"
                        value={trialStats[key]}
                        onChange={(event) => setTrialStats((current) => ({ ...current, [key]: Number(event.target.value) }))}
                      />
                    </label>
                  ))}
                </div>
                <div className="trial-results" aria-live="polite">
                  <div className="metric-tile"><b>{formatPercent(recall)}</b><span>Recall / Sensitivity</span></div>
                  <div className="metric-tile"><b>{formatPercent(precision)}</b><span>Precision</span></div>
                  <div className="metric-tile"><b>{formatPercent(f1)}</b><span>F1 score</span></div>
                  <div className="metric-tile"><b>{formatPercent(falseRate)}</b><span>Negative false rate</span></div>
                </div>
                <div className={`limitation-banner ${trialPassed ? 'success' : ''}`} style={{ minHeight: 0 }}>
                  {trialPassed ? <CheckCircle2 size={20} /> : <AlertTriangle size={20} />}
                  <div><strong>{trialPassed ? '目前達到 trial 目標' : '目前未達 trial 目標'}</strong><br />需 recall ≥90% 且 negative false-detection ≤10%；這仍不是連續動作品質或 3D 關節誤差。</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="demo" className="section">
          <div className="section-inner">
            <SectionHeading index="09 / Product demo" title="展示重點：追蹤、遊戲與狀態揭露在同一個本機 WebUI">
              WebUI 不只是視覺化骨架；它同時承擔校正、追蹤器註冊、CSV/OSC 控制、遊戲入口與來源狀態標示，讓「看得到結果」與「知道資料從哪裡來」同時成立。
            </SectionHeading>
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

        <section id="sources" className="section section-alt">
          <div className="section-inner">
            <SectionHeading index="10 / Sources & limits" title="資料來源公開可追溯，限制也必須同頁呈現">
              這個網頁刻意把 repository、論文、硬體文件與驗證狀態放在同一個入口；引用時可直接回到原始文件檢查。
            </SectionHeading>
            <div className="source-grid">
              {sourceLinks.map((link) => (
                <a key={link.url} className="source-card" href={link.url} target="_blank" rel="noreferrer">
                  <span>{link.url.includes('/docs/') ? 'DOCUMENT' : link.url.includes('/hardware/') ? 'HARDWARE' : 'REPOSITORY'}</span>
                  <strong>{link.label}</strong>
                  <span>{link.url.replace('https://github.com/thousandflame1000/aetherpose', 'GitHub')} <ExternalLink size={12} /></span>
                </a>
              ))}
            </div>
            <div className="limitation-banner">
              <AlertTriangle size={22} />
              <div>
                <strong>結論邊界：</strong>AetherPose 已證明可變 IMU 路徑、軟體驗收、合成融合改善與 Windows 展示流程可行；但瀏覽器穩定 FPS、真人準確率、實體硬體驗收與長時間使用可靠性仍未完成。
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <span>AetherPose interactive report · Camera + optional IMU full-body motion capture</span>
        <span>Local-first architecture · evidence-separated reporting</span>
      </footer>
    </div>
  )
}
