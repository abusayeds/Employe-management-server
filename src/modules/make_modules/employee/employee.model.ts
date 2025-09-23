/* eslint-disable @typescript-eslint/no-explicit-any */
import { model, Schema } from "mongoose";
import { work_shifts } from "./employee.constant";
import { TEmployee, TShift } from "./employee.interface";
import { calculateDuration } from "./utils";

const timeSlotSchema = new Schema(
    {
        start_time: {
            type: String,
            validate: {
                validator: (v: string) => !v || /^([01]\d|2[0-3]):([0-5]\d)$/.test(v),
                message: (props: any) => `${props.value} is not a valid time (HH:mm)!`,
            },
        },
        end_time: {
            type: String,
            validate: {
                validator: function (this: any, v: string) {
                    if (!v) return true;
                    if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(v)) return false;
                    if (!this.start_time) return true;

                    const [sh, sm] = this.start_time.split(":").map(Number);
                    const [eh, em] = v.split(":").map(Number);

                    const startMinutes = sh * 60 + sm;
                    const endMinutes = eh * 60 + em;

                    return endMinutes > startMinutes;
                },
                message: () => `end_time must be greater than start_time!`,
            },
        },
        duration: { type: String },
    },
    { _id: false }
);


export const shiftSchema = new Schema<TShift>(
    {
        shiftName: {
            type: String,
            enum: work_shifts,
            required: true,
        },

        // for insentive case or free
        first_time: timeSlotSchema,
        second_time: timeSlotSchema,
        start_time: {
            type: String,
            validate: {
                validator: (v: string) => !v || /^([01]\d|2[0-3]):([0-5]\d)$/.test(v),
                message: (props: any) => `${props.value} is not a valid time (HH:mm)!`,
            },
        },
        end_time: {
            type: String,
            validate: {
                validator: function (this: any, v: string) {
                    if (!v) return true;
                    if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(v)) return false;
                    if (!this.start_time) return true;

                    const [sh, sm] = this.start_time.split(":").map(Number);
                    const [eh, em] = v.split(":").map(Number);

                    const startMinutes = sh * 60 + sm;
                    const endMinutes = eh * 60 + em;

                    return endMinutes > startMinutes;
                },
                message: () => `end_time must be greater than start_time and valid (HH:mm)!`,
            },
        },

        duration: { type: String },
        grace_time: { type: Number, required: true, default: 0 },
    },
    { _id: false }
);

const employeeSchema = new Schema<TEmployee>(
    {
        user_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
        company_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
        branch_id: { type: Schema.Types.ObjectId, ref: "User", default: null },
        name: {
            type: String,
            required: [true, "name is required"],
            trim: true,
            minlength: [3, "name must be at least 3 characters"],
            maxlength: [50, "name must be at most 50 characters"]
        },
        weekEnd: {
            type: [String],
            enum: [ 
                "Sunday",
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday"
            ],
            required: true,
            default: ["Sunday", "Saturday"]
        },
        role: { type: String, required: true },
        designation: { type: String, required: true },
        employeeId: { type: Number, }, 
        nid: { type: String, required: true },
        address: { type: String, required: true },
        work_shift: { type: shiftSchema, required: true },
        is_active: { type: Boolean, default: true },
        joined_at: { type: Date, default: Date.now },
        isDeleted: {
            type: Boolean,
            default: false,
        },
    },

    { timestamps: true }
);
shiftSchema.pre("save", function (next) {
    try {
        if (this.first_time?.start_time && this.first_time?.end_time) {
            this.first_time.duration = calculateDuration(
                this.first_time.start_time,
                this.first_time.end_time
            );
        }
        if (this.second_time?.start_time && this.second_time?.end_time) {
            this.second_time.duration = calculateDuration(
                this.second_time.start_time,
                this.second_time.end_time
            );
        }
        if (this.start_time && this.end_time) {
            this.duration = calculateDuration(this.start_time, this.end_time);
        }

        next();
    } catch (err) {
        next(err as Error);
    }
});

export const EmployeeModel = model<TEmployee>("Employee", employeeSchema);