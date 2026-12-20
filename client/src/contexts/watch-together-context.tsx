import {createContext, useContext} from "react"
import type {NowWatchingState} from "@/components/watch-together/types"

export type WatchTogetherContextValue = {
    activeRoom: string | null
    isConnected: boolean
    currentSocketId: string | null
    nowWatching: NowWatchingState | null
    followHost: boolean
    syncWatching: (payload: {
        animeId: string
        title: string
        episodeNumber: number | null
        episodeSrc: string
    }) => boolean
    jumpToWatching: () => void
}

const WatchTogetherContext = createContext<WatchTogetherContextValue>({
    activeRoom: null,
    isConnected: false,
    currentSocketId: null,
    nowWatching: null,
    followHost: false,
    syncWatching: () => false,
    jumpToWatching: () => {},
})

export const WatchTogetherProvider = WatchTogetherContext.Provider

export function useWatchTogetherContext() {
    return useContext(WatchTogetherContext)
}
