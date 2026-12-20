import {Button} from "../ui/button"
import GoogleIcon from "./google-icon"
import {API_URL} from "@/configs/axios.config"

export default function GoogleAuth() {
    return (
        <Button asChild variant="outline" className="w-full border-white/10 bg-white/5 hover:bg-white/10">
            <a href={`${API_URL}/api/auth/google`}>
                <GoogleIcon />
                Continue with Google
            </a>
        </Button>
    )
}
