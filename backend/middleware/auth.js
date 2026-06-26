import jwt from "jsonwebtoken";

const authMiddleware = async (req, res, next) => {
    let token = req.headers.token;

    // Also support standard Authorization header: Bearer <token>
    if (!token && req.headers.authorization) {
        const parts = req.headers.authorization.split(" ");
        if (parts.length === 2 && parts[0] === "Bearer") {
            token = parts[1];
        } else {
            token = req.headers.authorization;
        }
    }

    if (!token) {
        return res.json({ success: false, message: "Not Authorized Login Again" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        // Attach to both req.body.userId and req.userId for maximum compatibility
        req.body.userId = decoded.id;
        req.userId = decoded.id;
        next();
    } catch (error) {
        console.log(error);
        return res.json({ success: false, message: "Invalid or expired token" });
    }
};

export default authMiddleware;
