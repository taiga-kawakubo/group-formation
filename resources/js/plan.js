export function calculateGroupCounts(attendanceCount, groupSize) {
    return {
        fullGroups: Math.floor(attendanceCount / groupSize),
        remaining: attendanceCount % groupSize,
    };
}
