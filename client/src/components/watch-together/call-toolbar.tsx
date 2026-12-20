import {
    ArrowLeftToLine,
    ArrowRightToLine,
    Check,
    Copy,
    Link2,
    Maximize2,
    Minimize2,
    PhoneOff,
    Radio,
    Users,
} from "lucide-react"
import type {
    CopiedState,
    PipCorner,
} from "@/components/watch-together/types"

type CallToolbarProps = {
    roomCode: string
    memberCount: number
    minimized: boolean
    pipCorner: PipCorner
    followHost: boolean
    copiedState: CopiedState
    onCopyCode: () => void
    onCopyInviteLink: () => void
    onToggleFollowHost: () => void
    onToggleMinimize: () => void
    onToggleCorner: () => void
    onLeave: () => void
}

export default function CallToolbar({
    roomCode,
    memberCount,
    minimized,
    pipCorner,
    followHost,
    copiedState,
    onCopyCode,
    onCopyInviteLink,
    onToggleFollowHost,
    onToggleMinimize,
    onToggleCorner,
    onLeave,
}: CallToolbarProps) {
    return (
        <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#0f1629] px-3 py-2 text-foreground shrink-0">
            <div className="flex items-center gap-2 min-w-0">
                <span className="relative flex size-2 shrink-0">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                </span>

                <span className="rounded-md bg-white/10 px-2 py-0.5 font-mono text-xs font-semibold tracking-wider truncate">
                    {roomCode}
                </span>

                {!minimized && (
                    <span className="hidden sm:inline-flex items-center gap-1 rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-gray-300">
                        <Users className="size-3" />
                        {memberCount}
                    </span>
                )}
            </div>

            <div className="flex items-center gap-1 shrink-0">
                {!minimized && (
                    <button
                        type="button"
                        onClick={onToggleFollowHost}
                        title={
                            followHost
                                ? "Auto-sync episodes enabled"
                                : "Auto-sync episodes paused"
                        }
                        aria-label="Toggle episode auto-sync"
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition cursor-pointer ${
                            followHost
                                ? "bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25"
                                : "text-gray-400 hover:bg-white/10 hover:text-white"
                        }`}>
                        <Radio className="size-3.5" />
                        <span className="hidden sm:inline">
                            {followHost ? "Synced" : "Sync off"}
                        </span>
                    </button>
                )}

                <button
                    type="button"
                    onClick={onCopyCode}
                    title="Copy room code"
                    aria-label="Copy room code"
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-gray-300 hover:bg-white/10 hover:text-white transition cursor-pointer">
                    {copiedState === "code" ? (
                        <>
                            <Check className="size-3.5 text-emerald-400" />
                            {!minimized && (
                                <span className="hidden sm:inline text-emerald-400">
                                    Copied
                                </span>
                            )}
                        </>
                    ) : (
                        <>
                            <Copy className="size-3.5" />
                            {!minimized && (
                                <span className="hidden sm:inline">Code</span>
                            )}
                        </>
                    )}
                </button>

                <button
                    type="button"
                    onClick={onCopyInviteLink}
                    title="Copy invite link"
                    aria-label="Copy invite link"
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-gray-300 hover:bg-white/10 hover:text-white transition cursor-pointer">
                    {copiedState === "link" ? (
                        <>
                            <Check className="size-3.5 text-emerald-400" />
                            {!minimized && (
                                <span className="hidden sm:inline text-emerald-400">
                                    Link copied
                                </span>
                            )}
                        </>
                    ) : (
                        <>
                            <Link2 className="size-3.5" />
                            {!minimized && (
                                <span className="hidden sm:inline">Invite</span>
                            )}
                        </>
                    )}
                </button>

                {minimized && (
                    <button
                        type="button"
                        onClick={onToggleCorner}
                        title={
                            pipCorner === "bottom-right"
                                ? "Move to bottom left"
                                : "Move to bottom right"
                        }
                        aria-label={
                            pipCorner === "bottom-right"
                                ? "Move call window to bottom left"
                                : "Move call window to bottom right"
                        }
                        className="rounded-md p-1.5 text-gray-300 hover:bg-white/10 hover:text-white transition cursor-pointer">
                        {pipCorner === "bottom-right" ? (
                            <ArrowLeftToLine className="size-3.5" />
                        ) : (
                            <ArrowRightToLine className="size-3.5" />
                        )}
                    </button>
                )}

                <button
                    type="button"
                    onClick={onToggleMinimize}
                    title={minimized ? "Expand call" : "Minimize call"}
                    aria-label={minimized ? "Expand call" : "Minimize call"}
                    className="rounded-md p-1.5 text-gray-300 hover:bg-white/10 hover:text-white transition cursor-pointer">
                    {minimized ? (
                        <Maximize2 className="size-3.5" />
                    ) : (
                        <Minimize2 className="size-3.5" />
                    )}
                </button>

                {!minimized && (
                    <button
                        type="button"
                        onClick={onLeave}
                        title="Leave room"
                        aria-label="Leave room"
                        className="ml-0.5 inline-flex items-center gap-1 rounded-md bg-accent/90 px-2 py-1 text-xs font-medium text-white hover:bg-accent transition cursor-pointer">
                        <PhoneOff className="size-3.5" />
                        <span className="hidden sm:inline">Leave</span>
                    </button>
                )}
            </div>
        </div>
    )
}
