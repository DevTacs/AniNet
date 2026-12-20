import {useCallback, useEffect, useRef, useState} from "react"
import {getInviteCodeAsync} from "@/services/anime.service"
import {
    ACTIVE_ROOM_STORAGE_KEY,
    buildInviteLink,
    clearRoomParamFromUrl,
    isValidRoomCode,
    normalizeRoomCode,
    type CopiedState,
    type PipCorner,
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
        // Ignore storage errors (e.g., private browsing restrictions)
    }
}

type UseWatchTogetherOptions = {
    initialRoomCode?: string | null
    onClose: () => void
    onRoomChange?: (roomCode: string | null) => void
}

export function useWatchTogether({
    initialRoomCode,
    onClose,
    onRoomChange,
}: UseWatchTogetherOptions) {
    const [activeRoom, setActiveRoom] = useState<string | null>(null)
    const [savedRoom, setSavedRoom] = useState<string | null>(() =>
        readSavedRoom(),
    )
    const [inviteCodeInput, setInviteCodeInput] = useState(() =>
        initialRoomCode ? normalizeRoomCode(initialRoomCode) : "",
    )
    const [minimized, setMinimized] = useState(false)
    const [pipCorner, setPipCorner] = useState<PipCorner>("bottom-right")
    const [isCreating, setIsCreating] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [copiedState, setCopiedState] = useState<CopiedState>(null)
    const copyTimerRef = useRef<number | null>(null)

    useEffect(() => {
        onRoomChange?.(activeRoom)
    }, [activeRoom, onRoomChange])

    useEffect(() => {
        return () => {
            if (copyTimerRef.current !== null) {
                window.clearTimeout(copyTimerRef.current)
            }
        }
    }, [])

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

    const enterRoom = useCallback((rawCode: string) => {
        const normalized = normalizeRoomCode(rawCode)
        if (!isValidRoomCode(normalized)) {
            setError("Enter a valid room code (4-16 letters or numbers).")
            return false
        }
        setError(null)
        setActiveRoom(normalized)
        setSavedRoom(normalized)
        setMinimized(false)
        persistSavedRoom(normalized)
        clearRoomParamFromUrl()
        return true
    }, [])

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
        (rawCode?: string) => {
            return enterRoom(rawCode ?? inviteCodeInput)
        },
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
        setActiveRoom(null)
        setMinimized(false)
        setCopiedWithTimeout(null)
        setSavedRoom(null)
        persistSavedRoom(null)
        clearRoomParamFromUrl()
        onClose()
    }, [onClose, setCopiedWithTimeout])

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
        activeRoom,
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
        isCreating,
        error,
        clearError: () => setError(null),
        copiedState,
        createRoom,
        joinRoom,
        rejoinSavedRoom,
        clearSavedRoom,
        leaveRoom,
        copyCode,
        copyInviteLink,
    }
}
