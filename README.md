# SIBUSAWA STYLE RC 収益不動産LP（ver02）

Figma「SIBUSAWA STYLE RC 収益不動産LP ワイヤーフレーム v0.1」の **PC デザイン案A｜Cinematic** と **SP版（390px）** をHTML/CSS/JSでコーディングしたLPです。

## 構成

```
index.html
assets/
  css/style.css   … PC(1440px基準) / Tablet(≤1279px) / SP(≤767px)
  js/main.js      … スクロールアニメーション・カウントアップ・FAQ・フォーム
  img/            … Figmaから書き出した画像
```

ビルド不要です。`index.html` をブラウザで開けば表示できます。

## 実装メモ

- Figma上のピンクの「ANIM注釈」は表示せず、指示どおりの動き（フェードイン、カウントアップ、ズーム、パララックス、クリップ表示など）として実装
- `prefers-reduced-motion` 設定時はアニメーションを無効化
- 郵便番号から住所を自動入力（zipcloud API）
- 「無料相談会を予約する」のチェックを外すと、参加方法・希望日時は非表示になり必須も解除

## 未対応・要確認

- **フォーム送信先が未設定**（`index.html` の `form action` と `main.js` の TODO）。現状は送信完了メッセージを表示するだけです
- FAQの回答文、施工実例・オーナーの声など、デザイン上「［要素材］」となっている箇所
- 07「いちばんの工夫［要確認：どれを主役にするか］」はデザインの文言をそのまま掲載
