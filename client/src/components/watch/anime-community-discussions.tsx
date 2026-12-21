import {getCommunityPostsAsync} from "@/services/anime.service"
import {useQuery} from "@tanstack/react-query"
import {Link} from "@tanstack/react-router"
import {MessageCircle} from "lucide-react"

export default function AnimeCommunityDiscussions({
    animeId,
    animeTitle,
}: {
    animeId: number
    animeTitle: string
}) {
    const {data = [], isLoading, isError} = useQuery({
        queryKey: ["community-posts", animeId],
        queryFn: () => getCommunityPostsAsync(animeId),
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
                            <h3 className="font-semibold">{post.title}</h3>
                            <p className="mt-1 line-clamp-2 whitespace-pre-wrap text-sm text-foreground/70">
                                {post.body}
                            </p>
                            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                                <span>Started by {post.authorName}</span>
                                <span>{post.replies.length} {post.replies.length === 1 ? "reply" : "replies"}</span>
                                <span>
                                    {post.reactions.reduce((total, reaction) => total + reaction.count, 0)} reactions
                                </span>
                            </div>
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
