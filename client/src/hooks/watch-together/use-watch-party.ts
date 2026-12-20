import {useCallback, useEffect, useRef, useState} from "react"
import {io, type Socket} from "socket.io-client"
import {API_URL} from "@/configs/axios.config"
import {getInviteCodeAsync} from "@/services/anime.service"
import {
    ACTIVE_ROOM_STORAGE_KEY,
    buildInviteLink,
    clearRoomParamFromUrl,
    isValidRoomCode,
    normalizeRoomCode,
    type ChatMessage,
    type CopiedState,
    type NowWatchingState,
    type PipCorner,
    type ReactionBurst,
    type ReactionEmoji,
    type RoomMember,
    type RoomStatePayload,
} from "@/components/watch-together/types"

const LEGACY_ROOM_STORAGE_KEY = "activeRoom"

function readSavedRoom(): string | null {
    try {
        const stored =
            localStorage.getItem(ACTIVE_ROOM_STORAGE_KEY) ??
            localStorage.getItem(LEGACY_ROOM_STORAGE_KEY)
        if (!stored) return null
        const normalized = normalizeRoomCode(stored)
        return isValidRoomCode(normalized) ? normalized : null
    } catch {
        return null
    }
}

function persistSavedRoom(code: string | null): void {
    try {
        if (code) {
            localStorage.setItem(ACTIVE_ROOM_STORAGE_KEY, code)
        } else {
            localStorage.removeItem(ACTIVE_ROOM_STORAGE_KEY)
            localStorage.removeItem(LEGACY_ROOM_STORAGE_KEY)
        }
    } catch {
        // Ignore storage errors
    }
}

export type WatchPartyUser = {
    id: string
    username: string
    email: string
    avatar?: string
}

export function useWatchParty({
    user,
    initialRoomCode,
}: {
    user: WatchPartyUser | null
    initialRoomCode?: string | null
}) {
    const [socket, setSocket] = useState<Socket | null>(null)
    const [currentSocketId, setCurrentSocketId] = useState<string | null>(null)
    const [activeRoom, setActiveRoom] = useState<string | null>(null)
    const [hostSocketId, setHostSocketId] = useState<string | null>(null)
    const [members, setMembers] = useState<RoomMember[]>([])
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [nowWatching, setNowWatching] = useState<NowWatchingState | null>(
        null,
    )
    const [reactions, setReactions] = useState<ReactionBurst[]>([])
    const [savedRoom, setSavedRoom] = useState<string | null>(() =>
        readSavedRoom(),
    )
    const [inviteCodeInput, setInviteCodeInput] = useState(() =>
        initialRoomCode ? normalizeRoomCode(initialRoomCode) : "",
    )
    const [minimized, setMinimized] = useState(false)
    const [pipCorner, setPipCorner] = useState<PipCorner>("bottom-right")
    const [followHost, setFollowHost] = useState(true)
    const [isCreating, setIsCreating] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [copiedState, setCopiedState] = useState<CopiedState>(null)

    const copyTimerRef = useRef<number | null>(null)
    const socketRef = useRef<Socket | null>(null)

    const setCopiedWithTimeout = useCallback((state: CopiedState) => {
        setCopiedState(state)
        if (copyTimerRef.current !== null) {
            window.clearTimeout(copyTimerRef.current)
        }
        if (state) {
            copyTimerRef.current = window.setTimeout(() => {
                setCopiedState(null)
                copyTimerRef.current = null
            }, 2000)
        }
    }, [])

    const ensureSocket = useCallback(() => {
        if (socketRef.current) return socketRef.current

        const instance = io(API_URL, {
            withCredentials: true,
            transports: ["websocket", "polling"],
        })

        instance.on("connect", () => {
            setCurrentSocketId(instance.id ?? null)
        })

        instance.on("room:state", (state: RoomStatePayload) => {
            setActiveRoom(state.roomCode)
            setHostSocketId(state.hostSocketId)
            setMembers(state.members)
            setMessages(state.messages)
            setNowWatching(state.nowWatching)
            setError(null)
        })

        instance.on(
            "room:member-joined",
            ({
                member,
                hostSocketId: nextHost,
                message,
            }: {
                member: RoomMember
                hostSocketId: string | null
                message: ChatMessage
            }) => {
                setHostSocketId(nextHost)
                setMembers((prev) =>
                    prev.some((m) => m.socketId === member.socketId)
                        ? prev
                        : [...prev, member],
                )
                setMessages((prev) => [...prev.slice(-49), message])
            },
        )

        instance.on(
            "room:member-left",
            ({
                socketId,
                hostSocketId: nextHost,
                message,
            }: {
                socketId: string
                hostSocketId: string | null
                message: ChatMessage
            }) => {
                setHostSocketId(nextHost)
                setMembers((prev) =>
                    prev.filter((m) => m.socketId !== socketId),
                )
                setMessages((prev) => [...prev.slice(-49), message])
            },
        )

        instance.on(
            "room:member-media-updated",
            ({
                socketId,
                micEnabled,
                cameraEnabled,
                screenSharing,
            }: {
                socketId: string
                micEnabled: boolean
                cameraEnabled: boolean
                screenSharing: boolean
            }) => {
                setMembers((prev) =>
                    prev.map((m) =>
                        m.socketId === socketId
                            ? {...m, micEnabled, cameraEnabled, screenSharing}
                            : m,
                    ),
                )
            },
        )

        instance.on("room:chat-message", (message: ChatMessage) => {
            setMessages((prev) => [...prev.slice(-49), message])
        })

        instance.on("room:watching-updated", (state: NowWatchingState) => {
            setNowWatching(state)
        })

        instance.on(
            "room:reaction-burst",
            (payload: {id: string; emoji: ReactionEmoji; username: string}) => {
                const burst: ReactionBurst = {
                    ...payload,
                    xOffset: 12 + Math.random() * 76,
                }
                setReactions((prev) => [...prev.slice(-15), burst])
                window.setTimeout(() => {
                    setReactions((prev) =>
                        prev.filter((item) => item.id !== burst.id),
                    )
                }, 2500)
            },
        )

        instance.on("room:error", (payload: {message?: string}) => {
            setError(payload?.message || "Room connection error.")
        })

        socketRef.current = instance
        setSocket(instance)
        return instance
    }, [])

    useEffect(() => {
        return () => {
            if (copyTimerRef.current !== null) {
                window.clearTimeout(copyTimerRef.current)
            }
            socketRef.current?.disconnect()
            socketRef.current = null
        }
    }, [])

    const enterRoom = useCallback(
        (rawCode: string) => {
            if (!user) {
                setError("Please sign in to join a watch party.")
                return false
            }
            const normalized = normalizeRoomCode(rawCode)
            if (!isValidRoomCode(normalized)) {
                setError("Enter a valid room code (4-16 letters or numbers).")
                return false
            }
            setError(null)
            const instance = ensureSocket()
            setActiveRoom(normalized)
            setSavedRoom(normalized)
            setMinimized(false)
            persistSavedRoom(normalized)
            clearRoomParamFromUrl()
            instance.emit("room:join", {
                roomCode: normalized,
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    avatar: user.avatar,
                },
            })
            return true
        },
        [ensureSocket, user],
    )

    const createRoom = useCallback(async () => {
        setError(null)
        setIsCreating(true)
        try {
            const code = await getInviteCodeAsync()
            if (!enterRoom(code)) {
                setError("Server returned an invalid room code. Try again.")
            }
        } catch {
            setError("Could not create a room right now. Please try again.")
        } finally {
            setIsCreating(false)
        }
    }, [enterRoom])

    const joinRoom = useCallback(
        (rawCode?: string) => enterRoom(rawCode ?? inviteCodeInput),
        [enterRoom, inviteCodeInput],
    )

    const rejoinSavedRoom = useCallback(() => {
        if (!savedRoom) return
        enterRoom(savedRoom)
    }, [enterRoom, savedRoom])

    const clearSavedRoom = useCallback(() => {
        setSavedRoom(null)
        persistSavedRoom(null)
    }, [])

    const leaveRoom = useCallback(() => {
        socketRef.current?.emit("room:leave")
        setActiveRoom(null)
        setHostSocketId(null)
        setMembers([])
        setMessages([])
        setNowWatching(null)
        setReactions([])
        setMinimized(false)
        setCopiedWithTimeout(null)
        setSavedRoom(null)
        persistSavedRoom(null)
        clearRoomParamFromUrl()
    }, [setCopiedWithTimeout])

    const sendMessage = useCallback((text: string) => {
        socketRef.current?.emit("room:chat", {text})
    }, [])

    const sendReaction = useCallback((emoji: ReactionEmoji) => {
        socketRef.current?.emit("room:reaction", {emoji})
    }, [])

    const emitMediaState = useCallback(
        (state: {
            micEnabled: boolean
            cameraEnabled: boolean
            screenSharing: boolean
        }) => {
            socketRef.current?.emit("room:media-state", state)
            setMembers((prev) =>
                prev.map((m) =>
                    m.socketId === socketRef.current?.id
                        ? {...m, ...state}
                        : m,
                ),
            )
        },
        [],
    )

    const syncWatching = useCallback(
        (payload: {
            animeId: string
            title: string
            episodeNumber: number | null
            episodeSrc: string
        }) => {
            if (!activeRoom || !socketRef.current) return
            socketRef.current.emit("room:sync-watching", payload)
        },
        [activeRoom],
    )

    const copyText = useCallback(
        async (text: string, type: Exclude<CopiedState, null>) => {
            try {
                await navigator.clipboard.writeText(text)
                setCopiedWithTimeout(type)
            } catch {
                setError("Could not access clipboard. Copy the code manually.")
            }
        },
        [setCopiedWithTimeout],
    )

    const copyCode = useCallback(async () => {
        if (!activeRoom) return
        await copyText(activeRoom, "code")
    }, [activeRoom, copyText])

    const copyInviteLink = useCallback(async () => {
        if (!activeRoom) return
        await copyText(buildInviteLink(activeRoom), "link")
    }, [activeRoom, copyText])

    const toggleCorner = useCallback(() => {
        setPipCorner((prev) =>
            prev === "bottom-right" ? "bottom-left" : "bottom-right",
        )
    }, [])

    return {
        socket,
        currentSocketId,
        activeRoom,
        hostSocketId,
        members,
        messages,
        nowWatching,
        reactions,
        savedRoom,
        inviteCodeInput,
        setInviteCodeInput: (val: string) => {
            setError(null)
            setInviteCodeInput(normalizeRoomCode(val).slice(0, 16))
        },
        minimized,
        setMinimized,
        pipCorner,
        toggleCorner,
        followHost,
        setFollowHost,
        isCreating,
        error,
        clearError: () => setError(null),
        copiedState,
        createRoom,
        joinRoom,
        rejoinSavedRoom,
        clearSavedRoom,
        leaveRoom,
        sendMessage,
        sendReaction,
        emitMediaState,
        syncWatching,
        copyCode,
        copyInviteLink,
    }
}
