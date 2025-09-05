import { model, Schema } from "mongoose";
import { TCompany } from "./company.inteface";


const CompanySchema = new Schema<TCompany>(
    {
        collaborator_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
        },
        user_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: [true, "User is required"],
        },
        admin_id: {
            type: Schema.Types.ObjectId,
            ref: "User",
        },
        companyLogo: {
            type: String
        },
        description: { type: String, required: [true, "Description is required"] },
        attachement: { type: [String], },
        name: {
            type: String,
            required: [true, "name is required"],
            trim: true,
            minlength: [3, "name must be at least 3 characters"],
            maxlength: [50, "name must be at most 50 characters"]
        },
        representative_name: { type: String, required: [true, "Representative name is required"] },
        address: { type: String, required: [true, "Address is required"] },
        cif: { type: String, required: [true, "CIF is required"] },
        commission_range: {
            type: Number,
            required: [true, "Commission range is required"],
            max: [100, "Commission range must be less than or equal to 100"]
        },
        isBranch: { type: Boolean, default: false }
    },
    {
        timestamps: true,
    }
);

export const CompanyModel = model<TCompany>("Company", CompanySchema);