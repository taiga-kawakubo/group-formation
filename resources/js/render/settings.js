import { classroomLimits, getState } from '../state.js';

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

    colsInput.value = currentState.classroom.cols;
    rowsInput.value = currentState.classroom.rows;

    // 席数は、列×行から消した席を引いた数
    const seatCount = currentState.classroom.cols * currentState.classroom.rows - currentState.removedSeats.length;
    seatCountText.textContent = `${seatCount}席`;
    seatLimitText.textContent = `最大${classroomLimits.maxSeats}席`;

    colsError.textContent = errors.cols ?? '';
    rowsError.textContent = errors.rows ?? '';
    seatcountError.textContent = errors.seatCount ?? '';

    // 席のタップは、状態の tapMode と同じ値の選択肢を選んだ状態にする
    for (const input of tapModeInputs) {
        input.checked = input.value === currentState.view.tapMode;
    }
}