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
    removedSeats: [], // 消した席のキーの一覧

    lessonSettings: {
        jigsaw: false, // ジグソー法を使うか
        themeCount: 4, // テーマ数
        firstSize: 4, // 最初のグループの人数
        nextSize: 4, // 次のグループの人数
        remainder: 'extra', //余りの扱い(extra:あまりをつくる)
    },
    seatRecords: [], // 席ごとの「欠席」・「名字」の記録（{ seat: "2-3", absent: true, surname: "" }）

    displaySettings: {
        nameMode: 'numberOnly', //名前はつかわず番号のみ表示
    },

    view: {
        screen: 'first',
        tapMode: 'absent', //席を押したとき何をするかを定める。種類(absent: 欠席にする, surname: 名字を入力する, remove: 席を消す)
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

export function setGroupSize(key, size) {
    state.lessonSettings[key] = size;
    delete state.view.fieldErrors[key];
    notify();
}

export function setRemainder(remainder) {
    state.lessonSettings.remainder = remainder;
    notify();
}

export function setScreen(newScreen) {
    state.view.screen = newScreen;
    notify();
}

// 列と行の数を変える。教室の外に出た席には、消した印も欠席・名字の記録も残さない。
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

// 席を消す。消した席なら戻す。
// 関連: events.js
export function toggleRemovedSeat(seat) {
    if (state.removedSeats.includes(seat)) {
        restoreSeat(seat);
    } else {
        removeSeat(seat);
    }
}

// 席を消し、その席の記録を削除する
export function removeSeat(seat) {
    if(state.removedSeats.includes(seat)) {
        return; // 同じ席を2回入れない（state.md）
    }

    state.removedSeats = [...state.removedSeats, seat];
    state.seatRecords = state.seatRecords.filter(function (record) {
        return record.seat !== seat;
    });

    notify();
}

//消した席を、表示させる状態にもどす
export function restoreSeat(seat) {
    state.removedSeats = state.removedSeats.filter(function (removedSeat){
        return removedSeat !== seat;
    });

    notify();
}

// 欠席にする。欠席の席なら出席に戻す。
// 出席で名字もない記録は残さない（state.md）。
// 関連: events.js
export function toggleAbsent(seat) {
    if(state.removedSeats.includes(seat)) {
        return;
    }

    const record = state.seatRecords.find(item => item.seat === seat);

    if (record) {
        if(record.absent === true){
            record.absent = false;
            if(record.surname === '') {
                state.seatRecords = state.seatRecords.filter(
                    item => item.seat !== seat
                );
            }
        } else {
            record.absent = true;
        }
    } else {
        state.seatRecords.push({
            seat: seat,
            absent: true,
            surname: '',
        });
    }

    notify();
}

// 席をタップした際、欠席にする以外を選んだら最初の画面に切り替える。
// 関連: events.js
export function setTapMode(tapMode) {
    state.view.tapMode = tapMode;

    if (tapMode === 'surname' || tapMode === 'remove') {
        state.view.screen = 'first';
    }

    notify();
}

// 使用する関数をlistenerに登録する。
// 関連: app.js
export function subscribe(listener) {
    listeners.push(listener);
}

// エラー内容をfieldErrors[]に登録する。
// 関連: events.js
export function setFieldErrors(errors) {
    const { firstSize, nextSize } = state.view.fieldErrors;
    state.view.fieldErrors = { firstSize, nextSize, ...errors };
    
    notify();
}

// 席の配列を取得する関数。
export function setPlanResult(result) {
    state.plan.result = result;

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