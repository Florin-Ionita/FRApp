import { WebsiteLayout } from "presentation/layouts/WebsiteLayout";
import { Fragment, memo, useCallback, useState } from "react";
import { Seo } from "@presentation/components/ui/Seo";
import { useIntl } from "react-intl";
import {
    Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    TablePagination, Paper, IconButton, Dialog, DialogTitle, DialogContent,
    DialogActions, FormControl, FormLabel, OutlinedInput, FormHelperText, CircularProgress,
    Typography, Select, MenuItem, TextField
} from "@mui/material";
import { Add, Delete } from "@mui/icons-material";
import { useGetDonations, useAddDonation, useDeleteDonation } from "@infrastructure/apis/api-management/donation";
import { useGetCompanies } from "@infrastructure/apis/api-management/company";
import { useGetProjects } from "@infrastructure/apis/api-management/project";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { toast } from "react-toastify";
import { useAppSelector } from "@application/store";

type DonationForm = {
    companyId: string;
    projectId: string;
    amount: number;
    donationDate: string;
    notes: string;
};

const donationSchema = yup.object().shape({
    companyId: yup.string().required("Company is required").default(""),
    projectId: yup.string().required("Project is required").default(""),
    amount: yup.number().required("Amount is required").positive("Must be positive").default(0),
    donationDate: yup.string().required("Date is required").default(""),
    notes: yup.string().default(""),
});

export const DonationsPage = memo(() => {
    const { formatMessage } = useIntl();
    const { roles } = useAppSelector(x => x.profileReducer);
    const canEdit = roles.includes("ADMIN") || roles.includes("MANAGER");

    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const { data, isLoading } = useGetDonations(page, pageSize);

    const [addOpen, setAddOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedDonation, setSelectedDonation] = useState<any>(null);

    const { data: companiesData } = useGetCompanies(0, 100);
    const { data: projectsData } = useGetProjects(0, 100);

    const addMutation = useAddDonation();
    const deleteMutation = useDeleteDonation();

    const addForm = useForm<DonationForm>({ resolver: yupResolver(donationSchema), defaultValues: donationSchema.getDefault() });

    const handleAdd = useCallback((formData: DonationForm) => {
        addMutation.mutate(formData, {
            onSuccess: () => { toast.success(formatMessage({ id: "notifications.messages.addSuccess" })); setAddOpen(false); addForm.reset(); },
            onError: () => toast.error(formatMessage({ id: "notifications.errors.cannotAdd" })),
        });
    }, [addMutation, formatMessage, addForm]);

    const handleDelete = useCallback(() => {
        if (!selectedDonation) return;
        deleteMutation.mutate(selectedDonation.id, {
            onSuccess: () => { toast.success(formatMessage({ id: "notifications.messages.deleteSuccess" })); setDeleteOpen(false); },
            onError: () => toast.error(formatMessage({ id: "notifications.errors.cannotDelete" })),
        });
    }, [deleteMutation, selectedDonation, formatMessage]);

    const donations = data?.content || [];
    const totalElements = data?.totalElements || 0;
    const companies = companiesData?.content || [];
    const projects = projectsData?.content || [];

    return <Fragment>
        <Seo title="MobyLab Web App | Sponsorships" />
        <WebsiteLayout>
            <Box sx={{ padding: "0px 50px" }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                    <Typography variant="h5">{formatMessage({ id: "globals.donations" })}</Typography>
                    {canEdit && <Button variant="contained" startIcon={<Add />} onClick={() => { addForm.reset(); setAddOpen(true); }}>
                        {formatMessage({ id: "globals.addDonation" })}
                    </Button>}
                </Box>

                <TableContainer component={Paper}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>{formatMessage({ id: "globals.company" })}</TableCell>
                                <TableCell>{formatMessage({ id: "globals.project" })}</TableCell>
                                <TableCell align="right">{formatMessage({ id: "globals.amount" })}</TableCell>
                                <TableCell>{formatMessage({ id: "globals.donationDate" })}</TableCell>
                                <TableCell>{formatMessage({ id: "globals.notes" })}</TableCell>
                                {canEdit && <TableCell>{formatMessage({ id: "globals.actions" })}</TableCell>}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {isLoading && <TableRow><TableCell colSpan={6} align="center"><CircularProgress /></TableCell></TableRow>}
                            {!isLoading && donations.length === 0 && <TableRow><TableCell colSpan={6} align="center">{formatMessage({ id: "globals.noData" })}</TableCell></TableRow>}
                            {donations.map((d: any) => (
                                <TableRow key={d.id} hover>
                                    <TableCell>{d.companyName || d.companyId}</TableCell>
                                    <TableCell>{d.projectName || d.projectId}</TableCell>
                                    <TableCell align="right">{Number(d.amount).toLocaleString()}</TableCell>
                                    <TableCell>{d.donationDate}</TableCell>
                                    <TableCell>{d.notes || "-"}</TableCell>
                                    {canEdit && <TableCell>
                                        <IconButton size="small" onClick={() => { setSelectedDonation(d); setDeleteOpen(true); }}><Delete fontSize="small" /></IconButton>
                                    </TableCell>}
                                </TableRow>
                            ))}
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
                        <DialogTitle>{formatMessage({ id: "globals.addDonation" })}</DialogTitle>
                        <DialogContent>
                            <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
                                <FormControl fullWidth error={!!addForm.formState.errors.companyId}>
                                    <FormLabel required>{formatMessage({ id: "globals.company" })}</FormLabel>
                                    <Controller name="companyId" control={addForm.control} render={({ field }) => (
                                        <Select {...field}>
                                            {companies.map((c: any) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
                                        </Select>
                                    )} />
                                    <FormHelperText>{addForm.formState.errors.companyId?.message}</FormHelperText>
                                </FormControl>
                                <FormControl fullWidth error={!!addForm.formState.errors.projectId}>
                                    <FormLabel required>{formatMessage({ id: "globals.project" })}</FormLabel>
                                    <Controller name="projectId" control={addForm.control} render={({ field }) => (
                                        <Select {...field}>
                                            {projects.map((p: any) => <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>)}
                                        </Select>
                                    )} />
                                    <FormHelperText>{addForm.formState.errors.projectId?.message}</FormHelperText>
                                </FormControl>
                                <FormControl fullWidth error={!!addForm.formState.errors.amount}>
                                    <FormLabel required>{formatMessage({ id: "globals.amount" })}</FormLabel>
                                    <OutlinedInput {...addForm.register("amount")} type="number" />
                                    <FormHelperText>{addForm.formState.errors.amount?.message}</FormHelperText>
                                </FormControl>
                                <FormControl fullWidth error={!!addForm.formState.errors.donationDate}>
                                    <TextField
                                        {...addForm.register("donationDate")}
                                        type="date"
                                        label={formatMessage({ id: "globals.donationDate" })}
                                        InputLabelProps={{ shrink: true }}
                                        required
                                        error={!!addForm.formState.errors.donationDate}
                                        helperText={addForm.formState.errors.donationDate?.message}
                                        fullWidth
                                    />
                                </FormControl>
                                <FormControl fullWidth>
                                    <FormLabel>{formatMessage({ id: "globals.notes" })}</FormLabel>
                                    <OutlinedInput {...addForm.register("notes")} multiline rows={2} />
                                </FormControl>
                            </Box>
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={() => setAddOpen(false)}>{formatMessage({ id: "globals.cancel" })}</Button>
                            <Button type="submit" variant="contained" disabled={addMutation.isPending}>
                                {addMutation.isPending ? <CircularProgress size={24} /> : formatMessage({ id: "globals.save" })}
                            </Button>
                        </DialogActions>
                    </form>
                </Dialog>

                {/* Delete Confirm */}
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
