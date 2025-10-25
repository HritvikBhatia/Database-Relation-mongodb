import bcrypt from "bcrypt";
import { Router } from "express";
import { userModel } from "../database/userModel";
import {
  userUpdateValidation,
  userValidation,
} from "../validation/userValidation";
import { postValidation } from "../validation/postValidation";
import { postModel } from "../database/postModel";
import { tagModel } from "../database/tagsModel";

export const userRoutes = Router();

userRoutes.post("/users", async (req, res) => {
  const validation = userValidation.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({
      message: "Validation failed",
      errors: validation.error,
    });
  }

  const { name, email, password, age } = validation.data;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await userModel.create({
      name,
      email,
      age,
      password: hashedPassword,
    });

    res.status(200).json({
      message: "user created successfully",
      user,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: "Failed to create user" });
  }
});

//GET /users
userRoutes.get("/users", async (req, res) => {
  try {
    const users = await userModel.find().select("-password");

    res.status(200).json({
      message: "all users",
      users,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: "Failed to fetch users" });
  }
});

//GET /users/:id → get one user
userRoutes.get("/users/:id", async (req, res) => {
  const userId = req.params.id;
  try {
    const user = await userModel
      .findById(userId)
      .select("-password")
      .populate("posts");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "User fetched successfully",
      user,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: "Failed to fetch user" });
  }
});

//PUT /users/:id
userRoutes.put("/users/:id", async (req, res) => {
  const userId = req.params.id;

  const validation = userUpdateValidation.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({
      message: "Validation failed",
      errors: validation.error,
    });
  }

  const updatedData = validation.data;
  try {
    const user = await userModel.findByIdAndUpdate(userId, updatedData, {
      new: true,
    });

    res.status(200).json({
      message: "user updated",
      user,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: "Failed to update users" });
  }
});

//DELETE /users/:id → delete user
userRoutes.delete("/users/:id", async (req, res) => {
  const userId = req.params.id;

  try {
    const user = await userModel.findByIdAndDelete(userId);

    res.status(200).json({
      message: "user deleted",
      user,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: "Failed to delete users" });
  }
});

// POST /users/:id/posts → create a post for that user
userRoutes.post("/users/:id/posts", async (req, res) => {
  const userId = req.params.id;

  const validation = postValidation.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({
      message: "Validation failed",
      errors: validation.error,
    });
  }

  const { title, details } = validation.data;

  try {
    const user = await userModel.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const post = await postModel.create({
      title,
      details,
      authorId: userId,
    });

    res.status(200).json({
      message: "post created",
      post,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: "Failed to create post" });
  }
});

// GET /users/:id/posts → get all posts by that user
userRoutes.get("/users/:id/posts", async (req, res) => {
  const userId = req.params.id;

  try {
    const user = await userModel.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const post = await postModel.find({ authorId: userId });

    res.status(200).json({
      message: "Posts fetched successfully",
      post,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: "Failed to fetch posts" });
  }
});

// GET /posts/:id → get one post with author info
userRoutes.get("/post/:id", async (req, res) => {
  const postId = req.params.id;
  try {
    const post = await postModel
      .findById(postId)
      .populate("authorId", "-password");

    if (!post) {
      return res.status(404).json({ message: "post not found" });
    }

    res.status(200).json({
      message: "post fetched successfully",
      post,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({ message: "Failed to fetch post" });
  }
});

// GET /posts/ → get all post with author info
userRoutes.get("/posts", async (req, res) => {
  try {
    const posts = await postModel.find().populate("authorId", "-password");
    res.status(200).json({
      message: "All posts fetched",
      posts,
    });
  } catch (e) {
    res.status(500).json({
      message: "unable to fetch posts",
    });
  }
});

// GET /posts/ → get all post with author info
userRoutes.post("/posts/:id/tag", async (req, res) => {
  const postId = req.params.id;
  const { name } = req.body;
  const userId = req.headers["userId"];

  try {
    const post = await postModel.findById(postId);
    if (!post?.authorId) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post.authorId.toString() !== userId) {
      return res.status(403).json({ message: "Only the author can add tags" });
    }

    let tag = await tagModel.findOne({ name });
    if (!tag) {
      tag = await tagModel.create({ name });
    }

    if (!post.tag.includes(tag._id)) {
      post.tag.push(tag._id);
      await post.save();
    }

    if (!tag.posts.includes(post._id)) {
      tag.posts.push(post._id);
      await tag.save();
    }

    const updatedPost = await postModel
      .findById(postId)
      .populate("tag")
      .populate("authorId", "-password");

    res.status(200).json({
      message: "Tag added successfully",
      post: updatedPost,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({
      message: "Failed to add tag",
    });
  }
});
