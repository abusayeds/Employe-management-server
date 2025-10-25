import { z } from "zod";

import { AttendenceStatus } from "../attendance.model";

export const attendanceRequestSchema = z.object({
  attendance_id: z
    .string({
      required_error: "attendance_id is required",
    })
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid attendance_id (must be ObjectId)"),

  type: z.nativeEnum(AttendenceStatus, {
    required_error: "type is required",
    invalid_type_error: "Invalid type value",
  }),

  remarks: z.string().optional(),
});

export type AttendanceRequestDto = z.infer<typeof attendanceRequestSchema>;
