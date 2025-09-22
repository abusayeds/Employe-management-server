import mongoose, { Schema } from 'mongoose';
import { TBranch } from './branch.interface';

const BranchSchema: Schema = new Schema<TBranch>(
    {
        name: {
            type: String,
            required: [true, "name is required"],
            trim: true,
            minlength: [3, "name must be at least 3 characters"],
            maxlength: [50, "name must be at most 50 characters"]
        },
        user_id: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Company ID is required'],
        },
        company_id: {
            type: Schema.Types.ObjectId,
            ref: 'User',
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
        manager: {
            type: String,
        },
        admin_id: {
            type: Schema.Types.ObjectId,
        },
        isDeleted: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

const BranchModel = mongoose.model<TBranch>('Branch', BranchSchema);

export default BranchModel;
