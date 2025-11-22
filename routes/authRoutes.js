import express from "express"
import userModel from "../models/users.js"
import bcrypt from "bcrypt"
import { generateToken, jwtAuthMiddleware } from "../utils/jwt.js"

const authRouter = express.Router()

// Register Account
authRouter.post("/signup", async (req, res) => {
    try {
        // Check if user is already registered
        const user = await userModel.findOne({ email: req.body.email })
        if (user) {
            return res.send({
                message: "User already registered!",
                success: false
            })
        }
        // Register user with hashed password
        bcrypt.genSalt(10, (err, salt) => {
            bcrypt.hash(req.body.password, salt, async (err, hash) => {
                const createdUser = await userModel.create({
                    username: req.body.username,
                    name: req.body.name,
                    email: req.body.email,
                    password: hash
                })
                res.send({
                    message: `Welcome ${req.body.name} !`,
                    result: createdUser,
                    success: true
                })
            })
        })
    } catch (err) {
        res.send({
            message: err.message ?? "Unknown error",
            success: false
        })
    }

})

// Login Account
authRouter.post("/login", async (req, res) => {
    try {
        // Check if user exist or not
        const user = await userModel.findOne({ email: req.body.email })
        if (!user) {
            return res.send({
                message: "User doesnot exist",
                success: false
            })
        }
        // Compare Password
        bcrypt.compare(req.body.password, user.password, (err, result) => {
            if (!result) {
                return res.send({
                    message: "Password do not match",
                    success: false
                })
            }
            // payload
            const payload = {
                user_id: user._id,
                username: user.username,
                email: user.email
            }
            // Generate Token 
            const token = generateToken(payload)

            res.send({
                message: "Logged In Successfully",
                token: token,
                success: true
            })
        })
    } catch (err) {
        res.send({
            message: err.message ?? "Unknown error",
            success: false
        })
    }

})

// Change password
authRouter.put("/change-password", jwtAuthMiddleware, async (req, res) => {
    try {
        const user = await userModel.findOne({ _id: req.user.user_id })

        bcrypt.compare(req.body.current_password, user.password, (err, result) => {
            if (!result) {
                res.send({
                    message: "Current pasword do not match"
                })
            }
            if (req.body.new_password !== req.body.confirm_new_password) {
                return res.send({
                    message: "New passwords do not match.",
                    success: false
                })
            }
            // Update with hashed password
            bcrypt.genSalt(10, (err, salt) => {
                bcrypt.hash(req.body.confirm_new_password, salt, async (err, hash) => {
                    const updatePassword = await userModel.findOneAndUpdate(
                        { _id: req.user.user_id },
                        { $set: { password: hash } },
                        { new: true } // return updated document
                    )
                    res.send({
                        message: "Password updated successfully",
                        result: updatePassword,
                        success: true
                    })
                })
            })
        })

    } catch (err) {
        res.send({
            message: err.message ?? "Unknown error",
            success: false
        })
    }
})

export default authRouter