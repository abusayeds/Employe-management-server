import { Schema, model } from 'mongoose';

export interface TLeaveInfo {
    company_id: Schema.Types.ObjectId;
    leaveType: string;
    leaves_balance: number;
}


const LeaveSchema = new Schema<TLeaveInfo>({
    company_id: { type: Schema.Types.ObjectId, required: true, ref: 'Company' },
    leaveType: { type: String, required: true },
    leaves_balance: { type: Number, required: true }
},
    {
        timestamps: true
    });



export const LeaveModel = model<TLeaveInfo>('Leave', LeaveSchema);