import { useAppSelector } from "@application/store";
import { useQuery } from "@tanstack/react-query";

const BASE = import.meta.env.VITE_APP_API_BASE_URL;

const authHeaders = (token: string | null) => ({
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

export const useGetDashboardStats = () => {
    const { token } = useAppSelector(x => x.profileReducer);
    return useQuery({
        queryKey: ["dashboardStats", token],
        queryFn: async () => {
            const res = await fetch(`${BASE}/api/v1/dashboard/stats`, { headers: authHeaders(token) });
            if (!res.ok) throw new Error("Failed to fetch stats");
            return res.json();
        },
        refetchInterval: Infinity,
        refetchOnWindowFocus: false,
    });
};

export const useGetTopProjects = () => {
    const { token } = useAppSelector(x => x.profileReducer);
    return useQuery({
        queryKey: ["dashboardTopProjects", token],
        queryFn: async () => {
            const res = await fetch(`${BASE}/api/v1/dashboard/top-projects`, { headers: authHeaders(token) });
            if (!res.ok) throw new Error("Failed to fetch top projects");
            return res.json();
        },
        refetchInterval: Infinity,
        refetchOnWindowFocus: false,
    });
};

export const useGetTopCompanies = () => {
    const { token } = useAppSelector(x => x.profileReducer);
    return useQuery({
        queryKey: ["dashboardTopCompanies", token],
        queryFn: async () => {
            const res = await fetch(`${BASE}/api/v1/dashboard/top-companies`, { headers: authHeaders(token) });
            if (!res.ok) throw new Error("Failed to fetch top companies");
            return res.json();
        },
        refetchInterval: Infinity,
        refetchOnWindowFocus: false,
    });
};

export const useGetMonthlyDonations = () => {
    const { token } = useAppSelector(x => x.profileReducer);
    return useQuery({
        queryKey: ["dashboardMonthlyDonations", token],
        queryFn: async () => {
            const res = await fetch(`${BASE}/api/v1/dashboard/monthly-donations`, { headers: authHeaders(token) });
            if (!res.ok) throw new Error("Failed to fetch monthly donations");
            return res.json();
        },
        refetchInterval: Infinity,
        refetchOnWindowFocus: false,
    });
};
