/**
 * ============================================================
 *  このファイルの役割：
 *  Googleフォームが送信されたら、その内容をLINEに自動通知する。
 *
 *  処理の流れ：
 *  ① フォーム送信（回答はスプレッドシートに自動記録される）
 *  ② 送信をトリガーに onFormSubmit が起動
 *  ③ 回答内容を整形してメッセージを作成
 *  ④ LINE Messaging API で通知を送信
 *
 *  ※ アクセストークン等は PropertiesService で管理し、
 *    コードには絶対に書き込まない（setup.gs を参照）
 * ============================================================
 */

/**
 * フォーム送信時に自動で呼ばれる関数。
 * （「トリガー」設定でこの関数をフォーム送信イベントに紐づける）
 *
 * @param {Object} e フォーム送信イベント。e.values に回答が配列で入る
 */
function onFormSubmit(e) {
  try {
    // 回答内容からLINEメッセージを組み立てる
    var message = buildMessage(e);

    // LINEへ送信
    sendLineMessage(message);

    Logger.log('LINE通知を送信しました');
  } catch (err) {
    // エラーが起きても処理を止めず、ログに残す
    Logger.log('エラー: ' + err.message);

    // 失敗時は管理者にだけ簡易通知（任意）
    try {
      sendLineMessage('⚠️ フォーム通知の送信に失敗しました\n' + err.message);
    } catch (e2) {
      // 二重失敗はログのみ
      Logger.log('再送も失敗: ' + e2.message);
    }
  }
}

/**
 * フォームの回答からLINE通知メッセージを組み立てる。
 *
 * @param {Object} e フォーム送信イベント
 * @return {string} 整形済みメッセージ
 */
function buildMessage(e) {
  // e.namedValues は { 質問: [回答], ... } の形で渡される
  var named = e && e.namedValues ? e.namedValues : {};

  // メッセージのヘッダー
  var lines = ['📬 新しいお問い合わせが届きました', '──────────────'];

  // 質問と回答を1行ずつ追加
  for (var question in named) {
    var answer = named[question].join(', ');
    if (answer === '') answer = '（未記入）';
    lines.push('▼ ' + question + '\n' + answer);
  }

  // 受信日時を追加
  var now = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy/MM/dd HH:mm');
  lines.push('──────────────');
  lines.push('受信: ' + now);

  return lines.join('\n');
}

/**
 * LINE Messaging API でメッセージを送信する（push）。
 *
 * @param {string} text 送信する本文
 */
function sendLineMessage(text) {
  // PropertiesService から認証情報を取得（コードには書かない）
  var props = PropertiesService.getScriptProperties();
  var token = props.getProperty('LINE_CHANNEL_TOKEN');
  var to = props.getProperty('LINE_TO'); // 送信先のユーザーIDまたはグループID

  if (!token || !to) {
    throw new Error('LINE_CHANNEL_TOKEN / LINE_TO が未設定です。setup.gs を実行してください');
  }

  var url = 'https://api.line.me/v2/bot/message/push';
  var payload = {
    to: to,
    messages: [{ type: 'text', text: text }]
  };

  var options = {
    method: 'post',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + token },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true // エラー時も例外を投げずレスポンスを確認する
  };

  var res = UrlFetchApp.fetch(url, options);
  var code = res.getResponseCode();

  // 200以外はエラーとして扱う
  if (code !== 200) {
    throw new Error('LINE API エラー (' + code + '): ' + res.getContentText());
  }
}
