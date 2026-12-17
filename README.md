<h1 align="center">User Management App</h1>

<p align="center">React + TypeScript で作成した、ユーザー情報を管理する Web アプリケーション</p>

<p align="center">
  <a href="https://user-management-app-dpvh.vercel.app">🔗 公開URL（デモ）：https://user-management-app-dpvh.vercel.app</a>
</p>

<p align="center">ログイン画面では、名前とメールアドレスに任意の値を入力するとログインできます。</p>

<img alt="ホーム画面" src="docs/images/home.png" />

---

## 📌 概要

公開されている REST API（JSONPlaceholder）を使い、ユーザー情報の一覧・検索・登録・編集・削除（CRUD）ができる管理画面を作りました。

React での API 通信、状態管理、コンポーネント分割、カスタム Hooks、テストの書き方を身につけることを目的に開発しています。
API を呼び出す処理と画面の処理を分けて、役割がはっきりした構成になるよう意識しました。

---

## 🖥️ 画面一覧

| 画面 | URL | 内容 |
|---|---|---|
| ホーム | `/` | アプリの紹介と主な機能の案内 |
| ログイン | `/login` | 名前とメールアドレスを入力してログイン |
| ユーザー一覧 | `/users` | 一覧表示・名前で検索・新規登録・削除。ログインしていないとログイン画面へ移動 |
| ユーザー詳細 | `/users/:id` | 1人分の情報をプロフィールカード形式で表示 |
| ユーザー編集 | `/users/:id/edit` | 名前とメールアドレスを編集して保存。保存後は一覧に戻る |
| 404 | 上記以外 | ページが見つからないときの表示 |

### スクリーンショット

| ログイン | ユーザー一覧 |
|---|---|
| <img alt="ログイン画面" src="docs/images/login.png" /> | <img alt="ユーザー一覧画面" src="docs/images/users.png" /> |

| ユーザー詳細 | ユーザー編集 |
|---|---|
| <img alt="ユーザー詳細画面" src="docs/images/user-detail.png" /> | <img alt="ユーザー編集画面" src="docs/images/user-edit.png" /> |

---

## ✨ 主な機能

- 👤 ユーザー一覧の表示（API から取得）
- 🔍 名前による絞り込み検索
- ➕ ユーザーの新規登録（未入力チェックあり）
- 📄 ユーザー詳細の表示
- ✏️ ユーザー情報の編集（未入力チェック、保存中のボタン無効化）
- 🗑️ ユーザーの削除（確認ダイアログ、二重削除の防止）
- 🔐 ログイン状態による画面の出し分け（Context API で管理）
- ⏳ 読み込み中・⚠️ エラー時のメッセージ表示

---

## 🚀 使用技術

| 分類 | 技術 |
|---|---|
| 言語 | TypeScript |
| フロントエンド | React 19、React Router |
| スタイル | Tailwind CSS v4、CSS |
| API 通信 | Fetch API（async / await） |
| テスト | Vitest、React Testing Library |
| 開発環境 | Vite、ESLint |
| バージョン管理 | Git / GitHub |

---

## 🛠️ 実装で意識した点

### 1. API 処理と画面の分離

API 通信は `services/userApi.ts` にまとめ、画面のコンポーネントから直接 `fetch` を書かないようにしました。
状態管理はカスタム Hooks（`useUsers`）にまとめています。

```
画面（pages / components）
  ↓
カスタム Hooks（hooks/useUsers.ts）
  ↓
API クライアント（services/userApi.ts）
  ↓
REST API（JSONPlaceholder）
```

### 2. エラー処理

- HTTP エラー（ステータスコード付き）と、通信できないとき（ネットワークエラー）とで、表示するメッセージを分けています。
- 削除に失敗したときは一覧をそのまま残し、もう一度削除できるようにしています。

### 3. 二重操作の防止

- 削除中はすべての削除ボタンを押せないようにし、`useRef` で処理中かどうかを持つことで、同じ削除が二重に送られないようにしました。
- 編集画面でも、保存中は保存ボタンを押せないようにしています。

### 4. テスト用 API の制約への対応

JSONPlaceholder は登録・更新しても実際にはデータが保存されません。
そのまま一覧に戻ると変更が消えたように見えるため、編集画面から一覧へ移るときに更新後のデータを渡し、一覧に反映するようにしました。

### 5. 型定義

ユーザー情報（`User`）やコンポーネントの Props に型を付け、受け渡すデータの形を明確にしています。

---

## 🧪 テスト

Vitest と React Testing Library で、4ファイル・20件のテストを書いています。
API の呼び出しは `vi.mock` で差し替え、実際の通信をせずに確認しています。

| ファイル | 確認している内容 |
|---|---|
| `services/userApi.test.ts` | 削除 API の成功、HTTP エラー、ネットワークエラー時の動き |
| `hooks/useUsers.test.tsx` | 削除の成功・失敗時の状態、二重呼び出しの防止 |
| `components/UserList.test.tsx` | 一覧の表示、詳細リンクの行き先、削除中のボタン無効化 |
| `pages/Users.test.tsx` | 削除確認ダイアログ、エラーメッセージの表示、二重操作の防止 |

```bash
npm test
```

---

## 📂 フォルダ構成

```
src/
├── components/   # 画面の部品（UserList, UserForm）
├── context/      # ログイン状態の管理（UserContext）
├── hooks/        # カスタム Hooks（useUsers, useUser）
├── pages/        # 各画面（Home, Login, Users, UserDetail, EditUser, NotFound）
├── services/     # API 通信（userApi）
├── types.ts      # 型定義
├── App.tsx       # ルーティング
└── main.tsx
```

---

## 💻 起動方法

```bash
npm install
npm run dev      # 開発用サーバーを起動
npm test         # テストを実行
npm run build    # 型チェックと本番用ビルド
```

起動後、ターミナルに表示された URL（例：`http://localhost:5173`）をブラウザで開いてください。

---

## 📚 今後の課題

- ログインは画面上の仮の仕組みです（入力した名前とメールアドレスを保持するだけ）。実際の認証（トークンなど）は今後の課題です。
- JSONPlaceholder はデータを保存しないため、実際のバックエンド（例：Laravel など）の API と連携したいと考えています。
- 登録・編集など、削除以外の処理のテストを増やす予定です。
- メールアドレスの形式チェックなど、入力チェックを強化する予定です。
