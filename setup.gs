/**
 * ============================================================
 *  このファイルの役割：
 *  LINEの認証情報を PropertiesService に安全に保存する。
 *
 *  【重要】アクセストークンをコードに直接書くと、
 *  GitHubに公開した瞬間に漏洩する。必ずこの方式で管理する。
 *
 *  【使い方】
 *  1. 下の YOUR_xxx を自分の値に書き換える
 *  2. この関数 saveCredentials を一度だけ実行する
 *  3. 実行後、トークンを書いた行は元の YOUR_xxx に戻しておく
 *     （保存済みなので値はコードに残さなくてよい）
 * ============================================================
 */

function saveCredentials() {
  var props = PropertiesService.getScriptProperties();

  props.setProperties({
    // LINE Developers で発行したチャネルアクセストークン
    'LINE_CHANNEL_TOKEN': 'YOUR_CHANNEL_ACCESS_TOKEN',

    // 通知先のユーザーID または グループID（U... / C... で始まる文字列）
    'LINE_TO': 'YOUR_USER_OR_GROUP_ID'
  });

  Logger.log('認証情報を保存しました。setup.gs のトークンは元に戻してください');
}

/**
 * 保存済みの設定を確認する（トークンは伏せ字で表示）。
 * デバッグ用。
 */
function checkCredentials() {
  var props = PropertiesService.getScriptProperties();
  var token = props.getProperty('LINE_CHANNEL_TOKEN');
  var to = props.getProperty('LINE_TO');

  Logger.log('LINE_CHANNEL_TOKEN: ' + (token ? '設定済み（' + token.length + '文字）' : '未設定'));
  Logger.log('LINE_TO: ' + (to ? to : '未設定'));
}

/**
 * フォーム送信トリガーをプログラムから設定する（任意）。
 * 手動でトリガーを設定する場合は実行不要。
 *
 * ※ このスクリプトがフォームに紐づくスプレッドシートのコンテナである必要がある
 */
function createFormTrigger() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  // 既存の onFormSubmit トリガーを削除（重複防止）
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === 'onFormSubmit') {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }

  // フォーム送信トリガーを新規作成
  ScriptApp.newTrigger('onFormSubmit')
    .forSpreadsheet(ss)
    .onFormSubmit()
    .create();

  Logger.log('フォーム送信トリガーを設定しました');
}

/**
 * 通知の動作確認用。実際のフォーム送信を待たずにテスト送信する。
 */
function testNotification() {
  var dummyEvent = {
    namedValues: {
      'お名前': ['山田 太郎'],
      'メールアドレス': ['sample@example.com'],
      'お問い合わせ内容': ['ホームページ制作について相談したいです。']
    }
  };
  onFormSubmit(dummyEvent);
}
