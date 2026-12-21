import {useState} from "react"

const FALLBACK_IMAGE = "/anime-placeholder.svg"

export default function AnimeImage({
    src,
    alt,
    className,
}: {
    src?: string | null
    alt?: string
    className?: string
}) {
    const [failed, setFailed] = useState(false)
    const imageSrc = src?.trim() && !failed ? src : FALLBACK_IMAGE

    return (
        <img
            src={imageSrc}
            alt={alt ?? "Anime artwork unavailable"}
            className={className}
            onError={() => setFailed(true)}
        />
    )
}
