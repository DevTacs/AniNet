import React from "react"
import Navigation from "./navigation"
import {Button} from "../ui/button"
import UserAvatarMenu from "../avatar-menu"

type AuthUser = {
    id: string
    username: string
    email: string
    avatar: string
}

type DesktopLayoutProps = {
    data: AuthUser | null
    handleOnLoginClick: () => void
    openCall: boolean
    setOpenCall: React.Dispatch<React.SetStateAction<boolean>>
    activeRoomCode: string | null
    memberCount: number
}

export default function DesktopLayout({
    data,
    handleOnLoginClick,
    openCall,
    setOpenCall,
    activeRoomCode,
    memberCount,
}: DesktopLayoutProps) {
    return (
        <nav className="hidden md:flex items-center gap-8">
            <Navigation label="Browse" path="/anime/browse" />
            <Navigation label="Community" path="/anime/community" />
            {data && (
                <>
                    <Navigation label="Bookmarks" path="/anime/bookmark" />
                    <Navigation label="Lists" path="/anime/lists" />
                    <Navigation label="Watch History" path="/anime/history" />
                    <Button
                        onClick={() => setOpenCall(!openCall)}
                        className="text-sm bg-accent text-foreground hover:bg-accent/80 transition cursor-pointer">
                        {activeRoomCode ? (
                            <span className="inline-flex items-center gap-2">
                                <span className="size-2 rounded-full bg-emerald-400 animate-pulse" />
                                Room {activeRoomCode}
                                {memberCount > 0 ? ` (${memberCount})` : ""}
                            </span>
                        ) : (
                            "Watch together"
                        )}
                    </Button>
                </>
            )}

            <div className="flex items-center gap-4 ml-6">
                {!data && (
                    <button
                        className="bg-accent px-5 py-2 rounded-lg text-sm text-foreground font-medium hover:bg-accent/80 transition"
                        onClick={handleOnLoginClick}>
                        Login
                    </button>
                )}

                {data && <UserAvatarMenu data={data} />}
            </div>
        </nav>
    )
}
