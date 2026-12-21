import mongoose from "mongoose"

const sharedAnimeSchema = new mongoose.Schema(
    {
        animeId: {type: Number, required: true},
        name: {type: String, required: true},
        imagePath: {type: String, required: true},
    },
    {_id: false},
)

const sharedListSchema = new mongoose.Schema(
    {
        owner: {type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true},
        ownerName: {type: String, required: true},
        title: {type: String, required: true, trim: true, maxlength: 80},
        shareId: {type: String, required: true, unique: true, index: true},
        anime: {type: [sharedAnimeSchema], default: []},
    },
    {timestamps: true},
)

export default mongoose.model("SharedList", sharedListSchema)
