import {api} from "@/configs/axios.config"
import {createFileRoute, Outlet, redirect} from "@tanstack/react-router"

export const Route = createFileRoute("/auth")({
    component: RouteComponent,
    loader: async ({location}) => {
        if (location.pathname === "/auth/callback") {
            return
        }
        const response = await api.get("/auth/authenticated")
        if (response.data) {
            throw redirect({
                to: "/anime/browse",
            })
        }
    },
})

function RouteComponent() {
    return <Outlet />
}
