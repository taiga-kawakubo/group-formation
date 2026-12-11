import { getState } from '../state.js';

export function renderSettings() {
    const currentState = getState();
    const errors = currentState.view.fieldErrors;


    const colsInput = document.getElementById('classroom-cols');
    const rowsInput = document.getElementById('classroom-rows');
    const colsError = document.getElementById('classroom-cols-error');
    const rowsError = document.getElementById('classroom-rows-error');
    const seatcountError = document.getElementById('classroom-seat-count-error');

    colsInput.value = currentState.classroom.cols;
    rowsInput.value = currentState.classroom.rows;

    colsError.textContent = errors.cols ?? '';
    rowsError.textContent = errors.rows ?? '';
    seatcountError.textContent = errors.seatCount ?? '';
}