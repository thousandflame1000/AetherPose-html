# AetherPose 互動報告

AetherPose 全身動作捕捉系統：追蹤器硬體、藍牙傳輸、身體校正、姿態估計、模擬評估與網頁體感遊戲。

網站：https://thousandflame1000.github.io/AetherPose-html/

## 本機開發

使用 Node.js 22.12 以上版本，或符合 Vite 7 要求的 Node.js 20.19 以上版本。

```sh
npm ci
npm run dev
```

## 建置與發布

```sh
npm run build
npm run preview
```

main 分支保存網站原始碼；gh-pages 分支保存 dist/ 的建置結果。
GitHub Pages 設為從 gh-pages 分支的根目錄發布。
更新原始碼後，須重新建置並將 dist/ 內容提交到 gh-pages 分支，才會更新線上網站。

部署子路徑設定於 vite.config.ts 的 base，目前是 /AetherPose-html/。
此儲存庫為互動報告網站；完整動作捕捉系統位於：https://github.com/thousandflame1000/aetherpose
