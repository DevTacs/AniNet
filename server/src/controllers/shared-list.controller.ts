import {randomBytes} from "node:crypto"
import {type Request, type Response} from "express"
import mongoose from "mongoose"
import Bookmark from "../models/bookmarks.model.js"
import SharedList from "../models/shared-list.model.js"
import {type JwtPayload} from "../types/auth.type.js"

const resolveAnime = async (userId: string, animeIds: unknown) => {
    if (!Array.isArray(animeIds) || animeIds.length > 100) return null
    const ids = [...new Set(animeIds.map(Number))]
    if (ids.some((id) => !Number.isInteger(id) || id <= 0)) return null
    const bookmarks = await Bookmark.find({user: userId, animeId: {$in: ids}})
        .select("animeId name imagePath")
        .lean()
    return bookmarks.map(({animeId, name, imagePath}) => ({animeId, name, imagePath}))
}

export const getMySharedListsAsync = async (req: Request, res: Response) => {
    const user = req.user as JwtPayload
    const lists = await SharedList.find({owner: user.id}).sort({updatedAt: -1}).lean()
    res.json(lists)
}

export const createSharedListAsync = async (req: Request, res: Response) => {
    const user = req.user as JwtPayload
    const title = typeof req.body?.title === "string" ? req.body.title.trim() : ""
    if (!title || title.length > 80) {
        return res.status(400).json({message: "List name must be 1 to 80 characters."})
    }
    const anime = await resolveAnime(user.id, req.body?.animeIds)
    if (!anime) return res.status(400).json({message: "Invalid anime selection."})
    const list = await SharedList.create({
        owner: user.id,
        ownerName: user.username,
        title,
        shareId: randomBytes(12).toString("hex"),
        anime,
    })
    res.status(201).json(list)
}

export const updateSharedListAsync = async (req: Request, res: Response) => {
    const user = req.user as JwtPayload
    const listId = req.params.id
    if (!mongoose.isValidObjectId(listId)) {
        return res.status(404).json({message: "List not found."})
    }
    const updates: {title?: string; anime?: unknown[]} = {}
    if (req.body?.title !== undefined) {
        const title = typeof req.body.title === "string" ? req.body.title.trim() : ""
        if (!title || title.length > 80) {
            return res.status(400).json({message: "List name must be 1 to 80 characters."})
        }
        updates.title = title
    }
    if (req.body?.animeIds !== undefined) {
        const anime = await resolveAnime(user.id, req.body.animeIds)
        if (!anime) return res.status(400).json({message: "Invalid anime selection."})
        updates.anime = anime
    }
    const list = await SharedList.findOneAndUpdate(
        {_id: listId, owner: user.id},
        {$set: updates},
        {new: true, runValidators: true},
    )
    if (!list) return res.status(404).json({message: "List not found."})
    res.json(list)
}

export const getSharedListAsync = async (req: Request, res: Response) => {
    const list = await SharedList.findOne({shareId: req.params.shareId})
        .select("title ownerName anime shareId createdAt")
        .lean()
    if (!list) return res.status(404).json({message: "Shared list not found."})
    res.json(list)
}
