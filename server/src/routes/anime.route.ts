import express from "express"
import {
    checkBookmarkAsync,
    generateWatchTogetherRoomAsync,
    getAnimeBookmarksAsync,
    getAnimeByCategoryAsync,
    getAnimeByIdAsync,
    getEpisodesByIdAsync,
    getTopRatedAnimeAsync,
    toggleAnimeBookmarkAsync,
} from "../controllers/anime.controller.js"
import {isAuthenticated} from "../middlewares/auth.middleware.js"
import {
    createSharedListAsync,
    getMySharedListsAsync,
    getSharedListAsync,
    updateSharedListAsync,
} from "../controllers/shared-list.controller.js"
import {
    addCommunityReplyAsync,
    addCommunitySubReplyAsync,
    createCommunityPostAsync,
    getCommunityPostsAsync,
    toggleCommunityReactionAsync,
} from "../controllers/community.controller.js"
import {optionallyAuthenticated} from "../middlewares/auth.middleware.js"
import {getWatchHistoryAsync, saveWatchHistoryAsync} from "../controllers/watch-history.controller.js"

const router = express.Router()

router.get(
    "/watch-together/room",
    isAuthenticated,
    generateWatchTogetherRoomAsync,
)
router.get("/featured", getTopRatedAnimeAsync)
router.get("/browse", getAnimeByCategoryAsync)
router.get("/lists/shared/:shareId", getSharedListAsync)
router.get("/lists", isAuthenticated, getMySharedListsAsync)
router.post("/lists", isAuthenticated, createSharedListAsync)
router.put("/lists/:id", isAuthenticated, updateSharedListAsync)
router.get("/community", optionallyAuthenticated, getCommunityPostsAsync)
router.post("/community", isAuthenticated, createCommunityPostAsync)
router.post("/community/:id/replies", isAuthenticated, addCommunityReplyAsync)
router.post("/community/:id/replies/:replyId/sub-replies", isAuthenticated, addCommunitySubReplyAsync)
router.post("/community/:id/reactions", isAuthenticated, toggleCommunityReactionAsync)
router.get("/watch-history", isAuthenticated, getWatchHistoryAsync)
router.put("/watch-history", isAuthenticated, saveWatchHistoryAsync)
router
    .route("/bookmark")
    .get(isAuthenticated, checkBookmarkAsync)
    .put(isAuthenticated, toggleAnimeBookmarkAsync)
router.get("/bookmarks", isAuthenticated, getAnimeBookmarksAsync)

router.get("/:id/episodes", getEpisodesByIdAsync)
router.get("/:id", getAnimeByIdAsync)

export default router
