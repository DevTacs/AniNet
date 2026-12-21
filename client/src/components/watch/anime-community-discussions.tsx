import {
    addCommunityReplyAsync,
    addCommunitySubReplyAsync,
    getCommunityPostsAsync,
    toggleCommunityReactionAsync,
    type CommunityPost,
} from "@/services/anime.service"
import {api} from "@/configs/axios.config"
import {Button} from "@/components/ui/button"
import {Input} from "@/components/ui/input"
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar"
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query"
import {Link} from "@tanstack/react-router"
import {MessageCircle, Send} from "lucide-react"
import {useState} from "react"

export default function AnimeCommunityDiscussions({
    animeId,
    animeTitle,
}: {
    animeId: number
    animeTitle: string
}) {
    const queryClient = useQueryClient()
    const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({})
    const [subReplyDrafts, setSubReplyDrafts] = useState<Record<string, string>>({})
    const queryKey = ["community-posts", animeId]
    const auth = useQuery({
        queryKey: ["auth", "authenticated"],
        queryFn: async () => (await api.get("/auth/authenticated")).data,
        retry: false,
    })
    const {data = [], isLoading, isError} = useQuery({
        queryKey,
        queryFn: () => getCommunityPostsAsync(animeId),
    })
    const reply = useMutation({
        mutationFn: ({postId, body}: {postId: string; body: string}) =>
            addCommunityReplyAsync(postId, body),
        onSuccess: async (_, {postId}) => {
            setReplyDrafts((current) => ({...current, [postId]: ""}))
            await queryClient.invalidateQueries({queryKey})
        },
    })
    const reaction = useMutation({
        mutationFn: ({postId, emoji}: {postId: string; emoji: string}) =>
            toggleCommunityReactionAsync(postId, emoji),
        onSuccess: async (result, {postId}) => {
            queryClient.setQueryData<CommunityPost[]>(queryKey, (current) =>
                current?.map((post) =>
                    post._id === postId ? {...post, reactions: result.reactions} : post,
                ),
            )
            await queryClient.invalidateQueries({queryKey})
        },
    })
    const subReply = useMutation({
        mutationFn: ({postId, replyId, body}: {postId: string; replyId: string; body: string}) =>
            addCommunitySubReplyAsync(postId, replyId, body),
        onSuccess: async (_, {replyId}) => {
            setSubReplyDrafts((current) => ({...current, [replyId]: ""}))
            await queryClient.invalidateQueries({queryKey})
        },
    })
    const discussions = data.slice(0, 3)

    return (
        <section className="mt-10 w-full max-w-6xl space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h2 className="text-xl font-semibold">Community discussions</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Recent conversations about {animeTitle}.
                    </p>
                </div>
                <Link
                    to="/anime/community"
                    search={{animeId: String(animeId), animeTitle}}
                    className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-foreground/80 transition hover:border-accent/40 hover:text-accent">
                    <MessageCircle className="size-4" /> Start a discussion
                </Link>
            </div>

            {isLoading ? (
                <p className="rounded-xl border border-white/10 p-4 text-sm text-muted-foreground">
                    Loading discussions…
                </p>
            ) : isError ? (
                <p className="rounded-xl border border-white/10 p-4 text-sm text-muted-foreground">
                    Discussions are unavailable right now.
                </p>
            ) : discussions.length ? (
                <div className="space-y-3">
                    {discussions.map((post) => (
                        <article key={post._id} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                            <div className="flex items-center gap-2">
                                <Avatar>
                                    <AvatarImage src={post.authorAvatar || undefined} alt={post.authorName} referrerPolicy="no-referrer" />
                                    <AvatarFallback>{post.authorName.slice(0, 1).toUpperCase()}</AvatarFallback>
                                </Avatar>
                                <div className="min-w-0">
                                    <p className="text-xs text-muted-foreground">{post.authorName}</p>
                                    <h3 className="font-semibold">{post.title}</h3>
                                </div>
                            </div>
                            <p className="mt-1 line-clamp-2 whitespace-pre-wrap text-sm text-foreground/70">
                                {post.body}
                            </p>
                            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                                <span>{post.replies.length} {post.replies.length === 1 ? "reply" : "replies"}</span>
                                <span>
                                    {post.reactions.reduce((total, reaction) => total + reaction.count, 0)} reactions
                                </span>
                            </div>
                            <div className="mt-3 flex flex-wrap gap-1.5">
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
                            {post.replies.length > 0 && (
                                <div className="mt-3 space-y-2 border-l border-white/10 pl-3">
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
                                                    const body = subReplyDrafts[item._id]?.trim()
                                                    if (body) subReply.mutate({postId: post._id, replyId: item._id, body})
                                                }}>
                                                    <Input value={subReplyDrafts[item._id] ?? ""} onChange={(event) => setSubReplyDrafts((current) => ({...current, [item._id]: event.target.value}))} maxLength={2000} placeholder="Reply to this reply" />
                                                    <Button type="submit" size="icon" aria-label="Reply to reply" disabled={!subReplyDrafts[item._id]?.trim() || subReply.isLoading}><MessageCircle /></Button>
                                                </form>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                            {auth.data ? (
                                <form
                                    className="mt-3 flex gap-2"
                                    onSubmit={(event) => {
                                        event.preventDefault()
                                        const body = replyDrafts[post._id]?.trim()
                                        if (body) reply.mutate({postId: post._id, body})
                                    }}>
                                    <Input
                                        value={replyDrafts[post._id] ?? ""}
                                        onChange={(event) => setReplyDrafts((current) => ({...current, [post._id]: event.target.value}))}
                                        maxLength={2000}
                                        placeholder="Write a reply"
                                    />
                                    <Button type="submit" size="icon" aria-label="Send reply" disabled={!replyDrafts[post._id]?.trim() || reply.isLoading}>
                                        <Send />
                                    </Button>
                                </form>
                            ) : (
                                <p className="mt-3 text-xs text-muted-foreground">Sign in to reply or react.</p>
                            )}
                        </article>
                    ))}
                </div>
            ) : (
                <p className="rounded-xl border border-white/10 p-4 text-sm text-muted-foreground">
                    No discussions yet. Start the first conversation about this anime.
                </p>
            )}
        </section>
    )
}
