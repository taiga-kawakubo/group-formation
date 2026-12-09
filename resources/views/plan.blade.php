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
            </header>
        </div>

        <div class="flex-1">
            <div class="text-center">黒板（前）</div>
            <div></div>
        </div>

    </main>




</body>
</html>
