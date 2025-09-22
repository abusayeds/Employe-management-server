import { model, Schema } from 'mongoose';
import { roleValues } from '../../../utils/role';
import { TEarning } from './earning.interface';



const earningSchema = new Schema<TEarning>({
    role: {
        type: String,
        required: [true, "Role is required"],
        enum: roleValues,
    },
    purchasePlan_id: { type: Schema.Types.ObjectId, ref: "PurchasePlan", required: true },
    amount: { type: Number, required: true },
    collaborator_id: { type: Schema.Types.ObjectId, ref: 'user' },
    company_id: { type: Schema.Types.ObjectId, required: true, ref: 'User' },
    companyName: { type: String, required: true },
},
    {
        timestamps: true
    });

export const EarningModel = model<TEarning>('Earning', earningSchema);