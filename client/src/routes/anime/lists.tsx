import AnimeImage from "@/components/anime-image"
import AnimeQuickPreview from "@/components/anime-quick-preview"
import {Button} from "@/components/ui/button"
import {Input} from "@/components/ui/input"
import {
    createSharedListAsync,
    getAnimeBookmarksAsync,
    getMySharedListsAsync,
    updateSharedListAsync,
    type SharedList,
} from "@/services/anime.service"
import {createFileRoute, Link} from "@tanstack/react-router"
import {Check, Copy, ExternalLink, MessageCircle, PlayIcon, Plus} from "lucide-react"
import {useState} from "react"
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query"

export const Route = createFileRoute("/anime/lists")({component: ListsPage})

type BookmarkItem = {animeId: number | string; name: string; imagePath: string}

function ListsPage() {
    const queryClient = useQueryClient()
    const [title, setTitle] = useState("")
    const [selected, setSelected] = useState<number[]>([])
    const [copiedId, setCopiedId] = useState<string | null>(null)
    const lists = useQuery({queryKey: ["shared-lists"], queryFn: getMySharedListsAsync})
    const bookmarks = useQuery({
        queryKey: ["list-anime-selection"],
        queryFn: () => getAnimeBookmarksAsync("", 1, "all", 100),
    })
    const invalidateLists = () => queryClient.invalidateQueries({queryKey: ["shared-lists"]})
    const create = useMutation({
        mutationFn: () => createSharedListAsync(title, selected),
        onSuccess: async () => {
            setTitle("")
            setSelected([])
            await invalidateLists()
        },
    })
    const update = useMutation({
        mutationFn: ({list, animeIds}: {list: SharedList; animeIds: number[]}) =>
            updateSharedListAsync(list._id, {animeIds}),
        onSuccess: invalidateLists,
    })
    const items = (bookmarks.data ?? []) as BookmarkItem[]
    const toggle = (value: number, values: number[], setter: (ids: number[]) => void) =>
        setter(values.includes(value) ? values.filter((id) => id !== value) : [...values, value])

    const copyShareLink = async (list: SharedList) => {
        const url = `${window.location.origin}/anime/shared/${list.shareId}`
        await navigator.clipboard.writeText(url)
        setCopiedId(list._id)
        window.setTimeout(() => setCopiedId(null), 1800)
    }

    return (
        <main className="mx-auto min-h-screen max-w-6xl space-y-8 p-6 lg:p-10">
            <header>
                <h1 className="text-2xl font-bold">Shareable lists</h1>
                <p className="mt-1 text-sm text-muted-foreground">Make a collection from your watchlist and share it with friends.</p>
            </header>

            <section className="space-y-4 rounded-xl border border-white/10 bg-white/[0.03] p-5">
                <h2 className="font-semibold">Create a list</h2>
                <Input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={80} placeholder="e.g. Best short series" />
                <div className="grid max-h-[34rem] grid-cols-2 gap-5 overflow-y-auto pr-1 md:grid-cols-4 lg:grid-cols-6">
                    {items.map((anime) => {
                        const id = Number(anime.animeId)
                        return (
                            <AnimePickerCard key={id} anime={anime} selected={selected.includes(id)} onToggle={() => toggle(id, selected, setSelected)} />
                        )
                    })}
                    {!items.length && <p className="text-sm text-muted-foreground">Add anime to your watchlist first.</p>}
                </div>
                <Button disabled={!title.trim() || !selected.length || create.isLoading} onClick={() => create.mutate()}>
                    <Plus /> Create shareable list
                </Button>
                {create.isError && <p className="text-sm text-red-400">Could not create the list. Please try again.</p>}
            </section>

            <section className="space-y-4">
                <h2 className="text-lg font-semibold">Your lists</h2>
                {lists.data?.map((list) => {
                    const ids = list.anime.map((anime) => anime.animeId)
                    return (
                        <article key={list._id} className="space-y-3 rounded-xl border border-white/10 p-4">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <h3 className="font-semibold">{list.title}</h3>
                                    <p className="text-xs text-muted-foreground">{list.anime.length} anime</p>
                                </div>
                                <div className="flex gap-2">
                                    <Button size="sm" variant="outline" onClick={() => void copyShareLink(list)}>
                                        {copiedId === list._id ? <Check /> : <Copy />}{copiedId === list._id ? "Copied" : "Copy link"}
                                    </Button>
                                    <Link to="/anime/shared/$shareId" params={{shareId: list.shareId}} className="inline-flex h-7 items-center gap-1 rounded-lg border px-2.5 text-xs hover:bg-white/10">
                                        <ExternalLink className="size-3.5" /> View
                                    </Link>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-5 md:grid-cols-4 lg:grid-cols-6">
                                {items.map((anime) => {
                                    const id = Number(anime.animeId)
                                    return (
                                        <AnimePickerCard key={id} anime={anime} selected={ids.includes(id)} disabled={update.isLoading} onToggle={() => toggle(id, ids, (nextIds) => update.mutate({list, animeIds: nextIds}))} />
                                    )
                                })}
                            </div>
                        </article>
                    )
                })}
                {!lists.isLoading && !lists.data?.length && <p className="text-sm text-muted-foreground">No shareable lists yet.</p>}
            </section>
        </main>
    )
}

function AnimePickerCard({
    anime,
    selected,
    disabled = false,
    onToggle,
}: {
    anime: BookmarkItem
    selected: boolean
    disabled?: boolean
    onToggle: () => void
}) {
    const animeId = Number(anime.animeId)
    return (
        <article className="group min-w-0">
            <div className="relative overflow-hidden rounded-xl bg-white/5 transition group-hover:scale-105">
                <AnimeImage src={anime.imagePath} alt={anime.name} className="h-60 w-full object-cover" />
                <AnimeQuickPreview animeId={animeId} />
                <label className="absolute left-2 top-2 z-30 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-black/80 px-2.5 py-1.5 text-[10px] font-semibold text-white backdrop-blur">
                    <input type="checkbox" checked={selected} disabled={disabled} onChange={onToggle} className="accent-accent" />
                    {selected ? "Selected" : "Add"}
                </label>
                <div className="absolute bottom-0 left-0 right-0 h-16 bg-linear-to-t from-black/70 to-transparent" />
            </div>
            <Link to="/anime/watch/$id" params={{id: String(animeId)}} className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-3 py-2 text-xs font-semibold text-foreground transition hover:bg-accent/80">
                <PlayIcon className="size-3.5" /> Watch
            </Link>
            <div className="mt-2 flex min-h-8 items-start justify-between gap-2">
                <h3 className="min-w-0 flex-1 line-clamp-2 text-sm text-foreground/90">{anime.name}</h3>
                <Link to="/anime/community" search={{animeId: String(animeId), animeTitle: anime.name}} className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/10 px-2 py-1 text-[10px] text-foreground/70 transition hover:border-accent/50 hover:bg-accent/10 hover:text-accent">
                    <MessageCircle className="size-3" /> Discuss
                </Link>
            </div>
        </article>
    )
}
