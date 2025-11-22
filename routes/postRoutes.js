import express from "express"
import userModel from "../models/users.js"
import postModel from "../models/posts.js"
import { generateToken, jwtAuthMiddleware } from "../utils/jwt.js"

const postRouter = express.Router()

// Get All Post
postRouter.get("/all", jwtAuthMiddleware, async (req, res) => {
    try {
        const allPosts = await postModel.find()
        res.send({
            message: "All Posts",
            result: allPosts,
            success: true
        })
    } catch (err) {
        res.send({
            message: err.message ?? "Unknown error",
            success: false
        })
    }
})

// Add new post
postRouter.post("/add", jwtAuthMiddleware, async (req, res) => {
    try {
        const user = await userModel.findOne({ _id: req.user.user_id })
        const newPost = await postModel.create({
            user: user._id,
            content: req.body.content
        })
        user.posts.push(newPost._id)
        await user.save()
        res.send({
            message: "New Post Created",
            result: newPost,
            success: true
        })
    } catch (err) {
        res.send({
            message: err.message ?? "Unknown error",
            success: false
        })
    }
})

// Update Post
postRouter.put("/update-post/:id", jwtAuthMiddleware, async (req, res) => {
    try {
        const post = await postModel.findOne({ _id: req.params.id })
        if (!post) {
            return res.send({
                message: "Post not found",
                success: false
            })
        }
        const updatedPost = await postModel.findOneAndUpdate(
            { _id: req.params.id },
            { content: req.body.content },
            { new: true } // return updated document
        )
        res.send({
            message: "Post Updated Successfully",
            result: updatedPost,
            success: true
        })
    } catch (err) {
        res.send({
            message: err.message ?? "Unknown error",
            success: false
        })
    }
})

// Delete Post
postRouter.delete("/delete-post/:id", jwtAuthMiddleware, async (req, res) => {
    try {
        const post = await postModel.findOneAndDelete({ _id: req.params.id })
        if (!post) {
            return res.send({
                message: "Post not found",
                success: false
            })
        }
        res.send({
            message: "Post deleted successfully!",
            success: true
        })
    } catch (err) {
        res.send({
            message: err.message ?? "Unknown error",
            success: false
        })
    }
})

// Like/Unlike a post by id
postRouter.post("/like-unlike/:id", jwtAuthMiddleware, async (req, res) => {
    try {
        const post = await postModel.findOne({ _id: req.params.id })
        if (!post) {
            return res.send({
                message: "Post not found",
                success: false
            })
        }
        if (post.likes.includes(req.user.user_id)) {
            // Already liked --> remove like
            await postModel.findOneAndUpdate(
                { _id: req.params.id },
                { $pull: { likes: req.user.user_id } }
            )
            return res.send({
                message: "Like Removed",
                success: true
            })
        } else {
            post.likes.push(req.user.user_id)
            await post.save()
            res.send({
                message: "Liked",
                success: true
            })
        }
    } catch (err) {
        res.send({
            message: err.message ?? "Unknown error",
            success: false
        })
    }
})

// Total Likes
postRouter.get("/user/likes/:id", jwtAuthMiddleware, async (req, res) => {
    try {
        const post = await postModel.findOne({ _id: req.params.id })
        const totalLikes = post.likes.length
        const likedby = await userModel.find({ _id: post.likes }).select("username name")
        res.send({
            message: "Likes",
            post: post,
            totalLikes: totalLikes,
            likedby: likedby,
            success: true
        })
    } catch (err) {
        res.send({
            message: err.message ?? "Unknown error",
            success: false
        })
    }
})

// View My Posts
postRouter.get("/my-posts", jwtAuthMiddleware, async (req, res) => {
    try {
        const myPosts = await userModel.findOne({ _id: req.user.user_id }).select("posts").populate("posts")
        res.send({
            message: `Author: ${req.user.username}`,
            result: myPosts,
            success: true
        })
    } catch (err) {
        res.send({
            message: err.message ?? "Unknown error",
            success: false
        })
    }
})

export default postRouter