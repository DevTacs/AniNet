import type {RoomMember} from "@/components/watch-together/types"
import {Crown, Mic, MicOff, MonitorUp} from "lucide-react"
import {useEffect, useRef} from "react"

type VideoTileProps = {
    member: RoomMember
    stream: MediaStream | null
    isSelf: boolean
    isHost: boolean
    featured?: boolean
    compact?: boolean
}

function StreamVideo({
    stream,
    muted,
    mirror,
}: {
    stream: MediaStream
    muted: boolean
    mirror: boolean
}) {
    const videoRef = useRef<HTMLVideoElement | null>(null)

    useEffect(() => {
        const el = videoRef.current
        if (!el) return
        el.srcObject = stream
    }, [stream])

    return (
        <video
            ref={videoRef}
            autoPlay
            playsInline
            muted={muted}
            className={`h-full w-full ${
                mirror ? "object-cover -scale-x-100" : "object-contain bg-black"
            }`}
        />
    )
}

function VideoTile({
    member,
    stream,
    isSelf,
    isHost,
    featured = false,
    compact = false,
}: VideoTileProps) {
    const hasVideoTrack =
        Boolean(stream) &&
        stream!.getVideoTracks().some((t) => t.readyState === "live" && t.enabled)
    const showVideo =
        hasVideoTrack && (member.cameraEnabled || member.screenSharing)

    return (
        <div
            className={`relative flex items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#11192e] ${
                featured
                    ? "min-h-48 md:min-h-0 md:flex-1"
                    : compact
                      ? "h-full min-h-24"
                      : "aspect-video"
            }`}>
            {showVideo && stream ? (
                <StreamVideo
                    stream={stream}
                    muted={isSelf}
                    mirror={isSelf && !member.screenSharing}
                />
            ) : (
                <>
                    {/* Keep remote audio playing even when video is off */}
                    {!isSelf && stream && <HiddenAudio stream={stream} />}
                    <div className="flex flex-col items-center gap-2 p-3">
                        <img
                            src={
                                member.avatar || "https://github.com/shadcn.png"
                            }
                            alt={member.username}
                            referrerPolicy="no-referrer"
                            className={`rounded-full object-cover border-2 ${
                                member.micEnabled
                                    ? "border-emerald-400/70"
                                    : "border-white/15"
                            } ${compact ? "size-10" : "size-16"}`}
                        />
                        {!compact && (
                            <span className="text-xs font-medium text-gray-200 truncate max-w-full">
                                {member.username}
                                {isSelf ? " (You)" : ""}
                            </span>
                        )}
                    </div>
                </>
            )}

            <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-1 pointer-events-none">
                <span className="inline-flex items-center gap-1 rounded-md bg-black/65 px-2 py-0.5 text-[11px] font-medium text-white truncate max-w-[75%]">
                    {isHost && <Crown className="size-3 shrink-0 text-amber-400" />}
                    {member.screenSharing && (
                        <MonitorUp className="size-3 shrink-0 text-emerald-400" />
                    )}
                    <span className="truncate">
                        {isSelf ? "You" : member.username}
                    </span>
                </span>

                <span
                    className={`rounded-md p-1 ${
                        member.micEnabled
                            ? "bg-black/65 text-emerald-400"
                            : "bg-red-500/80 text-white"
                    }`}>
                    {member.micEnabled ? (
                        <Mic className="size-3" />
                    ) : (
                        <MicOff className="size-3" />
                    )}
                </span>
            </div>
        </div>
    )
}

function HiddenAudio({stream}: {stream: MediaStream}) {
    const audioRef = useRef<HTMLAudioElement | null>(null)

    useEffect(() => {
        const el = audioRef.current
        if (!el) return
        el.srcObject = stream
    }, [stream])

    return <audio ref={audioRef} autoPlay playsInline />
}

type PartyStageProps = {
    members: RoomMember[]
    hostSocketId: string | null
    currentSocketId: string | null
    localStream: MediaStream | null
    remoteStreams: Map<string, MediaStream>
    compact?: boolean
}

export default function PartyStage({
    members,
    hostSocketId,
    currentSocketId,
    localStream,
    remoteStreams,
    compact = false,
}: PartyStageProps) {
    const getStream = (socketId: string) =>
        socketId === currentSocketId
            ? localStream
            : (remoteStreams.get(socketId) ?? null)

    const sharingMember = !compact
        ? members.find((m) => m.screenSharing)
        : undefined
    const others = sharingMember
        ? members.filter((m) => m.socketId !== sharingMember.socketId)
        : members

    if (members.length === 0) {
        return (
            <div className="flex flex-1 items-center justify-center p-6 text-xs text-gray-400">
                Connecting to watch party...
            </div>
        )
    }

    if (compact) {
        return (
            <div
                className={`grid flex-1 gap-1.5 p-2 min-h-0 overflow-hidden ${
                    members.length <= 1
                        ? "grid-cols-1"
                        : members.length <= 2
                          ? "grid-cols-2"
                          : "grid-cols-2 auto-rows-fr"
                }`}>
                {members.slice(0, 4).map((member) => (
                    <VideoTile
                        key={member.socketId}
                        member={member}
                        stream={getStream(member.socketId)}
                        isSelf={member.socketId === currentSocketId}
                        isHost={member.socketId === hostSocketId}
                        compact
                    />
                ))}
            </div>
        )
    }

    if (sharingMember) {
        return (
            <div className="flex flex-1 flex-col gap-3 p-3 min-h-0 overflow-y-auto">
                <VideoTile
                    member={sharingMember}
                    stream={getStream(sharingMember.socketId)}
                    isSelf={sharingMember.socketId === currentSocketId}
                    isHost={sharingMember.socketId === hostSocketId}
                    featured
                />
                {others.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 shrink-0">
                        {others.map((member) => (
                            <VideoTile
                                key={member.socketId}
                                member={member}
                                stream={getStream(member.socketId)}
                                isSelf={member.socketId === currentSocketId}
                                isHost={member.socketId === hostSocketId}
                            />
                        ))}
                    </div>
                )}
            </div>
        )
    }

    const gridCols =
        members.length === 1
            ? "grid-cols-1 max-w-2xl mx-auto w-full"
            : members.length <= 4
              ? "grid-cols-1 sm:grid-cols-2"
              : "grid-cols-2 lg:grid-cols-3"

    return (
        <div className="flex flex-1 items-center justify-center p-3 min-h-0 overflow-y-auto">
            <div className={`grid w-full gap-3 ${gridCols}`}>
                {members.map((member) => (
                    <VideoTile
                        key={member.socketId}
                        member={member}
                        stream={getStream(member.socketId)}
                        isSelf={member.socketId === currentSocketId}
                        isHost={member.socketId === hostSocketId}
                    />
                ))}
            </div>
        </div>
    )
}
