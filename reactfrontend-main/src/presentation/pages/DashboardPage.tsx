import { WebsiteLayout } from "presentation/layouts/WebsiteLayout";
import { Fragment, memo } from "react";
import { Seo } from "@presentation/components/ui/Seo";
import { useIntl } from "react-intl";
import {
    Box, Card, CardContent, Typography, Grid, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, Paper, CircularProgress
} from "@mui/material";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import { useGetDashboardStats, useGetTopProjects, useGetTopCompanies, useGetMonthlyDonations } from "@infrastructure/apis/api-management/dashboard";

const StatCard = ({ title, value }: { title: string; value: string | number }) => (
    <Card sx={{ height: "100%" }}>
        <CardContent>
            <Typography color="text.secondary" gutterBottom variant="body2">{title}</Typography>
            <Typography variant="h4" component="div">{value}</Typography>
        </CardContent>
    </Card>
);

export const DashboardPage = memo(() => {
    const { formatMessage } = useIntl();
    const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
    const { data: topProjects, isLoading: topProjectsLoading } = useGetTopProjects();
    const { data: topCompanies, isLoading: topCompaniesLoading } = useGetTopCompanies();
    const { data: monthlyDonations, isLoading: monthlyLoading } = useGetMonthlyDonations();

    if (statsLoading) {
        return <WebsiteLayout><Box sx={{ display: "flex", justifyContent: "center", p: 4 }}><CircularProgress /></Box></WebsiteLayout>;
    }

    return <Fragment>
        <Seo title="MobyLab Web App | Dashboard" />
        <WebsiteLayout>
            <Box sx={{ padding: "0px 50px" }}>
                <Typography variant="h5" sx={{ mb: 3 }}>{formatMessage({ id: "globals.dashboard" })}</Typography>

                {/* Stats Cards */}
                <Grid container spacing={3} sx={{ mb: 4 }}>
                    <Grid item xs={12} sm={6} md={2}>
                        <StatCard title={formatMessage({ id: "globals.totalProjects" })} value={stats?.totalProjects ?? 0} />
                    </Grid>
                    <Grid item xs={12} sm={6} md={2}>
                        <StatCard title={formatMessage({ id: "globals.totalCompanies" })} value={stats?.totalCompanies ?? 0} />
                    </Grid>
                    <Grid item xs={12} sm={6} md={2}>
                        <StatCard title={formatMessage({ id: "globals.totalDonations" })} value={stats?.totalDonations ?? 0} />
                    </Grid>
                    <Grid item xs={12} sm={6} md={2}>
                        <StatCard title={formatMessage({ id: "globals.totalRaised" })} value={Number(stats?.totalRaised ?? 0).toLocaleString() + " RON"} />
                    </Grid>
                    <Grid item xs={12} sm={6} md={2}>
                        <StatCard title={formatMessage({ id: "globals.totalBudget" })} value={Number(stats?.totalBudget ?? 0).toLocaleString() + " RON"} />
                    </Grid>
                    <Grid item xs={12} sm={6} md={2}>
                        <StatCard title={formatMessage({ id: "globals.profit" })} value={Number(stats?.profit ?? 0).toLocaleString() + " RON"} />
                    </Grid>
                </Grid>

                <Grid container spacing={3}>
                    {/* Top Projects Bar Chart */}
                    <Grid item xs={12} md={6}>
                        <Paper sx={{ p: 2 }}>
                            <Typography variant="h6" sx={{ mb: 2 }}>{formatMessage({ id: "globals.topProjects" })}</Typography>
                            {topProjectsLoading ? <CircularProgress /> : (
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={topProjects || []}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                                        <YAxis />
                                        <Tooltip />
                                        <Bar dataKey="totalRaised" fill="#1976d2" name="Total Raised" />
                                    </BarChart>
                                </ResponsiveContainer>
                            )}
                        </Paper>
                    </Grid>

                    {/* Monthly Donations Line Chart */}
                    <Grid item xs={12} md={6}>
                        <Paper sx={{ p: 2 }}>
                            <Typography variant="h6" sx={{ mb: 2 }}>{formatMessage({ id: "globals.monthlyDonations" })}</Typography>
                            {monthlyLoading ? <CircularProgress /> : (
                                <ResponsiveContainer width="100%" height={300}>
                                    <LineChart data={monthlyDonations || []}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                                        <YAxis />
                                        <Tooltip />
                                        <Line type="monotone" dataKey="total" stroke="#1976d2" name="Total" strokeWidth={2} />
                                    </LineChart>
                                </ResponsiveContainer>
                            )}
                        </Paper>
                    </Grid>

                    {/* Top Companies Table */}
                    <Grid item xs={12}>
                        <Paper sx={{ p: 2 }}>
                            <Typography variant="h6" sx={{ mb: 2 }}>{formatMessage({ id: "globals.topCompanies" })}</Typography>
                            {topCompaniesLoading ? <CircularProgress /> : (
                                <TableContainer>
                                    <Table>
                                        <TableHead>
                                            <TableRow>
                                                <TableCell>#</TableCell>
                                                <TableCell>{formatMessage({ id: "globals.name" })}</TableCell>
                                                <TableCell align="right">{formatMessage({ id: "globals.totalDonated" })}</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {(topCompanies || []).length === 0 && (
                                                <TableRow><TableCell colSpan={3} align="center">{formatMessage({ id: "globals.noData" })}</TableCell></TableRow>
                                            )}
                                            {(topCompanies || []).map((c: any, index: number) => (
                                                <TableRow key={c.id || index}>
                                                    <TableCell>{index + 1}</TableCell>
                                                    <TableCell>{c.name}</TableCell>
                                                    <TableCell align="right">{Number(c.totalDonated || 0).toLocaleString()} RON</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            )}
                        </Paper>
                    </Grid>
                </Grid>
            </Box>
        </WebsiteLayout>
    </Fragment>
});
