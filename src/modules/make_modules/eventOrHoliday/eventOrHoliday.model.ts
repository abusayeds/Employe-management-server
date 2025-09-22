import { Schema, model, } from 'mongoose';
import { TEventOrHoliday } from './eventOrHoliday.interface';

export enum HolidayType {
VACATION ='VACATION',
EVENT ='EVENT'
}


const eventOrHolidaySchema = new Schema<TEventOrHoliday>({ 
    company_id: { type: Schema.Types.ObjectId, required: true, ref: "Company" },
    branch_id: { type: Schema.Types.ObjectId, default: null, ref: "Brance" },
    title: { type: String, required: true },
    description: { type: String, required: true },
    start_date: { type: Date, required: true },
    end_date: { type: Date, required: true },
    type: {
        type: String,
        enum: [
            "holiday",
            "event",
        ],
        required: true
    },
}, {
    timestamps: true
}

);

export const EventOrHolidayModel = model<TEventOrHoliday>('EventOrHoliday', eventOrHolidaySchema);