<?php

use Illuminate\Support\Facades\Route;

/*
| API ルート（/api/... で呼び出す）。
| 割り当ての計算 API（例: POST /api/plan）をここに追加する。
*/

Route::get('/health', fn () => ['status' => 'ok']);
