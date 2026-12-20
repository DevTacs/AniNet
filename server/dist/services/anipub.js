const BASE_URL = "https://anipub.org";
async function request(path) {
    const response = await fetch(`${BASE_URL}${path}`, {
        headers: { "Content-Type": "application/json" },
    });
    if (!response.ok) {
        throw new Error(`AniPub API error [${response.status}]: ${response.statusText}`);
    }
    return response.json();
}
function fixImages(value) {
    if (!value || typeof value !== "object")
        return value;
    if (Array.isArray(value))
        return value.map(fixImages);
    const result = { ...value };
    for (const key of ["ImagePath", "Cover", "Image", "image"]) {
        const image = result[key];
        if (typeof image === "string" && image && !/^https?:\/\//i.test(image)) {
            result[key] = `https://anipub.org/${image.replace(/^\/+/, "")}`;
        }
    }
    return result;
}
export async function getInfo(id) {
    return fixImages(await request(`/api/info/${encodeURIComponent(id)}`));
}
export async function getTopRated(page = 1) {
    const data = await request(`/api/findbyrating?page=${page}`);
    if (Array.isArray(data.AniData))
        data.AniData = data.AniData.map(fixImages);
    return data;
}
export async function searchAll(query, page = 1) {
    const data = await request(`/api/searchall/${encodeURIComponent(query)}?page=${page}`);
    if (Array.isArray(data.AniData))
        data.AniData = data.AniData.map(fixImages);
    return data;
}
export async function findByGenre(genre, page = 1) {
    const data = await request(`/api/findbyGenre/${encodeURIComponent(genre)}?Page=${page}`);
    if (Array.isArray(data.wholePage))
        data.wholePage = data.wholePage.map(fixImages);
    return data;
}
export async function getStreamingLinks(id) {
    const data = await request(`/v1/api/details/${encodeURIComponent(id)}`);
    if (!data.local)
        return data;
    const strip = (link) => link?.replace(/^src=/, "");
    return {
        ...data,
        episodes: [
            { ep: 1, src: strip(data.local.link) },
            ...(data.local.ep || []).map((episode, index) => ({
                ep: index + 2,
                src: strip(episode.link),
            })),
        ],
    };
}
