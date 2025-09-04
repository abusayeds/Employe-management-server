import mongoose, { Schema } from "mongoose";
import { TAttendance } from "./attendance.interface";

export enum AttendenceStatus{
    LATE = 'LATE',
    ABSENT='ABSENT' ,
     PRESENT ='PRESENT',
     WEEKEND = 'WEEKEND',
     HOLIDAY = 'HOLIDAY',
     LEAVE = 'LEAVE',
     MANUAL_PRESENT = 'MANUAL_PRESENT',
     MANUAL_ABSENT ='MANUAL_ABSENT'
}

const attendanceSchema = new Schema<TAttendance>({
     user_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
        company_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
        branch_id: { type: Schema.Types.ObjectId, ref: "Branch", default: null },
    attendance: [
        {
            type: {
                type: String,
                enum: Object.values(AttendenceStatus),
                required: true
            },
            first_check_in: {
                type: String,
                default: null
            },
            first_check_out: {
                type: String,
                default: null
            },
            duration: {
                type: Number,
                required: false,
                default: 0,
            },
            actual_attendance: {
               type: String,
                enum: Object.values(AttendenceStatus),
                required: true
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
        required: false
    },
  
},
    { timestamps: true },
);

export const Attendance = mongoose.model<TAttendance>('Attendance', attendanceSchema);
