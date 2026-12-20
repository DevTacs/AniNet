import {
    REACTION_EMOJIS,
    type ReactionEmoji,
} from "@/components/watch-together/types"
import {
    MessageSquare,
    Mic,
    MicOff,
    MonitorUp,
    PhoneOff,
    Smile,
    Users,
    Video,
    VideoOff,
} from "lucide-react"
import {useState} from "react"

type MediaControlsProps = {
    micEnabled: boolean
    cameraEnabled: boolean
    screenSharing: boolean
    compact?: boolean
    sidebarOpen: boolean
    activeTab: "chat" | "people"
    unreadCount: number
    memberCount: number
    onToggleMic: () => void
    onToggleCamera: () => void
    onToggleScreenShare: () => void
    onSendReaction: (emoji: ReactionEmoji) => void
    onToggleSidebar: (tab: "chat" | "people") => void
    onLeave: () => void
}

export default function MediaControls({
    micEnabled,
    cameraEnabled,
    screenSharing,
    compact = false,
    sidebarOpen,
    activeTab,
    unreadCount,
    memberCount,
    onToggleMic,
    onToggleCamera,
    onToggleScreenShare,
    onSendReaction,
    onToggleSidebar,
    onLeave,
}: MediaControlsProps) {
    const [showPicker, setShowPicker] = useState(false)

    return (
        <div className="relative flex items-center justify-between gap-2 border-t border-white/10 bg-[#0f1629] px-3 py-2 shrink-0">
            <div className="flex items-center gap-1.5">
                <button
                    type="button"
                    onClick={onToggleMic}
                    title={micEnabled ? "Mute microphone" : "Unmute microphone"}
                    aria-label={
                        micEnabled ? "Mute microphone" : "Unmute microphone"
                    }
                    className={`rounded-lg p-2 transition cursor-pointer ${
                        micEnabled
                            ? "bg-white/10 text-white hover:bg-white/20"
                            : "bg-red-500/20 text-red-400 hover:bg-red-500/30"
                    }`}>
                    {micEnabled ? (
                        <Mic className="size-4" />
                    ) : (
                        <MicOff className="size-4" />
                    )}
                </button>

                <button
                    type="button"
                    onClick={onToggleCamera}
                    title={cameraEnabled ? "Turn off camera" : "Turn on camera"}
                    aria-label={
                        cameraEnabled ? "Turn off camera" : "Turn on camera"
                    }
                    className={`rounded-lg p-2 transition cursor-pointer ${
                        cameraEnabled
                            ? "bg-white/10 text-white hover:bg-white/20"
                            : "bg-red-500/20 text-red-400 hover:bg-red-500/30"
                    }`}>
                    {cameraEnabled ? (
                        <Video className="size-4" />
                    ) : (
                        <VideoOff className="size-4" />
                    )}
                </button>

                {!compact && (
                    <button
                        type="button"
                        onClick={onToggleScreenShare}
                        title={
                            screenSharing ? "Stop sharing screen" : "Share screen"
                        }
                        aria-label={
                            screenSharing ? "Stop sharing screen" : "Share screen"
                        }
                        className={`rounded-lg p-2 transition cursor-pointer ${
                            screenSharing
                                ? "bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30"
                                : "bg-white/10 text-gray-200 hover:bg-white/20"
                        }`}>
                        <MonitorUp className="size-4" />
                    </button>
                )}

                <div className="relative">
                    <button
                        type="button"
                        onClick={() => setShowPicker((prev) => !prev)}
                        title="Send reaction"
                        aria-label="Send reaction"
                        className="rounded-lg bg-white/10 p-2 text-gray-200 hover:bg-white/20 transition cursor-pointer">
                        <Smile className="size-4" />
                    </button>

                    {showPicker && (
                        <div className="absolute bottom-11 left-0 z-40 flex items-center gap-1 rounded-xl border border-white/15 bg-[#11192e] p-1.5 shadow-xl">
                            {REACTION_EMOJIS.map((emoji) => (
                                <button
                                    key={emoji}
                                    type="button"
                                    onClick={() => {
                                        onSendReaction(emoji)
                                        setShowPicker(false)
                                    }}
                                    className="rounded-lg p-1.5 text-lg hover:bg-white/10 transition cursor-pointer">
                                    {emoji}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="flex items-center gap-1.5">
                {!compact && (
                    <>
                        <button
                            type="button"
                            onClick={() => onToggleSidebar("chat")}
                            aria-label="Toggle chat panel"
                            className={`relative rounded-lg px-2.5 py-2 text-xs font-medium inline-flex items-center gap-1.5 transition cursor-pointer ${
                                sidebarOpen && activeTab === "chat"
                                    ? "bg-accent/20 text-accent"
                                    : "bg-white/10 text-gray-200 hover:bg-white/20"
                            }`}>
                            <MessageSquare className="size-4" />
                            <span className="hidden sm:inline">Chat</span>
                            {unreadCount > 0 && (
                                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">
                                    {unreadCount > 9 ? "9+" : unreadCount}
                                </span>
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={() => onToggleSidebar("people")}
                            aria-label="Toggle participants panel"
                            className={`rounded-lg px-2.5 py-2 text-xs font-medium inline-flex items-center gap-1.5 transition cursor-pointer ${
                                sidebarOpen && activeTab === "people"
                                    ? "bg-accent/20 text-accent"
                                    : "bg-white/10 text-gray-200 hover:bg-white/20"
                            }`}>
                            <Users className="size-4" />
                            <span>{memberCount}</span>
                        </button>
                    </>
                )}

                <button
                    type="button"
                    onClick={onLeave}
                    title="Leave room"
                    aria-label="Leave room"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-xs font-medium text-white hover:bg-accent/85 transition cursor-pointer">
                    <PhoneOff className="size-4" />
                    {!compact && <span className="hidden sm:inline">Leave</span>}
                </button>
            </div>
        </div>
    )
}
