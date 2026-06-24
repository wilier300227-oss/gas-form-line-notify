# gas-form-line-notify

Googleフォームの送信を **Google Apps Script (GAS)** で受け取り、回答内容を **LINE** に自動通知する仕組みです。

問い合わせフォームの「来たことに気づかない」問題を解消します。メールを見に行かなくても、フォームが送信された瞬間にLINEへ届きます。

## 処理の流れ

```
① Googleフォーム送信
        ↓
② 回答がスプレッドシートに自動記録
        ↓
③ onFormSubmit トリガーが起動（GAS）
        ↓
④ 回答内容を整形
        ↓
⑤ LINE Messaging API で通知送信
        ↓
   📱 スマホのLINEに即着信
```

## 通知イメージ

```
📬 新しいお問い合わせが届きました
──────────────
▼ お名前
山田 太郎
▼ メールアドレス
sample@example.com
▼ お問い合わせ内容
ホームページ制作について相談したいです。
──────────────
受信: 2026/06/24 11:30
```

## 技術スタック

| 区分 | 技術 |
|------|------|
| 実行環境 | Google Apps Script |
| トリガー | フォーム送信（onFormSubmit） |
| 通知 | LINE Messaging API（push message） |
| 認証情報管理 | PropertiesService |
| 外部通信 | UrlFetchApp |

## セキュリティ方針

- **アクセストークンをコードに書かない。** `PropertiesService` に保存し、コードからは参照のみ。
- これにより、GitHubに公開してもトークンが漏洩しない。
- 送信失敗時もエラーで停止せず、ログに記録＋管理者へ簡易通知。

## セットアップ

### 1. スプレッドシートにスクリプトを設置

1. Googleフォームの回答先スプレッドシートを開く
2. 「拡張機能」→「Apps Script」
3. `main.gs` と `setup.gs` の内容を貼り付け

### 2. LINEの準備

1. [LINE Developers](https://developers.line.biz/) で Messaging API チャネルを作成
2. **チャネルアクセストークン** を発行
3. 通知を受け取る **ユーザーID** または **グループID** を取得

### 3. 認証情報を保存

1. `setup.gs` の `YOUR_CHANNEL_ACCESS_TOKEN` / `YOUR_USER_OR_GROUP_ID` を自分の値に書き換える
2. `saveCredentials` 関数を一度だけ実行
3. 実行後、書き換えた値を元の `YOUR_xxx` に戻す（保存済みなのでコードに残さない）

### 4. トリガーを設定

`setup.gs` の `createFormTrigger` を実行するか、GASエディタの「トリガー」から手動で：

| 項目 | 設定値 |
|------|--------|
| 実行する関数 | `onFormSubmit` |
| イベントの種類 | フォーム送信時 |

### 5. 動作確認

`testNotification` を実行すると、ダミーデータでテスト通知が送られます。

## ファイル構成

```
gas-form-line-notify/
  main.gs      … フォーム送信→LINE通知の本体
  setup.gs     … 認証情報の保存・トリガー設定・テスト
  README.md
```

## 補足

- LINE Notify はサービス終了したため、**LINE Messaging API** を使用しています。
- 通知先を複数にしたい場合は、グループIDを指定するか `multicast` への変更で対応できます。

## ライセンス

MIT
