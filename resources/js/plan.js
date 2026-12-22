import { getState, setPlanResult } from './state.js';

export function calculateGroupCounts(attendanceCount, groupSize) {
    return {
        fullGroups: Math.floor(attendanceCount / groupSize),
        remaining: attendanceCount % groupSize,
    };
}

function extra(fullGroups, remaining, groupSize) {
    const groupSizes = [];

    for(let i = 0; i < fullGroups; i++) {
        if (fullGroups > 0) {
            groupSizes.push(groupSize);
        }
    }
    if (remaining > 0) {
        groupSizes.push(remaining);
    }

    return groupSizes;
}

//　余った人を最後の班から前へ1人ずつ加える。
function merge(fullGroups, remaining, groupSize) {
    if (fullGroups === 0) {
        return remaining > 0 ? [remaining] : [];
    }

    const groupSizes = extra(fullGroups, 0, groupSize);
    let groupIndex = groupSizes.length - 1;

    for (let i = 0; i < remaining; i++) {
        groupSizes[groupIndex] += 1;
        groupIndex--;

        if (groupIndex < 0) {
            groupIndex = groupSizes.length - 1;
        }
    }

    return groupSizes;
}

// 欠席・削除済みの席を除いて、グループを作成する。
function buildSeatOrder(rows, cols) {
    const currentState = getState();
    const removedSeats = currentState.removedSeats;
    const seatRecords = currentState.seatRecords;
    const seats = [];

    for (let startCol = 0; startCol < cols; startCol += 2) {
        const endCol = Math.min(startCol + 2, cols);
        const blockIndex = startCol / 2;

        for (let step = 0; step < rows; step++) {
            const row = blockIndex % 2 === 0 ? step : rows - 1 - step;

            for (let col = startCol; col < endCol; col++) {
                const seatId = `${row}-${col}`;
                seats.push(seatId);
            }
        }
    }
    // 削除済みの席に含まれていない
    const remainingSeats = seats.filter(
            seatId => !removedSeats.includes(seatId)
        );
    // 欠席の席に含まれていないか
    const attendingSeats = remainingSeats.filter(seatId => {
        const isAbsent = seatRecords.some(record =>
            record.seat === seatId && record.absent === true
        );

        return !isAbsent;
    });
    
    return attendingSeats;
}

function group(attendingSeats, groupSizes) {
    const groups = []; 
    let offset = 0;

    for(const size of groupSizes) {
        const groupSeats = attendingSeats.slice(offset, offset + size);
        groups.push(groupSeats);
        offset += size;
    }

    return groups;
}

function assignSeatNumbers(groups) {
    const numberedSeats = [];

    for (let groupIndex = 0; groupIndex < groups.length; groupIndex++) {
        const group = groups[groupIndex];
        const groupNumber = groupIndex + 1;

        for (let seatIndex = 0; seatIndex < group.length; seatIndex++) {
            const seatId = group[seatIndex];
            const letter = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[seatIndex];

            numberedSeats.push({
                seat: seatId,
                firstGroup: groupNumber,
                number: `${groupNumber}-${letter}`,
            });
        }
    }

    return numberedSeats;
}

function calculateFirstGroups(rows, cols, groupSize, remainderMode) {
    const attendingSeats = buildSeatOrder(rows, cols);
    const attendanceCount = attendingSeats.length;
    const counts = calculateGroupCounts(attendanceCount, groupSize);

    const groupSizes = remainderMode === 'merge'
        ? merge(counts.fullGroups, counts.remaining, groupSize)
        : extra(counts.fullGroups, counts.remaining, groupSize);

    const groups = group(attendingSeats, groupSizes);
    const numberedSeats = assignSeatNumbers(groups);

    return numberedSeats;

    setPlanResult({ seats: numberedSeats });
}

export function updateFirstGroupPlan() {
    const currentState = getState()
    const resultCols = currentState.classroom.cols;
    const resultRows = currentState.classroom.rows;
    const resultGroupSize = currentState.lessonSettings.firstSize;
    const resultRemainderMode = currentState.lessonSettings.remainder;
    const numberedSeats = calculateFirstGroups(
        resultRows, resultCols, resultGroupSize, resultRemainderMode
    );

    setPlanResult({ seats: numberedSeats });
}

function orderSeatsForNextGroups(numberedSeats) {
    return [...numberedSeats].sort((a, b) => {
        const letterA = a.number.split('-')[1];
        const letterB = b.number.split('-')[1];

        if (letterA !== letterB) {
            return letterA.localeCompare(letterB);
        }

        return a.firstGroup - b.firstGroup;
    });
}

function buildNextGroups(orderedSeats, nextSize, remainderMode) {
    const counts = calculateGroupCounts(orderedSeats.length, nextSize);
    const fullGroups = counts.fullGroups;
    const remaining = counts.remaining;

    const groupSizes = remainderMode === 'merge'
        ? merge(fullGroups, remaining, nextSize)
        : extra(fullGroups, remaining, nextSize);

    return group(orderedSeats, groupSizes);
}

// 次のグループに移動する際に、席の移動を少なくするために、先に席のセットを作成する。
function buildSeatBlocks(attendingSeats, nextGroups) {
    const nextGroupSizes = nextGroups.map(nextGroup => nextGroup.length);
    const seatBlocks = group(attendingSeats, nextGroupSizes);

    return seatBlocks;
}
// 次のグループに移動する際に残る人がどれだけいるかを確認する。
function countStayingMembers(nextGroup, seatBlock) {
    const stayingMembers = nextGroup.filter(member =>
        seatBlock.includes(member.seat)
    );

    return stayingMembers.length;
}

// 移動する人を減らすため、次の班を同じ人数分の席セットに1対1で割り当てる。
// 今の席に残れる人数が多い候補から採用し、確定した組み合わせの一覧を返す。
function matchGroupsToSeatBlocks(nextGroups, seatBlocks) {
    const candidates = [];

    for (let groupIndex = 0; groupIndex < nextGroups.length; groupIndex++) {
        const nextGroup = nextGroups[groupIndex];

        for (let blockIndex = 0; blockIndex < seatBlocks.length; blockIndex++) {
            const seatBlock = seatBlocks[blockIndex];
            if (nextGroup.length === seatBlock.length) {
                candidates.push({
                    groupIndex,
                    blockIndex,
                    stayingCount: countStayingMembers(nextGroup, seatBlock),
                });
            }
        }
    }

    // 移動する人を減らすため、今の席に残れる人数が多い組み合わせを優先する。
    // 同点なら次の班の並び順を優先し、同じ班なら席セットの並び順を優先する。
    candidates.sort((a, b) => {
        if (a.stayingCount !== b.stayingCount) {
            return b.stayingCount - a.stayingCount;
        }
        if (a.groupIndex !== b.groupIndex) {
            return a.groupIndex - b.groupIndex;
        }
        return a.blockIndex - b.blockIndex;
    });

    // グループと席のセットの両方が未使用の組み合わせを確認する。
    const matches = [];
    const usedGroups = new Set();
    const usedBlocks = new Set();

    for (const candidate of candidates) {
        if (usedGroups.has(candidate.groupIndex) || usedBlocks.has(candidate.blockIndex)) {
            continue;
        }

        matches.push(candidate);
        usedGroups.add(candidate.groupIndex);
        usedBlocks.add(candidate.blockIndex);
    }

    return matches;
}


function assignGroupSeats(nextGroup, seatBlock, nextGroupNumber) {
    // 今の席に残る人の席を、先に確保する。
    const stayingSeatIds = new Set(
        nextGroup
            .filter(member => seatBlock.includes(member.seat))
            .map(member => member.seat)
    );

    const availableSeats = seatBlock.filter(
        seatId => !stayingSeatIds.has(seatId)
    );
    let availableIndex = 0;

    return nextGroup.map(member => {
        const stays = stayingSeatIds.has(member.seat);
        const nextSeat = stays
            ? member.seat
            : availableSeats[availableIndex++];

        return {
            ...member,
            nextGroup: nextGroupNumber,
            nextSeat,
            stays,
        };
    });
}
