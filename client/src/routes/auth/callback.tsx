import {exchangeGoogleCodeAsync} from "@/services/auth.service"
import {useQueryClient} from "@tanstack/react-query"
import {createFileRoute, useNavigate} from "@tanstack/react-router"
import {useEffect, useRef} from "react"

export const Route = createFileRoute("/auth/callback")({
    validateSearch: (search: Record<string, unknown>): {code?: string} => ({
        code: typeof search.code === "string" ? search.code : undefined,
    }),
    component: RouteComponent,
})

function RouteComponent() {
    const {code} = Route.useSearch()
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const hasExchangedRef = useRef(false)

    useEffect(() => {
        if (hasExchangedRef.current) return
        hasExchangedRef.current = true

        if (!code) {
            navigate({to: "/auth/login", replace: true})
            return
        }

        const completeGoogleLogin = async () => {
            try {
                const data = await exchangeGoogleCodeAsync(code)
                queryClient.setQueryData(["auth", "authenticated"], data.user)
                await queryClient.invalidateQueries({
                    queryKey: ["auth", "authenticated"],
                })
                navigate({to: "/anime/browse", replace: true})
            } catch (error) {
                console.log(error)
                navigate({to: "/auth/login", replace: true})
            }
        }

        void completeGoogleLogin()
    }, [code, navigate, queryClient])

    return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
            <p className="text-sm text-muted-foreground">
                Signing you in with Google...
            </p>
        </div>
    )
}
