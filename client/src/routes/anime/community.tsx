import {
    addCommunityReplyAsync,
    addCommunitySubReplyAsync,
    createCommunityPostAsync,
    getFeaturedAnimeAsync,
    getCommunityPostsAsync,
    toggleCommunityReactionAsync,
    type CommunityPost,
} from "@/services/anime.service"
import {api} from "@/configs/axios.config"
import {Button} from "@/components/ui/button"
import {Input} from "@/components/ui/input"
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar"
import {createFileRoute, Link} from "@tanstack/react-router"
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query"
import {MessageCircle, Send, X} from "lucide-react"
import {useState} from "react"
import {useDebounce} from "use-debounce"

export const Route = createFileRoute("/anime/community")({
    component: CommunityPage,
    validateSearch: (search: Record<string, unknown>) => ({
        animeId: typeof search.animeId === "string" ? search.animeId : undefined,
        animeTitle: typeof search.animeTitle === "string" ? search.animeTitle : undefined,
    }),
})

function CommunityPage() {
    const routeSearch = Route.useSearch()
    const queryClient = useQueryClient()
    const [animeSearch, setAnimeSearch] = useState(routeSearch.animeTitle ?? "")
    const initialAnimeId = Number(routeSearch.animeId)
    const [selectedAnime, setSelectedAnime] = useState<{_id: number; name: string} | null>(
        Number.isInteger(initialAnimeId) && initialAnimeId > 0 && routeSearch.animeTitle
            ? {_id: initialAnimeId, name: routeSearch.animeTitle}
            : null,
    )
    const [debouncedAnimeSearch] = useDebounce(animeSearch, 350)
    const [title, setTitle] = useState("")
    const [body, setBody] = useState("")
    const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({})
    const [subReplyDrafts, setSubReplyDrafts] = useState<Record<string, string>>({})
    const auth = useQuery({
        queryKey: ["auth", "authenticated"],
        queryFn: async () => (await api.get("/auth/authenticated")).data,
        retry: false,
    })
    const results = useQuery({
        queryKey: ["community-anime-search", debouncedAnimeSearch],
        queryFn: () => getFeaturedAnimeAsync(debouncedAnimeSearch, 1),
        enabled: debouncedAnimeSearch.trim().length >= 2 && !selectedAnime,
    })
    const posts = useQuery({queryKey: ["community-posts"], queryFn: () => getCommunityPostsAsync()})
    const create = useMutation({
        mutationFn: () => createCommunityPostAsync({
            animeId: selectedAnime!._id,
            animeTitle: selectedAnime!.name,
            title,
            body,
        }),
        onSuccess: async () => {
            setTitle("")
            setBody("")
            setSelectedAnime(null)
            setAnimeSearch("")
            await queryClient.invalidateQueries({queryKey: ["community-posts"]})
        },
    })
    const reply = useMutation({
        mutationFn: ({postId, body: text}: {postId: string; body: string}) =>
            addCommunityReplyAsync(postId, text),
        onSuccess: async () => {
            setReplyDrafts({})
            await queryClient.invalidateQueries({queryKey: ["community-posts"]})
        },
    })
    const subReply = useMutation({
        mutationFn: ({postId, replyId, body: text}: {postId: string; replyId: string; body: string}) =>
            addCommunitySubReplyAsync(postId, replyId, text),
        onSuccess: async (_, {replyId}) => {
            setSubReplyDrafts((current) => ({...current, [replyId]: ""}))
            await queryClient.invalidateQueries({queryKey: ["community-posts"]})
        },
    })
    const reaction = useMutation({
        mutationFn: ({postId, emoji}: {postId: string; emoji: string}) =>
            toggleCommunityReactionAsync(postId, emoji),
        onSuccess: async (result, {postId}) => {
            queryClient.setQueryData<CommunityPost[]>(["community-posts"], (current) =>
                current?.map((post) =>
                    post._id === postId ? {...post, reactions: result.reactions} : post,
                ),
            )
            await queryClient.invalidateQueries({queryKey: ["community-posts"]})
        },
    })
    const visibleResults = results.data?.slice(0, 5) ?? []

    return (
        <main className="mx-auto min-h-screen max-w-5xl space-y-7 p-6 lg:p-10">
            <header>
                <h1 className="text-2xl font-bold">Anime community</h1>
                <p className="mt-1 text-sm text-muted-foreground">Talk about a series, share recommendations, and discuss episodes with other fans.</p>
            </header>

            {auth.data ? (
                <section className="space-y-3 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                    <h2 className="font-semibold">Start a discussion</h2>
                    <div className="relative">
                        <Input value={selectedAnime?.name ?? animeSearch} onChange={(event) => {
                            setSelectedAnime(null)
                            setAnimeSearch(event.target.value)
                        }} placeholder="Search anime by title…" />
                        {selectedAnime && (
                            <button type="button" aria-label="Clear selected anime" className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground" onClick={() => {
                                setSelectedAnime(null)
                                setAnimeSearch("")
                            }}>
                                <X className="size-4" />
                            </button>
                        )}
                        {!selectedAnime && debouncedAnimeSearch.trim().length >= 2 && results.isFetching && (
                            <p className="absolute z-20 mt-1 w-full rounded-lg border border-white/10 bg-background px-3 py-2 text-xs text-muted-foreground">Searching anime…</p>
                        )}
                        {!selectedAnime && visibleResults.length > 0 && (
                            <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-lg border border-white/10 bg-background shadow-xl">
                                {visibleResults.map((anime) => (
                                    <button key={anime._id} type="button" className="block w-full px-3 py-2 text-left text-sm hover:bg-white/10" onClick={() => setSelectedAnime({_id: anime._id, name: anime.name})}>
                                        {anime.name}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                    <Input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} placeholder="Discussion title" />
                    <textarea value={body} onChange={(event) => setBody(event.target.value)} maxLength={5000} placeholder="What would you like to discuss?" className="min-h-24 w-full rounded-lg border border-input bg-transparent p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" />
                    <Button disabled={!selectedAnime || !title.trim() || !body.trim() || create.isLoading} onClick={() => create.mutate()}>
                        <Send /> Post discussion
                    </Button>
                </section>
            ) : (
                <p className="rounded-xl border border-white/10 p-4 text-sm text-muted-foreground">
                    <Link to="/auth/login" className="text-accent hover:underline">Sign in</Link> to start a discussion or reply.
                </p>
            )}

            <section className="space-y-4">
                <h2 className="text-lg font-semibold">Recent discussions</h2>
                {posts.data?.map((post: CommunityPost) => (
                    <article key={post._id} className="space-y-3 rounded-xl border border-white/10 p-4">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                            <Link to="/anime/watch/$id" params={{id: String(post.animeId)}} className="font-medium text-accent hover:underline">{post.animeTitle}</Link>
                            <span>·</span>
                            <span className="inline-flex items-center gap-1.5">
                                <Avatar size="sm">
                                    <AvatarImage src={post.authorAvatar || undefined} alt={post.authorName} referrerPolicy="no-referrer" />
                                    <AvatarFallback>{post.authorName.slice(0, 1).toUpperCase()}</AvatarFallback>
                                </Avatar>
                                <span>{post.authorName}</span>
                            </span>
                        </div>
                        <h3 className="text-base font-semibold">{post.title}</h3>
                        <p className="whitespace-pre-wrap text-sm text-foreground/80">{post.body}</p>
                        <div className="flex flex-wrap gap-1.5">
                            {["👍", "❤️", "😂", "🔥", "👏"].map((emoji) => {
                                const current = post.reactions?.find((item) => item.emoji === emoji)
                                return (
                                    <button
                                        key={emoji}
                                        type="button"
                                        disabled={!auth.data || reaction.isLoading}
                                        title={auth.data ? `${emoji} reaction` : "Sign in to react"}
                                        aria-pressed={Boolean(current?.reactedByMe)}
                                        onClick={() => reaction.mutate({postId: post._id, emoji})}
                                        className={`rounded-full border px-2.5 py-1 text-xs transition disabled:cursor-not-allowed disabled:opacity-50 ${current?.reactedByMe ? "border-accent/50 bg-accent/15" : "border-white/10 hover:bg-white/10"}`}>
                                        {emoji} {current?.count ?? 0}
                                    </button>
                                )
                            })}
                        </div>
                        <div className="space-y-2 border-l border-white/10 pl-3">
                            {post.replies.map((item) => (
                                        <div key={item._id} className="space-y-2 text-sm text-foreground/75">
                                            <div className="flex items-start gap-2">
                                            <Avatar size="sm">
                                                <AvatarImage src={item.authorAvatar || undefined} alt={item.authorName} referrerPolicy="no-referrer" />
                                                <AvatarFallback>{item.authorName.slice(0, 1).toUpperCase()}</AvatarFallback>
                                            </Avatar>
                                            <p><strong className="text-foreground">{item.authorName}:</strong> {item.body}</p>
                                            </div>
                                            {item.subReplies?.map((child) => (
                                                <div key={child._id} className="ml-8 flex items-start gap-2 border-l border-white/10 pl-3">
                                                    <Avatar size="sm">
                                                        <AvatarImage src={child.authorAvatar || undefined} alt={child.authorName} referrerPolicy="no-referrer" />
                                                        <AvatarFallback>{child.authorName.slice(0, 1).toUpperCase()}</AvatarFallback>
                                                    </Avatar>
                                                    <p><strong className="text-foreground">{child.authorName}:</strong> {child.body}</p>
                                                </div>
                                            ))}
                                            {auth.data && (
                                                <form className="ml-8 flex gap-2" onSubmit={(event) => {
                                                    event.preventDefault()
                                                    const text = subReplyDrafts[item._id]?.trim()
                                                    if (text) subReply.mutate({postId: post._id, replyId: item._id, body: text})
                                                }}>
                                                    <Input value={subReplyDrafts[item._id] ?? ""} onChange={(event) => setSubReplyDrafts((current) => ({...current, [item._id]: event.target.value}))} maxLength={2000} placeholder="Reply to this reply" />
                                                    <Button type="submit" size="icon" aria-label="Reply to reply" disabled={!subReplyDrafts[item._id]?.trim() || subReply.isLoading}><MessageCircle /></Button>
                                                </form>
                                            )}
                                        </div>
                            ))}
                        </div>
                        {auth.data && (
                            <form className="flex gap-2" onSubmit={(event) => {
                                event.preventDefault()
                                const text = replyDrafts[post._id]?.trim()
                                if (text) reply.mutate({postId: post._id, body: text})
                            }}>
                                <Input value={replyDrafts[post._id] ?? ""} onChange={(event) => setReplyDrafts((current) => ({...current, [post._id]: event.target.value}))} maxLength={2000} placeholder="Write a reply" />
                                <Button type="submit" size="icon" aria-label="Send reply" disabled={!replyDrafts[post._id]?.trim() || reply.isLoading}><MessageCircle /></Button>
                            </form>
                        )}
                    </article>
                ))}
                {!posts.isLoading && !posts.data?.length && <p className="text-sm text-muted-foreground">No discussions yet. Start one above.</p>}
            </section>
        </main>
    )
}
