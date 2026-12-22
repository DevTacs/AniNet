import type {
    ChatMessage,
    NowWatchingState,
    RoomMember,
    SidebarTab,
} from "@/components/watch-together/types"
import {Button} from "@/components/ui/button"
import {Input} from "@/components/ui/input"
import {getAnimeByIdAsync} from "@/services/anime.service"
import {useQuery} from "@tanstack/react-query"
import {
    Crown,
    Mic,
    MicOff,
    MonitorUp,
    Play,
    Send,
    Video,
    VideoOff,
} from "lucide-react"
import React, {useEffect, useRef, useState} from "react"

type PartySidebarProps = {
    activeTab: SidebarTab
    onTabChange: (tab: SidebarTab) => void
    members: RoomMember[]
    hostSocketId: string | null
    currentSocketId: string | null
    messages: ChatMessage[]
    nowWatching: NowWatchingState | null
    onSendMessage: (text: string) => void
    onJumpToWatching: () => void
}

function formatTime(timestamp: number): string {
    return new Date(timestamp).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
    })
}

export default function PartySidebar({
    activeTab,
    onTabChange,
    members,
    hostSocketId,
    currentSocketId,
    messages,
    nowWatching,
    onSendMessage,
    onJumpToWatching,
}: PartySidebarProps) {
    const [draft, setDraft] = useState("")
    const endRef = useRef<HTMLDivElement | null>(null)
    const {data: animeInfo} = useQuery({
        queryKey: ["anime", "watch-progress", nowWatching?.animeId],
        queryFn: () => getAnimeByIdAsync(Number(nowWatching?.animeId)),
        enabled: Boolean(nowWatching?.animeId),
        staleTime: 5 * 60 * 1000,
        retry: false,
    })
    const episodeProgress =
        nowWatching?.episodeNumber && animeInfo?.epCount
            ? Math.min(100, (nowWatching.episodeNumber / animeInfo.epCount) * 100)
            : null

    useEffect(() => {
        if (activeTab === "chat") {
            endRef.current?.scrollIntoView({behavior: "smooth"})
        }
    }, [messages, activeTab])

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const trimmed = draft.trim()
        if (!trimmed) return
        onSendMessage(trimmed)
        setDraft("")
    }

    return (
        <aside className="flex w-full md:w-80 shrink-0 flex-col border-t md:border-t-0 md:border-l border-white/10 bg-[#0d1323] min-h-0">
            <div className="flex border-b border-white/10 shrink-0">
                <button
                    type="button"
                    onClick={() => onTabChange("chat")}
                    className={`flex-1 py-2.5 text-xs font-semibold uppercase tracking-wider transition cursor-pointer ${
                        activeTab === "chat"
                            ? "border-b-2 border-accent text-white"
                            : "text-gray-400 hover:text-gray-200"
                    }`}>
                    Chat
                </button>
                <button
                    type="button"
                    onClick={() => onTabChange("people")}
                    className={`flex-1 py-2.5 text-xs font-semibold uppercase tracking-wider transition cursor-pointer ${
                        activeTab === "people"
                            ? "border-b-2 border-accent text-white"
                            : "text-gray-400 hover:text-gray-200"
                    }`}>
                    People ({members.length})
                </button>
            </div>

            {nowWatching && (
                <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-accent/10 px-3 py-2 shrink-0">
                    <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-accent">
                            Now Watching
                        </p>
                        <p className="truncate text-xs font-medium text-white">
                            {nowWatching.title}
                            {nowWatching.episodeNumber !== null
                                ? ` • Ep ${nowWatching.episodeNumber}`
                                : ""}
                        </p>
                        {episodeProgress !== null && nowWatching && (
                            <div className="mt-1.5 space-y-1">
                                <div className="flex justify-between text-[10px] text-gray-400">
                                    <span>Episode progress</span>
                                    <span>{nowWatching.episodeNumber}/{animeInfo?.epCount}</span>
                                </div>
                                <div
                                    role="progressbar"
                                    aria-label={`${nowWatching.title} episode progress`}
                                    aria-valuemin={0}
                                    aria-valuemax={animeInfo?.epCount}
                                    aria-valuenow={nowWatching.episodeNumber ?? 0}
                                    className="h-1.5 overflow-hidden rounded-full bg-white/10">
                                    <div
                                        className="h-full rounded-full bg-accent transition-[width]"
                                        style={{width: `${episodeProgress}%`}}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                    <Button
                        type="button"
                        size="xs"
                        onClick={onJumpToWatching}
                        className="bg-accent hover:bg-accent/85 text-white shrink-0 cursor-pointer">
                        <Play className="size-3" />
                        Watch
                    </Button>
                </div>
            )}

            {activeTab === "chat" ? (
                <>
                    <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3 min-h-0">
                        {messages.length === 0 && (
                            <p className="text-center text-xs text-gray-500 py-8">
                                No messages yet. Say hi to your watch party!
                            </p>
                        )}

                        {messages.map((msg) => {
                            if (msg.system) {
                                return (
                                    <p
                                        key={msg.id}
                                        className="text-center text-[11px] text-gray-400 italic">
                                        {msg.text}
                                    </p>
                                )
                            }

                            const isSelf = msg.socketId === currentSocketId

                            return (
                                <div
                                    key={msg.id}
                                    className={`flex gap-2 ${
                                        isSelf ? "justify-end" : "justify-start"
                                    }`}>
                                    {!isSelf && (
                                        <img
                                            src={
                                                msg.avatar ||
                                                "https://github.com/shadcn.png"
                                            }
                                            alt={msg.username}
                                            referrerPolicy="no-referrer"
                                            className="mt-0.5 size-6 shrink-0 rounded-full object-cover border border-white/10"
                                        />
                                    )}
                                    <div
                                        className={`max-w-[80%] rounded-xl px-3 py-1.5 text-xs ${
                                            isSelf
                                                ? "bg-accent text-white"
                                                : "bg-white/10 text-foreground"
                                        }`}>
                                        <div className="flex items-center gap-1.5 mb-0.5">
                                            <span className="font-semibold text-[11px] opacity-90">
                                                {isSelf ? "You" : msg.username}
                                            </span>
                                            <span className="text-[10px] opacity-60">
                                                {formatTime(msg.timestamp)}
                                            </span>
                                        </div>
                                        <p className="break-words leading-relaxed">
                                            {msg.text}
                                        </p>
                                    </div>
                                </div>
                            )
                        })}
                        <div ref={endRef} />
                    </div>

                    <form
                        onSubmit={handleSubmit}
                        className="flex items-center gap-2 border-t border-white/10 p-2.5 shrink-0">
                        <Input
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            maxLength={500}
                            placeholder="Message the party..."
                            className="h-8 border-white/10 bg-white/5 text-xs text-foreground placeholder:text-gray-500"
                        />
                        <Button
                            type="submit"
                            size="icon"
                            disabled={!draft.trim()}
                            aria-label="Send message"
                            className="bg-accent hover:bg-accent/85 text-white shrink-0 cursor-pointer">
                            <Send className="size-3.5" />
                        </Button>
                    </form>
                </>
            ) : (
                <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2 min-h-0">
                    {members.map((member) => {
                        const isHost = member.socketId === hostSocketId
                        const isSelf = member.socketId === currentSocketId

                        return (
                            <div
                                key={member.socketId}
                                className="flex items-center justify-between gap-2 rounded-xl border border-white/5 bg-white/5 px-3 py-2">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <img
                                        src={
                                            member.avatar ||
                                            "https://github.com/shadcn.png"
                                        }
                                        alt={member.username}
                                        referrerPolicy="no-referrer"
                                        className="size-8 shrink-0 rounded-full object-cover border border-white/10"
                                    />
                                    <div className="min-w-0">
                                        <p className="flex items-center gap-1.5 text-xs font-medium text-white truncate">
                                            <span className="truncate">
                                                {member.username}
                                                {isSelf ? " (You)" : ""}
                                            </span>
                                            {isHost && (
                                                <Crown
                                                    className="size-3 shrink-0 text-amber-400"
                                                    aria-label="Room host"
                                                />
                                            )}
                                        </p>
                                        <p className="text-[10px] text-gray-400 truncate">
                                            {member.screenSharing
                                                ? "Sharing screen"
                                                : isHost
                                                  ? "Host"
                                                  : "Viewer"}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-1.5 text-gray-400 shrink-0">
                                    {member.screenSharing && (
                                        <MonitorUp className="size-3.5 text-emerald-400" />
                                    )}
                                    {member.micEnabled ? (
                                        <Mic className="size-3.5 text-emerald-400" />
                                    ) : (
                                        <MicOff className="size-3.5 text-red-400" />
                                    )}
                                    {member.cameraEnabled ? (
                                        <Video className="size-3.5 text-emerald-400" />
                                    ) : (
                                        <VideoOff className="size-3.5 text-gray-500" />
                                    )}
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </aside>
    )
}
