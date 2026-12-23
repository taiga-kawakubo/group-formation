import { getState } from '../state.js';

export function renderSummary() {
    const result = getState().plan.result;
    const summary = result?.summary;

    document.getElementById('summary-first-groups').textContent =
        result?.firstGroups ? formatGroupComposition(result.firstGroups) : '';

    document.getElementById('summary-next-groups').textContent =
        result ? formatGroupComposition(result.nextGroups) : '';

    document.getElementById('summary-moving').textContent = summary?.moving ?? '';
    document.getElementById('summary-staying').textContent = summary?.staying ?? '';
    document.getElementById('summary-same-pairs').textContent = summary?.samePairs ?? '';
}

function formatGroupComposition(groups) {
    const countsBySize = new Map();

    for (const group of groups) {
        const groupSize = group.size;
        const currentCount = countsBySize.get(groupSize) ?? 0;
        countsBySize.set(groupSize, currentCount + 1);
    }

    return [...countsBySize]
        .sort(([sizeA], [sizeB]) => sizeB - sizeA)
        .map(([size, count]) => `${size}人×${count}班`)
        .join('、') || '0班';
}
