import { classroomLimits, getState } from '../state.js';

const seatTapGuideMessages = {
    absent: 'タップで欠席にする',
    surname: 'タップで名字を入力する',
    remove: 'タップで席を消す・戻す',
};

export function renderSettings() {
    const currentState = getState();
    const errors = currentState.view.fieldErrors;

    const colsInput = document.getElementById('classroom-cols');
    const rowsInput = document.getElementById('classroom-rows');
    const seatCountText = document.getElementById('seat-count');
    const seatLimitText = document.getElementById('seat-limit');
    const colsError = document.getElementById('classroom-cols-error');
    const rowsError = document.getElementById('classroom-rows-error');
    const seatcountError = document.getElementById('classroom-seat-count-error');
    const tapModeInputs = document.querySelectorAll('input[name="tap-mode"]');
    const attendanceText = document.getElementById('attendance-count');
    const seatTapGuide = document.getElementById('seat-tap-guide');

    colsInput.value = currentState.classroom.cols;
    rowsInput.value = currentState.classroom.rows;

    document.getElementById('first-group-size').value = currentState.lessonSettings.firstSize;
    document.getElementById('next-group-size').value = currentState.lessonSettings.nextSize;
    document.getElementById('first-group-size-error').textContent = errors.firstSize ?? '';
    document.getElementById('next-group-size-error').textContent = errors.nextSize ?? '';

    // 席数は、列×行から消した席を引いた数
    const seatCount = currentState.classroom.cols * currentState.classroom.rows - currentState.removedSeats.length;
    seatCountText.textContent = `${seatCount}席`;
    seatLimitText.textContent = `最大 ${classroomLimits.maxSeats}席`;

    // 出席数は、席数から欠席人数を引いた数
    const absentRecords = currentState.seatRecords.filter(item => item.absent === true);
    const attendanceCount = seatCount - absentRecords.length;
    attendanceText.textContent = `出席 ${attendanceCount}人`;

    colsError.textContent = errors.cols ?? '';
    rowsError.textContent = errors.rows ?? '';
    seatcountError.textContent = errors.seatCount ?? '';

    const { screen, tapMode } = currentState.view;
    // 次のグループ画面でも案内欄の高さを保つ。
    seatTapGuide.textContent = screen === 'first' ? seatTapGuideMessages[tapMode] ?? '' : '';

    // 席のタップは、状態の tapMode と同じ値の選択肢を選んだ状態にする
    for (const input of tapModeInputs) {
        input.checked = input.value === tapMode;
    }
}
