import {api} from "@/configs/axios.config"
import type {AnimeDetails, AnimeEpisode, AnimeInfo} from "@/types/anime.type"
import {animeResponseMap, animeResponsesMap} from "@/utils/response-map.util"

export const getFeaturedAnimeAsync = async (
    search: string,
    page: number,
): Promise<AnimeDetails[]> => {
    try {
        const {
            data: {AniData = []},
        } = await api.get(`/anime/featured?search=${search}&page=${page}`)

        return animeResponsesMap(AniData)
    } catch (error) {
        console.log(error)
        throw error
    }
}

export const getAnimeByIdAsync = async (id: number): Promise<AnimeInfo> => {
    try {
        const {data} = await api.get(`/anime/${id}`)
        console.log(data)
        return animeResponseMap(data)
    } catch (error) {
        console.log(error)
        throw error
    }
}

export const getEpisodesByIdAsync = async (
    id: number,
): Promise<AnimeEpisode[]> => {
    try {
        const {
            data: {episodes},
        } = await api.get(`/anime/${id}/episodes`)
        return episodes
    } catch (error) {
        console.log(error)
        throw error
    }
}

export const getAnimeByCategory = async (
    genre: string,
    page: number,
): Promise<AnimeDetails[]> => {
    try {
        const {
            data: {wholePage},
        } = await api.get(`/anime/browse?genre=${genre}&page=${page}`)

        return animeResponsesMap(wholePage)
    } catch (error) {
        console.log(error)
        throw error
    }
}

export type WatchlistStatus = "plan-to-watch" | "watching" | "completed"

export const checkBookmarkAsync = async (animeId: number): Promise<{
    exists: boolean
    status: WatchlistStatus | null
}> => {
    try {
        const {data} = await api.get("/anime/bookmark", {
            params: {animeId},
        })
        return data
    } catch (error) {
        console.log(error)
        throw error
    }
}

export const toggleAnimeBookmarkAsync = async (animeId: number) => {
    try {
        await api.put("/anime/bookmark", {animeId})
    } catch (error) {
        console.log(error)
        throw error
    }
}

export const setAnimeWatchlistStatusAsync = async (
    animeId: number,
    status: WatchlistStatus,
) => {
    await api.put("/anime/bookmark", {animeId, status})
}
export const getAnimeBookmarksAsync = async (
    search: string,
    page: number,
    category: string,
    limit = 10,
) => {
    try {
        const {data} = await api.get(
            `/anime/bookmarks?search=${search}&page=${page}&category=${category}&limit=${limit}`,
        )
        return data
    } catch (error) {
        console.log(error)
        throw error
    }
}

export type SharedListAnime = {animeId: number; name: string; imagePath: string}
export type SharedList = {
    _id: string
    title: string
    ownerName: string
    shareId: string
    anime: SharedListAnime[]
}

export const getMySharedListsAsync = async (): Promise<SharedList[]> =>
    (await api.get("/anime/lists")).data

export const createSharedListAsync = async (
    title: string,
    animeIds: number[],
): Promise<SharedList> =>
    (await api.post("/anime/lists", {title, animeIds})).data

export const updateSharedListAsync = async (
    id: string,
    payload: {title?: string; animeIds?: number[]},
): Promise<SharedList> => (await api.put(`/anime/lists/${id}`, payload)).data

export const getSharedListAsync = async (shareId: string): Promise<SharedList> =>
    (await api.get(`/anime/lists/shared/${shareId}`)).data

export type CommunitySubReply = { _id: string; authorName: string; authorAvatar?: string; body: string; createdAt: string }
export type CommunityReply = { _id: string; authorName: string; authorAvatar?: string; body: string; createdAt: string; subReplies: CommunitySubReply[] }
export type CommunityReaction = {emoji: string; count: number; reactedByMe: boolean}
export type CommunityPost = {
    _id: string
    animeId: number
    animeTitle: string
    authorName: string
    authorAvatar?: string
    title: string
    body: string
    replies: CommunityReply[]
    reactions: CommunityReaction[]
    createdAt: string
}

export const getCommunityPostsAsync = async (animeId?: number): Promise<CommunityPost[]> =>
    (await api.get("/anime/community", {params: animeId ? {animeId} : undefined})).data

export const createCommunityPostAsync = async (payload: {
    animeId: number
    animeTitle: string
    title: string
    body: string
}) => (await api.post("/anime/community", payload)).data

export const addCommunityReplyAsync = async (postId: string, body: string) =>
    (await api.post(`/anime/community/${postId}/replies`, {body})).data

export const addCommunitySubReplyAsync = async (
    postId: string,
    replyId: string,
    body: string,
) => (await api.post(`/anime/community/${postId}/replies/${replyId}/sub-replies`, {body})).data

export const toggleCommunityReactionAsync = async (postId: string, emoji: string) =>
    (await api.post<{reactions: CommunityReaction[]}>(`/anime/community/${postId}/reactions`, {emoji})).data

export type WatchHistoryEntry = {
    _id: string
    animeId: number
    title: string
    imagePath: string
    episodeNumber: number | null
    totalEpisodes: number | null
    episodeSrc: string
    watchedAt: string
}

export const getWatchHistoryAsync = async (): Promise<WatchHistoryEntry[]> =>
    (await api.get("/anime/watch-history")).data

export const saveWatchHistoryAsync = async (entry: Omit<WatchHistoryEntry, "_id" | "watchedAt">) =>
    (await api.put("/anime/watch-history", entry)).data

export const getInviteCodeAsync = async (): Promise<string> => {
    try {
        const {
            data: {code},
        } = await api.get("/anime/watch-together/room")
        return code
    } catch (error) {
        console.log(error)
        throw error
    }
}
