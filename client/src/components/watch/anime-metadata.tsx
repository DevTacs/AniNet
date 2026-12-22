import type {AnimeInfo} from "@/types/anime.type"
import {BookmarkCheck, BookmarkPlus, Star} from "lucide-react"

type AuthUser = {
    id: string
    username: string
    email: string
    avatar: string
}

type AnimeMetaDataProps = {
    data?: AnimeInfo
    authData: AuthUser
    isPending: boolean
    isBookmarked: boolean
    handleOnBookmarkClickAsync: () => void
}

export default function AnimeMetaData({
    data,
    authData,
    isPending,
    isBookmarked,
    handleOnBookmarkClickAsync,
}: AnimeMetaDataProps) {
    return (
        <div className="space-y-6">
            <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                    {data?.premiered && (
                        <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-foreground/75">
                            {data.premiered}
                        </span>
                    )}
                    {data?.status && (
                        <span className="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-1 text-[11px] font-semibold text-accent">
                            {data.status}
                        </span>
                    )}
                </div>
                <h1 className="text-3xl font-bold leading-tight tracking-tight md:text-4xl">
                    {data?.name}
                </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/20 bg-amber-400/10 px-3 py-2 text-sm font-bold text-amber-300">
                    <Star className="size-4 fill-current" />
                    <span>{data?.malScore || "N/A"}</span>
                    <span className="text-xs font-medium text-amber-200/60">MAL</span>
                </div>
                <div className="rounded-lg border border-white/10 bg-white/[0.035] px-3 py-2 text-sm">
                    <span className="font-semibold">{data?.epCount ?? "—"}</span>{" "}
                    <span className="text-xs text-muted-foreground">episodes</span>
                </div>
                <div className="rounded-lg border border-white/10 bg-white/[0.035] px-3 py-2 text-sm">
                    <span className="font-semibold">{data?.ratingsNum ?? "—"}</span>{" "}
                    <span className="text-xs text-muted-foreground">ratings</span>
                </div>
            </div>

            <div className="flex flex-wrap gap-2">
                {data?.genres?.map((g, i) => (
                    <span
                        key={i}
                        className="rounded-full border border-accent/20 bg-accent/10 px-3 py-1 text-xs font-medium text-foreground/85">
                        {g}
                    </span>
                ))}
            </div>

            <div className="grid gap-3 rounded-xl border border-white/10 bg-white/[0.025] p-4 text-sm sm:grid-cols-2">
                <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Aired</p>
                    <p className="mt-1 leading-snug">{data?.aired || "Unknown"}</p>
                </div>
                <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Studio</p>
                    <p className="mt-1 leading-snug">{data?.studios || "Unknown"}</p>
                </div>
                <div className="sm:col-span-2">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Duration</p>
                    <p className="mt-1 leading-snug">{data?.duration || "Unknown"}</p>
                </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
                <h2 className="mb-2 text-lg font-semibold">Synopsis</h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                    {data?.description}
                </p>
            </div>

            {authData && (
                <button
                    disabled={isPending}
                    className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition ${
                        isBookmarked
                            ? "border-accent/40 bg-accent/10 text-accent hover:bg-accent/20"
                            : "border-accent bg-accent text-white hover:bg-accent/85"
                    } ${isPending ? "opacity-50 cursor-not-allowed" : ""}`}
                    onClick={() => handleOnBookmarkClickAsync()}>
                    {isBookmarked ? <BookmarkCheck className="size-4" /> : <BookmarkPlus className="size-4" />}
                    {isBookmarked ? "Remove Bookmark" : "Bookmark"}
                </button>
            )}
        </div>
    )
}
