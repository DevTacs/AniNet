import axios from "axios"

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim()
const pointsToLocalhost = configuredApiUrl
    ? /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(?:\/|$)/i.test(configuredApiUrl)
    : false

export const API_URL =
    (!configuredApiUrl || (import.meta.env.PROD && pointsToLocalhost)
        ? "https://aninet-api.onrender.com"
        : configuredApiUrl
    ).replace(/\/+$/, "")

export const api = axios.create({
    baseURL: `${API_URL}/api`,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
})
