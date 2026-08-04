# YES / NO DECISION

無料の [YesNo REST API](https://yesno.wtf/api) を利用し、入力した質問へランダムに `yes`、`no`、`maybe` とGIF画像を返すNode.js Webアプリです。

## 構成

- Node.js標準のHTTPサーバーで画面とAPIエンドポイントを配信
- `GET /api/answer` がYesNo APIへ問い合わせ
- ブラウザ側で回答文字列とGIF画像を表示
- 外部パッケージ不要

## 実行方法

Node.js 18以上が必要です。

```bash
npm start
```

ブラウザで `http://localhost:3000` を開いてください。

ポートを変更する場合は、環境変数 `PORT` を指定します。

```bash
PORT=8080 npm start
```

## 動作確認

```bash
npm run check
npm test
```

## 使用API

- YesNo API: https://yesno.wtf/api
