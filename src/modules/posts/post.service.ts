import { type Request, type Response } from "express";
import { Types } from "mongoose";
import { postRepository } from "./repositories/post.repository.js";
import { AppError } from "../../common/utils/globalErrorHandling.js";
import { AllowEnum, AvailabilityEnum } from "../../common/enum/post.enum.js";
import notificationService from "../notifications/notification.service.js";
import { NotificationType } from "../../DB/models/notification.model.js";

class PostService {
  createPost = async (req: Request, res: Response) => {
    const { content, folderId, tags, allowComment, availability } = req.body;

    const userId = req.user?.id;

    if (!userId || !Types.ObjectId.isValid(userId)) {
      throw new AppError("Invalid user ID", 400);
    }

    const files = req.files as Express.MulterS3.File[];

    const attachments = files?.map((file) => file.location) ?? [];

    if (!content?.trim() && !attachments.length) {
      throw new AppError(
        "Post must contain content or at least one attachment",
        400,
      );
    }

    const post = await postRepository.create({
      content,
      attachments,
      folderId,
      createdBy: new Types.ObjectId(userId),
      tags: (tags ?? []).map((id: string) => new Types.ObjectId(id)),
      likes: [],
      allowComment: allowComment ?? AllowEnum.allow,
      availability: availability ?? AvailabilityEnum.public,
    });

    return res.status(201).json({
      message: "Post created successfully",
      post: post[0],
    });
  };

  getAllPosts = async (req: Request, res: Response) => {
    const userId = req.user?.id;

    if (!userId || !Types.ObjectId.isValid(userId)) {
      throw new AppError("Invalid user ID", 400);
    }

    const posts = await postRepository.find({
      filter: {
        createdBy: new Types.ObjectId(userId),
      },
      options: {},
    });

    return res.status(200).json({
      message: "Posts retrieved successfully",
      posts,
    });
  };

  getPost = async (req: Request, res: Response) => {
    const postId = req.params.postId;

    if (typeof postId !== "string" || !Types.ObjectId.isValid(postId)) {
      throw new AppError("Invalid post ID", 400);
    }

    if (!Types.ObjectId.isValid(postId)) {
      throw new AppError("Invalid post ID", 400);
    }

    const post = await postRepository.findById({
      id: postId,
      options: {},
    });

    if (!post) {
      throw new AppError("Post not found", 404);
    }

    return res.status(200).json({
      message: "Post retrieved successfully",
      post,
    });
  };

  deletePost = async (req: Request, res: Response) => {
    const postId = req.params.postId;
    const userId = req.user?.id;

    if (typeof postId !== "string" || !Types.ObjectId.isValid(postId)) {
      throw new AppError("Invalid post ID", 400);
    }

    if (!userId || !Types.ObjectId.isValid(userId)) {
      throw new AppError("Invalid user ID", 400);
    }

    const post = await postRepository.findOneAndDelete({
      filter: {
        _id: new Types.ObjectId(postId),
        createdBy: new Types.ObjectId(userId),
      },
    });

    if (!post) {
      throw new AppError("Post not found or you are not the owner", 404);
    }

    return res.status(200).json({
      message: "Post deleted successfully",
      post,
    });
  };

  updatePost = async (req: Request, res: Response) => {
    const postId = req.params.postId;
    const userId = req.user?.id;

    if (typeof postId !== "string" || !Types.ObjectId.isValid(postId)) {
      throw new AppError("Invalid post ID", 400);
    }

    if (!userId || !Types.ObjectId.isValid(userId)) {
      throw new AppError("Invalid user ID", 400);
    }

    const { content, folderId, tags, allowComment, availability } = req.body;

    const post = await postRepository.findOneAndUpdate({
      filter: {
        _id: new Types.ObjectId(postId),
        createdBy: new Types.ObjectId(userId),
      },
      data: {
        ...(content !== undefined && { content }),
        ...(folderId !== undefined && { folderId }),
        ...(tags !== undefined && {
          tags: tags.map((id: string) => new Types.ObjectId(id)),
        }),
        ...(allowComment !== undefined && { allowComment }),
        ...(availability !== undefined && { availability }),
      },
      options: { new: true, runValidators: true },
    });

    if (!post) {
      throw new AppError("Post not found or you are not the owner", 404);
    }

    return res.status(200).json({
      message: "Post updated successfully",
      post,
    });
  };

  likePost = async (req: Request, res: Response) => {
    const postId = req.params.postId;
    const userId = req.user?.id;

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

    const result = await postRepository.updateOne({
      filter: {
        _id: post._id,
        likes: { $ne: new Types.ObjectId(userId) },
      },
      data: {
        $addToSet: {
          likes: new Types.ObjectId(userId),
        },
      },
    });

    if (result.modifiedCount === 0) {
      throw new AppError("You already liked this post", 409);
    }

    if (post.createdBy.toString() !== userId) {
      try {
        await notificationService.createNotification({
          recipientId: post.createdBy.toString(),
          senderId: userId,
          type: NotificationType.like,
          targetId: post._id.toString(),
          title: "New Like",
          body: "Someone liked your post",
        });
      } catch (error) {
        console.error("Failed to send like notification:", error);
      }
    }

    return res.status(200).json({
      message: "Post liked successfully",
    });
  };

  unlikePost = async (req: Request, res: Response) => {
    const postId = req.params.postId;
    const userId = req.user?.id;

    if (typeof postId !== "string" || !Types.ObjectId.isValid(postId)) {
      throw new AppError("Invalid post ID", 400);
    }

    if (!userId || !Types.ObjectId.isValid(userId)) {
      throw new AppError("Invalid user ID", 400);
    }

    const result = await postRepository.updateOne({
      filter: {
        _id: new Types.ObjectId(postId),
        likes: new Types.ObjectId(userId),
      },
      data: {
        $pull: {
          likes: new Types.ObjectId(userId),
        },
      },
    });

    if (result.matchedCount === 0) {
      const post = await postRepository.findById({
        id: postId,
        options: {},
      });

      if (!post) {
        throw new AppError("Post not found", 404);
      }

      throw new AppError("You have not liked this post", 409);
    }

    return res.status(200).json({
      message: "Post unliked successfully",
    });
  };
}

export default new PostService();
