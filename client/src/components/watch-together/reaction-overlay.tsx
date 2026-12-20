import type {ReactionBurst} from "@/components/watch-together/types"

type ReactionOverlayProps = {
    reactions: ReactionBurst[]
}

export default function ReactionOverlay({reactions}: ReactionOverlayProps) {
    if (reactions.length === 0) return null

    return (
        <div
            className="pointer-events-none absolute inset-0 overflow-hidden z-30"
            aria-hidden="true">
            {reactions.map((burst) => (
                <div
                    key={burst.id}
                    className="absolute bottom-4 flex flex-col items-center animate-reaction-float"
                    style={{left: `${burst.xOffset}%`}}>
                    <span className="text-3xl drop-shadow-lg select-none">
                        {burst.emoji}
                    </span>
                    <span className="mt-0.5 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white/90 whitespace-nowrap">
                        {burst.username}
                    </span>
                </div>
            ))}
        </div>
    )
}
