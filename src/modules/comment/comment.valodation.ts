import * as z from "zod";
import { Types } from "mongoose";

const objectIdSchema = z.string().refine(
  (value) => Types.ObjectId.isValid(value),
  {
    message: "Invalid MongoDB ObjectId",
  },
);

export const createCommentSchema = {
  params: z.strictObject({
    postId: objectIdSchema,
  }),

  body: z.strictObject({
    content: z.string().trim().min(1, "Comment cannot be empty"),
  }),
};

export const getCommentSchema = {
  params: z.strictObject({
    commentId: objectIdSchema,
  }),
};

export const updateCommentSchema = {
  params: z.strictObject({
    commentId: objectIdSchema,
  }),
  body: z.strictObject({
    content: z.string().trim().min(1, "Comment cannot be empty"),
  }),
};