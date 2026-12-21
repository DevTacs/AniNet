import jwt from "jsonwebtoken";
export const isAuthenticated = (req, res, next) => {
    const token = req.cookies.authToken;
    if (!token) {
        return res.status(401).json({ data: null, message: "Not authenticated" });
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    }
    catch (err) {
        console.log(err);
        return res.status(401).json({ message: "Invalid token" });
    }
};
export const optionallyAuthenticated = (req, _res, next) => {
    const token = req.cookies.authToken;
    if (token) {
        try {
            req.user = jwt.verify(token, process.env.JWT_SECRET);
        }
        catch {
            // Public community reads still work with an expired session.
        }
    }
    next();
};
