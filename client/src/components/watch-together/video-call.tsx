import {useState} from "react"
import type {Socket} from "socket.io-client"
import CallToolbar from "@/components/watch-together/call-toolbar"
import MediaControls from "@/components/watch-together/media-controls"
import PartySidebar from "@/components/watch-together/party-sidebar"
import PartyStage from "@/components/watch-together/party-stage"
import ReactionOverlay from "@/components/watch-together/reaction-overlay"
import RoomLobby from "@/components/watch-together/room-lobby"
import type {
    ChatMessage,
    CopiedState,
    NowWatchingState,
    PipCorner,
    ReactionBurst,
    ReactionEmoji,
    RoomMember,
    SidebarTab,
} from "@/components/watch-together/types"
import {useWebRtcMedia} from "@/hooks/watch-together/use-webrtc-media"

type WatchPartyPanelProps = {
    socket: Socket | null
    currentSocketId: string | null
    activeRoom: string | null
    hostSocketId: string | null
    members: RoomMember[]
    messages: ChatMessage[]
    nowWatching: NowWatchingState | null
    reactions: ReactionBurst[]
    savedRoom: string | null
    inviteCodeInput: string
    onInviteCodeChange: (value: string) => void
    minimized: boolean
    onToggleMinimize: () => void
    pipCorner: PipCorner
    onToggleCorner: () => void
    followHost: boolean
    onToggleFollowHost: () => void
    isCreating: boolean
    error: string | null
    copiedState: CopiedState
    onCreateRoom: () => void
    onJoinRoom: () => void
    onRejoinSavedRoom: () => void
    onClearSavedRoom: () => void
    onLeaveRoom: () => void
    onClosePanel: () => void
    onSendMessage: (text: string) => void
    onSendReaction: (emoji: ReactionEmoji) => void
    onMediaStateChange: (state: {
        micEnabled: boolean
        cameraEnabled: boolean
        screenSharing: boolean
    }) => void
    onCopyCode: () => void
    onCopyInviteLink: () => void
    onJumpToWatching: () => void
}

export default function WatchPartyPanel({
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
    onInviteCodeChange,
    minimized,
    onToggleMinimize,
    pipCorner,
    onToggleCorner,
    followHost,
    onToggleFollowHost,
    isCreating,
    error,
    copiedState,
    onCreateRoom,
    onJoinRoom,
    onRejoinSavedRoom,
    onClearSavedRoom,
    onLeaveRoom,
    onClosePanel,
    onSendMessage,
    onSendReaction,
    onMediaStateChange,
    onCopyCode,
    onCopyInviteLink,
    onJumpToWatching,
}: WatchPartyPanelProps) {
    const [sidebarOpen, setSidebarOpen] = useState(true)
    const [activeTab, setActiveTab] = useState<SidebarTab>("chat")
    const [seenCount, setSeenCount] = useState(messages.length)

    const {
        localStream,
        remoteStreams,
        micEnabled,
        cameraEnabled,
        screenSharing,
        mediaError,
        toggleMic,
        toggleCamera,
        toggleScreenShare,
        stopAllMedia,
    } = useWebRtcMedia({
        socket,
        currentSocketId,
        members,
        activeRoom,
        onMediaStateChange,
    })

    const isViewingChat = !minimized && sidebarOpen && activeTab === "chat"
    const unreadCount = isViewingChat
        ? 0
        : Math.max(0, messages.length - seenCount)

    const handleLeave = () => {
        stopAllMedia()
        onLeaveRoom()
        onClosePanel()
    }

    const handleToggleMinimizeWithRead = () => {
        if (isViewingChat || !minimized) {
            setSeenCount(messages.length)
        }
        onToggleMinimize()
    }

    const handleToggleSidebar = (tab: SidebarTab) => {
        if (sidebarOpen && activeTab === tab) {
            if (tab === "chat") {
                setSeenCount(messages.length)
            }
            setSidebarOpen(false)
            return
        }
        setActiveTab(tab)
        setSidebarOpen(true)
        setSeenCount(messages.length)
    }

    if (!activeRoom) {
        return (
            <RoomLobby
                savedRoom={savedRoom}
                inviteCodeInput={inviteCodeInput}
                onInviteCodeChange={onInviteCodeChange}
                isCreating={isCreating}
                error={error}
                onCreateRoom={onCreateRoom}
                onJoinRoom={onJoinRoom}
                onRejoinSavedRoom={onRejoinSavedRoom}
                onClearSavedRoom={onClearSavedRoom}
                onClose={onClosePanel}
            />
        )
    }

    const cornerClass = pipCorner === "bottom-right" ? "right-4" : "left-4"
    const alertText = mediaError || error

    return (
        <>
            {!minimized && (
                <div
                    className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm"
                    onClick={handleToggleMinimizeWithRead}
                    aria-hidden="true"
                />
            )}

            <div
                className={`fixed z-50 flex flex-col overflow-hidden border border-white/15 bg-[#0b0f19] shadow-2xl transition-all duration-300 ease-in-out ${
                    minimized
                        ? `bottom-4 ${cornerClass} h-72 w-[calc(100vw-2rem)] sm:w-96 rounded-xl`
                        : "inset-3 md:inset-8 rounded-2xl"
                }`}>
                <CallToolbar
                    roomCode={activeRoom}
                    memberCount={members.length}
                    minimized={minimized}
                    pipCorner={pipCorner}
                    followHost={followHost}
                    copiedState={copiedState}
                    onCopyCode={onCopyCode}
                    onCopyInviteLink={onCopyInviteLink}
                    onToggleFollowHost={onToggleFollowHost}
                    onToggleMinimize={handleToggleMinimizeWithRead}
                    onToggleCorner={onToggleCorner}
                    onLeave={handleLeave}
                />

                {alertText && (
                    <div
                        className="bg-red-500/15 px-3 py-1.5 text-xs text-red-300 border-b border-red-500/20 shrink-0"
                        role="alert">
                        {alertText}
                    </div>
                )}

                <div className="relative flex flex-1 min-h-0 flex-col md:flex-row overflow-hidden">
                    <div className="relative flex flex-1 flex-col min-h-0 min-w-0">
                        <PartyStage
                            members={members}
                            hostSocketId={hostSocketId}
                            currentSocketId={currentSocketId}
                            localStream={localStream}
                            remoteStreams={remoteStreams}
                            compact={minimized}
                        />
                        <ReactionOverlay reactions={reactions} />
                    </div>

                    {!minimized && sidebarOpen && (
                        <PartySidebar
                            activeTab={activeTab}
                            onTabChange={(tab) => {
                                setActiveTab(tab)
                                setSeenCount(messages.length)
                            }}
                            members={members}
                            hostSocketId={hostSocketId}
                            currentSocketId={currentSocketId}
                            messages={messages}
                            nowWatching={nowWatching}
                            onSendMessage={onSendMessage}
                            onJumpToWatching={() => {
                                onJumpToWatching()
                                handleToggleMinimizeWithRead()
                            }}
                        />
                    )}
                </div>

                <MediaControls
                    micEnabled={micEnabled}
                    cameraEnabled={cameraEnabled}
                    screenSharing={screenSharing}
                    compact={minimized}
                    sidebarOpen={sidebarOpen}
                    activeTab={activeTab}
                    unreadCount={unreadCount}
                    memberCount={members.length}
                    onToggleMic={() => void toggleMic()}
                    onToggleCamera={() => void toggleCamera()}
                    onToggleScreenShare={() => void toggleScreenShare()}
                    onSendReaction={onSendReaction}
                    onToggleSidebar={handleToggleSidebar}
                    onLeave={handleLeave}
                />
            </div>
        </>
    )
}
