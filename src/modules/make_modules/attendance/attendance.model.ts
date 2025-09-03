import mongoose, { Schema } from "mongoose";
import { TAttendance } from "./attendance.interface";



const attendanceSchema = new Schema<TAttendance>({
    company_id: {
        type: String,
        required: true
    },
    branch_id: {
        type: String,
        required: true
    },
    user_id: {
        type: String,
        required: true
    },
    attendance: [
        {
            type: {
                type: String,
                enum: ['Late', 'Absent', 'Present', 'Weekend', 'Holiday', 'Leave', 'Manual_Present', 'Manual_Absent'],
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
                required: true
            },
            actual_attendance: {
                type: String,
                default: undefined
            }
        },
        {
            type: {
                type: String,
                enum: ['Late', 'Absent', 'Present', 'Weekend', 'Holiday', 'Leave', 'Manual_Present', 'Manual_Absent'],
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
    is_accepted: {
        type: Boolean,
        required: true
    },
    remark: {
        type: String,
        required: true
    },
    created_at: {
        type: Date,
        default: Date.now
    },
    updated_at: {
        type: Date,
        default: Date.now
    }
},
    { timestamps: true },
);

export const Attendance = mongoose.model<TAttendance>('Attendance', attendanceSchema);
