import mongoose, { Schema } from 'mongoose';
import { TBranch } from './branch.interface';

const BranchSchema: Schema = new Schema<TBranch>(
    {
        user_id: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Company ID is required'],
        },
        company_id: {
            type: Schema.Types.ObjectId,
            ref: 'Company',
            required: [true, 'Company ID is required'],
        },
        address: {
            type: String,
            required: [true, 'Address is required'],
            trim: true,
        },
        cif: {
            type: String,
            required: [true, 'CIF is required'],
            trim: true,
        },
        admin_id: {
            type: Schema.Types.ObjectId,
        },
    },
    {
        timestamps: true,
    }
);

const BranchModel = mongoose.model<TBranch>('Branch', BranchSchema);

export default BranchModel;
