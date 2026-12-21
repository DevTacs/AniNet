import AnimeImage from "@/components/anime-image"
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
import {Check, Copy, ExternalLink, Plus} from "lucide-react"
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
                <div className="grid max-h-72 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((anime) => {
                        const id = Number(anime.animeId)
                        return (
                            <label key={id} className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 p-2 text-sm hover:bg-white/5">
                                <input type="checkbox" checked={selected.includes(id)} onChange={() => toggle(id, selected, setSelected)} />
                                <span className="line-clamp-1">{anime.name}</span>
                            </label>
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
                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                                {items.map((anime) => {
                                    const id = Number(anime.animeId)
                                    return (
                                        <label key={id} className="flex min-w-0 cursor-pointer items-center gap-2 rounded-lg bg-white/5 p-2 text-xs">
                                            <input type="checkbox" checked={ids.includes(id)} disabled={update.isLoading} onChange={() => toggle(id, ids, (nextIds) => update.mutate({list, animeIds: nextIds}))} />
                                            <span className="line-clamp-1">{anime.name}</span>
                                        </label>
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
