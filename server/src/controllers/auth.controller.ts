import {Request, Response} from "express"
import {AuthUser} from "../types/auth.type.js"
import jwt, {JwtPayload} from "jsonwebtoken"
import crypto from "node:crypto"
import User from "../models/users.model.js"
import bcrypt from "bcrypt"

const GOOGLE_CODE_TTL_MS = 60_000
const pendingGoogleCodes = new Map<
    string,
    {payload: JwtPayload; expiresAt: number}
>()

const pruneExpiredGoogleCodes = (now: number) => {
    for (const [code, entry] of pendingGoogleCodes) {
        if (entry.expiresAt <= now) {
            pendingGoogleCodes.delete(code)
        }
    }
}

const authCookieOptions = (req: Request) => ({
    httpOnly: true,
    secure:
        req.secure ||
        process.env.ENVIRONMENT === "production" ||
        process.env.NODE_ENV === "production",
    sameSite: "none" as const,
    path: "/",
    maxAge: 3600000,
})

export const googleCallbackAsync = async (req: Request, res: Response) => {
    const user = req.user as AuthUser

    const payload: JwtPayload = {
        id: user.id,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
    }

    const now = Date.now()
    pruneExpiredGoogleCodes(now)

    const code = crypto.randomBytes(32).toString("hex")
    pendingGoogleCodes.set(code, {
        payload,
        expiresAt: now + GOOGLE_CODE_TTL_MS,
    })

    const clientUrl = (process.env.CLIENT_URL ?? "").replace(/\/+$/, "")
    res.redirect(`${clientUrl}/auth/callback?code=${encodeURIComponent(code)}`)
}

export const exchangeGoogleCodeAsync = async (req: Request, res: Response) => {
    res.setHeader("Cache-Control", "no-store")
    const code = typeof req.body?.code === "string" ? req.body.code : ""
    if (!code) {
        return res.status(400).json({message: "Missing authorization code"})
    }

    const entry = pendingGoogleCodes.get(code)
    pendingGoogleCodes.delete(code)

    if (!entry || entry.expiresAt <= Date.now()) {
        return res
            .status(401)
            .json({message: "Invalid or expired authorization code"})
    }

    const token = jwt.sign(entry.payload, process.env.JWT_SECRET!, {
        expiresIn: "1d",
    })

    res.cookie("authToken", token, authCookieOptions(req))
    return res.json({user: entry.payload, message: "Login successful"})
}

export const getUserFromCookieAsync = async (req: Request, res: Response) => {
    res.setHeader("Cache-Control", "no-store")
    const token = req.cookies.authToken
    if (!token) {
        return res.json(null)
    }
    try {
        return res.json(jwt.verify(token, process.env.JWT_SECRET!))
    } catch {
        res.clearCookie("authToken", {
            httpOnly: true,
            secure:
                req.secure ||
                process.env.ENVIRONMENT === "production" ||
                process.env.NODE_ENV === "production",
            sameSite: "none",
            path: "/",
        })
        return res.json(null)
    }
}

export const getMeAsync = async (req: Request, res: Response) => {
    try {
        const user = req.user as AuthUser

        res.json(user)
    } catch (error) {
        console.log(error)
    }
}
export const loginUserAsync = async (req: Request, res: Response) => {
    try {
        const user = req.user as AuthUser

        if (!user) return res.status(401).json({message: "Invalid credentials"})

        const payload: JwtPayload = {
            id: user.id,
            username: user.username,
            email: user.email,
            avatar: user.avatar,
        }
        const token = jwt.sign(payload, process.env.JWT_SECRET!)

        res.cookie("authToken", token, authCookieOptions(req))

        res.json({message: "Login successful"})
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Internal server error"})
    }
}

export const registerUserAsync = async (req: Request, res: Response) => {
    try {
        const {username, email, password} = req.body

        const existingUser = await User.findOne({email})
        if (existingUser) {
            return res.status(400).json({message: "User already exists"})
        }

        const hashedPassword = await bcrypt.hash(password, 10)
        const user = await User.create({
            username,
            email,
            password: hashedPassword,
        })

        const findUser = await User.findOne(
            {email},
            {
                id: true,
                username: true,
                email: true,
                avatar: true,
            },
        )
        const payload = {
            id: findUser?.id.toString(),
            username: findUser?.username,
            email: findUser?.email,
            avatar: findUser?.avatar,
        }

        const token = jwt.sign(payload, process.env.JWT_SECRET!, {
            expiresIn: "1d",
        })

        res.cookie("authToken", token, authCookieOptions(req))

        res.json({user, message: "User created successfully"})
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Internal server error"})
    }
}

export const logoutUserAsync = async (req: Request, res: Response) => {
    try {
        const {maxAge: _maxAge, ...clearOptions} = authCookieOptions(req)
        res.clearCookie("authToken", clearOptions)

        res.json({message: "Logged out"})
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Internal server error"})
    }
}
