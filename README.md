# 宿舍獨立床位 3D 互動模擬器（1:1 實測尺寸）

以 Three.js 打造的真實比例（`1:1` 公分實測）宿舍高架床與書桌互動 3D 模型，提供網頁版與單一免安裝 Windows WebView2 執行檔（`Dorm3DViewer.exe`）。

## 主要功能

- **1:1 精準床位與牆距**：
  - 床架總長 `200 cm`、左柱離牆 `2.5 cm`、右柱離牆 `1.0 cm`、床柱斷面 `6.5 × 8.5 cm`、地板至側梁高 `140 cm`
  - 斜梯寬 `46 cm`（左緣貼齊左柱內側）、梯頂至衣櫃 `40 cm`、梯腳至衣櫃 `84 cm`、衣櫃寬 `80 cm`
  - 書桌前層 `108 × 38 cm`、後層墊高層 `103 × 20 cm`（總深 `58 cm`、段差 `3.5 cm`）、後層至層板淨高 `45 cm`、左側至燈具淨寬 `68 cm`、燈具向下突出 `12 cm`、中間抽屜底淨高 `60 cm`、鍵盤架+中間抽屜 `13 cm`、右側三抽屜櫃寬 `33 cm`
- **衣櫃門與雙把手抽屜互動**：可直接點擊 3D 模型或以滑桿開啟衣櫃左門、右門（`0°–115°`，含內部層板與吊衣桿）及雙把手下抽屜（`0–42 cm`）。
- **梯間置物測試**：內建洗衣籃、除濕機、收納箱、登機箱、28 吋行李箱、垃圾桶等預設與自訂長寬高（cm），即時計算是否撞到斜梯、擋住衣櫃門或影響抽屜拉出。
- **顯示尺寸 (cm) 開關**：一鍵切換所有 3D 實測公分數標註（並可依床架/梯櫃/書桌分組控制）。
- **只顯示我的床位開關**：一鍵隱藏所有牆壁、地板、室友床位與房間環境，只保留獨立床位模型與書桌燈。
- **真實光照模式**：支援「白天開燈 / 夜間頂燈 / 僅開檯燈（深暗夜間背景）」與一鍵匯出 `.glb`。

## 直接執行（免安裝 Windows EXE）

下載並雙擊 `dist/Dorm3DViewer.exe` 即可於任意 Windows 10/11（x64）電腦直接執行（內建所有 3D 模型、貼圖與 Three.js 資源，不需安裝 Node.js 或 .NET）。

## 網頁開發模式

```bash
npm install
node server.js
# 開啟 http://localhost:3847
```

## 重新打包 Windows EXE

```powershell
cd desktop
dotnet publish -c Release -r win-x64 --self-contained true `
  -p:PublishSingleFile=true `
  -p:IncludeNativeLibrariesForSelfExtract=true `
  -p:EnableCompressionInSingleFile=true `
  -p:DebugType=none -p:DebugSymbols=false `
  -o ..\dist
```
