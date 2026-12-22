import mongoose from "mongoose"

const watchHistorySchema = new mongoose.Schema(
    {
        user: {type: mongoose.Schema.Types.ObjectId, ref: "User", required: true},
        animeId: {type: Number, required: true},
        title: {type: String, required: true, maxlength: 160},
        imagePath: {type: String, default: ""},
        episodeNumber: {type: Number, default: null},
        totalEpisodes: {type: Number, default: null},
        episodeSrc: {type: String, required: true},
        watchedAt: {type: Date, default: Date.now},
    },
    {timestamps: true},
)

watchHistorySchema.index({user: 1, animeId: 1}, {unique: true})

export default mongoose.model("WatchHistory", watchHistorySchema)
