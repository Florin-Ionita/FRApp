import { WebsiteLayout } from "presentation/layouts/WebsiteLayout";
import { Fragment, memo, useCallback, useState } from "react";
import { Seo } from "@presentation/components/ui/Seo";
import { useIntl } from "react-intl";
import {
    Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    TablePagination, Paper, TextField, IconButton, Dialog, DialogTitle, DialogContent,
    DialogActions, FormControl, FormLabel, OutlinedInput, FormHelperText, CircularProgress,
    Typography
} from "@mui/material";
import { Add, Edit, Delete } from "@mui/icons-material";
import { useGetCompanies, useAddCompany, useUpdateCompany, useDeleteCompany } from "@infrastructure/apis/api-management/company";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { toast } from "react-toastify";
import { useAppSelector } from "@application/store";
import useDebounce from "@infrastructure/hooks/useDebounce";

type CompanyForm = {
    name: string;
    industry: string;
    address: string;
    phone: string;
    website: string;
};

const companySchema = yup.object().shape({
    name: yup.string().required("Name is required").default(""),
    industry: yup.string().default(""),
    address: yup.string().default(""),
    phone: yup.string().default(""),
    website: yup.string().default(""),
});

export const CompaniesPage = memo(() => {
    const { formatMessage } = useIntl();
    const { roles } = useAppSelector(x => x.profileReducer);
    const canEdit = roles.includes("ADMIN") || roles.includes("MANAGER");

    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [search, setSearch] = useState("");
    const debouncedSearch = useDebounce(search, 500);
    const { data, isLoading } = useGetCompanies(page, pageSize, debouncedSearch);

    const [addOpen, setAddOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedCompany, setSelectedCompany] = useState<any>(null);

    const addMutation = useAddCompany();
    const updateMutation = useUpdateCompany();
    const deleteMutation = useDeleteCompany();

    const addForm = useForm<CompanyForm>({ resolver: yupResolver(companySchema), defaultValues: companySchema.getDefault() });
    const editForm = useForm<CompanyForm>({ resolver: yupResolver(companySchema), defaultValues: companySchema.getDefault() });

    const handleAdd = useCallback((formData: CompanyForm) => {
        addMutation.mutate(formData, {
            onSuccess: () => { toast.success(formatMessage({ id: "notifications.messages.addSuccess" })); setAddOpen(false); addForm.reset(); },
            onError: () => toast.error(formatMessage({ id: "notifications.errors.cannotAdd" })),
        });
    }, [addMutation, formatMessage, addForm]);

    const handleEdit = useCallback((formData: CompanyForm) => {
        if (!selectedCompany) return;
        updateMutation.mutate({ id: selectedCompany.id, ...formData }, {
            onSuccess: () => { toast.success(formatMessage({ id: "notifications.messages.updateSuccess" })); setEditOpen(false); },
            onError: () => toast.error(formatMessage({ id: "notifications.errors.cannotUpdate" })),
        });
    }, [updateMutation, selectedCompany, formatMessage]);

    const handleDelete = useCallback(() => {
        if (!selectedCompany) return;
        deleteMutation.mutate(selectedCompany.id, {
            onSuccess: () => { toast.success(formatMessage({ id: "notifications.messages.deleteSuccess" })); setDeleteOpen(false); },
            onError: () => toast.error(formatMessage({ id: "notifications.errors.cannotDelete" })),
        });
    }, [deleteMutation, selectedCompany, formatMessage]);

    const openEdit = (company: any) => {
        setSelectedCompany(company);
        editForm.reset({ name: company.name, industry: company.industry || "", address: company.address || "", phone: company.phone || "", website: company.website || "" });
        setEditOpen(true);
    };

    const openDelete = (company: any) => {
        setSelectedCompany(company);
        setDeleteOpen(true);
    };

    const companies = data?.content || [];
    const totalElements = data?.totalElements || 0;

    return <Fragment>
        <Seo title="MobyLab Web App | Companies" />
        <WebsiteLayout>
            <Box sx={{ padding: "0px 50px" }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                    <Typography variant="h5">{formatMessage({ id: "globals.companies" })}</Typography>
                    <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                        <TextField
                            size="small"
                            placeholder={formatMessage({ id: "globals.searchCompanies" })}
                            value={search}
                            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
                        />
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
                                <TableCell>{formatMessage({ id: "globals.industry" })}</TableCell>
                                <TableCell>{formatMessage({ id: "globals.phone" })}</TableCell>
                                <TableCell>{formatMessage({ id: "globals.website" })}</TableCell>
                                <TableCell align="right">{formatMessage({ id: "globals.totalDonated" })}</TableCell>
                                {canEdit && <TableCell>{formatMessage({ id: "globals.actions" })}</TableCell>}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {isLoading && <TableRow><TableCell colSpan={6} align="center"><CircularProgress /></TableCell></TableRow>}
                            {!isLoading && companies.length === 0 && <TableRow><TableCell colSpan={6} align="center">{formatMessage({ id: "globals.noData" })}</TableCell></TableRow>}
                            {companies.map((c: any) => (
                                <TableRow key={c.id} hover sx={{ cursor: "pointer" }} onClick={() => window.location.href = `/companies/${c.id}`}>
                                    <TableCell>{c.name}</TableCell>
                                    <TableCell>{c.industry || "-"}</TableCell>
                                    <TableCell>{c.phone || "-"}</TableCell>
                                    <TableCell>{c.website || "-"}</TableCell>
                                    <TableCell align="right">{c.totalDonated != null ? Number(c.totalDonated).toLocaleString() : "0"}</TableCell>
                                    {canEdit && <TableCell>
                                        <IconButton size="small" onClick={(e) => { e.stopPropagation(); openEdit(c); }}><Edit fontSize="small" /></IconButton>
                                        <IconButton size="small" onClick={(e) => { e.stopPropagation(); openDelete(c); }}><Delete fontSize="small" /></IconButton>
                                    </TableCell>}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                    <TablePagination
                        component="div"
                        count={totalElements}
                        page={page}
                        onPageChange={(_, p) => setPage(p)}
                        rowsPerPage={pageSize}
                        onRowsPerPageChange={(e) => { setPageSize(parseInt(e.target.value)); setPage(0); }}
                        rowsPerPageOptions={[5, 10, 25]}
                    />
                </TableContainer>

                {/* Add Dialog */}
                <Dialog open={addOpen} onClose={() => setAddOpen(false)} maxWidth="sm" fullWidth>
                    <form onSubmit={addForm.handleSubmit(handleAdd)}>
                        <DialogTitle>{formatMessage({ id: "globals.addCompany" })}</DialogTitle>
                        <DialogContent>
                            <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
                                <FormControl fullWidth error={!!addForm.formState.errors.name}>
                                    <FormLabel required>{formatMessage({ id: "globals.name" })}</FormLabel>
                                    <OutlinedInput {...addForm.register("name")} />
                                    <FormHelperText>{addForm.formState.errors.name?.message}</FormHelperText>
                                </FormControl>
                                <FormControl fullWidth>
                                    <FormLabel>{formatMessage({ id: "globals.industry" })}</FormLabel>
                                    <OutlinedInput {...addForm.register("industry")} />
                                </FormControl>
                                <FormControl fullWidth>
                                    <FormLabel>{formatMessage({ id: "globals.address" })}</FormLabel>
                                    <OutlinedInput {...addForm.register("address")} />
                                </FormControl>
                                <FormControl fullWidth>
                                    <FormLabel>{formatMessage({ id: "globals.phone" })}</FormLabel>
                                    <OutlinedInput {...addForm.register("phone")} />
                                </FormControl>
                                <FormControl fullWidth>
                                    <FormLabel>{formatMessage({ id: "globals.website" })}</FormLabel>
                                    <OutlinedInput {...addForm.register("website")} />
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

                {/* Edit Dialog */}
                <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="sm" fullWidth>
                    <form onSubmit={editForm.handleSubmit(handleEdit)}>
                        <DialogTitle>{formatMessage({ id: "globals.editCompany" })}</DialogTitle>
                        <DialogContent>
                            <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
                                <FormControl fullWidth error={!!editForm.formState.errors.name}>
                                    <FormLabel required>{formatMessage({ id: "globals.name" })}</FormLabel>
                                    <OutlinedInput {...editForm.register("name")} />
                                    <FormHelperText>{editForm.formState.errors.name?.message}</FormHelperText>
                                </FormControl>
                                <FormControl fullWidth>
                                    <FormLabel>{formatMessage({ id: "globals.industry" })}</FormLabel>
                                    <OutlinedInput {...editForm.register("industry")} />
                                </FormControl>
                                <FormControl fullWidth>
                                    <FormLabel>{formatMessage({ id: "globals.address" })}</FormLabel>
                                    <OutlinedInput {...editForm.register("address")} />
                                </FormControl>
                                <FormControl fullWidth>
                                    <FormLabel>{formatMessage({ id: "globals.phone" })}</FormLabel>
                                    <OutlinedInput {...editForm.register("phone")} />
                                </FormControl>
                                <FormControl fullWidth>
                                    <FormLabel>{formatMessage({ id: "globals.website" })}</FormLabel>
                                    <OutlinedInput {...editForm.register("website")} />
                                </FormControl>
                            </Box>
                        </DialogContent>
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
                    <DialogContent>
                        <Typography>{formatMessage({ id: "globals.deleteConfirm" })}</Typography>
                    </DialogContent>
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
