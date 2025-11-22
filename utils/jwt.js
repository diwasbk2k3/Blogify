import jwt from "jsonwebtoken"

// Generate Token 
const generateToken = (payload) => {
    return jwt.sign(payload, process.env.MY_SECRET_KEY, { expiresIn: 3000 })
}

// Authentication Middleware
const jwtAuthMiddleware = (req, res, next) => {
    // Extract Token
    const token = req.headers.authorization.split(" ")[1]
    
    // Verify token 
    const data = jwt.verify(token, process.env.MY_SECRET_KEY)
    // Attach user info to the request header
    req.user = data
    // Pass to the next phase
    next()
}

// Export
export { generateToken, jwtAuthMiddleware }