import mongoose from "mongoose"

const replySchema = new mongoose.Schema(
    {
        authorId: {type: mongoose.Schema.Types.ObjectId, ref: "User", required: true},
        authorName: {type: String, required: true},
        body: {type: String, required: true, maxlength: 2000},
    },
    {timestamps: true},
)

const communityPostSchema = new mongoose.Schema(
    {
        animeId: {type: Number, required: true, index: true},
        animeTitle: {type: String, required: true, maxlength: 160},
        authorId: {type: mongoose.Schema.Types.ObjectId, ref: "User", required: true},
        authorName: {type: String, required: true},
        title: {type: String, required: true, maxlength: 120},
        body: {type: String, required: true, maxlength: 5000},
        replies: {type: [replySchema], default: []},
    },
    {timestamps: true},
)

export default mongoose.model("CommunityPost", communityPostSchema)
