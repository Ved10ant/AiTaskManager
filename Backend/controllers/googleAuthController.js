import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

let cachedClient = null;
let cachedClientId = null;

const getGoogleClient = (clientId) => {
    if (!cachedClient || cachedClientId !== clientId) {
        cachedClient = new OAuth2Client(clientId);
        cachedClientId = clientId;
    }
    return cachedClient;
};

export const handleGoogleAuth = async (req, res, dependencies = {}) => {
    const {
        clientId = process.env.GOOGLE_CLIENT_ID?.trim(),
        jwtSecret = process.env.JWT_SECRET?.trim(),
        verifyToken,
        UserModel = User,
    } = dependencies;

    if (!clientId || !jwtSecret) {
        return res.status(500).json({ message: "Google authentication is not configured" });
    }

    const { credential, skills } = req.body || {};
    if (typeof credential !== "string" || !credential.trim()) {
        return res.status(400).json({ message: "Google credential is required" });
    }

    if (skills !== undefined &&
        (!Array.isArray(skills) || skills.some((skill) => typeof skill !== "string"))) {
        return res.status(400).json({ message: "Skills must be an array of strings" });
    }

    let payload;
    try {
        if (typeof verifyToken === "function") {
            payload = await verifyToken(credential.trim(), clientId);
        } else {
            const client = getGoogleClient(clientId);
            const ticket = await client.verifyIdToken({
                idToken: credential.trim(),
                audience: clientId,
            });
            payload = ticket.getPayload();
        }
    } catch (err) {
        console.error("Google token verification failed:", err.message);
        return res.status(401).json({ message: "Invalid Google token" });
    }

    if (!payload?.sub || !payload?.email || payload.email_verified === false) {
        return res.status(401).json({ message: "Google account email is not verified" });
    }

    const normalizedEmail = payload.email.trim().toLowerCase();
    const displayName = (payload.name || normalizedEmail.split("@")[0] || "User").trim();
    const sanitizedSkills = Array.isArray(skills)
        ? [...new Set(skills.map((skill) => skill.trim()).filter(Boolean))]
        : [];

    try {
        let user = await UserModel.findOne({
            $or: [{ googleId: payload.sub }, { email: normalizedEmail }],
        });

        if (!user) {
            user = await UserModel.create({
                name: displayName,
                email: normalizedEmail,
                googleId: payload.sub,
                role: "employee",
                skills: sanitizedSkills,
                avatar: typeof payload.picture === "string" ? payload.picture : "",
            });
        } else {
            let needsSave = false;
            if (!user.googleId) {
                user.googleId = payload.sub;
                needsSave = true;
            }
            if (!user.avatar && typeof payload.picture === "string" && payload.picture) {
                user.avatar = payload.picture;
                needsSave = true;
            }
            if (needsSave) {
                await user.save();
            }
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            jwtSecret,
            { expiresIn: "30d" }
        );

        return res.status(200).json({
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                skills: user.skills,
                avatar: user.avatar,
            },
        });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({ message: "An account with this email already exists" });
        }
        console.error("Google authentication error:", err.message);
        return res.status(500).json({ message: "Error authenticating with Google" });
    }
};

export const googleAuth = (req, res) => handleGoogleAuth(req, res);
