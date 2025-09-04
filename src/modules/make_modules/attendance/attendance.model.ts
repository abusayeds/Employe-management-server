import mongoose, { Schema } from "mongoose";
import { TAttendance } from "./attendance.interface";
import { attendanceStatusValues } from "./attendanch.utils";



const attendanceSchema = new Schema<TAttendance>({
    company_id: {
        type: Schema.Types.ObjectId,
        required: true
    },
    branch_id: {
        type: Schema.Types.ObjectId,
    },
    user_id: {
        type: Schema.Types.ObjectId,
        required: true
    },
    attendance: [
        {
            type: {
                type: String,
                enum: attendanceStatusValues,
                required: true
            },
            first_check_in: {
                type: Date,
                default: null
            },
            first_check_out: {
                type: Date,
                default: null
            },
            duration: {
                type: Number,
                required: true,
                default: 0
            },
            actual_attendance: {
                type: String,
                default: undefined
            }
        },
        {
            type: {
                type: String,
                eenum: attendanceStatusValues,
                required: true
            },
            second_check_in: {
                type: Date,
                default: null
            },
            second_check_out: {
                type: Date,
                default: null
            },
            duration: {
                type: Number,
                required: true
            },
            actual_attendance: {
                type: String,
                default: undefined
            }
        }
    ],
    location: {
        type: String,
        required: true
    },

},
    { timestamps: true },
);

export const AttendanceModel = mongoose.model<TAttendance>('Attendance', attendanceSchema);
