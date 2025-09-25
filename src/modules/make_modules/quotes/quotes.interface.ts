import { Document } from 'mongoose';


export interface TQuote extends Document {
    quote_text: string;
    logo: string;
    day: "Sunday" | "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday";
    diseble: boolean
}

