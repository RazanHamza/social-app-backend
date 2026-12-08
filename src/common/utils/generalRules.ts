
import * as z from "zod";
import { Types } from "mongoose";

export const generalRules = {
    id: z.string()
        .regex(/^[0-9a-fA-F]{24}$/, "Invalid ID")
        .refine((value) => Types.ObjectId.isValid(value), {
            message: "Invalid ID",
        }),

    email: z.email()
        .refine((value) => {
            const domain = value.split("@")[1];
            const tld = domain?.split(".").pop()?.toLowerCase();

            return ["com", "net", "org", "yahoo"].includes(tld || "");
        }, {
            message: "Invalid email domain",
        }),

    password: z.string(),

    file: z.object({
        fieldname: z.string(),
        originalname: z.string(),
        encoding: z.string(),
        mimetype: z.string(),
        path: z.string().optional(),
        destination: z.string().optional(),
        filename: z.string().optional(),
        size: z.number(),
    }),

    token: z.object({
        authorization: z.string(),
        "content-type": z.string().optional(),
        "cache-control": z.string().optional(),
        "postman-token": z.string().optional(),
        "content-length": z.string().optional(),
        host: z.string().optional(),
        "user-agent": z.string().optional(),
        accept: z.string().optional(),
        "accept-encoding": z.string().optional(),
        connection: z.string().optional(),
    }).optional(),
};
