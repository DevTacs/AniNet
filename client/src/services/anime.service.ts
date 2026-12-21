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
        const {
            data: {exists},
        } = await api.get("/anime/bookmark", {
            params: {animeId},
        })
        return exists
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
) => {
    try {
        const {data} = await api.get(
            `/anime/bookmarks?search=${search}&page=${page}&category=${category}&limit=10`,
        )
        return data
    } catch (error) {
        console.log(error)
        throw error
    }
}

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
