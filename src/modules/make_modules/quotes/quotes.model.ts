import { model, Schema } from "mongoose";

import type { TQuote } from "./quotes.interface";

const QuoteSchema = new Schema<TQuote>({
  quote_text: { type: String, required: true },
  logo: { type: String, required: false },
  day: {
    type: String,
    enum: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    required: true,
  },
  diseble: { type: Boolean, default: false },
});

export const QuoteModel = model<TQuote>("Quote", QuoteSchema);
