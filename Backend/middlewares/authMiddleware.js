import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
    const authorization = req.headers.authorization || "";
    const tokenMatch = authorization.match(/^Bearer\s+(.+)$/i);
    if (!tokenMatch) {
        return res.status(401).json({ message: "Not Authorized" });
    }

    let decoded;
    try {
        decoded = jwt.verify(tokenMatch[1], process.env.JWT_SECRET);
    }
    catch {
        return res.status(401).json({ message: "Not Authorized" });
    }

    req.user = await User.findById(decoded.id).select("-password");
    if (!req.user) {
        return res.status(401).json({ message: "Not Authorized" });
    }

    return next();
};