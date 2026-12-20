const BASE_URL = "https://api.anipub.xyz"

async function request(path: string) {
    const response = await fetch(`${BASE_URL}${path}`, {
        headers: {"Content-Type": "application/json"},
    })
    if (!response.ok) {
        throw new Error(`AniPub API error [${response.status}]: ${response.statusText}`)
    }
    return response.json()
}

function fixImages<T>(value: T): T {
    if (!value || typeof value !== "object") return value
    if (Array.isArray(value)) return value.map(fixImages) as T

    const result = {...value} as Record<string, unknown>
    for (const key of ["ImagePath", "Cover", "Image", "image"]) {
        const image = result[key]
        if (typeof image === "string" && image && !/^https?:\/\//i.test(image)) {
            result[key] = `https://anipub.xyz/${image.replace(/^\/+/, "")}`
        }
    }
    return result as T
}

export async function getInfo(id: number) {
    return fixImages(await request(`/api/info/${encodeURIComponent(id)}`)) as any
}

export async function getTopRated(page: number = 1) {
    const data = await request(`/api/findbyrating?page=${page}`) as any
    if (Array.isArray(data.AniData)) data.AniData = data.AniData.map(fixImages)
    return data
}

export async function searchAll(query: string, page: number = 1) {
    const data = await request(`/api/searchall/${encodeURIComponent(query)}?page=${page}`) as any
    if (Array.isArray(data.AniData)) data.AniData = data.AniData.map(fixImages)
    return data
}

export async function findByGenre(genre: string, page: number = 1) {
    const data = await request(`/api/findbyGenre/${encodeURIComponent(genre)}?Page=${page}`) as any
    if (Array.isArray(data.wholePage)) data.wholePage = data.wholePage.map(fixImages)
    return data
}

export async function getStreamingLinks(id: number) {
    const data = await request(`/v1/api/details/${encodeURIComponent(id)}`) as any
    if (!data.local) return data
    const strip = (link?: string) => link?.replace(/^src=/, "")
    return {
        ...data,
        episodes: [
            {ep: 1, src: strip(data.local.link)},
            ...(data.local.ep || []).map((episode: {link?: string}, index: number) => ({
                ep: index + 2,
                src: strip(episode.link),
            })),
        ],
    }
}
