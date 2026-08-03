# esm Reminder

esmのスケジュールを取得し、予定の開始時刻の指定分前にデスクトップ通知でリマインドする Chrome 拡張機能です。

## 概要

毎日決まった時刻に当日のスケジュールを自動取得し、各予定の開始時刻の「5 / 10 / 15 分前」のいずれかのタイミングで、ブラウザ通知を表示します。ポップアップから認証情報と通知設定を登録するだけで利用できます。

## スクリーンショット

<p align="center">
  <img src="docs/screenshot.png" alt="esm Reminder の設定ポップアップ" width="360">
</p>

## 主な機能

- 指定した時刻に当日のスケジュールを自動取得（1日1回、以降24時間ごと）
- 各予定の開始 **5 / 10 / 15 分前のいずれかのタイミング** に通知
- 「今すぐ当日のスケジュールを取得して通知を設定する」ボタン
- 認証情報・通知設定の保存
- esm のページを開いているタブでのみツールバーアイコンを活性化

## 前提条件

- [Bun](https://bun.sh/) 1.3 以上
- Google Chrome（Manifest V3 対応バージョン）

## インストール

```bash
# 依存関係のインストール
bun install

# 本番ビルド（dist/ に出力）
bun run build
```

ビルド後、Chrome に読み込みます。

1. `chrome://extensions` を開く
2. 右上の「デベロッパーモード」を有効化
3. 「パッケージ化されていない拡張機能を読み込む」で `dist/` フォルダを選択

## 使い方

1. esm のページを開く
2. ツールバーの esm Reminder アイコンからポップアップを開く
3. ユーザーID / パスワード / スケジュール取得時刻 / 通知タイミング（5・10・15分前）を入力
4. 「設定情報を保存し、通知を設定する」を押す

以降、指定時刻に当日のスケジュールが自動取得され、各予定の指定分前に通知されます。即座にスケジュールを取得し、各予定の通知を設定したい場合は、「現在のスケジュールを取得し、通知を設定する」を押してください。

## 開発

```bash
bun run dev       # Vite 開発サーバー（HMR）
bun run build     # 型チェック（tsc）+ 本番ビルド
bun run preview   # ビルド成果物のプレビュー
bun run test      # ユニットテスト（bun test）
```

### テスト

ドメイン層のロジックは Bun 内蔵のテストランナーで検証しています。

```bash
bun test
```

## アーキテクチャ

Robert C. Martin のクリーンアーキテクチャに従い、依存の向きを「外側 → 内側」に統一しています（`presentation / infra → usecase → domain`）。内側の層は外側を知りません。

```
src/
├── domain/        # ドメイン層: ビジネスルール（外部依存なし・純粋関数中心）
│   ├── NotificationDelay.ts    # 通知タイミングの時刻計算
│   ├── NotificationMessage.ts  # 通知メッセージの組み立て
│   └── type.ts
├── usecase/       # ユースケース層: アプリケーションの手続き + ポート定義
│   ├── NotificationUsecase.ts
│   ├── StoreDataUsecase.ts
│   ├── I*.ts                   # infra が実装するインターフェース（ポート）
│   └── utils.ts
├── infra/         # インフラ層: Chrome API / 外部 API のアダプタ
│   ├── ChromeStorage.ts        # chrome.storage
│   ├── ChromeNotification.ts   # chrome.notifications / alarms
│   ├── ChromeBrowserInfo.ts    # chrome.tabs / windows
│   ├── FetchApi.ts             # esm API クライアント
│   └── background.ts           # Service Worker エントリポイント
├── createUsecases.ts  # Composition Root: 依存の生成と配線
├── main.tsx           # ポップアップ（React）のエントリポイント
├── UsecaseProvider.tsx
├── useNotification.ts
├── App.tsx
└── NotificationSetting.tsx
```

依存の生成・配線は `createUsecases.ts` に一元化し、各エントリポイント（`main.tsx` / `background.ts`）から呼び出しています。UI 層は完成済みのユースケースを受け取って利用するだけです。

## 技術スタック

- **言語**: TypeScript
- **UI**: React 18
- **ビルド**: Vite 3 + [@crxjs/vite-plugin](https://crxjs.dev/vite-plugin)
- **ランタイム / パッケージ管理 / テスト**: Bun
- **プラットフォーム**: Chrome 拡張機能（Manifest V3）

## 注意事項
社内URLを使用している部分については、ダミーのURLに置換しています。