export const ACTIVE_ROOM_STORAGE_KEY = "aninet:activeRoom"
export const ROOM_QUERY_PARAM = "room"

const ROOM_CODE_REGEX = /^[A-Z0-9]{4,16}$/

export const REACTION_EMOJIS = ["❤️", "🔥", "😂", "😮", "👏", "😭"] as const
export type ReactionEmoji = (typeof REACTION_EMOJIS)[number]

export type CopiedState = "code" | "link" | null
export type PipCorner = "bottom-right" | "bottom-left"
export type SidebarTab = "chat" | "people"

export type RoomMember = {
    socketId: string
    userId: string
    username: string
    email: string
    avatar?: string
    micEnabled: boolean
    cameraEnabled: boolean
    screenSharing: boolean
}

export type NowWatchingState = {
    animeId: string
    title: string
    episodeNumber: number | null
    episodeSrc: string
    updatedBy: string
    updatedBySocketId?: string
    updatedAt: number
}

export type ChatMessage = {
    id: string
    socketId: string
    username: string
    avatar?: string
    text: string
    timestamp: number
    system?: boolean
}

export type ReactionBurst = {
    id: string
    emoji: ReactionEmoji
    username: string
    xOffset: number
}

export type RoomStatePayload = {
    roomCode: string
    hostSocketId: string | null
    members: RoomMember[]
    nowWatching: NowWatchingState | null
    messages: ChatMessage[]
}

export type VideoCallProps = {
    username: string
    email: string
    userId: string
    avatar?: string
    onClose: () => void
}

export function normalizeRoomCode(raw: string): string {
    return raw.toUpperCase().replace(/[^A-Z0-9]/g, "")
}

export function isValidRoomCode(code: string): boolean {
    return ROOM_CODE_REGEX.test(code)
}

export function buildInviteLink(code: string): string {
    const url = new URL(window.location.href)
    url.searchParams.set(ROOM_QUERY_PARAM, normalizeRoomCode(code))
    return url.toString()
}

export function readRoomParamFromUrl(): string | null {
    if (typeof window === "undefined") return null
    const params = new URLSearchParams(window.location.search)
    const raw = params.get(ROOM_QUERY_PARAM)
    if (!raw) return null
    const normalized = normalizeRoomCode(raw)
    return isValidRoomCode(normalized) ? normalized : null
}

export function clearRoomParamFromUrl(): void {
    if (typeof window === "undefined") return
    const url = new URL(window.location.href)
    if (!url.searchParams.has(ROOM_QUERY_PARAM)) return
    url.searchParams.delete(ROOM_QUERY_PARAM)
    window.history.replaceState({}, "", url.toString())
}
