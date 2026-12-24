<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <title>Document</title>

    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body>
    <main class="flex min-h-screen">
        <div class="w-[440px] shrink-0 p-4 border-r">
            <header>
                <p id="screen-number">画面 1 / 2</p>
                <h1 id="screen-title">最初のグループ</h1>
                <p id="screen-description">自分の番号と、次に行く班を覚えよう</p>
                <div class="flex gap-2">
                    <button type="button" id="screen-first-button" aria-pressed="true">1 最初のグループ</button>
                    <button type="button" id="screen-next-button" aria-pressed="false">2 次のグループ</button>
                </div>
            </header>

            <div class="classroom-cols">
                <div class="flex">
                    <label for="classroom-cols" >「列の数」</label>
                    <button type="button" id="cols-decrease">「-」</button>
                    <input id="classroom-cols" value="6" type="number" min="1" max="10" step="1" required>
                    <button type="button" id="cols-increase">「＋」</button>
                </div>

                <p id="classroom-cols-error" class="text-sm text-red-600"></p>
            </div>

            <div class="classroom-rows">
                <div class="flex">
                    <label for="classroom-rows" >「行の数」</label>
                    <button type="button" id="rows-decrease">「-」</button>
                    <input id="classroom-rows" value="7" type="number" min="1" max="10" step="1" required>
                    <button type="button" id="rows-increase">「＋」</button>
                </div>

                <p id="classroom-rows-error" class="text-sm text-red-600"></p>
            </div>

            <p><span id="seat-count"></span>（<span id="seat-limit"></span>）</p>
            <p id="attendance-count"></p>
            <p id="classroom-seat-count-error" class="text-sm text-red-600"></p>

            <div>
                <div class="flex">
                    <label for="first-group-size">最初のグループの人数</label>
                    <button type="button" id="first-group-size-decrease" aria-label="最初のグループの人数を減らす">−</button>
                    <input id="first-group-size" value="4" type="number" min="1" max="10" step="1" required aria-describedby="first-group-size-error">
                    <button type="button" id="first-group-size-increase" aria-label="最初のグループの人数を増やす">＋</button>
                </div>
                <p id="first-group-size-error" class="text-sm text-red-600" aria-live="polite"></p>
                <p id="first-group-remainder"></p>
            </div>

            <div>
                <div class="flex">
                    <label for="next-group-size">次のグループの人数</label>
                    <button type="button" id="next-group-size-decrease" aria-label="次のグループの人数を減らす">−</button>
                    <input id="next-group-size" value="4" type="number" min="1" max="10" step="1" required aria-describedby="next-group-size-error">
                    <button type="button" id="next-group-size-increase" aria-label="次のグループの人数を増やす">＋</button>
                </div>
                <p id="next-group-size-error" class="text-sm text-red-600" aria-live="polite"></p>
                <p id="next-group-remainder"></p>
            </div>

            <fieldset>
                <legend>余りの扱い</legend>
                <label><input type="radio" name="remainder" value="extra" checked> 余りの班をつくる</label>
                <label><input type="radio" name="remainder" value="merge"> 余りを作らない</label>
            </fieldset>

            <fieldset>
                <legend>席のタップ</legend>
                <label><input type="radio" name="tap-mode" value="absent" checked> 欠席にする</label>
                <label><input type="radio" name="tap-mode" value="surname" disabled> 名字を入力</label>
                <label><input type="radio" name="tap-mode" value="remove"> 席を消す</label>
            </fieldset>

            <section aria-labelledby="summary-heading">
                <h2 id="summary-heading">結果のまとめ</h2>
                <p>最初：<span id="summary-first-groups"></span></p>
                <p>次：<span id="summary-next-groups"></span></p>
                <p>移動する人数 <span id="summary-moving"></span>人</p>
                <p>そのまま残る人数 <span id="summary-staying"></span>人</p>
                <p>前と同じ班の人と重なる組の数 <span id="summary-same-pairs"></span>組</p>
            </section>
        </div>

        <div class="flex-1">
            <div class="text-center">黒板（前）</div>
            <p id="seat-tap-guide" class="min-h-5 text-sm" aria-live="polite"></p>
            <div id="classroom" class="grid gap-2"></div>
        </div>
    </main>




</body>
</html>
