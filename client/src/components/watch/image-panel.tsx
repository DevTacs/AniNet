import type {AnimeInfo} from "@/types/anime.type"
import AnimeImage from "@/components/anime-image"

export default function ImagePanel({data}: {data?: AnimeInfo}) {
    return (
        <div className="flex justify-center md:justify-end">
            <div className="relative aspect-[3/4] w-full max-w-sm overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-xl shadow-black/30">
                <AnimeImage
                    src={data?.imagePath}
                    alt={data?.name}
                    className="w-full h-full object-cover"
                />
            </div>
        </div>
    )
}
