import {JitsiMeeting} from "@jitsi/react-sdk"
import {useWatchTogether} from "@/hooks/watch-together/use-watch-together"
import CallToolbar from "@/components/watch-together/call-toolbar"
import RoomLobby from "@/components/watch-together/room-lobby"
import {
    buildRoomName,
    type VideoCallProps,
} from "@/components/watch-together/types"

const VideoCall = ({
    username,
    email,
    initialRoomCode,
    onClose,
    onRoomChange,
}: VideoCallProps) => {
    const {
        activeRoom,
        savedRoom,
        inviteCodeInput,
        setInviteCodeInput,
        minimized,
        setMinimized,
        pipCorner,
        toggleCorner,
        isCreating,
        error,
        copiedState,
        createRoom,
        joinRoom,
        rejoinSavedRoom,
        clearSavedRoom,
        leaveRoom,
        copyCode,
        copyInviteLink,
    } = useWatchTogether({
        initialRoomCode,
        onClose,
        onRoomChange,
    })

    if (!activeRoom) {
        return (
            <RoomLobby
                savedRoom={savedRoom}
                inviteCodeInput={inviteCodeInput}
                onInviteCodeChange={setInviteCodeInput}
                isCreating={isCreating}
                error={error}
                onCreateRoom={createRoom}
                onJoinRoom={() => joinRoom()}
                onRejoinSavedRoom={rejoinSavedRoom}
                onClearSavedRoom={clearSavedRoom}
                onClose={onClose}
            />
        )
    }

    const cornerClass =
        pipCorner === "bottom-right" ? "right-4" : "left-4"

    return (
        <>
            {!minimized && (
                <div
                    className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm"
                    onClick={() => setMinimized(true)}
                    aria-hidden="true"
                />
            )}

            <div
                className={`fixed z-50 flex flex-col overflow-hidden border border-white/15 bg-[#0b0f19] shadow-2xl transition-all duration-300 ease-in-out ${
                    minimized
                        ? `bottom-4 ${cornerClass} h-64 w-[calc(100vw-2rem)] sm:w-96 rounded-xl`
                        : "inset-3 md:inset-8 rounded-2xl"
                }`}>
                <CallToolbar
                    roomCode={activeRoom}
                    minimized={minimized}
                    pipCorner={pipCorner}
                    copiedState={copiedState}
                    onCopyCode={copyCode}
                    onCopyInviteLink={copyInviteLink}
                    onToggleMinimize={() => setMinimized((prev) => !prev)}
                    onToggleCorner={toggleCorner}
                    onLeave={leaveRoom}
                />

                {error && (
                    <div
                        className="bg-red-500/15 px-3 py-1.5 text-xs text-red-300 border-b border-red-500/20"
                        role="alert">
                        {error}
                    </div>
                )}

                <div className="flex-1 min-h-0 w-full bg-[#0b0f19]">
                    <JitsiMeeting
                        key={activeRoom}
                        domain="meet.jit.si"
                        roomName={buildRoomName(activeRoom)}
                        configOverwrite={{
                            requireDisplayName: false,
                            prejoinPageEnabled: false,
                            startWithAudioMuted: true,
                            startWithVideoMuted: true,
                            disableTileView: false,
                            enableWelcomePage: false,
                        }}
                        interfaceConfigOverwrite={{
                            VIDEO_LAYOUT_FIT: "nocrop",
                            TOOLBAR_BUTTONS: [
                                "microphone",
                                "camera",
                                "desktop",
                                "chat",
                                "tileview",
                                "participants-pane",
                                "raisehand",
                                "hangup",
                            ],
                            DISABLE_JOIN_LEAVE_NOTIFICATIONS: true,
                            SHOW_JITSI_WATERMARK: false,
                        }}
                        userInfo={{
                            displayName: username,
                            email: email,
                        }}
                        onReadyToClose={leaveRoom}
                        getIFrameRef={(iframeRef) => {
                            iframeRef.style.width = "100%"
                            iframeRef.style.height = "100%"
                            iframeRef.style.border = "0"
                        }}
                    />
                </div>
            </div>
        </>
    )
}

export default VideoCall
