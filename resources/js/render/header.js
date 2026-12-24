import { getState } from '../state.js';


export function renderHeader() {
    const currentState = getState();
    const screenNumber = document.getElementById('screen-number');
    const screenTitle = document.getElementById('screen-title');
    const screenDescription = document.getElementById('screen-description');

    const firstScreenButton = document.getElementById('screen-first-button');
    const nextScreenButton = document.getElementById('screen-next-button');
    const isFirstScreen = currentState.view.screen === 'first';

    firstScreenButton.setAttribute('aria-pressed', String(isFirstScreen));
    nextScreenButton.setAttribute('aria-pressed', String(!isFirstScreen));

    if (isFirstScreen) {
        screenNumber.textContent = '画面 1 / 2';
        screenTitle.textContent = '最初のグループ';
        screenDescription.textContent = '自分の番号と、次に行く班を覚えよう';
    } else {
        screenNumber.textContent = '画面 2 / 2';
        screenTitle.textContent = '次のグループ';
        screenDescription.textContent = '自分の番号が書かれた席へ移動しよう';
    }
}
