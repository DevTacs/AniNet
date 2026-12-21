import {type Request, type Response} from "express"
import {
    findByGenre,
    getInfo,
    getStreamingLinks,
    getTopRated,
    searchAll,
} from "../services/anipub.js"
import Bookmark from "../models/bookmarks.model.js"
import mongoose from "mongoose"
import {JwtPayload} from "../types/auth.type.js"
import {generateInviteCode} from "../utils/invite-code.js"

export const getTopRatedAnimeAsync = async (req: Request, res: Response) => {
    try {
        const {search} = req.query as {search?: string}
        const {page} = req.query as {page?: number}

        if (search && page) {
            const result = await searchAll(search, page)
            return res.json(result)
        }
        const result = await getTopRated(page)
        res.json(result)
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Internal server error"})
    }
}

export const getAnimeByIdAsync = async (
    req: Request<{id: number}>,
    res: Response,
) => {
    try {
        const id = Number(req.params.id)
        const data: any = await getInfo(id)
        if (data == "err") {
            return res.status(404).json({message: "Anime not found"})
        }
        res.json(data)
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Internal server error"})
    }
}

export const getEpisodesByIdAsync = async (
    req: Request<{id: number}>,
    res: Response,
) => {
    try {
        const id = Number(req.params.id)
        const anime: any = await getInfo(id)

        if (anime == "err") {
            return res.status(404).json({message: "Anime not found"})
        }

        const episodes = await getStreamingLinks(id)
        res.json(episodes)
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Internal server error"})
    }
}

export const getAnimeByCategoryAsync = async (req: Request, res: Response) => {
    try {
        const genre = req.query.genre as string
        const page = Number(req.query.page)

        const anime = await findByGenre(genre, page)
        res.json(anime)
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Internal server error"})
    }
}

export const checkBookmarkAsync = async (req: Request, res: Response) => {
    try {
        const user = req.user as JwtPayload
        const objectId = new mongoose.Types.ObjectId(user.id)
        const animeId = Number(req.query.animeId)

        if (isNaN(animeId)) {
            return res.status(400).json({
                message: "Invalid animeId",
            })
        }

        const bookmark = await Bookmark.findOne({user: objectId, animeId})
            .select("status")
            .lean()
        res.json({
            exists: Boolean(bookmark),
            status: bookmark?.status ?? null,
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Internal server error"})
    }
}

export const toggleAnimeBookmarkAsync = async (req: Request, res: Response) => {
    try {
        const user = req.user as JwtPayload
        const {animeId, status} = req.body

        if (status !== undefined) {
            const allowedStatuses = ["plan-to-watch", "watching", "completed"]
            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({message: "Invalid watchlist status"})
            }

            const anime = await getInfo(animeId)
            if (!anime) return res.status(404).json({message: "Anime not found"})
            await Bookmark.findOneAndUpdate(
                {user: user.id, animeId},
                {
                    $set: {status},
                    $setOnInsert: {
                        user: user.id,
                        animeId,
                        name: anime.Name,
                        imagePath: anime.ImagePath,
                        genre: anime.Genres,
                    },
                },
                {upsert: true, new: true, setDefaultsOnInsert: true},
            )
            return res.json({message: "Watchlist updated", status})
        }

        const exist = await Bookmark.where({user: user.id, animeId})
        if (exist.length == 0) {
            const anime = await getInfo(animeId)
            if (!anime)
                return res.status(404).json({message: "Anime not found"})

            await Bookmark.create({
                user: user.id,
                animeId,
                name: anime.Name,
                imagePath: anime.ImagePath,
                genre: anime.Genres,
            })

            return res.json({message: "Bookmark added successfully"})
        }

        const objectId = new mongoose.Types.ObjectId(user.id)
        await Bookmark.deleteOne({user: objectId, animeId})

        res.json({message: "Bookmark removed successfully"})
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Internal server error"})
    }
}

export const getAnimeBookmarksAsync = async (req: Request, res: Response) => {
    try {
        const user = req.user as JwtPayload
        const {page = 1, limit = 10, search = "", category = ""} = req.query
        const objectId = new mongoose.Types.ObjectId(user.id)

        const query: any = {
            user: objectId,
        }

        if (search) {
            query.Name = {$regex: search, $options: "i"} // case-insensitive
        }

        if (category == "all") {
            query.genre = {$exists: true}
        } else if (category) {
            query.genre = {$regex: category, $options: "i"}
        }

        const bookmarks = await Bookmark.find(query)
            .skip((Number(page) - 1) * Number(limit))
            .limit(Number(limit))

        res.json(bookmarks)
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Internal server error"})
    }
}

export const generateWatchTogetherRoomAsync = async (
    req: Request,
    res: Response,
) => {
    try {
        const code = generateInviteCode(8)
        res.json({
            code,
            roomName: `aninet-${code}`,
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({message: "Internal server error"})
    }
}
