import { classroomLimits, getState, setClassroomSize, setFieldErrors, setGroupSize, setRemainder, setScreen, setTapMode, toggleRemovedSeat, toggleAbsent } from './state.js';
import { updateFirstGroupPlan } from './plan.js';

export function bindEvents() {
    const firstScreenButton = document.getElementById('screen-first-button');
    const nextScreenButton = document.getElementById('screen-next-button');

    firstScreenButton.addEventListener('click', () => setScreen('first'));
    nextScreenButton.addEventListener('click', () => setScreen('next'));

    const colsInput = document.getElementById('classroom-cols');
    const rowsInput = document.getElementById('classroom-rows');
    const tapModeInputs = document.querySelectorAll('input[name="tap-mode"]');
    const classroom = document.getElementById('classroom');

    colsInput.addEventListener('change', function () {
        const cols = colsInput.valueAsNumber;
        const rows = rowsInput.valueAsNumber;

        trySetClassroomSize(cols,rows);
    });
    rowsInput.addEventListener('change', function () {
        const cols = colsInput.valueAsNumber;
        const rows = rowsInput.valueAsNumber;

        trySetClassroomSize(cols,rows);
    });

    for (const input of document.querySelectorAll('input[name="remainder"]')) {
        input.addEventListener('change', () => {
            setRemainder(input.value);
            updateFirstGroupPlan();
        });
    }

    bindGroupSizeInput('first-group-size', 'firstSize', '最初のグループの人数');
    bindGroupSizeInput('next-group-size', 'nextSize', '次のグループの人数');

    bindSizeButton('cols-increase', 1, 0);
    bindSizeButton('cols-decrease', -1, 0);
    bindSizeButton('rows-increase', 0, 1);
    bindSizeButton('rows-decrease', 0, -1);

    //「+」「-」のボタンが押された際のバリデーションを実行する。
    function bindSizeButton(buttonId, colsChange, rowsChange) {

        const button = document.getElementById(buttonId);

        button.addEventListener('click', function () {
            const cols = colsInput.valueAsNumber;
            const rows = rowsInput.valueAsNumber;
            //変更後の値を設定し、Validation に渡す。
            const newCols = cols + colsChange;
            const newRows = rows + rowsChange;

            trySetClassroomSize(newCols, newRows);
        });
    }

    // 席のタップの選択が変わったら、状態を変える
    for (const input of tapModeInputs) {
        input.addEventListener('change', function () {
            setTapMode(input.value);
        });
    }

    // 机は描き直すたびに作り直されるので、クリックは教室図の箱で1つだけ受け付ける
    classroom.addEventListener('click', function (event) {
        if (getState().view.screen === 'next') {
            return;
        }

        const desk = event.target.closest('[data-seat]');
        if (desk === null) {
            return; // 通路など、机以外を押したときは何もしない
        }

        const seat = desk.dataset.seat;
        const currentState = getState();

        if (currentState.view.tapMode === 'remove') {
            toggleRemovedSeat(seat);
            updateFirstGroupPlan();
        }
        if (currentState.view.tapMode === 'absent') {
            toggleAbsent(seat);
            updateFirstGroupPlan();
        }
    });
}


function bindGroupSizeInput(inputId, key, label) {
    const input = document.getElementById(inputId);

    function updateSize(size) {
        if (Number.isInteger(size)
            && size >= Number(input.min)
            && size <= Number(input.max)
        ) {
            setGroupSize(key, size);

            if (key === 'firstSize' || key === 'nextSize') {
                updateFirstGroupPlan();
            }

            return;
        }

        const currentState = getState();
        const currentErrors = currentState.view.fieldErrors;

        setFieldErrors({
            ...currentErrors,
            [key]: label + 'は、1〜10の数で入れてください。',
        });
    }

    input.addEventListener('change', () => updateSize(input.valueAsNumber));
    document.getElementById(inputId + '-decrease').addEventListener('click', () => {
        updateSize(getState().lessonSettings[key] - 1);
    });
    document.getElementById(inputId + '-increase').addEventListener('click', () => {
        updateSize(getState().lessonSettings[key] + 1);
    });
}

//列・行・席数のバリデーション。trySetClassroomSize()により判定を行う。
function isValidDimension(value) {
    if(Number.isInteger(value)
        && value >= classroomLimits.min
        && value <= classroomLimits.max
    ) {
            return true;
        }
    return false
}

function isValidClassroomSize(cols, rows) {
    if(isValidDimension(cols)
        && isValidDimension(rows)
        && cols * rows <= classroomLimits.maxSeats
    ) {
        return true;
        }
    return false
}

function trySetClassroomSize(cols, rows) {
    if(isValidClassroomSize(cols, rows)) {

        const errors = {};
        setFieldErrors(errors);
        setClassroomSize(cols, rows);
        updateFirstGroupPlan();
        return true;
    }
    const errors = {};
    const seatCount = cols * rows;

    if (isValidDimension(cols) === false) {
        errors.cols = '列の数は、1〜10の数で入れてください。';
    }
    if (isValidDimension(rows) === false) {
        errors.rows = '行の数は、1〜10の数で入れてください。';
    }
    if (isValidDimension(cols)
        && isValidDimension(rows)
        && seatCount > classroomLimits.maxSeats) {
        errors.seatCount = '席は80席までです。列か行の数を減らしてください。';
    }

    // 行と席数の判定を追加する
    setFieldErrors(errors);
    return false
}


