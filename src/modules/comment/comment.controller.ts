import { Router } from "express";
import CS from "./comment.service.js";
import { authentication } from "../../common/middleware/authentication.js";
import { Validation } from "../../common/middleware/validation.js";
import { createCommentSchema,getCommentSchema,updateCommentSchema } from "./comment.valodation.js";

const commentRouter = Router();

commentRouter.post(
  "/:postId",
  authentication,
  Validation(createCommentSchema),
  CS.createComment,
);

commentRouter.get(
  "/:postId",
  authentication,
  CS.getAllComments,
);

commentRouter.get(
  "/single/:commentId",
  authentication,
  Validation(getCommentSchema),
  CS.getComment,
);

commentRouter.delete(
  "/:commentId",
  authentication,
  Validation(getCommentSchema),
  CS.deleteComment,
);

commentRouter.patch(
  "/:commentId",
  authentication,
  Validation(updateCommentSchema),
  CS.updateComment,
);

export default commentRouter;
