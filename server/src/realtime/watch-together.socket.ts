import type {Server as HttpServer} from "node:http"
import crypto from "node:crypto"
import {Server, type Socket} from "socket.io"

const ROOM_CODE_REGEX = /^[A-Z0-9]{4,16}$/
const MAX_CHAT_HISTORY = 50
const MAX_CHAT_LENGTH = 500
const ALLOWED_REACTIONS = new Set(["❤️", "🔥", "😂", "😮", "👏", "😭"])

type RoomMember = {
    socketId: string
    userId: string
    username: string
    email: string
    avatar?: string
    micEnabled: boolean
    cameraEnabled: boolean
    screenSharing: boolean
}

type NowWatchingState = {
    animeId: string
    title: string
    episodeNumber: number | null
    episodeSrc: string
    updatedBy: string
    updatedBySocketId: string
    updatedAt: number
}

type ChatMessage = {
    id: string
    socketId: string
    username: string
    avatar?: string
    text: string
    timestamp: number
    system?: boolean
}

type WatchRoom = {
    roomCode: string
    hostSocketId: string | null
    members: Map<string, RoomMember>
    nowWatching: NowWatchingState | null
    messages: ChatMessage[]
}

const rooms = new Map<string, WatchRoom>()

function normalizeRoomCode(raw: unknown): string {
    if (typeof raw !== "string") return ""
    return raw.toUpperCase().replace(/[^A-Z0-9]/g, "")
}

function appendMessage(room: WatchRoom, message: ChatMessage): void {
    room.messages.push(message)
    if (room.messages.length > MAX_CHAT_HISTORY) {
        room.messages.splice(0, room.messages.length - MAX_CHAT_HISTORY)
    }
}

function serializeRoom(room: WatchRoom) {
    return {
        roomCode: room.roomCode,
        hostSocketId: room.hostSocketId,
        members: Array.from(room.members.values()),
        nowWatching: room.nowWatching,
        messages: room.messages,
    }
}

function getMemberRoomCode(socket: Socket): string | null {
    const code = socket.data.roomCode
    return typeof code === "string" && rooms.has(code) ? code : null
}

function leaveCurrentRoom(io: Server, socket: Socket): void {
    const roomCode = getMemberRoomCode(socket)
    if (!roomCode) return

    const room = rooms.get(roomCode)
    if (!room) {
        socket.data.roomCode = null
        return
    }

    const member = room.members.get(socket.id)
    room.members.delete(socket.id)
    socket.leave(roomCode)
    socket.data.roomCode = null

    if (room.members.size === 0) {
        rooms.delete(roomCode)
        return
    }

    if (room.hostSocketId === socket.id) {
        const nextMember = room.members.values().next().value
        room.hostSocketId = nextMember?.socketId ?? null
    }

    const systemMessage: ChatMessage = {
        id: crypto.randomUUID(),
        socketId: "system",
        username: "System",
        text: `${member?.username ?? "Someone"} left the party`,
        timestamp: Date.now(),
        system: true,
    }
    appendMessage(room, systemMessage)

    io.to(roomCode).emit("room:member-left", {
        socketId: socket.id,
        hostSocketId: room.hostSocketId,
        message: systemMessage,
    })
}

export function attachWatchTogetherSocket(httpServer: HttpServer): Server {
    const clientOrigin = process.env.CLIENT_URL?.trim().replace(/\/+$/, "")
    const io = new Server(httpServer, {
        cors: {
            origin: clientOrigin || true,
            credentials: true,
        },
    })

    io.on("connection", (socket) => {
        socket.on(
            "room:join",
            (payload: {
                roomCode?: unknown
                user?: {
                    id?: unknown
                    username?: unknown
                    email?: unknown
                    avatar?: unknown
                }
            }) => {
                const roomCode = normalizeRoomCode(payload?.roomCode)
                if (!ROOM_CODE_REGEX.test(roomCode)) {
                    socket.emit("room:error", {
                        message: "Invalid room code (4-16 letters or numbers).",
                    })
                    return
                }

                const username =
                    typeof payload?.user?.username === "string" &&
                    payload.user.username.trim()
                        ? payload.user.username.trim().slice(0, 60)
                        : "Guest"

                leaveCurrentRoom(io, socket)

                let room = rooms.get(roomCode)
                if (!room) {
                    room = {
                        roomCode,
                        hostSocketId: socket.id,
                        members: new Map(),
                        nowWatching: null,
                        messages: [],
                    }
                    rooms.set(roomCode, room)
                }

                const member: RoomMember = {
                    socketId: socket.id,
                    userId:
                        typeof payload?.user?.id === "string"
                            ? payload.user.id
                            : socket.id,
                    username,
                    email:
                        typeof payload?.user?.email === "string"
                            ? payload.user.email
                            : "",
                    avatar:
                        typeof payload?.user?.avatar === "string"
                            ? payload.user.avatar
                            : undefined,
                    micEnabled: false,
                    cameraEnabled: false,
                    screenSharing: false,
                }

                room.members.set(socket.id, member)
                socket.data.roomCode = roomCode
                socket.join(roomCode)

                const systemMessage: ChatMessage = {
                    id: crypto.randomUUID(),
                    socketId: "system",
                    username: "System",
                    text: `${username} joined the party`,
                    timestamp: Date.now(),
                    system: true,
                }
                appendMessage(room, systemMessage)

                socket.emit("room:state", serializeRoom(room))
                socket.to(roomCode).emit("room:member-joined", {
                    member,
                    hostSocketId: room.hostSocketId,
                    message: systemMessage,
                })
            },
        )

        socket.on("room:leave", () => {
            leaveCurrentRoom(io, socket)
        })

        socket.on("room:chat", (payload: {text?: unknown}) => {
            const roomCode = getMemberRoomCode(socket)
            if (!roomCode) return
            const room = rooms.get(roomCode)
            const member = room?.members.get(socket.id)
            if (!room || !member) return

            const text =
                typeof payload?.text === "string"
                    ? payload.text.trim().slice(0, MAX_CHAT_LENGTH)
                    : ""
            if (!text) return

            const message: ChatMessage = {
                id: crypto.randomUUID(),
                socketId: socket.id,
                username: member.username,
                avatar: member.avatar,
                text,
                timestamp: Date.now(),
            }
            appendMessage(room, message)
            io.to(roomCode).emit("room:chat-message", message)
        })

        socket.on("room:reaction", (payload: {emoji?: unknown}) => {
            const roomCode = getMemberRoomCode(socket)
            if (!roomCode) return
            const room = rooms.get(roomCode)
            const member = room?.members.get(socket.id)
            if (!room || !member) return

            const emoji =
                typeof payload?.emoji === "string" ? payload.emoji : ""
            if (!ALLOWED_REACTIONS.has(emoji)) return

            io.to(roomCode).emit("room:reaction-burst", {
                id: crypto.randomUUID(),
                emoji,
                username: member.username,
            })
        })

        socket.on(
            "room:media-state",
            (payload: {
                micEnabled?: unknown
                cameraEnabled?: unknown
                screenSharing?: unknown
            }) => {
                const roomCode = getMemberRoomCode(socket)
                if (!roomCode) return
                const room = rooms.get(roomCode)
                const member = room?.members.get(socket.id)
                if (!room || !member) return

                if (typeof payload?.micEnabled === "boolean") {
                    member.micEnabled = payload.micEnabled
                }
                if (typeof payload?.cameraEnabled === "boolean") {
                    member.cameraEnabled = payload.cameraEnabled
                }
                if (typeof payload?.screenSharing === "boolean") {
                    member.screenSharing = payload.screenSharing
                }

                socket.to(roomCode).emit("room:member-media-updated", {
                    socketId: socket.id,
                    micEnabled: member.micEnabled,
                    cameraEnabled: member.cameraEnabled,
                    screenSharing: member.screenSharing,
                })
            },
        )

        socket.on(
            "room:sync-watching",
            (payload: {
                animeId?: unknown
                title?: unknown
                episodeNumber?: unknown
                episodeSrc?: unknown
            }) => {
                const roomCode = getMemberRoomCode(socket)
                if (!roomCode) return
                const room = rooms.get(roomCode)
                const member = room?.members.get(socket.id)
                if (!room || !member) return

                const animeId =
                    typeof payload?.animeId === "string"
                        ? payload.animeId.trim()
                        : typeof payload?.animeId === "number" &&
                            Number.isFinite(payload.animeId)
                          ? String(payload.animeId)
                          : ""
                const episodeSrc =
                    typeof payload?.episodeSrc === "string"
                        ? payload.episodeSrc.trim()
                        : ""
                if (!animeId || !episodeSrc) return

                const episodeNumber =
                    typeof payload?.episodeNumber === "number" &&
                    Number.isFinite(payload.episodeNumber)
                        ? payload.episodeNumber
                        : null
                const title =
                    typeof payload?.title === "string" && payload.title.trim()
                        ? payload.title.trim().slice(0, 120)
                        : `Anime #${animeId}`

                const nowWatching: NowWatchingState = {
                    animeId,
                    title,
                    episodeNumber,
                    episodeSrc,
                    updatedBy: member.username,
                    updatedBySocketId: socket.id,
                    updatedAt: Date.now(),
                }
                room.nowWatching = nowWatching

                const syncMessage: ChatMessage = {
                    id: crypto.randomUUID(),
                    socketId: "system",
                    username: "System",
                    text: `${member.username} synced ${title}${
                        episodeNumber !== null ? ` • Ep ${episodeNumber}` : ""
                    }`,
                    timestamp: nowWatching.updatedAt,
                    system: true,
                }
                appendMessage(room, syncMessage)

                io.to(roomCode).emit("room:watching-updated", nowWatching)
                io.to(roomCode).emit("room:chat-message", syncMessage)
            },
        )

        const forwardSignal = (
            event: "webrtc:offer" | "webrtc:answer" | "webrtc:ice-candidate",
            payload: {to?: unknown; sdp?: unknown; candidate?: unknown},
        ) => {
            const roomCode = getMemberRoomCode(socket)
            if (!roomCode) return
            const room = rooms.get(roomCode)
            const to = typeof payload?.to === "string" ? payload.to : ""
            if (!room || !to || to === socket.id || !room.members.has(to)) {
                return
            }

            io.to(to).emit(event, {
                from: socket.id,
                sdp: payload?.sdp,
                candidate: payload?.candidate,
            })
        }

        socket.on("webrtc:offer", (payload) =>
            forwardSignal("webrtc:offer", payload),
        )
        socket.on("webrtc:answer", (payload) =>
            forwardSignal("webrtc:answer", payload),
        )
        socket.on("webrtc:ice-candidate", (payload) =>
            forwardSignal("webrtc:ice-candidate", payload),
        )

        socket.on("disconnect", () => {
            leaveCurrentRoom(io, socket)
        })
    })

    return io
}
