export const classroomLimits = {
    min: 1, // 列数・行数に共通する最小値
    max: 10, // 列数・行数に共通する最大値
    maxSeats: 80, // 列×行の上限
}

const state = {
    classroom: {
        cols: 6,
        rows: 7,
    },
    removedSeats: [],

    lessonSettings: {
        jigsaw: false, // ジグソー法を使うか
        themeCount: 4, // テーマ数
        firstSize: 4, // 最初のグループの人数
        nextSize: 4, // 次のグループの人数
        remainder: 'extra', //余りの扱い(extra:あまりをつくる)
    },
    seatRecords: [],

    displaySettings: {
            nameMode: 'numberOnly', //名前はつかわず番号のみ表示
    },

    view: {
        screen: 'first',
        tapMode: 'absent', //席を押したとき、欠席にする
        helpOpen: false, // ジグソー法の説明画面が開いているか
        fieldErrors: {} //入力欄ごとのエラーメッセージ 
    },

    plan: {
        status: 'idle', //待機・計算中・完了・失敗を区別して、表示を決める
        latestRequestId: 0, // 届いた答えが最新の依頼に対応するか判断する
        result: null // 誰がどの席・班になるかなど、画面を描くための答えを持つ
    }
};

const listeners = [];

export function getState() {
    return state;
}

export function setScreen(newScreen) {
    state.view.screen = newScreen;
    notify();
}

// 列と行がをうけとり、
export function setClassroomSize(cols, rows) {
    const filteredSeats = state.removedSeats.filter(function(seat) {
        return isSeatInsideClassroom(seat, cols, rows);
    });

    const filteredRecords = state.seatRecords.filter(function (record) {
        return isSeatInsideClassroom(record.seat, cols, rows);
    });
    
    state.classroom.cols = cols;
    state.classroom.rows = rows;
    state.removedSeats = filteredSeats;
    state.seatRecords = filteredRecords

    notify();
}

// 使用し関数をlistenerに登録する。
// 関連: app.js
export function subscribe(listener) {
    listeners.push(listener);
}

// エラー内容をfieldErrors[]に登録する。
// 関連: events.js
export function setFieldErrors(errors) {
    state.view.fieldErrors = errors;
    
    notify();
}

// seatが教室の範囲に存在するかどうかを判定する関数。
function isSeatInsideClassroom(seat, cols, rows) {
    const parts = seat.split('-');
    const rowIndex = Number(parts[0]);
    const colIndex = Number(parts[1]);

    if(rowIndex < rows
        && colIndex < cols
    ) {
        return true
    }
    return false
}

function notify() {
    for (const listener of listeners) {
        listener();
    }
}