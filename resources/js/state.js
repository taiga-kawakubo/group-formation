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

export function subscribe(listener) {
    listeners.push(listener);
}

function notify() {
    for (const listener of listeners) {
        listener();
    }
}