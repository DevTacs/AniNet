import axios from "axios"
export const API_URL =
    import.meta.env.VITE_API_URL || "https://aninet-api.onrender.com"

export const api = axios.create({
    baseURL: `${API_URL}/api`,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
})
