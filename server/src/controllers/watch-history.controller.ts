import {type Request, type Response} from "express"
import WatchHistory from "../models/watch-history.model.js"
import {type JwtPayload} from "../types/auth.type.js"

export const getWatchHistoryAsync = async (req: Request, res: Response) => {
    const user = req.user as JwtPayload
    const history = await WatchHistory.find({user: user.id})
        .sort({watchedAt: -1})
        .limit(100)
        .lean()
    res.json(history)
}

export const saveWatchHistoryAsync = async (req: Request, res: Response) => {
    const user = req.user as JwtPayload
    const animeId = Number(req.body?.animeId)
    const title = typeof req.body?.title === "string" ? req.body.title.trim() : ""
    const imagePath = typeof req.body?.imagePath === "string" ? req.body.imagePath.slice(0, 2000) : ""
    const episodeSrc = typeof req.body?.episodeSrc === "string" ? req.body.episodeSrc.trim() : ""
    const episodeNumber = Number(req.body?.episodeNumber)
    const totalEpisodes = Number(req.body?.totalEpisodes)

    if (!Number.isInteger(animeId) || animeId <= 0 || !title || title.length > 160 || !episodeSrc || episodeSrc.length > 2000) {
        return res.status(400).json({message: "Invalid watch history entry."})
    }

    const history = await WatchHistory.findOneAndUpdate(
        {user: user.id, animeId},
        {
            $set: {
                title,
                imagePath,
                episodeSrc,
                episodeNumber: Number.isInteger(episodeNumber) && episodeNumber > 0 ? episodeNumber : null,
                totalEpisodes: Number.isInteger(totalEpisodes) && totalEpisodes > 0 ? totalEpisodes : null,
                watchedAt: new Date(),
            },
            $setOnInsert: {user: user.id, animeId},
        },
        {upsert: true, new: true, runValidators: true},
    )
    res.json(history)
}
