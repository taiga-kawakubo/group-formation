# 画面の状態の形

画面が持つ状態を、1つのオブジェクトにまとめる。置き場所は `resources/js/state.js` である（`structure.md`）。

- 画面は、この状態だけを見て描く。
- 状態は、下の「状態を変える関数」からだけ変える。ほかのファイルが中の値を直接書き換えることはしない。
- 計算すれば出る値（席数、出席人数、班の構成の文、行き先の文など）は持たない。描くときに、状態から組み立てる。

## 全体の形

```js
{
  classroom: { cols: 6, rows: 7 },
  removedSeats: [],
  lessonSettings: { jigsaw: false, themeCount: 4, firstSize: 4, nextSize: 4, remainder: 'extra' },
  seatRecords: [],
  displaySettings: { nameMode: 'numberOnly' },
  view: { screen: 'first', tapMode: 'absent', helpOpen: false, fieldErrors: {} },
  plan: { status: 'idle', latestRequestId: 0, result: null },
}
```

- 上の5つ（`classroom` から `displaySettings`）は、ブラウザの保存先に残すものと同じ形にした（`4-data/storage.md`）。保存するときに形を組み替えずに済むようにするため。
- `view` と `plan` は保存しない。ページを開いている間だけのものである。

## まとまりごとの中身

### 保存するもの

| まとまり | 項目 | 初期値 | 値の範囲 | 残す場所 |
|---|---|---|---|---|
| `classroom` | `cols` | `6` | 1〜10 の整数。`cols`×`rows` は80以下 | localStorage |
| | `rows` | `7` | 1〜10 の整数。`cols`×`rows` は80以下 | localStorage |
| `removedSeats` | （一覧の1つ） | 空の一覧 | 席の呼び方。教室の中の席で、同じ席を2回入れない | localStorage |
| `lessonSettings` | `jigsaw` | `false` | `true` か `false` | localStorage |
| | `themeCount` | `4` | 2〜10 の整数 | localStorage |
| | `firstSize` | `4` | 1〜10 の整数 | localStorage |
| | `nextSize` | `4` | 1〜10 の整数 | localStorage |
| | `remainder` | `'extra'` | `'extra'` か `'merge'` | localStorage |
| `seatRecords` | （一覧の1つ） | 空の一覧 | `{ seat, absent, surname }`。席は教室の中で、消した席ではない。同じ席を2回入れない。名字は8文字まで | sessionStorage |
| `displaySettings` | `nameMode` | `'numberOnly'` | `'numberOnly'` か `'withName'` | sessionStorage |

項目の意味は `4-data/storage.md` の「項目の定義」と同じである。

### 保存しないもの

| まとまり | 項目 | 初期値 | 値の範囲 | 中身 |
|---|---|---|---|---|
| `view` | `screen` | `'first'` | `'first'`（SC-01）か `'next'`（SC-02） | 今出している画面 |
| | `tapMode` | `'absent'` | `'absent'`・`'surname'`・`'remove'` のどれか。`'surname'` は `nameMode` が `'withName'` のときだけ | 席のタップ（欠席にする・名字を入力・席を消す） |
| | `helpOpen` | `false` | `true` か `false` | ジグソー法の説明画面（SC-03）を開いているか |
| | `fieldErrors` | `{}` | 項目の名前（`cols` など）から、メッセージ一覧の文言への対応 | 入力チェックで止めた欄と、その近くに出すエラー |
| `plan` | `status` | `'idle'` | `'idle'`・`'running'`・`'done'`・`'failed'` のどれか | 計算の状態（待機・計算中・完了・失敗。`5-behavior/state-tables.md`） |
| | `latestRequestId` | `0` | 0以上の整数 | 最後に頼んだ計算の番号。これと違う番号の答えは捨てる |
| | `result` | `null` | `null` か、API の返すもの（`seats`・`firstGroups`・`nextGroups`・`summary`） | 最後に受け取った計算の答え |

- `plan.result` は、画面の中では計算できない（#18 からは、サーバーが計算する）ので、受け取った答えとして持つ。答えから組み立てる文は持たない。
- `plan.status` が `'failed'` のときは `result` を `null` にする（前の答えを消す）。`'running'` のときは、直前の `result` を残す。

## 席の呼び方

- 席は「行-列」の文字列で呼ぶ。前の左端を `0-0` とし、行は前から、列は左から 0 で数える（例：前から2行目・左から4列目は `1-3`）。
- 状態・保存先・API・画面のどこでも、この呼び方だけを使う。席を数の組（`[1, 3]` など）で持つことはしない。呼び方が2つあると、どこかで取り違えるため。
- 席が教室の中かどうかは、行が `rows` 未満、列が `cols` 未満かどうかで決める。

## 状態を変える関数

状態は、次の関数からだけ変える。関数は、変えたあとに登録された関数（描画・保存・計算の呼び出し）を呼ぶ。

| 関数がすること | 変えるもの | 一緒に行う決まり |
|---|---|---|
| 列の数・行の数を変える | `classroom` | 教室の外になった消した席と記録を消す（Q-13） |
| 席を消す・戻す | `removedSeats` | 消すときは、その席の記録も消す（Q-12） |
| 欠席にする・出席に戻す | `seatRecords` | 欠席でも名字もない記録は消す |
| 名字を入れる・書き換える | `seatRecords` | 空にして欠席でもない記録は消す |
| 授業の設定を変える | `lessonSettings` | - |
| 名前の使い方を変える | `displaySettings` | 「番号だけ」に戻したとき、`tapMode` が `'surname'` なら `'absent'` に戻す |
| 席のタップを変える | `view.tapMode` | `'surname'` か `'remove'` にしたとき、`screen` を `'first'` にする（Q-04） |
| 画面を切り替える | `view.screen` | - |
| 説明画面を開く・閉じる | `view.helpOpen` | - |
| 入力チェックのエラーを出す・消す | `view.fieldErrors` | - |
| 計算を頼んだ | `plan.status`・`plan.latestRequestId` | `status` を `'running'` にし、番号を1つ増やす |
| 計算の答えを受け取った | `plan.status`・`plan.result` | 番号が `latestRequestId` と違えば、何も変えない |
| 計算に失敗した | `plan.status`・`plan.result` | 番号が `latestRequestId` と違えば、何も変えない。同じなら `result` を `null` にする |
| 保存先から読んだ値で始める | 保存するもの5つ | ページを開いたときに1回だけ呼ぶ |

- 値の範囲を確かめるのは、操作（入力チェック）と保存（残した値の確かめ）である。状態を変える関数は、範囲の中の値を受け取る前提で書く。
- 関数の名前と引数は、#9 で書くときに決める。

## 決めたこと

- 状態を1つのオブジェクトにまとめた。画面のどこを描くときも同じものを見るので、表示と値が食い違わないようにするため。
- 状態を変える関数を決めたのは、「席を消したら記録も消す」のような決まりを、1か所にまとめるため。押した場所ごとに決まりを書くと、どこかで書き落とす。
- 計算すれば出る値を持たないのは、`4-data/concept.md` で覚えないと決めたものを、画面でも同じ扱いにするため。持つと、元の値を変えたときに書き換えそこねて、食い違うおそれがある。
