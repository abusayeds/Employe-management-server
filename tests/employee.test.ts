import { employeeService } from "./../src/modules/make_modules/employee/employee.service";

import {
  Attendance,
  AttendenceStatus,
} from "../src/modules/make_modules/attendance/attendance.model";
import { Types } from "mongoose";

jest.mock("../src/modules/make_modules/attendance/attendance.model");

const mockAttendanceData = [
  {
    user_id: new Types.ObjectId(),
    company_id: new Types.ObjectId(),
    branch_id: new Types.ObjectId(),
    attendance: [
      {
        type: AttendenceStatus.PRESENT,
        first_check_in: "09:00",
        first_check_out: "13:00",
        duration: 4,
        actual_attendance: AttendenceStatus.PRESENT,
      },
      {
        type: AttendenceStatus.PRESENT,
        second_check_in: "14:00",
        second_check_out: "18:00",
        duration: 4,
        actual_attendance: AttendenceStatus.PRESENT,
      },
    ],
    location: "Head Office",
    is_accepted: true,
    remark: "On time",
    createdAt: new Date("2025-09-15T08:00:00Z"),
    updatedAt: new Date("2025-09-15T08:00:00Z"),
  },
];

describe("getEmployeesById", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return attendance records for given month and user", async () => {
    const employeeUserId = new Types.ObjectId();
    mockAttendanceData[0].user_id = employeeUserId; // make sure user_id matches query

    const month = "January";
    const startOfMonth = new Date("2025-09-01T00:00:00.000Z");
    const endOfMonth = new Date("2025-09-30T23:59:59.999Z");

    // 🧠 Mock monthRange
    jest
      .spyOn(require("../src/modules/make_modules/employee/utils.ts"), "monthRange")
      .mockReturnValue({ startOfMonth, endOfMonth });

    // 🧠 Mock method chaining for Attendance.find()
    const mockLimit = jest.fn().mockResolvedValue(mockAttendanceData);
    const mockLean = jest.fn(() => ({ limit: mockLimit }));
    const mockPopulate = jest.fn(() => ({ lean: mockLean }));
    // const mockSort = jest.fn(() => ({ populate: mockPopulate }));
    // ✅ This ensures Attendance.find returns the first chain link
    // (Attendance.find as jest.Mock).mockReturnValue({ sort: mockSort });
    (Attendance.find as jest.Mock).mockReturnValue({ limit: mockLimit });

    // ✅ Call the actual service
    const result = await employeeService.getEmployeesById({ employeeUserId, month });

    // ✅ Assertions
    expect(Attendance.find).toHaveBeenCalledWith({
      user_id: employeeUserId,
      createdAt: { $gte: startOfMonth, $lte: endOfMonth },
    });
    // expect(mockSort).toHaveBeenCalledWith({ createdAt: -1 });
    expect(mockPopulate).toHaveBeenCalledWith("user_id");
    expect(mockLean).toHaveBeenCalled();
    expect(mockLimit).toHaveBeenCalledWith(30);

    expect(result).toEqual(mockAttendanceData);
  });
});
