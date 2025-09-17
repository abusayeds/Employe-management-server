import { Schema, model, } from 'mongoose';
import { TEvent } from './event.interface';



const EventSchema = new Schema<TEvent>({
    company_id: { type: Schema.Types.ObjectId, required: true, ref: "Company" },
    branch_id: { type: Schema.Types.ObjectId, default: null, ref: "Brance" },
    title: { type: String, required: true },
    description: { type: String, required: true },
    start_date: { type: Date, required: true },
    end_date: { type: Date, required: true },
    start_time: { type: String, },
    end_time: { type: String, },
    type: { type: String, required: true },

    is_notification_available: { type: Boolean, required: true, default: true },
});

export const EventModel = model<TEvent>('Event', EventSchema);