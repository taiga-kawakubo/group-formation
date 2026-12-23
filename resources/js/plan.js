import { getState, setPlanResult } from './state.js';

// 最初の班と次の班を計算し、描画に使う結果を保存する。
export function updateFirstGroupPlan() {
    const currentState = getState();
    const resultCols = currentState.classroom.cols;
    const resultRows = currentState.classroom.rows;
    const resultGroupSize = currentState.lessonSettings.firstSize;
    const resultRemainderMode = currentState.lessonSettings.remainder;
    const { numberedSeats, firstGroups } = calculateFirstGroups(
        resultRows, resultCols, resultGroupSize, resultRemainderMode
    );
    const nextSize = currentState.lessonSettings.nextSize;
    const orderedSeats = orderSeatsForNextGroups(numberedSeats);
    const nextGroups = buildNextGroups(orderedSeats, nextSize, resultRemainderMode);
    const attendingSeats = buildSeatOrder(resultRows, resultCols);
    const seatBlocks = buildSeatBlocks(attendingSeats, nextGroups);
    const matches = matchGroupsToSeatBlocks(nextGroups, seatBlocks);
    const nextPlanResult = calculateNextGroups(matches, nextGroups, seatBlocks);

    setPlanResult({ ...nextPlanResult, firstGroups });
}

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

// 余った人を最後の班から前へ1人ずつ加える。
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

// 席を2列ずつ蛇行順に並べ、削除済みと欠席の席を除く。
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
    const remainingSeats = seats.filter(
        seatId => !removedSeats.includes(seatId)
    );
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
                theme: null,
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

    const firstGroups = groupSizes.map((size, index) => {
    return {
            number: index + 1,
            size: size,
            theme: null,
        };
    });

    return { numberedSeats, firstGroups };
}

// 同じ記号を集め、同じ記号の中では最初の班番号順に並べる。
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

// 教室順の席を、次の班ごとの人数で区切る。
function buildSeatBlocks(attendingSeats, nextGroups) {
    const nextGroupSizes = nextGroups.map(nextGroup => nextGroup.length);
    const seatBlocks = group(attendingSeats, nextGroupSizes);

    return seatBlocks;
}

// この席セットに割り当てた場合、今の席に残れる人数を数える。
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

    // まだ割り当てていない班と席セットの組み合わせだけ採用する。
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

// 1班の中で、最初も同じ班だった2人組を数える。
function countSamePairs(assignedMembers) {
    let pairCount = 0;

    // 2人目は1人目の次から選び、同じ組を逆順で数えない。
    for (let firstIndex = 0; firstIndex < assignedMembers.length; firstIndex++) {
        const firstMember = assignedMembers[firstIndex];
        for (let secondIndex = firstIndex + 1; secondIndex < assignedMembers.length; secondIndex++) {
            const secondMember = assignedMembers[secondIndex];
            firstMember.firstGroup === secondMember.firstGroup;

            if (firstMember.firstGroup === secondMember.firstGroup) {
                pairCount += 1;
            }
        }
    }
    return pairCount;
}

// 決まった組み合わせから、各人の移動先・班情報・全体の集計を作る。
function calculateNextGroups(matches, nextGroups, seatBlocks) {
    const seats = [];
    const nextGroupResults = [];
    let samePairs = 0;

    for (const match of matches) {
        const nextGroup = nextGroups[match.groupIndex];
        const seatBlock = seatBlocks[match.blockIndex];
        const nextGroupNumber = match.blockIndex + 1;

        const assignedMembers = assignGroupSeats(
            nextGroup,
            seatBlock,
            nextGroupNumber
        );
        samePairs += countSamePairs(assignedMembers);

        for (const member of assignedMembers) {
            seats.push(member);
        }

        // ジグソー法オフではテーマの判定は対象外。
        nextGroupResults.push({
            number: nextGroupNumber,
            size: assignedMembers.length,
            themesComplete: null,
            themeOverlap: null,
        });
    }

    nextGroupResults.sort((a, b) => a.number - b.number);

    // 席の移動人数と現在の席に残る人数を集計
    const attendees = seats.length;
    const staying = seats.filter(member => member.stays === true).length;
    const moving = attendees - staying;
    const summary = { attendees, staying, moving, samePairs, completeGroups: null };

    return { seats, nextGroups: nextGroupResults, summary };
}
