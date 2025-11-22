import express from "express"
import authRouter from "./routes/authRoutes.js"
import postRouter from "./routes/postRoutes.js"
import profileRouter from "./routes/profileRoutes.js"
import dotenv from "dotenv"

const app = express()
app.use(express.json())
dotenv.config()

app.use("/api/auth", authRouter)
app.use("/api/post", postRouter)
app.use("/api/profile", profileRouter)

app.listen(4200, () => {
    console.log("Server is running at the port 4200.")
})
