import { WebsiteLayout } from "presentation/layouts/WebsiteLayout";
import { Fragment, memo } from "react";
import { Seo } from "@presentation/components/ui/Seo";
import { useIntl } from "react-intl";
import { useParams, useNavigate } from "react-router-dom";
import {
    Box, Typography, Paper, CircularProgress, Button, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, Chip, LinearProgress, Grid, Card, CardContent
} from "@mui/material";
import { ArrowBack } from "@mui/icons-material";
import { useGetProject } from "@infrastructure/apis/api-management/project";
import { useGetDonationsByProject } from "@infrastructure/apis/api-management/donation";

const statusColors: Record<string, "default" | "primary" | "success" | "error"> = {
    DRAFT: "default",
    ACTIVE: "primary",
    COMPLETED: "success",
    CANCELLED: "error",
};

export const ProjectDetailPage = memo(() => {
    const { formatMessage } = useIntl();
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { data: project, isLoading } = useGetProject(id || null);
    const { data: donations } = useGetDonationsByProject(id || null);

    if (isLoading) {
        return <WebsiteLayout><Box sx={{ display: "flex", justifyContent: "center", p: 4 }}><CircularProgress /></Box></WebsiteLayout>;
    }

    if (!project) {
        return <WebsiteLayout><Box sx={{ p: 4 }}><Typography>Project not found</Typography></Box></WebsiteLayout>;
    }

    const totalRaised = Number(project.totalRaised || 0);
    const goalAmount = Number(project.goalAmount || 0);
    const percent = goalAmount > 0 ? Math.min((totalRaised / goalAmount) * 100, 100) : 0;

    return <Fragment>
        <Seo title={`MobyLab Web App | ${project.name}`} />
        <WebsiteLayout>
            <Box sx={{ padding: "0px 50px" }}>
                <Button startIcon={<ArrowBack />} onClick={() => navigate("/projects")} sx={{ mb: 2 }}>
                    {formatMessage({ id: "globals.back" })}
                </Button>

                {/* Project Info */}
                <Paper sx={{ p: 3, mb: 3 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                        <Typography variant="h5">{project.name}</Typography>
                        <Chip label={project.status} color={statusColors[project.status] || "default"} />
                    </Box>

                    {project.description && (
                        <Typography color="text.secondary" sx={{ mb: 2 }}>{project.description}</Typography>
                    )}

                    <Grid container spacing={2} sx={{ mb: 3 }}>
                        <Grid item xs={6} sm={2}>
                            <Card variant="outlined">
                                <CardContent>
                                    <Typography color="text.secondary" variant="body2">{formatMessage({ id: "globals.goalAmount" })}</Typography>
                                    <Typography variant="h6">{goalAmount.toLocaleString()} RON</Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={6} sm={2}>
                            <Card variant="outlined">
                                <CardContent>
                                    <Typography color="text.secondary" variant="body2">{formatMessage({ id: "globals.totalRaised" })}</Typography>
                                    <Typography variant="h6">{totalRaised.toLocaleString()} RON</Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={6} sm={2}>
                            <Card variant="outlined">
                                <CardContent>
                                    <Typography color="text.secondary" variant="body2">{formatMessage({ id: "globals.budget" })}</Typography>
                                    <Typography variant="h6">{project.budget != null ? Number(project.budget).toLocaleString() + " RON" : "-"}</Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={6} sm={2}>
                            <Card variant="outlined">
                                <CardContent>
                                    <Typography color="text.secondary" variant="body2">{formatMessage({ id: "globals.startDate" })}</Typography>
                                    <Typography variant="h6">{project.startDate}</Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={6} sm={2}>
                            <Card variant="outlined">
                                <CardContent>
                                    <Typography color="text.secondary" variant="body2">{formatMessage({ id: "globals.endDate" })}</Typography>
                                    <Typography variant="h6">{project.endDate || "-"}</Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>

                    {/* Progress Bar */}
                    <Box sx={{ mb: 1 }}>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                            {formatMessage({ id: "globals.progress" })}: {percent.toFixed(1)}%
                        </Typography>
                        <LinearProgress variant="determinate" value={percent} sx={{ height: 10, borderRadius: 5 }} />
                    </Box>

                    {project.managerName && (
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                            {formatMessage({ id: "globals.manager" })}: {project.managerName}
                        </Typography>
                    )}
                </Paper>

                {/* Donations List */}
                <Paper sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom>{formatMessage({ id: "globals.donations" })}</Typography>
                    <TableContainer>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>{formatMessage({ id: "globals.company" })}</TableCell>
                                    <TableCell align="right">{formatMessage({ id: "globals.amount" })}</TableCell>
                                    <TableCell>{formatMessage({ id: "globals.date" })}</TableCell>
                                    <TableCell>{formatMessage({ id: "globals.notes" })}</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {(!donations?.content || donations.content.length === 0) && (
                                    <TableRow><TableCell colSpan={4} align="center">{formatMessage({ id: "globals.noData" })}</TableCell></TableRow>
                                )}
                                {(donations?.content || []).map((d: any) => (
                                    <TableRow key={d.id}>
                                        <TableCell>{d.companyName || d.companyId}</TableCell>
                                        <TableCell align="right">{Number(d.amount).toLocaleString()}</TableCell>
                                        <TableCell>{d.donationDate}</TableCell>
                                        <TableCell>{d.notes || "-"}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Paper>
            </Box>
        </WebsiteLayout>
    </Fragment>
});
