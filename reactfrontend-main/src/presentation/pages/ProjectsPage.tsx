import { WebsiteLayout } from "presentation/layouts/WebsiteLayout";
import { Fragment, memo, useCallback, useState } from "react";
import { Seo } from "@presentation/components/ui/Seo";
import { useIntl } from "react-intl";
import {
    Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    TablePagination, Paper, TextField, IconButton, Dialog, DialogTitle, DialogContent,
    DialogActions, FormControl, FormLabel, OutlinedInput, FormHelperText, CircularProgress,
    Typography, Select, MenuItem, LinearProgress, Chip
} from "@mui/material";
import { Add, Edit, Delete } from "@mui/icons-material";
import { useGetProjects, useAddProject, useUpdateProject, useDeleteProject } from "@infrastructure/apis/api-management/project";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { toast } from "react-toastify";
import { useAppSelector } from "@application/store";
import useDebounce from "@infrastructure/hooks/useDebounce";

type ProjectForm = {
    name: string;
    description: string;
    goalAmount: number;
    budget: number;
    startDate: string;
    endDate: string;
    status: string;
};

const projectSchema = yup.object().shape({
    name: yup.string().required("Name is required").default(""),
    description: yup.string().default(""),
    goalAmount: yup.number().required("Goal amount is required").positive("Must be positive").default(0),
    budget: yup.number().min(0).default(0),
    startDate: yup.string().required("Start date is required").default(""),
    endDate: yup.string().default(""),
    status: yup.string().required("Status is required").default("DRAFT"),
});

const statusColors: Record<string, "default" | "primary" | "success" | "error"> = {
    DRAFT: "default",
    ACTIVE: "primary",
    COMPLETED: "success",
    CANCELLED: "error",
};

export const ProjectsPage = memo(() => {
    const { formatMessage } = useIntl();
    const { roles } = useAppSelector(x => x.profileReducer);
    const canEdit = roles.includes("ADMIN") || roles.includes("MANAGER");

    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [search, setSearch] = useState("");
    const debouncedSearch = useDebounce(search, 500);
    const { data, isLoading } = useGetProjects(page, pageSize, debouncedSearch);

    const [addOpen, setAddOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedProject, setSelectedProject] = useState<any>(null);

    const addMutation = useAddProject();
    const updateMutation = useUpdateProject();
    const deleteMutation = useDeleteProject();

    const addForm = useForm<ProjectForm>({ resolver: yupResolver(projectSchema), defaultValues: projectSchema.getDefault() });
    const editForm = useForm<ProjectForm>({ resolver: yupResolver(projectSchema), defaultValues: projectSchema.getDefault() });

    const handleAdd = useCallback((formData: ProjectForm) => {
        addMutation.mutate(formData, {
            onSuccess: () => { toast.success(formatMessage({ id: "notifications.messages.addSuccess" })); setAddOpen(false); addForm.reset(); },
            onError: () => toast.error(formatMessage({ id: "notifications.errors.cannotAdd" })),
        });
    }, [addMutation, formatMessage, addForm]);

    const handleEdit = useCallback((formData: ProjectForm) => {
        if (!selectedProject) return;
        updateMutation.mutate({ id: selectedProject.id, ...formData }, {
            onSuccess: () => { toast.success(formatMessage({ id: "notifications.messages.updateSuccess" })); setEditOpen(false); },
            onError: () => toast.error(formatMessage({ id: "notifications.errors.cannotUpdate" })),
        });
    }, [updateMutation, selectedProject, formatMessage]);

    const handleDelete = useCallback(() => {
        if (!selectedProject) return;
        deleteMutation.mutate(selectedProject.id, {
            onSuccess: () => { toast.success(formatMessage({ id: "notifications.messages.deleteSuccess" })); setDeleteOpen(false); },
            onError: () => toast.error(formatMessage({ id: "notifications.errors.cannotDelete" })),
        });
    }, [deleteMutation, selectedProject, formatMessage]);

    const openEdit = (project: any) => {
        setSelectedProject(project);
        editForm.reset({
            name: project.name, description: project.description || "", goalAmount: project.goalAmount,
            budget: project.budget || 0, startDate: project.startDate || "", endDate: project.endDate || "", status: project.status
        });
        setEditOpen(true);
    };

    const openDelete = (project: any) => {
        setSelectedProject(project);
        setDeleteOpen(true);
    };

    const projects = data?.content || [];
    const totalElements = data?.totalElements || 0;

    const ProjectFormFields = ({ form }: { form: any }) => (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            <FormControl fullWidth error={!!form.formState.errors.name}>
                <FormLabel required>{formatMessage({ id: "globals.name" })}</FormLabel>
                <OutlinedInput {...form.register("name")} />
                <FormHelperText>{form.formState.errors.name?.message}</FormHelperText>
            </FormControl>
            <FormControl fullWidth>
                <FormLabel>{formatMessage({ id: "globals.description" })}</FormLabel>
                <OutlinedInput {...form.register("description")} multiline rows={3} />
            </FormControl>
            <FormControl fullWidth error={!!form.formState.errors.goalAmount}>
                <FormLabel required>{formatMessage({ id: "globals.goalAmount" })}</FormLabel>
                <OutlinedInput {...form.register("goalAmount")} type="number" />
                <FormHelperText>{form.formState.errors.goalAmount?.message}</FormHelperText>
            </FormControl>
            <FormControl fullWidth>
                <FormLabel>{formatMessage({ id: "globals.budget" })}</FormLabel>
                <OutlinedInput {...form.register("budget")} type="number" />
            </FormControl>
            <FormControl fullWidth error={!!form.formState.errors.startDate}>
                <TextField
                    {...form.register("startDate")}
                    type="date"
                    label={formatMessage({ id: "globals.startDate" })}
                    InputLabelProps={{ shrink: true }}
                    required
                    error={!!form.formState.errors.startDate}
                    helperText={form.formState.errors.startDate?.message}
                    fullWidth
                />
            </FormControl>
            <FormControl fullWidth>
                <TextField
                    {...form.register("endDate")}
                    type="date"
                    label={formatMessage({ id: "globals.endDate" })}
                    InputLabelProps={{ shrink: true }}
                    fullWidth
                />
            </FormControl>
            <FormControl fullWidth error={!!form.formState.errors.status}>
                <FormLabel required>{formatMessage({ id: "globals.status" })}</FormLabel>
                <Controller name="status" control={form.control} render={({ field }) => (
                    <Select {...field}>
                        <MenuItem value="DRAFT">Draft</MenuItem>
                        <MenuItem value="ACTIVE">Active</MenuItem>
                        <MenuItem value="COMPLETED">Completed</MenuItem>
                        <MenuItem value="CANCELLED">Cancelled</MenuItem>
                    </Select>
                )} />
            </FormControl>
        </Box>
    );

    return <Fragment>
        <Seo title="MobyLab Web App | Projects" />
        <WebsiteLayout>
            <Box sx={{ padding: "0px 50px" }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                    <Typography variant="h5">{formatMessage({ id: "globals.projects" })}</Typography>
                    <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                        <TextField size="small" placeholder={formatMessage({ id: "globals.searchProjects" })} value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} />
                        {canEdit && <Button variant="contained" startIcon={<Add />} onClick={() => { addForm.reset(); setAddOpen(true); }}>
                            {formatMessage({ id: "globals.add" })}
                        </Button>}
                    </Box>
                </Box>

                <TableContainer component={Paper}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>{formatMessage({ id: "globals.name" })}</TableCell>
                                <TableCell align="right">{formatMessage({ id: "globals.goalAmount" })}</TableCell>
                                <TableCell align="right">{formatMessage({ id: "globals.totalRaised" })}</TableCell>
                                <TableCell>{formatMessage({ id: "globals.progress" })}</TableCell>
                                <TableCell>{formatMessage({ id: "globals.status" })}</TableCell>
                                <TableCell>{formatMessage({ id: "globals.startDate" })}</TableCell>
                                {canEdit && <TableCell>{formatMessage({ id: "globals.actions" })}</TableCell>}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {isLoading && <TableRow><TableCell colSpan={7} align="center"><CircularProgress /></TableCell></TableRow>}
                            {!isLoading && projects.length === 0 && <TableRow><TableCell colSpan={7} align="center">{formatMessage({ id: "globals.noData" })}</TableCell></TableRow>}
                            {projects.map((p: any) => {
                                const percent = p.goalAmount > 0 ? Math.min((p.totalRaised || 0) / p.goalAmount * 100, 100) : 0;
                                return (
                                    <TableRow key={p.id} hover sx={{ cursor: "pointer" }} onClick={() => window.location.href = `/projects/${p.id}`}>
                                        <TableCell>{p.name}</TableCell>
                                        <TableCell align="right">{Number(p.goalAmount).toLocaleString()}</TableCell>
                                        <TableCell align="right">{Number(p.totalRaised || 0).toLocaleString()}</TableCell>
                                        <TableCell sx={{ minWidth: 120 }}>
                                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                                <LinearProgress variant="determinate" value={percent} sx={{ flexGrow: 1 }} />
                                                <Typography variant="caption">{percent.toFixed(0)}%</Typography>
                                            </Box>
                                        </TableCell>
                                        <TableCell><Chip label={p.status} color={statusColors[p.status] || "default"} size="small" /></TableCell>
                                        <TableCell>{p.startDate}</TableCell>
                                        {canEdit && <TableCell>
                                            <IconButton size="small" onClick={(e) => { e.stopPropagation(); openEdit(p); }}><Edit fontSize="small" /></IconButton>
                                            <IconButton size="small" onClick={(e) => { e.stopPropagation(); openDelete(p); }}><Delete fontSize="small" /></IconButton>
                                        </TableCell>}
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                    <TablePagination
                        component="div" count={totalElements} page={page}
                        onPageChange={(_, p) => setPage(p)} rowsPerPage={pageSize}
                        onRowsPerPageChange={(e) => { setPageSize(parseInt(e.target.value)); setPage(0); }}
                        rowsPerPageOptions={[5, 10, 25]}
                    />
                </TableContainer>

                {/* Add Dialog */}
                <Dialog open={addOpen} onClose={() => setAddOpen(false)} maxWidth="sm" fullWidth>
                    <form onSubmit={addForm.handleSubmit(handleAdd)}>
                        <DialogTitle>{formatMessage({ id: "globals.addProject" })}</DialogTitle>
                        <DialogContent><ProjectFormFields form={addForm} /></DialogContent>
                        <DialogActions>
                            <Button onClick={() => setAddOpen(false)}>{formatMessage({ id: "globals.cancel" })}</Button>
                            <Button type="submit" variant="contained" disabled={addMutation.isPending}>
                                {addMutation.isPending ? <CircularProgress size={24} /> : formatMessage({ id: "globals.save" })}
                            </Button>
                        </DialogActions>
                    </form>
                </Dialog>

                {/* Edit Dialog */}
                <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="sm" fullWidth>
                    <form onSubmit={editForm.handleSubmit(handleEdit)}>
                        <DialogTitle>{formatMessage({ id: "globals.editProject" })}</DialogTitle>
                        <DialogContent><ProjectFormFields form={editForm} /></DialogContent>
                        <DialogActions>
                            <Button onClick={() => setEditOpen(false)}>{formatMessage({ id: "globals.cancel" })}</Button>
                            <Button type="submit" variant="contained" disabled={updateMutation.isPending}>
                                {updateMutation.isPending ? <CircularProgress size={24} /> : formatMessage({ id: "globals.save" })}
                            </Button>
                        </DialogActions>
                    </form>
                </Dialog>

                {/* Delete Confirm Dialog */}
                <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)}>
                    <DialogTitle>{formatMessage({ id: "globals.delete" })}</DialogTitle>
                    <DialogContent><Typography>{formatMessage({ id: "globals.deleteConfirm" })}</Typography></DialogContent>
                    <DialogActions>
                        <Button onClick={() => setDeleteOpen(false)}>{formatMessage({ id: "globals.cancel" })}</Button>
                        <Button onClick={handleDelete} color="error" variant="contained" disabled={deleteMutation.isPending}>
                            {deleteMutation.isPending ? <CircularProgress size={24} /> : formatMessage({ id: "globals.delete" })}
                        </Button>
                    </DialogActions>
                </Dialog>
            </Box>
        </WebsiteLayout>
    </Fragment>
});
