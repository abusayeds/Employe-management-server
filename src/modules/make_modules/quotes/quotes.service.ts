import AppError from '../../../errors/AppError';
import { TQuote } from './quotes.interface';
import { QuoteModel } from './quotes.model';

const createQuote = async (payload: TQuote) => {
    const existingQuote = await QuoteModel.findOne({
        day: payload.day
    });

    if (existingQuote) {
        throw new AppError(400, 'A quote for this day already exists.');
    }
    if (!payload.logo || !payload.logo.startsWith('/images/')) {
        throw new AppError(400, 'Logo must start with /images');
    }
    const created = await QuoteModel.create(payload);
    return created;
};

const getAllQuotes = async () => {
    const quotes = await QuoteModel.find();
    return quotes;
};

const getSingleQuote = async (id: string) => {
    const quote = await QuoteModel.findById(id);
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
