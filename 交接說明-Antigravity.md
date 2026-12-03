# Scales Dots for Piano — 由 Manus 轉移到 Antigravity 的交接說明

## 一、先講結論

整個程式可以直接搬，不需要重寫。它是純前端專案（React 19 + TypeScript + Vite 7），沒有後端、沒有資料庫、沒有 API，學習進度存在瀏覽器的 `localStorage`。唯一綁死 Manus 的地方是圖片網址，已全部改為專案內的 `/media/…`，36 張 WebP 放在 `client/public/media/`，專案內再無任何 Manus 網址或依賴。

## 二、關於 zip 上載失敗

你見到的 `exceeds maximum allowed entries (100)` 不是檔案損壞，而是 Antigravity 對 zip 內「項目數」設了 100 個上限。原始專案有 36 個頁面檔、53 個 UI 元件與 36 張圖片，合計 190 個項目，因此被拒。

本資料夾提供的是**精簡版**，已壓到 **84 個項目**（73 個檔案 + 11 個資料夾），可直接上載。精簡方式只有三種，全部不影響畫面與行為：

1. 36 個頁面檔整合為一個 `ScaleQuestion.tsx` 加一份資料表 `scaleData.ts`。原本每個頁面只是「一堆常數 + 一行元件呼叫」，現在常數集中成十二行資料，由網址參數選取。
2. 移除專案從未使用的 48 個 shadcn UI 元件、3 個 hook 與 2 個 Manus 專用元件（`Map.tsx`、`ManusDialog.tsx`）。
3. 移除 Manus 專用的三個 Vite 開發插件（除錯收集器、runtime、storage proxy）及空置的 `server/`、`shared/` 目錄。

已驗證：`tsc --noEmit` 零錯誤、64 項測試全數通過、正式構建成功、36 條路由全部正常、72 張圖片全部載入、舊網址 `/play` 正確重定向至 `/d-major/play`、完整三題流程與進度徽章正常、零 console 錯誤。主頁與答題頁外觀與原版一致。

## 三、在 Antigravity 的實際操作步驟

1. 解壓後把 `scales-dots-piano` 資料夾放到固定位置，例如 `~/Projects/scales-dots-piano`。
2. 開啟 Antigravity，選 **Open Folder**，指向該資料夾。
3. 在終端機執行 `pnpm install`。專案用 pnpm，不要用 npm。
4. 執行 `pnpm dev`，確認首頁出現 12 個調性卡片。
5. 開啟 Agent 面板。Antigravity 會自動讀取根目錄的 `AGENTS.md`，不需要手動貼規則。

`AGENTS.md` 已寫明技術棧、指令、檔案結構、兩處命名陷阱、12 個調性的正確指法表、互動規則（不得自動跳題）、路由規則、設計限制與圖片規範。

## 四、可直接貼給 Antigravity 的第一段話

> 這個資料夾是 Scales Dots for Piano，一個鋼琴大調音階練習遊戲，純前端 React 19 + TypeScript + Vite 7，沒有後端。根目錄的 AGENTS.md 是專案規則，請先完整讀一次再動手。
>
> 十二個調性的資料全部集中在 `client/src/components/scales/scaleData.ts`，包括音符、圓點座標、指法選項、16 個方格座標與插圖選項；`client/src/pages/ScaleQuestion.tsx` 按網址參數選取對應資料。要改任何一個調性的內容，改資料表，不要另開頁面檔。
>
> 有兩件事請特別注意。第一，路由 `/question2` 顯示的是插圖題，`/question3` 才是指法題，這是之前按使用者要求對調後留下的編號，畫面、進度條與路由本身都是一致的，不要擅自重新編號。第二，部分插圖檔名與實際調性不符，例如 `illus_d_major.webp` 其實是 A major 的樂譜，判斷圖片要看它被哪一行資料引用，不要看檔名。
>
> `App.tsx` 用 `scaleRoutes()` 回傳一個扁平的 Route 陣列。請保持扁平：`Switch` 只檢查直接子元素，若把路由包進一個元件，該元件會匹配所有網址，下面的舊網址重定向就會失效。
>
> 開工前請先執行 `pnpm install`、`pnpm check` 與 `pnpm test`，確認基線乾淨：型別零錯誤、64 項測試通過。之後每次改動都要重跑這三項，並用瀏覽器實際走一次 375、768、1280 三個寬度。
>
> 目前版本 v2.2.0（2026 年 11 月 28 日）。任何一次發佈都要同時更新 `client/src/components/scales/version.ts` 內的版本號與日期。

## 五、幾個一定會問到的問題

**圖片為甚麼放在 `public` 而不是 `src/assets`？** 因為資料表內的 36 條路徑是絕對路徑 `/media/xxx.webp`，Vite 會直接從 `public` 提供，不經打包。搬去 `src/assets` 會令所有路徑失效。

**D major 為甚麼與眾不同？** 它原本是網站的預設入口，用 `/play`；後來統一成 `/d-major/play`，舊網址保留重定向，避免舊書籤失效。三個舊路由不可刪。

**D major 的圓點座標為甚麼與其他調不同？** 它原本以像素記錄，其他調以百分比記錄。整合時已按原圖尺寸換算成百分比，數值正確，無需再處理。

**為甚麼答對後不會自動跳題？** 這是使用者明確要求的。答對後要顯示英文解說，讓學習者看完自己按 `Next Question`。程式內不應再出現任何自動跳轉計時器。

**改了指法圖怎麼辦？** `scaleData.ts` 內每個調性有一個 `cells` 陣列，是 16 個百分比矩形，用來把空白格疊在乾淨的指法圖上。換圖就要重新量度這 16 個座標，否則數字會偏離五線譜。

**若日後想加回某個 UI 元件？** 執行 `pnpm dlx shadcn@latest add <component>` 即可，`components.json` 已保留設定。

## 六、如果 Antigravity 需要部署

專案是純靜態，`pnpm build` 後把 `dist/` 交給任何靜態托管都可以（Firebase Hosting、Netlify、Cloudflare Pages、GitHub Pages）。唯一要設定的是 SPA fallback：所有未知路徑要回傳 `index.html`，否則直接輸入 `/c-major/play` 會 404。這是客戶端路由，不是伺服器路由。

## 七、保留 Manus 版本的理由

Manus 版本仍在 `scalespiano-6yeuux4d.manus.space` 運作，兩邊可以並存。建議在 Antigravity 完成第一次修改並驗證後，才決定是否把正式網址轉過去，避免中途出現兩邊都半完成的情況。
