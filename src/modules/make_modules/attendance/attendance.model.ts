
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
    attendance_type: {
        type: String,
        enum: ['Late', 'Absent', 'Present', 'Weekend', 'Holiday', 'Leave'],
        required: true
    },
    actual_attendance: {
        type: String,
        required: true
    },
    check_in: {
        type: Date,
        default: null
    },
    check_out: {
        type: Date,
        default: null
    },
    location: {
        type: String,
        required: true
    },
    duration: {
        type: Number,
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


export const Attendance = mongoose.model('Attendance', attendanceSchema);


