# AGENTS.md

授業内グループ組み替えツールのリポジトリである。先生が教室の形・欠席・班の人数を入れると、最初の班と次の班の組み替えを計算し、投影用の教室図に出す。

## 作業の進め方

- 1つの issue を、1つのブランチで進める。ブランチ名は issue の「実装内容」に書いてある。`main` へ直接コミットしない。
- 作業の前に、issue の「設計書：」の行に書かれた設計書を読む。設計書は `docs/design/` にあり、目次は `docs/design/README.md` である。
- issue に書かれた範囲だけを変える。範囲の外で気づいたことは、変えずに報告する。
- 設計書と issue が食い違うとき、または設計書に書かれていないことを決める必要があるときは、作業を止めて質問する。推測で決めない。
- push と PR の作成は、ユーザーが指示したときだけ行う。

## 使う技術

- Laravel 13（PHP 8.3 以上）、Laravel Sail（Docker）、MySQL 8.4。
- 画面は Blade・Tailwind CSS（v4）・素の JavaScript（ES モジュール）で作る。Alpine.js と Livewire は使わない。
- Laravel Boost は入れない。新しい依存パッケージ（Composer・npm）は、入れる前に相談する。

## コマンド

すべて Sail を通して動かす。

```sh
./vendor/bin/sail up -d          # 起動
./vendor/bin/sail artisan test   # テスト
./vendor/bin/sail npm run build  # 画面の JavaScript と CSS を組み立てる
./vendor/bin/sail npm run dev    # 開発中に変更を反映し続ける
```

- 作業を終える前に、`./vendor/bin/sail artisan test` がすべて通ることを確かめる。テストを通すためだけに、テストを消したり、止めたりしない。

## 守ること

- **名字はサーバーへ送らない。** 名字はブラウザの sessionStorage の中だけで扱う。API に送るものにも、ログにも入れない。
- **サーバーは何も保存しない。** データベースのテーブルやモデルを作らない。設定はブラウザの localStorage・sessionStorage に残す（`docs/design/4-data/storage.md`）。
- **班の組み方は `docs/design/3-api/calculation.md` のとおりにする。** 画面の仮の計算（`resources/js/plan.js`）と、サーバーの計算（`app/Services/PlanService.php`）は、同じ入力なら同じ答えを返す。くじ（乱数）は使わない。
- **値の範囲は `docs/design/2-screens/input-check.md` を正とする。** 画面の状態（`resources/js/state.js`）と、サーバーの入力チェック（`app/Http/Requests/PlanRequest.php`）の両方に、同じ範囲を書く。
- **ファイルの置き場所は `docs/design/6-structure/structure.md` のとおりにする。** 計算は HTTP を知らないクラスに書き、コントローラーは受け取って計算に渡し、返すだけにする。
- 画面の文言は `docs/design/2-screens/messages.md` のとおりにする。

## テスト

- 何を確かめるかは、テスト観点表（`docs/design/7-test/viewpoints.md`）にある。表の「確かめ方の分け方」で、Unit テスト・Feature テストに分けた行を、テストにする。
- テストのメソッドには、観点表の ID をコメントで添える（例：`// TC-24`）。

## 書き方

- コメント・ドキュメント・回答は日本語で書く。設計書は「である」体で書く。
- コードの識別子は英語にする。
- コミットメッセージは英語の Conventional Commits にする（例：`feat: Add classroom grid rendering`）。
- コメントには「なぜ」を書く。使わなくなったコードやデバッグ出力は残さない。
- 秘密情報（`.env` の中身など）を、コード・ログ・コミットに入れない。
