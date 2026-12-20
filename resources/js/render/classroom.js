import { getState } from '../state.js';

// 教室図を描く。列や行が変わるたびに、状態を見て机を全部作り直す。
// 関連: app.js
export function renderClassroom() {
    const currentState = getState();
    const cols = currentState.classroom.cols;
    const rows = currentState.classroom.rows;
    const removedSeats = currentState.removedSeats;
    const seatRecords = currentState.seatRecords;
    const tapMode = currentState.view.tapMode;
    const plannedSeats = currentState.plan.result?.seats ?? [];

    const classroom = document.getElementById('classroom');

    // 前の机が残らないように、いったん空にする
    classroom.replaceChildren();

    // 机の列（4rem）と通路の列（2rem）の幅を、左から順に並べる
    const tracks = [];
    for (let col = 0; col < cols; col++) {
        tracks.push('4rem');
        if (isAisleAfter(col, cols)) {
            tracks.push('2rem');
        }
    }
    classroom.style.gridTemplateColumns = tracks.join(' ');

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            const seat = `${row}-${col}`;
            const isAbsent = seatRecords.some(
                item => item.seat === seat && item.absent === true
            );

            const desk = document.createElement('button');
            desk.type = 'button';
            desk.dataset.seat = seat; // <button data-seat="2-3">
            const plannedSeat = plannedSeats.find(item => item.seat === seat);
            applyDeskLook(desk, seat, removedSeats, tapMode, isAbsent, plannedSeat?.number);
            classroom.append(desk);
            // 通路の列を空けておくため、中身のない箱を入れる
            if (isAisleAfter(col, cols)) {
                classroom.append(document.createElement('div'));
            }
        }
    }
}

// 通路は、2列ずつの組の右側に入れる。行の最後には入れない。
function isAisleAfter(col, cols) {
    return col % 2 === 1 && col !== cols - 1;
}

// 机に出す文字と枠を決める。消した席は、席を消すを選んでいる間だけ戻せることがわかるようにする。
function applyDeskLook(desk, seat, removedSeats, tapMode, isAbsent, displayNumber) {
    if(removedSeats.includes(seat)) {
        if (tapMode === 'remove') {
            desk.textContent = '＋ 戻す';
            desk.className = 'h-16 border border-dashed rounded';
        } else {
            desk.textContent = '';
            desk.className = 'h-16 border border-dashed border-gray-200 rounded';
        }
        return;
    }

    if(isAbsent) {
        desk.textContent = '欠';
        desk.className = 'h-16 border border-dashed border-gray-200 text-gray-500 rounded';
        return;
    }

    desk.textContent = displayNumber ?? seat; // 今は確かめやすいように席のキーを出す
    desk.className = 'h-16 border rounded';
}