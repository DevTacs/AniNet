import mongoose from "mongoose"

const subReplySchema = new mongoose.Schema(
    {
        authorId: {type: mongoose.Schema.Types.ObjectId, ref: "User", required: true},
        authorName: {type: String, required: true},
        authorAvatar: {type: String, default: ""},
        body: {type: String, required: true, maxlength: 2000},
    },
    {timestamps: true},
)

const replySchema = new mongoose.Schema(
    {
        authorId: {type: mongoose.Schema.Types.ObjectId, ref: "User", required: true},
        authorName: {type: String, required: true},
        authorAvatar: {type: String, default: ""},
        body: {type: String, required: true, maxlength: 2000},
        subReplies: {type: [subReplySchema], default: []},
    },
    {timestamps: true},
)

const reactionSchema = new mongoose.Schema(
    {
        emoji: {type: String, required: true, enum: ["👍", "❤️", "😂", "🔥", "👏"]},
        userIds: {type: [mongoose.Schema.Types.ObjectId], default: []},
    },
    {_id: false},
)

const communityPostSchema = new mongoose.Schema(
    {
        animeId: {type: Number, required: true, index: true},
        animeTitle: {type: String, required: true, maxlength: 160},
        authorId: {type: mongoose.Schema.Types.ObjectId, ref: "User", required: true},
        authorName: {type: String, required: true},
        authorAvatar: {type: String, default: ""},
        title: {type: String, required: true, maxlength: 120},
        body: {type: String, required: true, maxlength: 5000},
        replies: {type: [replySchema], default: []},
        reactions: {type: [reactionSchema], default: []},
    },
    {timestamps: true},
)

export default mongoose.model("CommunityPost", communityPostSchema)
