import { useAppSelector } from "@application/store";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const BASE = import.meta.env.VITE_APP_API_BASE_URL;

const authHeaders = (token: string | null) => ({
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

const getUsersQueryKey = "getUsersQuery";

export const useGetUsers = (page: number, pageSize: number, search: string = "") => {
    const { token } = useAppSelector(x => x.profileReducer);
    return {
        ...useQuery({
            queryKey: [getUsersQueryKey, token, page, pageSize, search],
            queryFn: async () => {
                const params = new URLSearchParams({ page: String(page - 1), pageSize: String(pageSize), ...(search ? { search } : {}) });
                const res = await fetch(`${BASE}/api/v1/users?${params}`, { headers: authHeaders(token) });
                if (!res.ok) throw new Error("Failed to fetch users");
                return res.json();
            },
            refetchInterval: Infinity,
            refetchOnWindowFocus: false,
        }),
        queryKey: getUsersQueryKey,
    };
};

export const useGetUser = (id: string | null) => {
    const { token } = useAppSelector(x => x.profileReducer);
    return {
        ...useQuery({
            queryKey: ["getUserQuery", token, id],
            queryFn: async () => {
                const res = await fetch(`${BASE}/api/v1/users/${id}`, { headers: authHeaders(token) });
                if (!res.ok) throw new Error("Failed to fetch user");
                return res.json();
            },
            refetchInterval: Infinity,
            refetchOnWindowFocus: false,
            enabled: !!id,
        }),
        queryKey: "getUserQuery",
    };
};

export const useAddUser = () => {
    const { token } = useAppSelector(x => x.profileReducer);
    const queryClient = useQueryClient();
    return useMutation({
        mutationKey: ["addUserMutation", token],
        mutationFn: async (data: { name: string; email: string; password: string; role: string }) => {
            const res = await fetch(`${BASE}/api/v1/users`, {
                method: "POST", headers: authHeaders(token), body: JSON.stringify(data),
            });
            if (!res.ok) throw new Error("Failed to add user");
            const result = await res.json();
            await queryClient.invalidateQueries({ queryKey: [getUsersQueryKey], type: "all" });
            return result;
        },
    });
};

export const useDeleteUser = () => {
    const { token } = useAppSelector(x => x.profileReducer);
    const queryClient = useQueryClient();
    return useMutation({
        mutationKey: ["deleteUserMutation", token],
        mutationFn: async (id: string) => {
            const res = await fetch(`${BASE}/api/v1/users/${id}`, {
                method: "DELETE", headers: authHeaders(token),
            });
            if (!res.ok) throw new Error("Failed to delete user");
            await queryClient.invalidateQueries({ queryKey: [getUsersQueryKey], type: "all" });
        },
    });
};
