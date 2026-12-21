import {type Request, type Response} from "express"
import mongoose from "mongoose"
import CommunityPost from "../models/community-post.model.js"
import User from "../models/users.model.js"
import {type JwtPayload} from "../types/auth.type.js"

export const getCommunityPostsAsync = async (req: Request, res: Response) => {
    const animeId = req.query.animeId ? Number(req.query.animeId) : null
    if (req.query.animeId && (!Number.isInteger(animeId) || (animeId ?? 0) <= 0)) {
        return res.status(400).json({message: "Invalid anime ID."})
    }
    const filter = animeId === null ? {} : {animeId}
    const userId = (req.user as JwtPayload | undefined)?.id
    const posts = await CommunityPost.find(filter).sort({updatedAt: -1}).limit(100).lean()
    const authorIds = new Set<string>()
    for (const post of posts) {
        authorIds.add(String(post.authorId))
        for (const reply of post.replies ?? []) {
            authorIds.add(String(reply.authorId))
            for (const subReply of reply.subReplies ?? []) authorIds.add(String(subReply.authorId))
        }
    }
    const users = await User.find({_id: {$in: [...authorIds]}}).select("avatar").lean()
    const avatarByUserId = new Map(users.map((user) => [String(user._id), user.avatar ?? ""]))
    res.json(posts.map(({reactions = [], ...post}) => ({
        ...post,
        authorAvatar: avatarByUserId.get(String(post.authorId)) ?? post.authorAvatar ?? "",
        replies: (post.replies ?? []).map((reply) => ({
            ...reply,
            authorAvatar: avatarByUserId.get(String(reply.authorId)) ?? reply.authorAvatar ?? "",
            subReplies: (reply.subReplies ?? []).map((subReply) => ({
                ...subReply,
                authorAvatar: avatarByUserId.get(String(subReply.authorId)) ?? subReply.authorAvatar ?? "",
            })),
        })),
        reactions: reactions.map(({emoji, userIds = []}) => ({
            emoji,
            count: userIds.length,
            reactedByMe: Boolean(userId && userIds.some((id) => String(id) === userId)),
        })),
    })))
}

export const createCommunityPostAsync = async (req: Request, res: Response) => {
    const user = req.user as JwtPayload
    const animeId = Number(req.body?.animeId)
    const animeTitle = typeof req.body?.animeTitle === "string" ? req.body.animeTitle.trim() : ""
    const title = typeof req.body?.title === "string" ? req.body.title.trim() : ""
    const body = typeof req.body?.body === "string" ? req.body.body.trim() : ""
    if (!Number.isInteger(animeId) || animeId <= 0 || !animeTitle || animeTitle.length > 160) {
        return res.status(400).json({message: "Choose a valid anime."})
    }
    if (!title || title.length > 120 || !body || body.length > 5000) {
        return res.status(400).json({message: "Topic and message are required and must fit the length limits."})
    }
    const post = await CommunityPost.create({
        animeId,
        animeTitle,
        authorId: user.id,
        authorName: user.username,
        authorAvatar: user.avatar ?? "",
        title,
        body,
    })
    res.status(201).json(post)
}

export const addCommunityReplyAsync = async (req: Request, res: Response) => {
    const user = req.user as JwtPayload
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({message: "Discussion not found."})
    }
    const body = typeof req.body?.body === "string" ? req.body.body.trim() : ""
    if (!body || body.length > 2000) {
        return res.status(400).json({message: "Reply must be 1 to 2000 characters."})
    }
    const post = await CommunityPost.findById(req.params.id)
    if (!post) return res.status(404).json({message: "Discussion not found."})
    post.replies.push({
        authorId: user.id,
        authorName: user.username,
        authorAvatar: user.avatar ?? "",
        body,
    })
    await post.save()
    res.json(post)
}

export const addCommunitySubReplyAsync = async (req: Request, res: Response) => {
    const user = req.user as JwtPayload
    const postId = typeof req.params.id === "string" ? req.params.id : ""
    const replyId = typeof req.params.replyId === "string" ? req.params.replyId : ""
    if (!mongoose.isValidObjectId(postId) || !mongoose.isValidObjectId(replyId)) {
        return res.status(404).json({message: "Reply not found."})
    }
    const body = typeof req.body?.body === "string" ? req.body.body.trim() : ""
    if (!body || body.length > 2000) {
        return res.status(400).json({message: "Reply must be 1 to 2000 characters."})
    }
    const post = await CommunityPost.findById(postId)
    if (!post) return res.status(404).json({message: "Discussion not found."})
    const parentReply = post.replies.id(replyId)
    if (!parentReply) return res.status(404).json({message: "Reply not found."})
    parentReply.subReplies.push({
        authorId: user.id,
        authorName: user.username,
        authorAvatar: user.avatar ?? "",
        body,
    })
    await post.save()
    res.json({message: "Reply added."})
}

export const toggleCommunityReactionAsync = async (req: Request, res: Response) => {
    const user = req.user as JwtPayload
    const allowed = ["👍", "❤️", "😂", "🔥", "👏"]
    const emoji = req.body?.emoji
    if (!allowed.includes(emoji)) return res.status(400).json({message: "Invalid reaction."})
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({message: "Discussion not found."})
    }
    const post = await CommunityPost.findById(req.params.id)
    if (!post) return res.status(404).json({message: "Discussion not found."})
    let reaction = post.reactions.find((item) => item.emoji === emoji)
    if (!reaction) {
        post.reactions.push({emoji, userIds: [user.id]})
    } else {
        const hasReacted = reaction.userIds.some((id) => String(id) === user.id)
        if (hasReacted) {
            reaction.userIds = reaction.userIds.filter((id) => String(id) !== user.id)
            if (!reaction.userIds.length) post.reactions.pull(reaction)
        } else {
            reaction.userIds.push(new mongoose.Types.ObjectId(user.id))
        }
    }
    post.markModified("reactions")
    await post.save()
    res.json({
        reactions: post.reactions.map(({emoji, userIds = []}) => ({
            emoji,
            count: userIds.length,
            reactedByMe: userIds.some((id) => String(id) === user.id),
        })),
    })
}
