import {useCallback, useEffect, useRef, useState} from "react"
import type {Socket} from "socket.io-client"
import type {RoomMember} from "@/components/watch-together/types"

const RTC_CONFIG: RTCConfiguration = {
    iceServers: [
        {urls: "stun:stun.l.google.com:19302"},
        {urls: "stun:stun1.l.google.com:19302"},
    ],
}

type UseWebRtcMediaOptions = {
    socket: Socket | null
    currentSocketId: string | null
    members: RoomMember[]
    activeRoom: string | null
    onMediaStateChange: (state: {
        micEnabled: boolean
        cameraEnabled: boolean
        screenSharing: boolean
    }) => void
}

export function useWebRtcMedia({
    socket,
    currentSocketId,
    members,
    activeRoom,
    onMediaStateChange,
}: UseWebRtcMediaOptions) {
    const [localStream, setLocalStream] = useState<MediaStream | null>(null)
    const [remoteStreams, setRemoteStreams] = useState<
        Map<string, MediaStream>
    >(() => new Map())
    const [micEnabled, setMicEnabled] = useState(false)
    const [cameraEnabled, setCameraEnabled] = useState(false)
    const [screenSharing, setScreenSharing] = useState(false)
    const [mediaError, setMediaError] = useState<string | null>(null)

    const peersRef = useRef<Map<string, RTCPeerConnection>>(new Map())
    const pendingCandidatesRef = useRef<Map<string, RTCIceCandidateInit[]>>(
        new Map(),
    )
    const localStreamRef = useRef<MediaStream | null>(null)
    const audioTrackRef = useRef<MediaStreamTrack | null>(null)
    const cameraTrackRef = useRef<MediaStreamTrack | null>(null)
    const screenStreamRef = useRef<MediaStream | null>(null)
    const micEnabledRef = useRef(false)
    const cameraEnabledRef = useRef(false)
    const screenSharingRef = useRef(false)

    const emitMediaState = useCallback(
        (mic: boolean, cam: boolean, screen: boolean) => {
            micEnabledRef.current = mic
            cameraEnabledRef.current = cam
            screenSharingRef.current = screen
            setMicEnabled(mic)
            setCameraEnabled(cam)
            setScreenSharing(screen)
            onMediaStateChange({
                micEnabled: mic,
                cameraEnabled: cam,
                screenSharing: screen,
            })
        },
        [onMediaStateChange],
    )

    const rebuildLocalStream = useCallback(() => {
        const tracks: MediaStreamTrack[] = []
        if (audioTrackRef.current && audioTrackRef.current.readyState === "live") {
            tracks.push(audioTrackRef.current)
        }
        const activeVideo =
            screenSharingRef.current &&
            screenStreamRef.current?.getVideoTracks()[0]?.readyState === "live"
                ? screenStreamRef.current.getVideoTracks()[0]
                : cameraTrackRef.current &&
                    cameraTrackRef.current.readyState === "live"
                  ? cameraTrackRef.current
                  : null
        if (activeVideo) {
            tracks.push(activeVideo)
        }
        const nextStream = tracks.length > 0 ? new MediaStream(tracks) : null
        localStreamRef.current = nextStream
        setLocalStream(nextStream)
    }, [])

    const sendOffer = useCallback(
        async (peerId: string, pc: RTCPeerConnection) => {
            if (!socket) return
            try {
                const offer = await pc.createOffer()
                await pc.setLocalDescription(offer)
                socket.emit("webrtc:offer", {
                    to: peerId,
                    sdp: pc.localDescription,
                })
            } catch {
                // Ignore transient negotiation errors when peer disconnects
            }
        },
        [socket],
    )

    const createPeerConnection = useCallback(
        (peerId: string) => {
            const existing = peersRef.current.get(peerId)
            if (existing) return existing

            const pc = new RTCPeerConnection(RTC_CONFIG)
            peersRef.current.set(peerId, pc)

            if (localStreamRef.current) {
                for (const track of localStreamRef.current.getTracks()) {
                    pc.addTrack(track, localStreamRef.current)
                }
            }

            pc.onicecandidate = (event) => {
                if (event.candidate && socket) {
                    socket.emit("webrtc:ice-candidate", {
                        to: peerId,
                        candidate: event.candidate.toJSON(),
                    })
                }
            }

            pc.ontrack = (event) => {
                const inbound = event.streams[0]
                setRemoteStreams((prev) => {
                    const next = new Map(prev)
                    if (inbound) {
                        next.set(
                            peerId,
                            new MediaStream(inbound.getTracks()),
                        )
                    } else {
                        const existingStream =
                            next.get(peerId) ?? new MediaStream()
                        existingStream.addTrack(event.track)
                        next.set(
                            peerId,
                            new MediaStream(existingStream.getTracks()),
                        )
                    }
                    return next
                })
            }

            pc.onconnectionstatechange = () => {
                if (
                    pc.connectionState === "failed" ||
                    pc.connectionState === "closed"
                ) {
                    setRemoteStreams((prev) => {
                        if (!prev.has(peerId)) return prev
                        const next = new Map(prev)
                        next.delete(peerId)
                        return next
                    })
                }
            }

            return pc
        },
        [socket],
    )

    const closePeer = useCallback((peerId: string) => {
        const pc = peersRef.current.get(peerId)
        if (pc) {
            pc.close()
            peersRef.current.delete(peerId)
        }
        pendingCandidatesRef.current.delete(peerId)
        setRemoteStreams((prev) => {
            if (!prev.has(peerId)) return prev
            const next = new Map(prev)
            next.delete(peerId)
            return next
        })
    }, [])

    const syncLocalTracksToPeers = useCallback(async () => {
        const stream = localStreamRef.current
        const activeAudio =
            audioTrackRef.current && audioTrackRef.current.readyState === "live"
                ? audioTrackRef.current
                : null
        const activeVideo =
            screenSharingRef.current &&
            screenStreamRef.current?.getVideoTracks()[0]?.readyState === "live"
                ? screenStreamRef.current.getVideoTracks()[0]
                : cameraTrackRef.current &&
                    cameraTrackRef.current.readyState === "live"
                  ? cameraTrackRef.current
                  : null

        for (const [peerId, pc] of peersRef.current) {
            let needsNegotiation = false
            const senders = pc.getSenders()

            const audioSender = senders.find((s) => s.track?.kind === "audio")
            if (activeAudio && stream) {
                if (audioSender) {
                    if (audioSender.track !== activeAudio) {
                        await audioSender.replaceTrack(activeAudio)
                    }
                } else {
                    pc.addTrack(activeAudio, stream)
                    needsNegotiation = true
                }
            } else if (audioSender) {
                await audioSender.replaceTrack(null)
            }

            const videoSender = senders.find((s) => s.track?.kind === "video")
            if (activeVideo && stream) {
                if (videoSender) {
                    if (videoSender.track !== activeVideo) {
                        await videoSender.replaceTrack(activeVideo)
                    }
                } else {
                    pc.addTrack(activeVideo, stream)
                    needsNegotiation = true
                }
            } else if (videoSender) {
                await videoSender.replaceTrack(null)
            }

            if (needsNegotiation) {
                await sendOffer(peerId, pc)
            }
        }
    }, [sendOffer])

    const stopAllMedia = useCallback(() => {
        audioTrackRef.current?.stop()
        audioTrackRef.current = null
        cameraTrackRef.current?.stop()
        cameraTrackRef.current = null
        screenStreamRef.current?.getTracks().forEach((t) => t.stop())
        screenStreamRef.current = null
        localStreamRef.current = null
        setLocalStream(null)

        for (const peerId of Array.from(peersRef.current.keys())) {
            closePeer(peerId)
        }
        emitMediaState(false, false, false)
        setMediaError(null)
    }, [closePeer, emitMediaState])

    // Manage peer connections when members change
    useEffect(() => {
        if (!activeRoom || !socket || !currentSocketId) return

        const activePeerIds = new Set(
            members
                .map((m) => m.socketId)
                .filter((id) => id !== currentSocketId),
        )

        for (const peerId of activePeerIds) {
            if (!peersRef.current.has(peerId)) {
                const pc = createPeerConnection(peerId)
                if (currentSocketId < peerId) {
                    void sendOffer(peerId, pc)
                }
            }
        }

        for (const existingId of Array.from(peersRef.current.keys())) {
            if (!activePeerIds.has(existingId)) {
                closePeer(existingId)
            }
        }
    }, [
        activeRoom,
        socket,
        currentSocketId,
        members,
        createPeerConnection,
        sendOffer,
        closePeer,
    ])

    // Signaling listeners
    useEffect(() => {
        if (!socket) return

        const flushCandidates = async (
            peerId: string,
            pc: RTCPeerConnection,
        ) => {
            const queued = pendingCandidatesRef.current.get(peerId)
            if (!queued?.length) return
            pendingCandidatesRef.current.delete(peerId)
            for (const candidate of queued) {
                try {
                    await pc.addIceCandidate(new RTCIceCandidate(candidate))
                } catch {
                    // Ignore invalid late ICE candidates
                }
            }
        }

        const handleOffer = async ({
            from,
            sdp,
        }: {
            from: string
            sdp: RTCSessionDescriptionInit
        }) => {
            const pc = createPeerConnection(from)
            try {
                await pc.setRemoteDescription(new RTCSessionDescription(sdp))
                await flushCandidates(from, pc)
                const answer = await pc.createAnswer()
                await pc.setLocalDescription(answer)
                socket.emit("webrtc:answer", {
                    to: from,
                    sdp: pc.localDescription,
                })
            } catch {
                // Ignore glare/stale offer errors
            }
        }

        const handleAnswer = async ({
            from,
            sdp,
        }: {
            from: string
            sdp: RTCSessionDescriptionInit
        }) => {
            const pc = peersRef.current.get(from)
            if (!pc) return
            try {
                if (pc.signalingState === "have-local-offer") {
                    await pc.setRemoteDescription(
                        new RTCSessionDescription(sdp),
                    )
                    await flushCandidates(from, pc)
                }
            } catch {
                // Ignore stale answer errors
            }
        }

        const handleCandidate = async ({
            from,
            candidate,
        }: {
            from: string
            candidate?: RTCIceCandidateInit
        }) => {
            if (!candidate) return
            const pc = peersRef.current.get(from)
            if (!pc || !pc.remoteDescription) {
                const queued = pendingCandidatesRef.current.get(from) ?? []
                queued.push(candidate)
                pendingCandidatesRef.current.set(from, queued)
                return
            }
            try {
                await pc.addIceCandidate(new RTCIceCandidate(candidate))
            } catch {
                // Ignore stale ICE candidates
            }
        }

        socket.on("webrtc:offer", handleOffer)
        socket.on("webrtc:answer", handleAnswer)
        socket.on("webrtc:ice-candidate", handleCandidate)

        return () => {
            socket.off("webrtc:offer", handleOffer)
            socket.off("webrtc:answer", handleAnswer)
            socket.off("webrtc:ice-candidate", handleCandidate)
        }
    }, [socket, createPeerConnection])

    // Clean up media on unmount
    useEffect(() => {
        const peers = peersRef.current
        return () => {
            audioTrackRef.current?.stop()
            cameraTrackRef.current?.stop()
            screenStreamRef.current?.getTracks().forEach((t) => t.stop())
            for (const pc of peers.values()) {
                pc.close()
            }
            peers.clear()
        }
    }, [])

    const toggleMic = useCallback(async () => {
        setMediaError(null)
        if (!micEnabledRef.current) {
            try {
                if (
                    !audioTrackRef.current ||
                    audioTrackRef.current.readyState !== "live"
                ) {
                    const stream = await navigator.mediaDevices.getUserMedia({
                        audio: true,
                    })
                    audioTrackRef.current = stream.getAudioTracks()[0] ?? null
                } else {
                    audioTrackRef.current.enabled = true
                }
                emitMediaState(
                    true,
                    cameraEnabledRef.current,
                    screenSharingRef.current,
                )
                rebuildLocalStream()
                await syncLocalTracksToPeers()
            } catch {
                setMediaError(
                    "Microphone permission denied or no microphone found.",
                )
            }
        } else {
            if (audioTrackRef.current) {
                audioTrackRef.current.enabled = false
            }
            emitMediaState(
                false,
                cameraEnabledRef.current,
                screenSharingRef.current,
            )
        }
    }, [emitMediaState, rebuildLocalStream, syncLocalTracksToPeers])

    const toggleCamera = useCallback(async () => {
        setMediaError(null)
        if (!cameraEnabledRef.current) {
            try {
                if (
                    !cameraTrackRef.current ||
                    cameraTrackRef.current.readyState !== "live"
                ) {
                    const stream = await navigator.mediaDevices.getUserMedia({
                        video: true,
                    })
                    cameraTrackRef.current = stream.getVideoTracks()[0] ?? null
                } else {
                    cameraTrackRef.current.enabled = true
                }
                emitMediaState(
                    micEnabledRef.current,
                    true,
                    screenSharingRef.current,
                )
                rebuildLocalStream()
                await syncLocalTracksToPeers()
            } catch {
                setMediaError("Camera permission denied or no camera found.")
            }
        } else {
            if (cameraTrackRef.current) {
                cameraTrackRef.current.enabled = false
            }
            emitMediaState(
                micEnabledRef.current,
                false,
                screenSharingRef.current,
            )
        }
    }, [emitMediaState, rebuildLocalStream, syncLocalTracksToPeers])

    const stopScreenShare = useCallback(async () => {
        screenStreamRef.current?.getTracks().forEach((t) => t.stop())
        screenStreamRef.current = null
        emitMediaState(micEnabledRef.current, cameraEnabledRef.current, false)
        rebuildLocalStream()
        await syncLocalTracksToPeers()
    }, [emitMediaState, rebuildLocalStream, syncLocalTracksToPeers])

    const toggleScreenShare = useCallback(async () => {
        setMediaError(null)
        if (!screenSharingRef.current) {
            try {
                const stream = await navigator.mediaDevices.getDisplayMedia({
                    video: true,
                    audio: true,
                })
                screenStreamRef.current = stream
                const videoTrack = stream.getVideoTracks()[0]
                if (videoTrack) {
                    videoTrack.onended = () => {
                        void stopScreenShare()
                    }
                }
                emitMediaState(
                    micEnabledRef.current,
                    cameraEnabledRef.current,
                    true,
                )
                rebuildLocalStream()
                await syncLocalTracksToPeers()
            } catch {
                setMediaError("Screen share was cancelled or blocked.")
            }
        } else {
            await stopScreenShare()
        }
    }, [
        emitMediaState,
        rebuildLocalStream,
        stopScreenShare,
        syncLocalTracksToPeers,
    ])

    return {
        localStream,
        remoteStreams,
        micEnabled,
        cameraEnabled,
        screenSharing,
        mediaError,
        clearMediaError: () => setMediaError(null),
        toggleMic,
        toggleCamera,
        toggleScreenShare,
        stopAllMedia,
    }
}
