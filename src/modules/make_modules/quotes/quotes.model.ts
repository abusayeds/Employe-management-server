import { model, Schema } from "mongoose";
import { TQuote } from "./quotes.interface";

const QuoteSchema = new Schema<TQuote>({
    quote_text: { type: String, required: true },
    logo: { type: String, required: true },
    day: {
        type: String,
        enum: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        required: true
    },
    diseble: { type: Boolean, default: false }
});

export const QuoteModel = model<TQuote>('Quote', QuoteSchema);