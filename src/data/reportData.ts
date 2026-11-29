export type ArchitectureNode = {
  id: string
  label: string
  eyebrow: string
  summary: string
  details: string[]
  metrics: Array<[string, string]>
  accent: 'cyan' | 'mint' | 'amber' | 'red'
}

export type LiteratureItem = {
  id: string
  title: string
  year: string
  venue: string
  role: string
  evidence: string
  relation: string
  url: string
}

export const repositoryUrl = 'https://github.com/thousandflame1000/aetherpose'

export const architectureNodes: ArchitectureNode[] = [
  {
    id: 'camera',
    label: 'Camera + MediaPipe',
    eyebrow: 'LOCAL VISION',
    summary: 'Pose Landmarker Full 在本機產生 33 個人體點、可見度與存在度；影像不上傳雲端。',
    details: [
      '影像觀測超過 300 ms 即排除，出鏡與低可信部位會降低權重。',
      '單鏡頭人體點是相對骨盆估計，不保證絕對尺度或場景位置。',
      '臉部平面可補足頭部方向，但低可信臉部不參與。'
    ],
    metrics: [
      ['33', 'body keypoints'],
      ['300 ms', 'freshness limit'],
      ['Local', 'image processing']
    ],
    accent: 'cyan'
  },
  {
    id: 'imu',
    label: '可變 IMU 追蹤器',
    eyebrow: 'SPARSE INERTIAL',
    summary: '支援 0、1、2、4、6、7、12、19 顆等已測配置；每個部位最多一顆，未校正不參與。',
    details: [
      'IMU 資料超過 250 ms 即排除，缺資料不用 T-pose 或假量測填補。',
      'Nano 33 BLE 原始左手系資料會先轉入已校正世界座標。',
      '可變數量不代表任意位置免校正，也不代表少數 IMU 可完整觀測全身。'
    ],
    metrics: [
      ['19', 'body slots'],
      ['250 ms', 'freshness limit'],
      ['100 Hz', 'BLE target']
    ],
    accent: 'mint'
  },
  {
    id: 'backend',
    label: 'Rust 後端 aetherpose.exe',
    eyebrow: 'STATE + I/O',
    summary: '負責 BLE／UDP、追蹤器指派、設定、IK、OSC、CSV 錄製與本機 WebSocket。',
    details: [
      '9009 只接受本機頁面；UDP 9003／9002 在不信任網路需以防火牆限制。',
      'NaN、無限值與非法四元數會被丟棄，不進入濾波或 IK。',
      '錄音式批次、設定範圍與 WebSocket Origin 皆有防護。'
    ],
    metrics: [
      ['ws :9009', 'backend state'],
      ['UDP :9003', 'tracker input'],
      ['CSV', 'recording']
    ],
    accent: 'amber'
  },
  {
    id: 'fusion',
    label: 'Python HybridRunner',
    eyebrow: 'WEIGHTED FUSION',
    summary: '把影像骨段、已校正 IMU、時間先驗與 GlobalPose 先驗轉成方向觀測，逐關節解加權 Wahba。',
    details: [
      'SVD 解位於 SO(3)，前向運動學保留 SMPL 固定骨長。',
      'Cauchy heavy-tailed residual 降低異常值拉力；Gauss–Newton 最多五步。',
      'Fusion v2 加入影像／IMU 一致性與母關節保護。'
    ],
    metrics: [
      ['24', 'SMPL joints'],
      ['SO(3)', 'rotation fit'],
      ['≤5', 'GN iterations']
    ],
    accent: 'cyan'
  },
  {
    id: 'globalpose',
    label: 'GlobalPose 先驗',
    eyebrow: 'PHYSICS PRIOR',
    summary: '只有雙前臂、雙小腿、頭與 Hip 0 六個位置同時有效時才採用姿態與位移先驗。',
    details: [
      'Chest 2 不會冒充骨盆；任一必要位置缺失即退出。',
      '官方 GPNet 與原生物理求解器保留在隔離環境。',
      '融合後的輸出不宣稱等同完整 GlobalPose 物理優化。'
    ],
    metrics: [
      ['6', 'required slots'],
      ['Hip 0', 'required'],
      ['CUDA/CPU', 'runtime']
    ],
    accent: 'mint'
  },
  {
    id: 'webui',
    label: 'Three.js WebUI',
    eyebrow: 'INTERACTION',
    summary: '顯示 3D 人體、追蹤器狀態、校正流程、16 種身體遊戲與 Combat 對戰。',
    details: [
      '18080 提供本機頁面與工具 API；9010 提供姿態串流。',
      '來源中斷時顯示部分追蹤並暫停計分，不把示範資料混成實測。',
      '頁面可直接蒙皮 SMPL mesh，姿態訊息只需傳 24 個關節旋轉。'
    ],
    metrics: [
      ['18080', 'local web'],
      ['ws :9010', 'pose stream'],
      ['16', 'body games']
    ],
    accent: 'cyan'
  },
  {
    id: 'outputs',
    label: '外部輸出',
    eyebrow: 'APPLICATION',
    summary: 'OSC 可輸出至 VRChat；CSV 保存骨架；Quest 頭顯橋接以 UDP 9002 進入。',
    details: [
      'OSC 依 VRChat Tracker 規格輸出髖、胸、雙腳、雙膝、雙肘與 head。',
      'Quest 資料超過 500 ms 不使用，避免舊姿態永久固定頭手。',
      '輸出可用，但真人精度與端到端延遲仍需獨立實測。'
    ],
    metrics: [
      ['OSC :9000', 'VRChat'],
      ['UDP :9002', 'Quest bridge'],
      ['500 ms', 'headset limit']
    ],
    accent: 'red'
  }
]

export const literature: LiteratureItem[] = [
  {
    id: 'mediapipe',
    title: 'MediaPipe / BlazePose',
    year: '2019 / 2020',
    venue: 'Google / arXiv',
    role: '視覺基礎',
    evidence: '33 個身體關鍵點；BlazePose 在 Pixel 2 上可超過 30 FPS。',
    relation: 'AetherPose 用它取得本機影像觀測，但把遮擋與低可信點當成權重問題，而不是唯一真值。',
    url: 'https://arxiv.org/abs/2006.10204'
  },
  {
    id: 'transpose',
    title: 'TransPose',
    year: '2021',
    venue: 'ACM TOG',
    role: '稀疏 IMU 基準',
    evidence: '以六顆慣性感測器即時估計 3D 人體位移與姿態。',
    relation: '舊流程保留作回歸參考；新版本預設改為 HybridRunner，不再把 TransPose 當唯一推論來源。',
    url: 'https://dl.acm.org/doi/abs/10.1145/3450626.3459786'
  },
  {
    id: 'pip',
    title: 'Physical Inertial Poser',
    year: '2022',
    venue: 'CVPR',
    role: '物理約束',
    evidence: '以 physics-aware 方法改善稀疏 IMU 追蹤的全身姿態與位移合理性。',
    relation: '提供「物理先驗能限制漂移與不合理運動」的研究背景；本專案不重現其完整方法。',
    url: 'https://ieeexplore.ieee.org/abstract/document/9879760/'
  },
  {
    id: 'robustcap',
    title: 'Pan et al. / RobustCap',
    year: '2023',
    venue: 'SIGGRAPH Asia',
    role: '單鏡頭＋稀疏 IMU 融合',
    evidence: '使用單目影像與六顆 IMU，以雙座標融合與退化回饋處理遮擋。',
    relation: 'AetherPose 與它同屬混合追蹤，但重點放在可變 IMU 數量、可解釋權重與本機系統整合。',
    url: 'https://dl.acm.org/doi/abs/10.1145/3610548.3618145'
  },
  {
    id: 'diffusionposer',
    title: 'DiffusionPoser',
    year: '2024',
    venue: 'CVPR',
    role: '可變感測器數量',
    evidence: '支援預定位置中 1–13 顆 IMU 組合，使用 autoregressive diffusion 重建動作。',
    relation: '證明可變稀疏感測器是重要方向；AetherPose 採工程融合基線，未接入此學習模型。',
    url: 'https://arxiv.org/abs/2308.16682'
  },
  {
    id: 'globalpose-paper',
    title: 'Global motion with physics',
    year: '2025',
    venue: 'ACM TOG',
    role: '全局運動先驗',
    evidence: '以物理最佳化改善六顆 IMU 的全局位移與接觸合理性。',
    relation: 'GlobalPose 在 AetherPose 中只在六個必要位置齊備時提供先驗，不補假資料。',
    url: 'https://dl.acm.org/doi/abs/10.1145/3730822'
  }
]

export const multiviewRows = [
  { split: '開發｜清楚', before: 25.5045, after: 18.7055, improvement: 26.658, cells: 36 },
  { split: '開發｜遮擋', before: 26.2731, after: 21.142, improvement: 19.53, cells: 36 },
  { split: '未見｜清楚', before: 25.1047, after: 19.0693, improvement: 24.041, cells: 36 },
  { split: '未見｜遮擋', before: 25.6678, after: 20.7566, improvement: 19.134, cells: 36 }
]

export const coverageFailures = [
  { cell: 'prone_press / back / clear', fraction: 26.7 },
  { cell: 'prone_reach / back / clear', fraction: 43.3 },
  { cell: 'supine_reach / low / clear', fraction: 60.0 },
  { cell: 'supine_reach / front / clear', fraction: 63.3 },
  { cell: 'side_reach / side / clear', fraction: 73.3 }
]

export const closedPipeline = {
  before: { seconds: 5, hz: 3.6, valid: 31.3433, startup: 40.42 },
  after: { seconds: 15, hz: 55.4, valid: 100, startup: 5.14, inputFrames: 900, inputHz: 60, latency: 16 }
}

export const globalPoseComparison = {
  before: { hz: 5.8, active: 66.4336, frames: 286, combined: 190, latency: 156, dropped: 901, completed: 31, poseFps: 68 },
  after: { hz: 55.4, active: 100, frames: 900, combined: 900, latency: 16, dropped: 314, completed: 830, poseFps: 112.4 }
}

export const performanceRows = [
  { phase: '無測試瀏覽器', hz: 60.0, skipped: 0, group: 'two-round' },
  { phase: '繪圖 1', hz: 56.8, skipped: 12, group: 'two-round' },
  { phase: '恢復繪圖 1', hz: 38.8, skipped: 0, group: 'two-round' },
  { phase: '繪圖 2', hz: 16.8, skipped: 21, group: 'two-round' },
  { phase: '恢復繪圖 2', hz: 12.5, skipped: 169, group: 'two-round' },
  { phase: '獨立無瀏覽器', hz: 41.4, skipped: 0, group: 'isolated' },
  { phase: '獨立繪圖', hz: 9.8, skipped: 120, group: 'isolated' },
  { phase: '抑制繪圖', hz: 26.0, skipped: 0, group: 'isolated' },
  { phase: '獨立恢復', hz: 21.9, skipped: 19, group: 'isolated' }
]

export const cpuBackendRows = [
  { mode: 'FP32 MKLDNN', batch3: '58.7 / 41.4 ms', batch8: '52.4 / 58.5 ms', decision: '既有路徑' },
  { mode: 'FP32 關閉 MKLDNN', batch3: '101.7 / 73.5 ms', batch8: '94.5 / 91.5 ms', decision: '更慢，未採用' },
  { mode: 'INT8 組內 FP32', batch3: '36.3 / 35.6 ms', batch8: '39.2 / 39.1 ms', decision: '比較參考' },
  { mode: 'INT8 LSTM + Linear', batch3: '93.8 / 96.1 ms', batch8: '110.7 / 117.8 ms', decision: '超過偏差門檻' }
]

export const replayRows = [
  { imu: '0', poses: 64, median: 0.03, p95: 12.99, note: '只靠相機；完全遮蔽時不新增航向回饋' },
  { imu: '2', poses: 540, median: 10.89, p95: 16.71, note: '少量 IMU 即可補滿 18 秒重播姿態' },
  { imu: '6', poses: 540, median: 11.34, p95: 17.64, note: '六顆是 GlobalPose 先驗必要配置' },
  { imu: '19', poses: 540, median: 9.68, p95: 14.52, note: '覆蓋所有後端部位；不代表任意穿戴免校正' }
]

export const supportedImuCounts = [0, 1, 2, 4, 6, 7, 12, 19]

export const costRows = [
  { item: '板上電子料', low: 382, high: 382, note: '約 US$10.91；含主要 IC 參考價與預留價' },
  { item: 'PCB 裸板分攤', low: 25, high: 50, note: '小量分攤，未含特殊製程' },
  { item: '電池＋NTC／線束', low: 60, high: 100, note: '250 mAh、受保護、三芯定義需核對' },
  { item: '組裝變動成本', low: 80, high: 160, note: 'QFN／LGA 回焊與檢查' },
  { item: '運費／稅費／耗損', low: 30, high: 80, note: '非正式供應商報價' }
]

export const oneTimeCost = { low: 800, high: 1800 }

export const hardwareChecks = [
  { label: '獨立連通／間距檢查', status: 'PASS', detail: '28 nets、588 routed segments、38 vias、最小保守銅距約 0.1507 mm' },
  { label: 'KiCad ERC / DRC', status: 'PENDING', detail: '仍需實際開檔、規則核對與供電回流審閱' },
  { label: '封裝與機構 1:1', status: 'PENDING', detail: 'QFN／LGA land pattern、天線突出與外殼間隙需複核' },
  { label: '韌體與 BLE', status: 'PENDING', detail: '尚未交付可燒錄韌體；六顆同連、100 Hz 與延遲待測' },
  { label: '穿戴驗證', status: 'PENDING', detail: '不可把自動佈線連通性當成電氣性能或穿戴精度驗收' }
]

export const acceptanceMetrics = [
  { label: '最新完整軟體驗收', value: 'exit 0', note: 'graduation-software-scope-full-20261015.log' },
  { label: '瀏覽器檢查', value: '768 × 2', note: '兩種尺寸皆通過' },
  { label: '環境預檢', value: '3 項', note: '全部通過' },
  { label: '固定深蹲模擬', value: '5 分', note: '20 秒、已校正、模擬來源' },
  { label: '環境跳過', value: '1 項', note: 'Windows symlink 測試' },
  { label: '效能一致性', value: '未通過', note: '仍有 9.8／21.9 Hz 階段與輸入略過' }
]

export const reliabilityEvidence = [
  '400 個 malformed／極端命令後，後端仍維持設定範圍並持續運行。',
  '3000 個 hostile UDP datagrams 沒有建立假追蹤器或假頭顯姿態。',
  'WebSocket 9009／9010 只接受本機頁面或無 Origin 程式，其他 Origin 回 403。',
  '錄製批次大小與寫入間隔被限制在頁面範圍，避免惡意參數配置巨大緩衝。',
  '六顆 100 Hz 模擬輸入形成 600 packets/s，釋放版後端約三分之一核心、16 MB。'
]

export const validationLayers = [
  {
    id: 'hardware',
    title: '硬體鏈路',
    target: '斷線後穩定恢復',
    items: ['六顆 IMU 實穿 5–10 分鐘', '記錄 BLE 掉包、逾時、重連時間', '量測靜止漂移與重新配戴一致性', '回報端到端 P50／P95 延遲']
  },
  {
    id: 'accuracy',
    title: '姿態精度',
    target: '誤差是否集中在母關節',
    items: ['T-pose、深蹲、揮手、轉身、出拳', '逐關節角度 MAE／RMSE／P95', '骨盆、肩、肘、膝分開報告', '清楚、遮擋、離鏡分別統計']
  },
  {
    id: 'application',
    title: '應用成效',
    target: '追蹤狀態是否影響操作結果',
    items: ['16 種身體遊戲各 3 回合', '記錄 FPS、掉幀與誤觸發率', '完整／部分追蹤分開計分', '檢查 OSC、VRChat 與 CSV 完整性']
  }
]

export const actionEvaluation = {
  positives: 20,
  negatives: 20,
  participants: '至少 3 人',
  recallTarget: '≥ 90%',
  falseRateTarget: '≤ 10%',
  note: '二元試次統計不等於連續事件偵測準確率，也不是 3D 關節精度。'
}

export const sourceLinks = [
  { label: 'GitHub Repository', url: repositoryUrl },
  { label: 'Hybrid Runtime', url: `${repositoryUrl}/blob/main/docs/hybrid-runtime.md` },
  { label: 'Performance Evidence', url: `${repositoryUrl}/blob/main/docs/performance.md` },
  { label: 'Multiview Fusion Data', url: `${repositoryUrl}/blob/main/docs/multiview-parent-fusion.json` },
  { label: 'Realtime Replay Data', url: `${repositoryUrl}/blob/main/docs/aetherpose-realtime-replay.json` },
  { label: 'Software Acceptance', url: `${repositoryUrl}/blob/main/docs/acceptance-status.md` },
  { label: 'Custom Tracker', url: `${repositoryUrl}/tree/main/hardware/custom-tracker` },
  { label: 'Tracker Cost', url: `${repositoryUrl}/blob/main/hardware/custom-tracker/COST.md` }
]
