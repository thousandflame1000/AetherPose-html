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
    id: 'tracker',
    label: '追蹤器與韌體',
    eyebrow: 'WEARABLE',
    summary: '每顆追蹤器以 Arduino Nano 33 BLE 內建的 LSM9DS1 九軸感測器量測動作，韌體以 x-io Fusion AHRS 算出方向四元數，再經 BLE 傳回電腦。',
    details: [
      '每筆封包包含方向四元數、加速度、角速度、裝置 ID、序號與電量，並以 CRC-16 檢查內容。',
      '感測器以 119 Hz 取樣，BLE 每 10 ms 傳送一筆。',
      '電腦端校正後的方向可經 BLE 同步特徵寫回追蹤器。'
    ],
    metrics: [
      ['9 軸', 'LSM9DS1'],
      ['119 Hz', '感測取樣'],
      ['100 Hz', 'BLE 傳送']
    ],
    accent: 'mint'
  },
  {
    id: 'camera',
    label: '雙相機與 MediaPipe',
    eyebrow: 'VISION',
    summary: '兩台相機各自以 MediaPipe Pose Landmarker 找出 33 個人體關鍵點，再以三角定位取得 3D 關節；相鄰關節的連線就是骨骼方向。',
    details: [
      '信心低於 0.65 的關鍵點不參與三角定位。',
      '影像只在本機處理，不上傳。',
      '只接一台相機時，依人體關鍵點在畫面中的大小與位置估計人在場景中的位置，不需要標記。'
    ],
    metrics: [
      ['33', '人體關鍵點'],
      ['2', '相機'],
      ['0.65', '信心門檻']
    ],
    accent: 'cyan'
  },
  {
    id: 'backend',
    label: 'Rust 後端',
    eyebrow: 'STATE + I/O',
    summary: '負責 BLE／UDP 接收、裝置辨識、部位指派、設定、OSC、CSV 錄製與本機 WebSocket。',
    details: [
      '連線失敗的追蹤器依等待時間重試，等待由 2 秒倍增到最多 30 秒，不擋住其他追蹤器連線。',
      'NaN、無限值與非法四元數在進入處理前就丟棄。',
      'WebSocket 只接受本機頁面連線。'
    ],
    metrics: [
      ['ws :9009', '後端狀態'],
      ['UDP :9003', '追蹤器輸入'],
      ['CSV', '錄製']
    ],
    accent: 'amber'
  },
  {
    id: 'pose',
    label: 'Python 姿態服務',
    eyebrow: 'POSE SERVICE',
    summary: '把校正後的六顆 IMU 送入 GlobalPose 推出全身骨架，補償各來源的時間差，再以 IMU 與雙相機量到的四肢方向修正結果。',
    details: [
      '輸出 24 個 SMPL 關節旋轉與身體位移，經 9010 串流給網頁。',
      '六個 GlobalPose 輸入部位中有一個短暫遺失時，沿用最後一筆資料最多 3 秒。',
      '相機修正目標超過 0.3 秒沒有新量測就停止使用。'
    ],
    metrics: [
      ['24', 'SMPL 關節'],
      ['6', 'GlobalPose 輸入'],
      ['ws :9010', '姿態串流']
    ],
    accent: 'cyan'
  },
  {
    id: 'webui',
    label: 'Three.js 網頁',
    eyebrow: 'INTERACTION',
    summary: '連線、部位指派、身體校正、3D 人體顯示、16 種體感遊戲與 Combat 攻防都在同一個本機網頁。',
    details: [
      '網頁依 24 個關節旋轉直接蒙皮 SMPL 人體。',
      '每顆追蹤器的更新率、遺失率與電量持續顯示。',
      '人體顯示與遊戲判定使用同一組關節。'
    ],
    metrics: [
      ['18080', '本機網頁'],
      ['16', '體感遊戲'],
      ['SMPL', '人體模型']
    ],
    accent: 'mint'
  },
  {
    id: 'outputs',
    label: '外部輸出',
    eyebrow: 'APPLICATION',
    summary: 'OSC 可把追蹤點送到 VRChat；CSV 保存骨架資料供之後分析。',
    details: [
      'OSC 依 VRChat 追蹤器規格輸出身體各部位的位置與旋轉。',
      'CSV 錄製的批次大小與寫入間隔有上下限。'
    ],
    metrics: [
      ['OSC :9000', 'VRChat'],
      ['CSV', '骨架紀錄']
    ],
    accent: 'red'
  }
]

export const placements = ['頭', '骨盆', '左前臂', '右前臂', '左小腿', '右小腿']

export const workflowSteps = [
  { step: '01', title: '連線', detail: '確認追蹤器在線，資料持續更新。' },
  { step: '02', title: '指派部位', detail: '依裝置 ID 對應身體部位，區分左右。' },
  { step: '03', title: '身體校正', detail: 'T 字姿勢取得各裝置的安裝方向；向前鞠躬確定人體朝前的方向。' },
  { step: '04', title: '開始互動', detail: '確認 3D 人體跟著動作，再選擇遊戲與回合。' }
]

export const processingSteps = [
  {
    id: 'timing',
    title: '時間差補償',
    origin: '既有方法',
    summary: 'IMU、GlobalPose 與相機的資料各自晚了不同的時間；先把三者對齊到同一個當下。',
    items: [
      '以陀螺儀角速度把 IMU 方向往前預測，最多 50 ms [LaValle 2014]。',
      'GlobalPose 的結果以之後收到的感測器方向轉到當下 [van Waveren 2016]。',
      '較晚到的相機量測先對照拍攝當時的姿態，再套用到當下 [Larsen et al. 1998]。'
    ]
  },
  {
    id: 'imu',
    title: '感測器方向修正',
    origin: '本專題',
    summary: 'GlobalPose 輸出的骨骼方向，往該部位 IMU 實際量到的方向拉近一部分。',
    items: [
      '前臂與小腿拉近 60%，頭與骨盆拉近 25%。',
      '其他關節保留 GlobalPose 的結果。'
    ]
  },
  {
    id: 'camera',
    title: '相機修正',
    origin: '本專題',
    summary: '以雙相機三角定位得到的上臂、大腿、小腿方向，修正 IMU 處理後的結果。',
    items: [
      '關鍵點信心 ≥ 0.65 才採用。',
      '骨長與模型骨長相差超過 30% 的量測不採用。',
      '修正目標經 0.1 秒低通，超過 0.3 秒沒有新量測即停止。'
    ]
  }
]

export const comparisonRows = [
  { group: '一般動作｜開發', camera: 22.33, imu: 10.88, combined: 9.57, wins: 25 },
  { group: '劇烈動作｜開發', camera: 33.49, imu: 12.55, combined: 11.7, wins: 23 },
  { group: '街舞｜開發', camera: 31.41, imu: 15.61, combined: 13.69, wins: 30 },
  { group: '一般動作｜驗證', camera: 20.98, imu: 9.56, combined: 8.27, wins: 25 },
  { group: '街舞｜驗證', camera: 30.88, imu: 13.47, combined: 11.83, wins: 30 }
]

export const simulationSetup = [
  '動作真值：HUMAN4D、AIST++ 公開動作資料。',
  '由真值合成六顆 IMU 與兩台相機的資料，加入雜訊與 8.6° 安裝偏差。',
  'GlobalPose 晚 33 ms，相機晚 100 ms；雙相機同步、相機校正無誤差。',
  '每組 6 個片段 × 5 組隨機誤差，共 30 次；開發 3 組用於調整設定，另 2 組用於驗證。',
  '指標：左右上臂、前臂、大腿、小腿共 8 根骨骼，與真值的方向夾角平均。'
]

export const games = [
  { title: '碰觸目標', detail: '手進入目標範圍即命中，更新分數與連擊，再換下一個目標。' },
  { title: '深蹲', detail: '頭與骨盆相對腳底下降並保持 0.5 秒才計一次，站直後才能計下一次。' },
  { title: '舉手反應', detail: '依燈號舉左手、右手或雙手；記錄正確、錯手、搶先、超時與反應時間。' },
  { title: 'Combat', detail: '出拳、踢腿須達到速度與伸展條件，再判斷碰到的部位；防守時護頭、蹲下或側身。' }
]

export const hardwarePrototype = [
  { label: 'Arduino Nano 33 BLE', detail: '內建 LSM9DS1 九軸感測器，負責量測與 BLE 傳輸。' },
  { label: 'LIR2032 可充電電池', detail: '追蹤器電源；韌體每 5 秒回報一次電量。' },
  { label: 'HW-373（TP4056）充電板', detail: '管理電池充電；R3 由 1.2 kΩ 改為 33 kΩ，充電電流由 1 A 降到約 36 mA。' },
  { label: '3D 列印外殼', detail: '把主板、電池與充電板固定成可穿戴的裝置。' }
]

export const hardwareCustom = [
  { label: '運算與無線', detail: 'ESP32-C3-MINI-1 整合 MCU 與 BLE。' },
  { label: '九軸感測', detail: 'BMI270 加速度與角速度，搭配 QMC5883P 磁力計。' },
  { label: '板載電源', detail: 'BQ24075 充電與電源路徑，TLV75533 提供 3.3 V。' },
  { label: '版面', detail: '45 × 48 mm 雙層板，含 USB-C 充電與 UART 燒錄接點。' }
]

export const costRows = [
  { item: '板上電子料', low: 382, high: 382, note: '約 US$10.91；含主要 IC 參考價與預留價' },
  { item: 'PCB 裸板分攤', low: 25, high: 50, note: '小量分攤，未含特殊製程' },
  { item: '電池＋NTC／線束', low: 60, high: 100, note: '250 mAh、受保護、三芯定義需核對' },
  { item: '組裝變動成本', low: 80, high: 160, note: 'QFN／LGA 回焊與檢查' },
  { item: '運費／稅費／耗損', low: 30, high: 80, note: '非正式供應商報價' }
]

export const oneTimeCost = { low: 800, high: 1800 }

export const literature: LiteratureItem[] = [
  {
    id: 'blazepose',
    title: 'BlazePose',
    year: '2020',
    venue: 'CVPR Workshops',
    role: '影像關鍵點',
    evidence: '在行動裝置上即時估計 33 個身體關鍵點。',
    relation: '本系統以 MediaPipe Pose Landmarker 取得兩台相機的 2D 關鍵點，再三角定位成 3D 關節。',
    url: 'https://arxiv.org/abs/2006.10204'
  },
  {
    id: 'transpose',
    title: 'TransPose',
    year: '2021',
    venue: 'ACM TOG (SIGGRAPH)',
    role: '六顆 IMU 動作捕捉',
    evidence: '以六顆慣性感測器即時估計全身姿態與位移。',
    relation: '六顆 IMU 的配戴位置（頭、骨盆、雙前臂、雙小腿）沿用這類方法的配置。',
    url: 'https://dl.acm.org/doi/abs/10.1145/3450626.3459786'
  },
  {
    id: 'globalpose',
    title: 'GlobalPose',
    year: '2025',
    venue: 'ACM TOG (SIGGRAPH)',
    role: '全身姿態模型',
    evidence: '以物理最佳化改善六顆 IMU 動作捕捉的全域位移與姿態。',
    relation: '本系統以 GlobalPose 從六顆 IMU 推出全身骨架，再做時間差補償、感測器方向修正與相機修正。',
    url: 'https://dl.acm.org/doi/abs/10.1145/3730822'
  },
  {
    id: 'pan2023',
    title: 'Pan et al.',
    year: '2023',
    venue: 'SIGGRAPH Asia',
    role: '單目影像＋稀疏 IMU',
    evidence: '結合單目影像與六顆 IMU，處理遮擋下的即時動作捕捉。',
    relation: '同屬影像與 IMU 並用的研究；本系統改用雙相機三角定位的骨骼方向修正 IMU 結果。',
    url: 'https://dl.acm.org/doi/abs/10.1145/3610548.3618145'
  },
  {
    id: 'lavalle',
    title: 'Head Tracking for the Oculus Rift',
    year: '2014',
    venue: 'ICRA',
    role: '陀螺儀預測',
    evidence: '以角速度預測頭部方向，降低顯示延遲。',
    relation: '時間差補償中，IMU 方向以同樣的方式往前預測。',
    url: 'https://doi.org/10.1109/ICRA.2014.6906608'
  },
  {
    id: 'timewarp',
    title: 'Asynchronous Time Warp',
    year: '2016',
    venue: 'ACM VRST',
    role: '以新姿態修正舊結果',
    evidence: '以最新的頭部方向修正已算好的畫面。',
    relation: '時間差補償中，較晚完成的 GlobalPose 結果以最新感測器方向轉到當下。',
    url: 'https://doi.org/10.1145/2993369.2993375'
  },
  {
    id: 'larsen',
    title: 'Time Delayed Measurements in a Kalman Filter',
    year: '1998',
    venue: 'IEEE CDC',
    role: '延遲量測',
    evidence: '把延遲到達的量測對照當時的估計，再帶到當下。',
    relation: '時間差補償中，晚 100 ms 的相機量測先對照拍攝當時的姿態再套用。',
    url: 'https://orbit.dtu.dk/en/publications/incorporation-of-time-delayed-measurements-in-a-discrete-time-kal/'
  }
]

export const sourceLinks = [
  { label: 'GitHub Repository', url: repositoryUrl },
  { label: 'Custom Tracker', url: `${repositoryUrl}/tree/main/hardware/custom-tracker` },
  { label: 'Tracker Cost', url: `${repositoryUrl}/blob/main/hardware/custom-tracker/COST.md` },
  { label: 'HUMAN4D', url: 'https://tofis.github.io/human4d_dataset/' },
  { label: 'AIST++', url: 'https://google.github.io/aistplusplus_dataset/' },
  { label: 'Arduino Nano 33 BLE', url: 'https://docs.arduino.cc/hardware/nano-33-ble/' }
]
