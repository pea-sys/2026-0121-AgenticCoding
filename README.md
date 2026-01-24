# React + Vue + TypeScript Bootstrap

A modern React + Vue + TypeScript bootstrap repository with Vite, TypeScript strict mode, Biome linting, and Vitest for testing.

## 要件

- **Node.js**: v24 (see `.nvmrc`)
- **React**: 19
- **Vite**: 6
- **TypeScript**: 5.7+ (strict mode enabled)
- **Biome**: 1.9+ (linter/formatter)
- **Vitest**: 3.1+ (test framework)

## セットアップ

```bash
# Node.js のバージョンを確認
nvm use

# 依存関係をインストール
npm install
```

## npm Scripts

- `npm run dev` - 開発サーバーを起動
- `npm run build` - プロダクション用にビルド
- `npm run typecheck` - TypeScript の型チェック
- `npm run lint` - Biome でコード品質をチェック
- `npm run lint:fix` - Biome でコード品質をチェックして自動修正
- `npm run test` - Vitest でテストを実行
- `npm run test:coverage` - Vitest でテストカバレッジを生成

## プロジェクト構造

```
├── src/
│   ├── components/      # React コンポーネント
│   ├── App.tsx         # ルートコンポーネント
│   ├── App.css         # App のスタイル
│   ├── App.test.tsx    # App のテスト
│   ├── main.tsx        # エントリーポイント
│   └── index.css       # グローバルスタイル
├── public/             # 静的アセット
├── index.html          # HTML テンプレート
├── vite.config.ts      # Vite の設定
├── vitest.config.ts    # Vitest の設定
├── tsconfig.json       # TypeScript の設定
├── biome.json          # Biome の設定
├── package.json        # プロジェクトの依存関係と scripts
├── .nvmrc              # Node.js のバージョン指定
└── README.md           # このファイル
```

## TypeScript 厳密モード

以下の厳密な設定が有効になっています：

- `strict: true` - すべての厳密オプションを有効
- `noImplicitAny: true` - 暗黙の any を禁止
- `strictNullChecks: true` - null/undefined の厳密チェック
- `strictFunctionTypes: true` - 関数型の厳密チェック
- `strictPropertyInitialization: true` - クラスプロパティの初期化を必須
- `noImplicitThis: true` - 暗黙の this を禁止
- `noUnusedLocals: true` - 未使用の変数を禁止
- `noUnusedParameters: true` - 未使用のパラメータを禁止
- `noImplicitReturns: true` - 戻り値の暗黙化を禁止
- `noFallthroughCasesInSwitch: true` - switch のフォールスルーを禁止

## Biome 設定

Biome は以下の機能を提供します：

- **Linting**: ES2020 標準に基づくコード品質チェック
- **Formatting**: 一貫性のあるコードフォーマッタ
  - インデント: 2 スペース
  - 行幅: 100 文字
  - トレーリングカンマ: ES5

## 開発ワークフロー

```bash
# 開発サーバーを起動
npm run dev

# 別のターミナルで型チェックを監視
npm run typecheck

# コードをリント・フォーマット
npm run lint:fix

# テストを実行
npm run test

# テストカバレッジを確認
npm run test:coverage

# プロダクションビルド
npm run build
```

## ライセンス

MIT
