import AnimeEpisodes from "@/components/watch/anime-episode"
import AnimeMetaData from "@/components/watch/anime-metadata"
import AnimePlayer from "@/components/watch/anime-player"
import AnimeCommunityDiscussions from "@/components/watch/anime-community-discussions"
import EmptyState from "@/components/watch/empty-state"
import ImagePanel from "@/components/watch/image-panel"
import LoadingState from "@/components/watch/loading-state"
import {Button} from "@/components/ui/button"
import {api} from "@/configs/axios.config"
import {useWatchTogetherContext} from "@/contexts/watch-together-context"
import {useAddBookmark} from "@/hooks/watch/add-bookmark.hook"
import {useAnimeEpisodes} from "@/hooks/watch/anime-episodes"
import {useAnime} from "@/hooks/watch/anime.hook"
import {useCheckBookmark} from "@/hooks/watch/check-bookmark.hook"
import {saveWatchHistoryAsync} from "@/services/anime.service"
import {createFileRoute} from "@tanstack/react-router"
import {Check, Radio} from "lucide-react"
import {useEffect, useRef, useState} from "react"

export const Route = createFileRoute("/anime/watch/$id")({
    component: RouteComponent,
    loader: async () => {
        const response = await api.get("/auth/authenticated")
        return response.data
    },
})

function RouteComponent() {
    const authData = Route.useLoaderData()
    const {id} = Route.useParams()
    const {data, isLoading, isError} = useAnime({id})
    const {isBookmarked} = useCheckBookmark({id})
    const {episodes, selectedEpisode, setSelectedEpisode} = useAnimeEpisodes({
        id,
    })
    const {mutateAsync, isPending} = useAddBookmark({id})
    const {
        activeRoom,
        isConnected,
        currentSocketId,
        nowWatching,
        followHost,
        syncWatching,
    } = useWatchTogetherContext()
    const [justSynced, setJustSynced] = useState(false)
    const [playerSyncAt, setPlayerSyncAt] = useState(0)
    const syncTimerRef = useRef<number | null>(null)
    const lastAppliedSyncAtRef = useRef<number>(0)

    useEffect(() => {
        return () => {
            if (syncTimerRef.current !== null) {
                window.clearTimeout(syncTimerRef.current)
            }
        }
    }, [])

    const flashSynced = () => {
        setJustSynced(true)
        if (syncTimerRef.current !== null) {
            window.clearTimeout(syncTimerRef.current)
        }
        syncTimerRef.current = window.setTimeout(() => {
            setJustSynced(false)
            syncTimerRef.current = null
        }, 2000)
    }

    const handleSelectEpisode = (src: string) => {
        setSelectedEpisode(src)
        if (activeRoom && data) {
            const matched = episodes?.find((ep) => ep.src === src)
            const ok = syncWatching({
                animeId: id,
                title: data.name,
                episodeNumber: matched?.ep ?? null,
                episodeSrc: src,
            })
            if (ok) flashSynced()
        }
    }

    const handleShareCurrentEpisode = () => {
        if (!activeRoom || !data || !selectedEpisode) return
        const matched = episodes?.find((ep) => ep.src === selectedEpisode)
        const ok = syncWatching({
            animeId: id,
            title: data.name,
            episodeNumber: matched?.ep ?? null,
            episodeSrc: selectedEpisode,
        })
        if (ok) {
            setPlayerSyncAt(Date.now())
            flashSynced()
        }
    }

    useEffect(() => {
        if (!followHost || !nowWatching) return
        if (nowWatching.animeId !== id || !nowWatching.episodeSrc) return
        if (nowWatching.updatedAt <= lastAppliedSyncAtRef.current) return
        const isFromSelf =
            Boolean(nowWatching.updatedBySocketId) &&
            nowWatching.updatedBySocketId === currentSocketId
        if (isFromSelf) {
            lastAppliedSyncAtRef.current = nowWatching.updatedAt
            return
        }
        lastAppliedSyncAtRef.current = nowWatching.updatedAt
        setSelectedEpisode(nowWatching.episodeSrc)
        setPlayerSyncAt(nowWatching.updatedAt)
    }, [followHost, nowWatching, id, currentSocketId, setSelectedEpisode])

    useEffect(() => {
        if (!authData || !data || !selectedEpisode) return
        const episodeNumber =
            episodes?.find((episode) => episode.src === selectedEpisode)?.ep ?? null
        void saveWatchHistoryAsync({
            animeId: Number(id),
            title: data.name,
            imagePath: data.imagePath,
            episodeNumber,
            totalEpisodes: data.epCount,
            episodeSrc: selectedEpisode,
        }).catch(() => {
            // Keep local playback working when history sync is unavailable.
        })
    }, [authData, data, episodes, id, selectedEpisode])

    const handleOnBookmarkClickAsync = async () => {
        try {
            const payload = {
                animeId: Number(id),
            }
            await mutateAsync(payload)
        } catch (error) {
            console.log(error)
        }
    }

    if (isLoading) return <LoadingState />

    if (isError || !data) return <EmptyState />

    return (
        <div className="min-h-screen bg-background px-6 py-10 flex flex-col items-center justify-center">
            <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-2 gap-10">
                <AnimeMetaData
                    data={data}
                    authData={authData}
                    isPending={isPending}
                    isBookmarked={isBookmarked}
                    handleOnBookmarkClickAsync={handleOnBookmarkClickAsync}
                />
                <ImagePanel data={data} />
            </div>

            {activeRoom && selectedEpisode && (
                <div
                    className={`w-full max-w-6xl mt-8 flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-xs ${
                        isConnected
                            ? "border-emerald-500/20 bg-emerald-500/10"
                            : "border-amber-500/25 bg-amber-500/10"
                    }`}>
                    <span
                        className={`inline-flex items-center gap-2 ${
                            isConnected ? "text-emerald-300" : "text-amber-300"
                        }`}>
                        <Radio className="size-4 shrink-0" />
                        {isConnected ? (
                            <>
                                Connected to room{" "}
                                <strong className="font-mono">
                                    {activeRoom}
                                </strong>{" "}
                                — picking an episode syncs with your party.
                            </>
                        ) : (
                            <>
                                Reconnecting to room{" "}
                                <strong className="font-mono">
                                    {activeRoom}
                                </strong>
                                ...
                            </>
                        )}
                    </span>
                    <Button
                        type="button"
                        size="xs"
                        disabled={!isConnected}
                        onClick={handleShareCurrentEpisode}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white shrink-0 cursor-pointer">
                        {justSynced ? (
                            <>
                                <Check className="size-3" />
                                Synced
                            </>
                        ) : (
                            "Sync now"
                        )}
                    </Button>
                </div>
            )}

            <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-3 gap-6 mt-10">
                <AnimePlayer
                    key={`${selectedEpisode}:${playerSyncAt}`}
                    selectedEpisode={selectedEpisode}
                />
                <AnimeEpisodes
                    episodes={episodes}
                    selectedEpisode={selectedEpisode}
                    setSelectedEpisode={handleSelectEpisode}
                />
            </div>
            <AnimeCommunityDiscussions animeId={Number(id)} animeTitle={data.name} />
        </div>
    )
}
