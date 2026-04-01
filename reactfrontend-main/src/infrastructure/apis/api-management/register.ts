import { useMutation } from "@tanstack/react-query";

const BASE = import.meta.env.VITE_APP_API_BASE_URL;

export const useRegister = () => {
    return useMutation({
        mutationKey: ["registerMutation"],
        mutationFn: async (data: { email: string; password: string; username: string }) => {
            const res = await fetch(`${BASE}/api/v1/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            if (!res.ok) {
                const err = await res.text();
                throw new Error(err || "Registration failed");
            }
        },
    });
};
