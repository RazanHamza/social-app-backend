import * as z from "zod";
import { Types } from "mongoose";
import {AllowEnum,AvailabilityEnum} from "../../common/enum/post.enum.js";

const objectIdSchema = z.string().refine(
  (value) => Types.ObjectId.isValid(value),
  {
    message: "Invalid MongoDB ObjectId",
  },
);

export const createPostSchema = {
  body: z.strictObject({
    content: z.string().trim().min(1).optional(),

    folderId: z.string().uuid().optional(),

    tags: z.array(objectIdSchema).optional(),

    allowComment: z.enum(AllowEnum).default(AllowEnum.allow),

    availability: z.enum(AvailabilityEnum).default(AvailabilityEnum.public),
  }),
};

export const updatePostSchema = {
  params: z.strictObject({
    postId: objectIdSchema,
  }),

  body: z.strictObject({
    content: z.string().trim().min(1).optional(),

    folderId: z.string().uuid().optional(),

    tags: z.array(objectIdSchema).optional(),

    allowComment: z.enum(AllowEnum).optional(),

    availability: z.enum(AvailabilityEnum).optional(),
  }).refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one field is required to update post",
    },
  ),
};
