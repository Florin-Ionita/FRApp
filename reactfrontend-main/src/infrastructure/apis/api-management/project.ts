import { useAppSelector } from "@application/store";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const BASE = import.meta.env.VITE_APP_API_BASE_URL;

const authHeaders = (token: string | null) => ({
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

const getProjectsQueryKey = "getProjectsQuery";
const getProjectQueryKey = "getProjectQuery";

export const useGetProjects = (page: number, pageSize: number, search: string = "") => {
    const { token } = useAppSelector(x => x.profileReducer);
    return {
        ...useQuery({
            queryKey: [getProjectsQueryKey, token, page, pageSize, search],
            queryFn: async () => {
                const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize), ...(search ? { search } : {}) });
                const res = await fetch(`${BASE}/api/v1/projects?${params}`, { headers: authHeaders(token) });
                if (!res.ok) throw new Error("Failed to fetch projects");
                return res.json();
            },
            refetchInterval: Infinity,
            refetchOnWindowFocus: false,
        }),
        queryKey: getProjectsQueryKey,
    };
};

export const useGetProject = (id: string | null) => {
    const { token } = useAppSelector(x => x.profileReducer);
    return {
        ...useQuery({
            queryKey: [getProjectQueryKey, token, id],
            queryFn: async () => {
                const res = await fetch(`${BASE}/api/v1/projects/${id}`, { headers: authHeaders(token) });
                if (!res.ok) throw new Error("Failed to fetch project");
                return res.json();
            },
            refetchInterval: Infinity,
            refetchOnWindowFocus: false,
            enabled: !!id,
        }),
        queryKey: getProjectQueryKey,
    };
};

export const useAddProject = () => {
    const { token } = useAppSelector(x => x.profileReducer);
    const queryClient = useQueryClient();
    return useMutation({
        mutationKey: ["addProjectMutation", token],
        mutationFn: async (data: { name: string; description?: string; goalAmount: number; startDate: string; endDate?: string; status: string }) => {
            const res = await fetch(`${BASE}/api/v1/projects`, {
                method: "POST", headers: authHeaders(token), body: JSON.stringify(data),
            });
            if (!res.ok) throw new Error("Failed to add project");
            const result = await res.json();
            await queryClient.invalidateQueries({ queryKey: [getProjectsQueryKey], type: "all" });
            return result;
        },
    });
};

export const useUpdateProject = () => {
    const { token } = useAppSelector(x => x.profileReducer);
    const queryClient = useQueryClient();
    return useMutation({
        mutationKey: ["updateProjectMutation", token],
        mutationFn: async ({ id, ...data }: { id: string; name: string; description?: string; goalAmount: number; startDate: string; endDate?: string; status: string }) => {
            const res = await fetch(`${BASE}/api/v1/projects/${id}`, {
                method: "PUT", headers: authHeaders(token), body: JSON.stringify(data),
            });
            if (!res.ok) throw new Error("Failed to update project");
            const result = await res.json();
            await queryClient.invalidateQueries({ queryKey: [getProjectsQueryKey], type: "all" });
            await queryClient.invalidateQueries({ queryKey: [getProjectQueryKey], type: "all" });
            return result;
        },
    });
};

export const useDeleteProject = () => {
    const { token } = useAppSelector(x => x.profileReducer);
    const queryClient = useQueryClient();
    return useMutation({
        mutationKey: ["deleteProjectMutation", token],
        mutationFn: async (id: string) => {
            const res = await fetch(`${BASE}/api/v1/projects/${id}`, {
                method: "DELETE", headers: authHeaders(token),
            });
            if (!res.ok) throw new Error("Failed to delete project");
            await queryClient.invalidateQueries({ queryKey: [getProjectsQueryKey], type: "all" });
        },
    });
};
