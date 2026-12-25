import {Avatar, AvatarImage} from "@/components/ui/avatar"

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {SeasonalThemeContext, type ThemePreference} from "@/contexts/seasonal-theme-context"
import {logoutUserAsync} from "@/services/auth.service"
import {Palette} from "lucide-react"
import {useMutation} from "@tanstack/react-query"
import {useNavigate} from "@tanstack/react-router"
import {useContext} from "react"

type AuthUser = {
    id: string
    username: string
    email: string
    avatar: string
}

const themeOptions: {value: ThemePreference; label: string; color?: string}[] = [
    {value: "automatic", label: "Automatic"},
    {value: "default", label: "AniNet default", color: "#e50914"},
    {value: "new-year", label: "New Year", color: "#f1c779"},
    {value: "lunar-new-year", label: "Lunar New Year", color: "#e45a54"},
    {value: "valentines", label: "Valentine's Day", color: "#df7196"},
    {value: "ramadan", label: "Ramadan", color: "#a99ae5"},
    {value: "eid", label: "Eid", color: "#6fc4ad"},
    {value: "easter", label: "Easter", color: "#bd9bdd"},
    {value: "earth-day", label: "Earth Day", color: "#67ba91"},
    {value: "pride", label: "Pride Month", color: "#bd8fc9"},
    {value: "halloween", label: "Halloween", color: "#e49a64"},
    {value: "christmas", label: "Christmas", color: "#68b991"},
]

export default function UserAvatarMenu({data}: {data: AuthUser}) {
    const navigate = useNavigate()
    const {preference, setPreference} = useContext(SeasonalThemeContext)
    const {mutateAsync} = useMutation({
        mutationKey: ["logout"],
        mutationFn: async () => logoutUserAsync(),
    })
    const handleLogout = async () => {
        try {
            await mutateAsync()
            navigate({to: "/auth/login"})
        } catch (error) {
            console.log(error)
            throw error
        }
    }
    return (
        <DropdownMenu>
            {/* Avatar Trigger */}
            <DropdownMenuTrigger asChild>
                <Avatar>
                    <AvatarImage
                        src={data.avatar}
                        referrerPolicy="no-referrer"
                    />
                </Avatar>
            </DropdownMenuTrigger>

            {/* Dropdown Content */}
            <DropdownMenuContent
                align="end"
                className="w-56 rounded-xl p-2 shadow-lg bg-background border border-white/10 text-foreground">
                {/* User Info */}
                <div className="px-2 py-1.5">
                    <p className="text-sm font-medium">{data.username}</p>
                    <p className="text-xs text-gray-400">{data.email}</p>
                </div>
                <DropdownMenuSeparator className="bg-white/10" />
                <DropdownMenuSub>
                    <DropdownMenuSubTrigger className="text-foreground/80 focus:text-accent">
                        <Palette className="size-4 text-accent" />
                        Event theme
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent className="max-h-80 w-52 overflow-y-auto rounded-xl border border-white/10 bg-background p-1.5 text-foreground shadow-xl">
                        <DropdownMenuLabel className="px-2 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                            Choose appearance
                        </DropdownMenuLabel>
                        <DropdownMenuRadioGroup
                            value={preference}
                            onValueChange={(value) => {
                                if (themeOptions.some((option) => option.value === value)) {
                                    setPreference(value as ThemePreference)
                                }
                            }}>
                            {themeOptions.map((option) => (
                                <DropdownMenuRadioItem key={option.value} value={option.value} className="min-h-8 gap-2.5">
                                    <span
                                        className="size-2 rounded-full"
                                        style={{backgroundColor: option.color ?? "transparent"}}
                                    />
                                    {option.label}
                                </DropdownMenuRadioItem>
                            ))}
                        </DropdownMenuRadioGroup>
                    </DropdownMenuSubContent>
                </DropdownMenuSub>
                <DropdownMenuSeparator className="bg-white/10" />
                <DropdownMenuItem
                    className="text-accent hover:bg-accent hover:text-foreground"
                    onClick={() => handleLogout()}>
                    Logout
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
