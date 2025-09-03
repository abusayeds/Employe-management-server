import { Schema, model, } from 'mongoose';
import { THoliday } from '../holiday/holiday.interface';


const holidaySchema = new Schema<THoliday>({
    company_id: { type: Schema.Types.ObjectId, required: true, ref: "Company" },
    branch_id: { type: Schema.Types.ObjectId, default: null, ref: "Brance" },
    title: { type: String, required: true },
    description: { type: String, required: true },
    start_date: { type: Date, required: true },
    end_date: { type: Date, required: true },
    type: { type: String, required: true },
});

export const HolidayModel = model<THoliday>('Holiday', holidaySchema);