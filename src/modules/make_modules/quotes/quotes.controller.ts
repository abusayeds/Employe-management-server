import httpStatus from "http-status";
import catchAsync from "../../../utils/catchAsync";
import sendResponse from "../../../utils/sendResponse";
import { TQuote } from "./quotes.interface";
import { quotesService } from "./quotes.service";

const createQuote = catchAsync(async (req, res) => {
    const payload: TQuote = req.body;
    const result = await quotesService.createQuote(payload);
    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: "Quote created successfully!",
        data: result,
    });
});

const getAllQuotes = catchAsync(async (req, res) => {
    const quotes = await quotesService.getAllQuotes();
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "All quotes fetched successfully!",
        data: quotes,
    });
});

const getSingleQuote = catchAsync(async (req, res) => {
    const { id } = req.params;
    const result = await quotesService.getSingleQuote(id);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Quote fetched successfully!",
        data: result,
    });
});

const updateQuote = catchAsync(async (req, res) => {
    const { id } = req.params;
    const updateData: Partial<TQuote> = req.body;
    const result = await quotesService.updateQuote(id, updateData);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Quote updated successfully!",
        data: result,
    });
});

const deleteQuote = catchAsync(async (req, res) => {
    const { id } = req.params;
    const result = await quotesService.deleteQuote(id);
    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Quote deleted successfully!",
        data: result,
    });
});

export const quotesController = {
    createQuote,
    getAllQuotes,
    getSingleQuote,
    updateQuote,
    deleteQuote,
};
