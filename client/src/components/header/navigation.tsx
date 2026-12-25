import {Link} from "@tanstack/react-router"

export default function Navigation({
    label,
    path,
}: {
    label: string
    path: string
}) {
    return (
        <Link
            to={path}
            className="rounded-lg px-2.5 py-2 text-sm text-foreground/70 hover:bg-accent/10 hover:text-accent transition"
            activeProps={{
                className:
                    "rounded-lg bg-accent/15 px-2.5 py-2 text-accent font-semibold ring-1 ring-inset ring-accent/30",
            }}>
            {label}
        </Link>
    )
}
