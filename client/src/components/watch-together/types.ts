export const ACTIVE_ROOM_STORAGE_KEY = "aninet:activeRoom"
export const ROOM_QUERY_PARAM = "room"

const ROOM_CODE_REGEX = /^[A-Z0-9]{4,16}$/

export type CopiedState = "code" | "link" | null
export type PipCorner = "bottom-right" | "bottom-left"

export type VideoCallProps = {
    username: string
    email: string
    initialRoomCode?: string | null
    onClose: () => void
    onRoomChange?: (roomCode: string | null) => void
}

export function normalizeRoomCode(raw: string): string {
    return raw.toUpperCase().replace(/[^A-Z0-9]/g, "")
}

export function isValidRoomCode(code: string): boolean {
    return ROOM_CODE_REGEX.test(code)
}

export function buildRoomName(code: string): string {
    return `aninet-${normalizeRoomCode(code)}`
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
