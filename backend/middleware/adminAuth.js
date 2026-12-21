import jwt from "jsonwebtoken";

// Only for the admin (/admin on the site): checks the "admintoken" header,
// a token from POST /api/admin/login (see controllers/adminController.js).
const adminAuth = (req, res, next) => {
    const { admintoken } = req.headers;
    if (!admintoken) {
        return res.json({ success: false, adminAuth: false, message: "Admin sign-in required" });
    }
    try {
        const decoded = jwt.verify(admintoken, process.env.JWT_SECRET);
        if (decoded.role !== "admin") throw new Error("not an admin token");
        next();
    } catch {
        return res.json({ success: false, adminAuth: false, message: "Admin session expired. Sign in again." });
    }
};

export default adminAuth;
