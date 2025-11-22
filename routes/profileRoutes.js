import express from "express"
import userModel from "../models/users.js"
import { generateToken, jwtAuthMiddleware } from "../utils/jwt.js"

const profileRouter = express()

// Get My Profile
profileRouter.get('/me', jwtAuthMiddleware, async (req, res) => {
    try {
        const profile = await userModel.findOne({ _id: req.user.user_id }).select("username name email posts").populate("posts")
        res.send({
            message: `Welcome ! ${profile.username}`,
            result: profile,
            success: true
        })
    } catch (err) {
        message: err.message ?? "Unknown error"
    }
})

// Update My Profile
profileRouter.put("/update", jwtAuthMiddleware, async (req, res) => {
    try {
        const updateProfile = await userModel.findOneAndUpdate(
            { _id: req.user.user_id },
            {
                $set: {
                    username: req.body.username,
                    name: req.body.name,
                    email: req.body.email
                }
            }
        );
        if (!updateProfile) {
            return res.send({
                message: "Profile not found",
                success: false
            })
        }
        const user = await userModel.findOne({ _id: req.user.user_id }).select("username name email")
        res.send({
            message: "Profile Updated",
            result: user,
            success: true
        })

    } catch (err) {
        res.send({
            message: err.message ?? "Unknown error",
            success: false
        })
    }
})

// Delete My Profile
profileRouter.delete("/delete", jwtAuthMiddleware, async (req, res) => {
    try {
        const deleteProfile = await userModel.findOneAndDelete({ _id: req.user.user_id })
        if (!deleteProfile) {
            return res.send({
                message: "Profile not found",
                success: false
            })
        }
        res.send({
            message: `Profile of ${deleteProfile.username} has been deleted successfully!`,
            success: true
        })
    } catch (err) {
        res.send({
            message: err.message ?? "Unknown error",
            success: false
        })
    }
})

// Visit Others Profile
profileRouter.get("/visit", jwtAuthMiddleware, async (req, res) => {
    try {
        const allProfiles = await userModel.find().select("username name")
        res.send({
            message: "All Profiles",
            result: allProfiles,
            success: true
        })
    } catch (err) {
        res.send({
            message: err.message ?? "Unknown error",
            success: false
        })
    }
})

export default profileRouter