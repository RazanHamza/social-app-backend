import { type Request, type Response } from "express";
import { Types } from "mongoose";
import { commentRepository } from "./repositories/comment.repository.js";
import { postRepository } from "../posts/repositories/post.repository.js";
import { AppError } from "../../common/utils/globalErrorHandling.js";
import notificationService from "../notifications/notification.service.js";
import { NotificationType } from "../../DB/models/notification.model.js";

class CommentService {
  createComment = async (req: Request, res: Response) => {
    const postId = req.params.postId;
    const userId = req.user?.id;
    const { content } = req.body;

    if (typeof postId !== "string" || !Types.ObjectId.isValid(postId)) {
      throw new AppError("Invalid post ID", 400);
    }

    if (!userId || !Types.ObjectId.isValid(userId)) {
      throw new AppError("Invalid user ID", 400);
    }

    const post = await postRepository.findById({
      id: postId,
      options: {},
    });

    if (!post) {
      throw new AppError("Post not found", 404);
    }

    const comment = await commentRepository.create({
      content,
      createdBy: new Types.ObjectId(userId),
      postId: new Types.ObjectId(postId),
    });
    
    if (post.createdBy.toString() !== userId) {
      try {
        await notificationService.createNotification({
          recipientId: post.createdBy.toString(),
          senderId: userId,
          type: NotificationType.comment,
          targetId: post._id.toString(),
          title: "New Comment",
          body: "Someone commented on your post",
        });
      } catch (error) {
        console.error("Failed to send comment notification:", error);
      }
    }

    return res.status(201).json({
      message: "Comment created successfully",
      comment: comment[0],
    });
  };

  getAllComments = async (req: Request, res: Response) => {
    const postId = req.params.postId;

    if (typeof postId !== "string" || !Types.ObjectId.isValid(postId)) {
      throw new AppError("Invalid post ID", 400);
    }

    const post = await postRepository.findById({
      id: postId,
      options: {},
    });

    if (!post) {
      throw new AppError("Post not found", 404);
    }

    const comments = await commentRepository.find({
      filter: {
        postId: new Types.ObjectId(postId),
      },
      options: {},
    });

    return res.status(200).json({
      message: "Comments fetched successfully",
      comments,
    });
  };

  getComment = async (req: Request, res: Response) => {
    const { commentId } = req.params;

    if (typeof commentId !== "string" || !Types.ObjectId.isValid(commentId)) {
      throw new AppError("Invalid comment ID", 400);
    }

    const comment = await commentRepository.findById({
      id: commentId,
      options: {},
    });

    if (!comment) {
      throw new AppError("Comment not found", 404);
    }

    return res.status(200).json({
      message: "Comment fetched successfully",
      comment,
    });
  };

  deleteComment = async (req: Request, res: Response) => {
    const { commentId } = req.params;
    const userId = req.user?.id;

    if (typeof commentId !== "string" || !Types.ObjectId.isValid(commentId)) {
      throw new AppError("Invalid comment ID", 400);
    }

    if (!userId || !Types.ObjectId.isValid(userId)) {
      throw new AppError("Invalid user ID", 400);
    }

    const comment = await commentRepository.findById({
      id: commentId,
      options: {},
    });

    if (!comment) {
      throw new AppError("Comment not found", 404);
    }

    const post = await postRepository.findById({
      id: comment.postId.toString(),
      options: {},
    });

    if (
      comment.createdBy.toString() !== userId &&
      post?.createdBy.toString() !== userId
    ) {
      throw new AppError("You are not allowed to delete this comment", 403);
    }

    await commentRepository.findOneAndDelete({
      filter: { _id: comment._id },
    });

    return res.status(200).json({
      message: "Comment deleted successfully",
    });
  };

  updateComment = async (req: Request, res: Response) => {
    const { commentId } = req.params;
    const { content } = req.body;
    const userId = req.user?.id;

    if (typeof commentId !== "string" || !Types.ObjectId.isValid(commentId)) {
      throw new AppError("Invalid comment ID", 400);
    }

    if (!userId || !Types.ObjectId.isValid(userId)) {
      throw new AppError("Invalid user ID", 400);
    }

    const comment = await commentRepository.findById({
      id: commentId,
      options: {},
    });

    if (!comment) {
      throw new AppError("Comment not found", 404);
    }

    if (comment.createdBy.toString() !== userId) {
      throw new AppError("You are not allowed to update this comment", 403);
    }

    const updatedComment = await commentRepository.findByIdAndUpdate({
      id: commentId,
      data: { content },
      options: { new: true, runValidators: true },
    });

    return res.status(200).json({
      message: "Comment updated successfully",
      comment: updatedComment,
    });
  };
}

export default new CommentService();
