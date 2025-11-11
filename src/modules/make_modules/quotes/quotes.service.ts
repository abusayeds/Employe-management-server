import type { TQuote } from "./quotes.interface";
import { QuoteModel } from "./quotes.model";
import AppError from "../../../errors/AppError";

const createQuote = async (payload: TQuote) => {
  const existingQuote = await QuoteModel.findOne({ day: payload.day });
  if (existingQuote) {
    throw new AppError(400, "A quote for this day already exists.");
  }
  // if (!payload.logo || !payload.logo.startsWith("/images/")) {
  //   throw new AppError(400, "Logo must start with /images");
  // }
  const created = await QuoteModel.create(payload);
  return created;
};

const getAllQuotes = async () => {
  const quotes = await QuoteModel.find();
  return quotes;
};

const getSingleQuote = async () => {
  const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const currentDay = daysOfWeek[new Date().getDay()];

  const quote = await QuoteModel.findOne({ day: currentDay, diseble: false });

  if (!quote) {
    throw new Error("No active quote found for today.");
  }

  return quote;
};

const updateQuote = async (id: string, payload: Partial<TQuote>) => {
  const updated = await QuoteModel.findByIdAndUpdate(id, payload, { new: true });
  return updated;
};

const deleteQuote = async (id: string) => {
  const deleted = await QuoteModel.findByIdAndDelete(id);
  return deleted;
};

export const quotesService = {
  createQuote,
  getAllQuotes,
  getSingleQuote,
  updateQuote,
  deleteQuote,
};
