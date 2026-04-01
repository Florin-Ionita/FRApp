import { WebsiteLayout } from "presentation/layouts/WebsiteLayout";
import { Fragment, memo, useCallback, useState } from "react";
import { Seo } from "@presentation/components/ui/Seo";
import { useIntl } from "react-intl";
import { useParams, useNavigate } from "react-router-dom";
import {
    Box, Typography, Paper, CircularProgress, Button, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, Chip, Rating, Grid, Card, CardContent,
    IconButton, Dialog, DialogTitle, DialogContent, DialogActions, FormControl,
    FormLabel, OutlinedInput, FormHelperText
} from "@mui/material";
import { ArrowBack, Add, Edit, Delete } from "@mui/icons-material";
import { useGetCompany } from "@infrastructure/apis/api-management/company";
import { useGetDonationsByCompany } from "@infrastructure/apis/api-management/donation";
import { useGetFeedbackByCompany } from "@infrastructure/apis/api-management/feedback";
import { useGetContactsByCompany, useAddContact, useUpdateContact, useDeleteContact } from "@infrastructure/apis/api-management/contact";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { toast } from "react-toastify";
import { useAppSelector } from "@application/store";

type ContactForm = {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    position: string;
};

const contactSchema = yup.object().shape({
    firstName: yup.string().required("First name is required").default(""),
    lastName: yup.string().required("Last name is required").default(""),
    email: yup.string().default(""),
    phone: yup.string().default(""),
    position: yup.string().default(""),
});

export const CompanyDetailPage = memo(() => {
    const { formatMessage } = useIntl();
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { roles } = useAppSelector(x => x.profileReducer);
    const canEdit = roles.includes("ADMIN") || roles.includes("MANAGER");

    const { data: company, isLoading } = useGetCompany(id || null);
    const { data: donations } = useGetDonationsByCompany(id || null);
    const { data: feedback } = useGetFeedbackByCompany(id || null);
    const { data: contacts } = useGetContactsByCompany(id || null);

    const addContact = useAddContact(id || null);
    const updateContact = useUpdateContact(id || null);
    const deleteContact = useDeleteContact(id || null);

    const [addOpen, setAddOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedContact, setSelectedContact] = useState<any>(null);

    const addForm = useForm<ContactForm>({ resolver: yupResolver(contactSchema), defaultValues: contactSchema.getDefault() });
    const editForm = useForm<ContactForm>({ resolver: yupResolver(contactSchema), defaultValues: contactSchema.getDefault() });

    const handleAdd = useCallback((formData: ContactForm) => {
        addContact.mutate(formData, {
            onSuccess: () => { toast.success(formatMessage({ id: "notifications.messages.addSuccess" })); setAddOpen(false); addForm.reset(); },
            onError: () => toast.error(formatMessage({ id: "notifications.errors.cannotAdd" })),
        });
    }, [addContact, formatMessage, addForm]);

    const handleEdit = useCallback((formData: ContactForm) => {
        if (!selectedContact) return;
        updateContact.mutate({ id: selectedContact.id, ...formData }, {
            onSuccess: () => { toast.success(formatMessage({ id: "notifications.messages.updateSuccess" })); setEditOpen(false); },
            onError: () => toast.error(formatMessage({ id: "notifications.errors.cannotUpdate" })),
        });
    }, [updateContact, selectedContact, formatMessage]);

    const handleDelete = useCallback(() => {
        if (!selectedContact) return;
        deleteContact.mutate(selectedContact.id, {
            onSuccess: () => { toast.success(formatMessage({ id: "notifications.messages.deleteSuccess" })); setDeleteOpen(false); },
            onError: () => toast.error(formatMessage({ id: "notifications.errors.cannotDelete" })),
        });
    }, [deleteContact, selectedContact, formatMessage]);

    const openEdit = (contact: any) => {
        setSelectedContact(contact);
        editForm.reset({
            firstName: contact.firstName, lastName: contact.lastName,
            email: contact.email || "", phone: contact.phone || "", position: contact.position || "",
        });
        setEditOpen(true);
    };

    const ContactFormFields = ({ form }: { form: any }) => (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            <FormControl fullWidth error={!!form.formState.errors.firstName}>
                <FormLabel required>{formatMessage({ id: "globals.firstName" })}</FormLabel>
                <OutlinedInput {...form.register("firstName")} />
                <FormHelperText>{form.formState.errors.firstName?.message}</FormHelperText>
            </FormControl>
            <FormControl fullWidth error={!!form.formState.errors.lastName}>
                <FormLabel required>{formatMessage({ id: "globals.lastName" })}</FormLabel>
                <OutlinedInput {...form.register("lastName")} />
                <FormHelperText>{form.formState.errors.lastName?.message}</FormHelperText>
            </FormControl>
            <FormControl fullWidth>
                <FormLabel>{formatMessage({ id: "globals.email" })}</FormLabel>
                <OutlinedInput {...form.register("email")} />
            </FormControl>
            <FormControl fullWidth>
                <FormLabel>{formatMessage({ id: "globals.phone" })}</FormLabel>
                <OutlinedInput {...form.register("phone")} />
            </FormControl>
            <FormControl fullWidth>
                <FormLabel>{formatMessage({ id: "globals.position" })}</FormLabel>
                <OutlinedInput {...form.register("position")} />
            </FormControl>
        </Box>
    );

    if (isLoading) {
        return <WebsiteLayout><Box sx={{ display: "flex", justifyContent: "center", p: 4 }}><CircularProgress /></Box></WebsiteLayout>;
    }

    if (!company) {
        return <WebsiteLayout><Box sx={{ p: 4 }}><Typography>Company not found</Typography></Box></WebsiteLayout>;
    }

    return <Fragment>
        <Seo title={`MobyLab Web App | ${company.name}`} />
        <WebsiteLayout>
            <Box sx={{ padding: "0px 50px" }}>
                <Button startIcon={<ArrowBack />} onClick={() => navigate("/companies")} sx={{ mb: 2 }}>
                    {formatMessage({ id: "globals.back" })}
                </Button>

                {/* Company Info */}
                <Paper sx={{ p: 3, mb: 3 }}>
                    <Typography variant="h5" gutterBottom>{company.name}</Typography>
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6} md={3}>
                            <Typography color="text.secondary" variant="body2">{formatMessage({ id: "globals.industry" })}</Typography>
                            <Typography>{company.industry || "-"}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Typography color="text.secondary" variant="body2">{formatMessage({ id: "globals.phone" })}</Typography>
                            <Typography>{company.phone || "-"}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Typography color="text.secondary" variant="body2">{formatMessage({ id: "globals.address" })}</Typography>
                            <Typography>{company.address || "-"}</Typography>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Typography color="text.secondary" variant="body2">{formatMessage({ id: "globals.website" })}</Typography>
                            <Typography>{company.website || "-"}</Typography>
                        </Grid>
                    </Grid>
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                        <Grid item xs={6} sm={3}>
                            <Card variant="outlined">
                                <CardContent>
                                    <Typography color="text.secondary" variant="body2">{formatMessage({ id: "globals.totalDonated" })}</Typography>
                                    <Typography variant="h6">{Number(company.totalDonated || 0).toLocaleString()} RON</Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={6} sm={3}>
                            <Card variant="outlined">
                                <CardContent>
                                    <Typography color="text.secondary" variant="body2">{formatMessage({ id: "globals.rating" })}</Typography>
                                    <Typography variant="h6">{company.averageRating ? Number(company.averageRating).toFixed(1) : "N/A"}</Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>
                </Paper>

                {/* Contacts */}
                <Paper sx={{ p: 3, mb: 3 }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                        <Typography variant="h6">{formatMessage({ id: "globals.contacts" })}</Typography>
                        {canEdit && (
                            <Button variant="contained" size="small" startIcon={<Add />} onClick={() => { addForm.reset(); setAddOpen(true); }}>
                                {formatMessage({ id: "globals.add" })}
                            </Button>
                        )}
                    </Box>
                    <TableContainer>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>{formatMessage({ id: "globals.firstName" })}</TableCell>
                                    <TableCell>{formatMessage({ id: "globals.lastName" })}</TableCell>
                                    <TableCell>{formatMessage({ id: "globals.email" })}</TableCell>
                                    <TableCell>{formatMessage({ id: "globals.phone" })}</TableCell>
                                    <TableCell>{formatMessage({ id: "globals.position" })}</TableCell>
                                    {canEdit && <TableCell>{formatMessage({ id: "globals.actions" })}</TableCell>}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {(!contacts || contacts.length === 0) && (
                                    <TableRow><TableCell colSpan={6} align="center">{formatMessage({ id: "globals.noData" })}</TableCell></TableRow>
                                )}
                                {(contacts || []).map((c: any) => (
                                    <TableRow key={c.id}>
                                        <TableCell>{c.firstName}</TableCell>
                                        <TableCell>{c.lastName}</TableCell>
                                        <TableCell>{c.email || "-"}</TableCell>
                                        <TableCell>{c.phone || "-"}</TableCell>
                                        <TableCell>{c.position || "-"}</TableCell>
                                        {canEdit && <TableCell>
                                            <IconButton size="small" onClick={() => openEdit(c)}><Edit fontSize="small" /></IconButton>
                                            <IconButton size="small" onClick={() => { setSelectedContact(c); setDeleteOpen(true); }}><Delete fontSize="small" /></IconButton>
                                        </TableCell>}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Paper>

                {/* Donations */}
                <Paper sx={{ p: 3, mb: 3 }}>
                    <Typography variant="h6" gutterBottom>{formatMessage({ id: "globals.donations" })}</Typography>
                    <TableContainer>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>{formatMessage({ id: "globals.project" })}</TableCell>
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
                                        <TableCell>{d.projectName || d.projectId}</TableCell>
                                        <TableCell align="right">{Number(d.amount).toLocaleString()}</TableCell>
                                        <TableCell>{d.donationDate}</TableCell>
                                        <TableCell>{d.notes || "-"}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Paper>

                {/* Feedback */}
                <Paper sx={{ p: 3, mb: 3 }}>
                    <Typography variant="h6" gutterBottom>{formatMessage({ id: "globals.feedback" })}</Typography>
                    {(!feedback?.content || feedback.content.length === 0) ? (
                        <Typography color="text.secondary">{formatMessage({ id: "globals.noData" })}</Typography>
                    ) : (
                        (feedback?.content || []).map((f: any) => (
                            <Card key={f.id} variant="outlined" sx={{ mb: 1, p: 2 }}>
                                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                        <Rating value={f.rating} readOnly size="small" />
                                        <Chip label={f.category} size="small" />
                                    </Box>
                                    <Typography variant="caption" color="text.secondary">
                                        {f.userName} {f.wouldRecommend && " - Recommends"}
                                    </Typography>
                                </Box>
                                {f.comment && <Typography variant="body2">{f.comment}</Typography>}
                            </Card>
                        ))
                    )}
                </Paper>
            </Box>

            {/* Add Contact Dialog */}
            <Dialog open={addOpen} onClose={() => setAddOpen(false)} maxWidth="sm" fullWidth>
                <form onSubmit={addForm.handleSubmit(handleAdd)}>
                    <DialogTitle>{formatMessage({ id: "globals.add" })} {formatMessage({ id: "globals.contacts" })}</DialogTitle>
                    <DialogContent><ContactFormFields form={addForm} /></DialogContent>
                    <DialogActions>
                        <Button onClick={() => setAddOpen(false)}>{formatMessage({ id: "globals.cancel" })}</Button>
                        <Button type="submit" variant="contained" disabled={addContact.isPending}>
                            {addContact.isPending ? <CircularProgress size={24} /> : formatMessage({ id: "globals.save" })}
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>

            {/* Edit Contact Dialog */}
            <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="sm" fullWidth>
                <form onSubmit={editForm.handleSubmit(handleEdit)}>
                    <DialogTitle>{formatMessage({ id: "globals.edit" })} {formatMessage({ id: "globals.contacts" })}</DialogTitle>
                    <DialogContent><ContactFormFields form={editForm} /></DialogContent>
                    <DialogActions>
                        <Button onClick={() => setEditOpen(false)}>{formatMessage({ id: "globals.cancel" })}</Button>
                        <Button type="submit" variant="contained" disabled={updateContact.isPending}>
                            {updateContact.isPending ? <CircularProgress size={24} /> : formatMessage({ id: "globals.save" })}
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
                    <Button onClick={handleDelete} color="error" variant="contained" disabled={deleteContact.isPending}>
                        {deleteContact.isPending ? <CircularProgress size={24} /> : formatMessage({ id: "globals.delete" })}
                    </Button>
                </DialogActions>
            </Dialog>
        </WebsiteLayout>
    </Fragment>
});
