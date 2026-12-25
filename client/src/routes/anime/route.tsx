import DesktopLayout from "@/components/header/desktop-layout"
import MobileLayout from "@/components/header/mobile-layout"
import SeasonalLogo from "@/components/header/seasonal-logo"
import SeasonalEventBanner from "@/components/header/seasonal-event-banner"
import WatchPartyPanel from "@/components/watch-together/video-call"
import {
    clearRoomParamFromUrl,
    readRoomParamFromUrl,
} from "@/components/watch-together/types"
import {WatchTogetherProvider} from "@/contexts/watch-together-context"
import {useWatchParty} from "@/hooks/watch-together/use-watch-party"
import {api} from "@/configs/axios.config"
import {Outlet, createFileRoute, useNavigate} from "@tanstack/react-router"
import {useQuery} from "@tanstack/react-query"
import {Menu, X} from "lucide-react"
import {useCallback, useMemo, useState} from "react"

export const Route = createFileRoute("/anime")({
    component: RootComponent,
})

type AuthUser = {
    id: string
    username: string
    email: string
    avatar: string
}

function RootComponent() {
    const {data: authenticatedUser} = useQuery({
        queryKey: ["auth", "authenticated"],
        queryFn: async () =>
            (await api.get<AuthUser | null>("/auth/authenticated")).data,
        staleTime: 0,
    })
    const data = authenticatedUser ?? null
    const navigate = useNavigate()
    const [open, setOpen] = useState(false)
    const [openCall, setOpenCall] = useState(false)
    const [inviteRoomCode, setInviteRoomCode] = useState<string | null>(() =>
        readRoomParamFromUrl(),
    )

    const navigateToWatching = useCallback(
        (target: {animeId: string; episodeSrc: string}) => {
            try {
                localStorage.setItem(
                    `anime-${target.animeId}-episode`,
                    target.episodeSrc,
                )
            } catch {
                // Ignore storage errors
            }
            void navigate({
                to: "/anime/watch/$id",
                params: {id: target.animeId},
            })
        },
        [navigate],
    )

    const watchParty = useWatchParty({
        user: data,
        initialRoomCode: inviteRoomCode,
        onRemoteWatchingUpdate: navigateToWatching,
    })

    const isCallOpen = openCall || Boolean(data && inviteRoomCode)

    const handleOnLoginClick = () => navigate({to: "/auth/login"})

    const handleClosePanel = useCallback(() => {
        setOpenCall(false)
        setInviteRoomCode(null)
        clearRoomParamFromUrl()
    }, [])

    const handleToggleHeaderButton = (
        next: boolean | ((prev: boolean) => boolean),
    ) => {
        const value = typeof next === "function" ? next(isCallOpen) : next
        if (!value) {
            handleClosePanel()
        } else {
            setOpenCall(true)
        }
    }

    const handleJumpToWatching = useCallback(() => {
        if (!watchParty.nowWatching) return
        navigateToWatching(watchParty.nowWatching)
    }, [navigateToWatching, watchParty.nowWatching])

    const contextValue = useMemo(
        () => ({
            activeRoom: watchParty.activeRoom,
            isConnected: watchParty.isConnected,
            currentSocketId: watchParty.currentSocketId,
            nowWatching: watchParty.nowWatching,
            followHost: watchParty.followHost,
            syncWatching: watchParty.syncWatching,
            jumpToWatching: handleJumpToWatching,
        }),
        [
            watchParty.activeRoom,
            watchParty.isConnected,
            watchParty.currentSocketId,
            watchParty.nowWatching,
            watchParty.followHost,
            watchParty.syncWatching,
            handleJumpToWatching,
        ],
    )

    return (
        <WatchTogetherProvider value={contextValue}>
            <header className="bg-background border-b border-white/10 backdrop-blur">
                <div className="flex items-center justify-between px-4 md:px-20 py-4">
                    <SeasonalLogo />
                    <DesktopLayout
                        data={data}
                        handleOnLoginClick={handleOnLoginClick}
                        openCall={isCallOpen}
                        setOpenCall={handleToggleHeaderButton}
                        activeRoomCode={watchParty.activeRoom}
                        memberCount={watchParty.members.length}
                    />

                    <button
                        className="md:hidden"
                        onClick={() => setOpen((prev: boolean) => !prev)}>
                        {open ? (
                            <X className="size-6 text-accent" />
                        ) : (
                            <Menu className="size-6 text-accent" />
                        )}
                    </button>
                </div>

                {open && (
                    <MobileLayout
                        data={data}
                        setOpen={setOpen}
                        handleOnLoginClick={handleOnLoginClick}
                        openCall={isCallOpen}
                        setOpenCall={handleToggleHeaderButton}
                        activeRoomCode={watchParty.activeRoom}
                        memberCount={watchParty.members.length}
                    />
                )}
            </header>

            <SeasonalEventBanner />

            <main className="bg-background text-foreground min-h-screen relative">
                <Outlet />
                {isCallOpen && data && (
                    <WatchPartyPanel
                        socket={watchParty.socket}
                        currentSocketId={watchParty.currentSocketId}
                        activeRoom={watchParty.activeRoom}
                        hostSocketId={watchParty.hostSocketId}
                        members={watchParty.members}
                        messages={watchParty.messages}
                        nowWatching={watchParty.nowWatching}
                        reactions={watchParty.reactions}
                        savedRoom={watchParty.savedRoom}
                        inviteCodeInput={watchParty.inviteCodeInput}
                        onInviteCodeChange={watchParty.setInviteCodeInput}
                        minimized={watchParty.minimized}
                        onToggleMinimize={() =>
                            watchParty.setMinimized((prev) => !prev)
                        }
                        pipCorner={watchParty.pipCorner}
                        onToggleCorner={watchParty.toggleCorner}
                        followHost={watchParty.followHost}
                        onToggleFollowHost={() =>
                            watchParty.setFollowHost((prev) => !prev)
                        }
                        isCreating={watchParty.isCreating}
                        error={watchParty.error}
                        copiedState={watchParty.copiedState}
                        onCreateRoom={() => void watchParty.createRoom()}
                        onJoinRoom={() => void watchParty.joinRoom()}
                        onRejoinSavedRoom={watchParty.rejoinSavedRoom}
                        onClearSavedRoom={watchParty.clearSavedRoom}
                        onLeaveRoom={watchParty.leaveRoom}
                        onClosePanel={handleClosePanel}
                        onSendMessage={watchParty.sendMessage}
                        onSendReaction={watchParty.sendReaction}
                        onMediaStateChange={watchParty.emitMediaState}
                        onCopyCode={() => void watchParty.copyCode()}
                        onCopyInviteLink={() =>
                            void watchParty.copyInviteLink()
                        }
                        onJumpToWatching={handleJumpToWatching}
                    />
                )}
            </main>
        </WatchTogetherProvider>
    )
}
