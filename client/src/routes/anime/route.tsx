import DesktopLayout from "@/components/header/desktop-layout"
import MobileLayout from "@/components/header/mobile-layout"
import VideoCall from "@/components/watch-together/video-call"
import {
    clearRoomParamFromUrl,
    readRoomParamFromUrl,
} from "@/components/watch-together/types"
import {api} from "@/configs/axios.config"
import {Outlet, createFileRoute, useNavigate} from "@tanstack/react-router"
import {useQuery} from "@tanstack/react-query"
import {Menu, X} from "lucide-react"
import {useState} from "react"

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
    const [activeRoomCode, setActiveRoomCode] = useState<string | null>(null)
    const [inviteRoomCode, setInviteRoomCode] = useState<string | null>(() =>
        readRoomParamFromUrl(),
    )
    const isCallOpen = openCall || Boolean(data && inviteRoomCode)

    const handleOnLoginClick = () => navigate({to: "/auth/login"})

    const handleCloseCall = () => {
        setOpenCall(false)
        setActiveRoomCode(null)
        setInviteRoomCode(null)
        clearRoomParamFromUrl()
    }

    return (
        <>
            <header className="bg-background border-b border-white/10 backdrop-blur">
                <div className="flex items-center justify-between px-4 md:px-20 py-4">
                    <span className="text-2xl font-bold tracking-wide text-foreground">
                        Ani<span className="text-accent">Net</span>
                    </span>
                    <DesktopLayout
                        data={data}
                        handleOnLoginClick={handleOnLoginClick}
                        openCall={isCallOpen}
                        setOpenCall={(next) => {
                            const value =
                                typeof next === "function"
                                    ? next(isCallOpen)
                                    : next
                            if (!value) {
                                handleCloseCall()
                            } else {
                                setOpenCall(true)
                            }
                        }}
                        activeRoomCode={activeRoomCode}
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
                        setOpenCall={(next) => {
                            const value =
                                typeof next === "function"
                                    ? next(isCallOpen)
                                    : next
                            if (!value) {
                                handleCloseCall()
                            } else {
                                setOpenCall(true)
                            }
                        }}
                        activeRoomCode={activeRoomCode}
                    />
                )}
            </header>

            <main className="bg-background text-foreground min-h-screen relative">
                <Outlet />
                {isCallOpen && data && (
                    <VideoCall
                        username={data.username}
                        email={data.email}
                        initialRoomCode={inviteRoomCode}
                        onClose={handleCloseCall}
                        onRoomChange={setActiveRoomCode}
                    />
                )}
            </main>
        </>
    )
}
