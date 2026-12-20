import AnimeEpisodes from "@/components/watch/anime-episode"
import AnimeMetaData from "@/components/watch/anime-metadata"
import AnimePlayer from "@/components/watch/anime-player"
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
import {createFileRoute} from "@tanstack/react-router"
import {Radio} from "lucide-react"
import {useEffect} from "react"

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
    const {activeRoom, nowWatching, followHost, syncWatching} =
        useWatchTogetherContext()

    const handleSelectEpisode = (src: string) => {
        setSelectedEpisode(src)
        if (activeRoom && data) {
            const matched = episodes?.find((ep) => ep.src === src)
            syncWatching({
                animeId: id,
                title: data.name,
                episodeNumber: matched?.ep ?? null,
                episodeSrc: src,
            })
        }
    }

    const handleShareCurrentEpisode = () => {
        if (!activeRoom || !data || !selectedEpisode) return
        const matched = episodes?.find((ep) => ep.src === selectedEpisode)
        syncWatching({
            animeId: id,
            title: data.name,
            episodeNumber: matched?.ep ?? null,
            episodeSrc: selectedEpisode,
        })
    }

    useEffect(() => {
        if (
            followHost &&
            nowWatching &&
            nowWatching.animeId === id &&
            nowWatching.episodeSrc &&
            nowWatching.episodeSrc !== selectedEpisode
        ) {
            setSelectedEpisode(nowWatching.episodeSrc)
        }
    }, [followHost, nowWatching, id, selectedEpisode, setSelectedEpisode])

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
                <div className="w-full max-w-6xl mt-8 flex items-center justify-between gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-2.5 text-xs">
                    <span className="inline-flex items-center gap-2 text-emerald-300">
                        <Radio className="size-4 shrink-0" />
                        Connected to room{" "}
                        <strong className="font-mono">{activeRoom}</strong> —
                        picking an episode syncs with your party.
                    </span>
                    <Button
                        type="button"
                        size="xs"
                        onClick={handleShareCurrentEpisode}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white shrink-0 cursor-pointer">
                        Sync now
                    </Button>
                </div>
            )}

            <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-3 gap-6 mt-10">
                <AnimePlayer selectedEpisode={selectedEpisode} />
                <AnimeEpisodes
                    episodes={episodes}
                    selectedEpisode={selectedEpisode}
                    setSelectedEpisode={handleSelectEpisode}
                />
            </div>
        </div>
    )
}
