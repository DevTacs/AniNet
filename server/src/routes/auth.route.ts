import express from "express"
import passport from "passport"
import jwt from "jsonwebtoken"
import {
    exchangeGoogleCodeAsync,
    getMeAsync,
    getUserFromCookieAsync,
    googleCallbackAsync,
    loginUserAsync,
    logoutUserAsync,
    registerUserAsync,
} from "../controllers/auth.controller.js"
import {isAuthenticated} from "../middlewares/auth.middleware.js"

const router = express.Router()

router.get(
    "/google",
    passport.authenticate("google", {
        scope: ["profile", "email"],
        prompt: "select_account",
    }),
)
router.get(
    "/google/callback",
    passport.authenticate("google", {session: false}),
    googleCallbackAsync,
)
router.post("/google/exchange", exchangeGoogleCodeAsync)
router.get("/authenticated", getUserFromCookieAsync)
router.get("/me", isAuthenticated, getMeAsync)
router.post(
    "/login",
    passport.authenticate("local", {session: false}),
    loginUserAsync,
)
router.post("/register", registerUserAsync)
router.delete("/logout", logoutUserAsync)

export default router
