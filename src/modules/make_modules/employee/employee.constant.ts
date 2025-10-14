import type { TEmployee } from "./employee.interface";

export const work_shifts = ["free", "intensive", "split"] as const;
export type WorkShiftType = (typeof work_shifts)[number];
export const work_Shift = {
  free: "free",
  intensive: "intensive",
  split: "split",
};

export const employeeSearchField: Array<keyof TEmployee> = ["name", "address", "designation"];
