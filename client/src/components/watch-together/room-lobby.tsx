import React from "react"
import {Button} from "@/components/ui/button"
import {Input} from "@/components/ui/input"
import {
    History,
    Loader2,
    Plus,
    Trash2,
    Users,
    X,
} from "lucide-react"

type RoomLobbyProps = {
    savedRoom: string | null
    inviteCodeInput: string
    onInviteCodeChange: (value: string) => void
    isCreating: boolean
    error: string | null
    onCreateRoom: () => void
    onJoinRoom: () => void
    onRejoinSavedRoom: () => void
    onClearSavedRoom: () => void
    onClose: () => void
}

export default function RoomLobby({
    savedRoom,
    inviteCodeInput,
    onInviteCodeChange,
    isCreating,
    error,
    onCreateRoom,
    onJoinRoom,
    onRejoinSavedRoom,
    onClearSavedRoom,
    onClose,
}: RoomLobbyProps) {
    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        onJoinRoom()
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Watch Together lobby">
            <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#0f1629] p-6 shadow-2xl text-foreground">
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close Watch Together"
                    className="absolute top-4 right-4 rounded-lg p-1.5 text-gray-400 hover:bg-white/10 hover:text-foreground transition cursor-pointer">
                    <X className="size-5" />
                </button>

                <div className="flex items-center gap-3 mb-5">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-accent/15 text-accent">
                        <Users className="size-5" />
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold leading-tight">
                            Watch Together
                        </h2>
                        <p className="text-xs text-gray-400">
                            Create a private room or join with an invite code.
                        </p>
                    </div>
                </div>

                {savedRoom && (
                    <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <History className="size-4 shrink-0 text-emerald-400" />
                            <div className="min-w-0">
                                <p className="text-xs text-gray-400">
                                    Previous room
                                </p>
                                <p className="font-mono text-sm font-semibold tracking-wider truncate">
                                    {savedRoom}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                            <Button
                                type="button"
                                size="sm"
                                onClick={onRejoinSavedRoom}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer">
                                Rejoin
                            </Button>
                            <Button
                                type="button"
                                size="icon-sm"
                                variant="ghost"
                                onClick={onClearSavedRoom}
                                aria-label="Dismiss saved room"
                                className="text-gray-400 hover:bg-white/10 hover:text-foreground cursor-pointer">
                                <Trash2 className="size-3.5" />
                            </Button>
                        </div>
                    </div>
                )}

                <Button
                    type="button"
                    size="lg"
                    disabled={isCreating}
                    onClick={onCreateRoom}
                    className="w-full bg-accent hover:bg-accent/85 text-white cursor-pointer">
                    {isCreating ? (
                        <>
                            <Loader2 className="size-4 animate-spin" />
                            Creating room...
                        </>
                    ) : (
                        <>
                            <Plus className="size-4" />
                            Create New Room
                        </>
                    )}
                </Button>

                <div className="my-5 flex items-center gap-3 text-xs text-gray-500">
                    <span className="h-px flex-1 bg-white/10" />
                    <span>OR JOIN WITH CODE</span>
                    <span className="h-px flex-1 bg-white/10" />
                </div>

                <form onSubmit={handleSubmit} className="space-y-3">
                    <div className="flex gap-2">
                        <Input
                            value={inviteCodeInput}
                            onChange={(e) => onInviteCodeChange(e.target.value)}
                            placeholder="e.g. A1B2C3D4"
                            aria-label="Room invite code"
                            className="h-9 border-white/10 bg-white/5 font-mono uppercase tracking-widest text-foreground placeholder:normal-case placeholder:tracking-normal placeholder:text-gray-500"
                            autoComplete="off"
                            spellCheck={false}
                        />
                        <Button
                            type="submit"
                            size="lg"
                            variant="outline"
                            disabled={!inviteCodeInput.trim() || isCreating}
                            className="border-white/15 bg-white/5 hover:bg-white/10 text-foreground px-5 cursor-pointer">
                            Join
                        </Button>
                    </div>

                    {error && (
                        <p className="text-xs text-red-400" role="alert">
                            {error}
                        </p>
                    )}
                </form>

                <p className="mt-5 text-[11px] leading-relaxed text-gray-500">
                    Tip: Minimize the call once you join to keep chatting and
                    watching episodes side by side.
                </p>
            </div>
        </div>
    )
}
