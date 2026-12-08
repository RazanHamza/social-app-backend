import { Router } from "express";
import PS from "./post.service.js";
import { authentication } from "../../common/middleware/authentication.js";
import { Validation } from "../../common/middleware/validation.js";
import { createPostSchema,updatePostSchema} from "./post.valodation.js";
import upload from "../../common/middleware/multer.cloud.js";

const postRouter = Router();

postRouter.post(
  "/",
  authentication,
  upload.array("attachments"),
  Validation(createPostSchema),
  PS.createPost,
);

postRouter.get(
  "/",
  authentication,
  PS.getAllPosts,
);

postRouter.get(
  "/:postId",
  authentication,
  PS.getPost,
);

postRouter.delete(
  "/:postId",
  authentication,
  PS.deletePost,
);

postRouter.patch(
  "/:postId",
  authentication,
  Validation(updatePostSchema),
  PS.updatePost,
);

postRouter.post(
  "/:postId/like",
  authentication,
  PS.likePost,
);

postRouter.delete(
  "/:postId/like",
  authentication,
  PS.unlikePost,
);

export default postRouter;