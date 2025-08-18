export const work_shifts = ["free", "intensive", "split"] as const;
export type WorkShiftType = typeof work_shifts[number];
export const work_Shift = {
    free: "free",
    intensive: "intensive",
    split: "split"
}


export const leaveInfo = [
    {
        leaveType: "annual",
        availableLeaves: 14,  // Example: 14 annual leaves per year
        usedLeaves: 0,
        remainingLeaves: 14,
    },
    {
        leaveType: "sick",
        availableLeaves: 10,  // Example: 10 sick leaves
        usedLeaves: 0,
        remainingLeaves: 10,
    },
    {
        leaveType: "casual",
        availableLeaves: 5,   // Example: 5 casual leaves
        usedLeaves: 0,
        remainingLeaves: 5,
    },
    {
        leaveType: "maternity",
        availableLeaves: 90,  // Example: 90 days of maternity leave
        usedLeaves: 0,
        remainingLeaves: 90,
    },
    {
        leaveType: "paternity",
        availableLeaves: 14,  // Example: 14 days of paternity leave
        usedLeaves: 0,
        remainingLeaves: 14,
    },
    {
        leaveType: "personal",
        availableLeaves: 7,   // Example: 7 personal days
        usedLeaves: 0,
        remainingLeaves: 7,
    }
];