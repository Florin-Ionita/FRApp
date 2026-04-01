import {
    Button,
    CircularProgress,
    FormControl,
    FormHelperText,
    FormLabel,
    Stack,
    Select,
    MenuItem,
    RadioGroup,
    FormControlLabel,
    Radio,
    Checkbox,
    TextField,
    Typography
} from "@mui/material";
import { FormattedMessage, useIntl } from "react-intl";
import { useFeedbackFormController } from "./FeedbackForm.controller";
import { ContentCard } from "@presentation/components/ui/ContentCard";
import { isEmpty, isUndefined } from "lodash";
import { Controller } from "react-hook-form";

export const FeedbackForm = () => {
    const { formatMessage } = useIntl();
    const { state, actions, computed } = useFeedbackFormController();

    return <form className="min-w-[500px] max-w-[600px]" onSubmit={actions.handleSubmit(actions.submit)}>
        <Stack spacing={4} style={{ width: "100%" }}>
            <ContentCard title={formatMessage({ id: "globals.submitFeedback" })}>
                <div className="flex flex-col gap-6">
                    {/* Company Select */}
                    <FormControl fullWidth error={!isUndefined(state.errors.companyId)}>
                        <FormLabel required>
                            <FormattedMessage id="globals.company" />
                        </FormLabel>
                        <Controller
                            name="companyId"
                            control={actions.control}
                            render={({ field }) => (
                                <Select {...field} displayEmpty>
                                    <MenuItem value="" disabled>
                                        {formatMessage({ id: "globals.placeholders.selectInput" }, { fieldName: formatMessage({ id: "globals.company" }) })}
                                    </MenuItem>
                                    {computed.companies.map((c: any) => (
                                        <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
                                    ))}
                                </Select>
                            )}
                        />
                        <FormHelperText hidden={isUndefined(state.errors.companyId)}>
                            {state.errors.companyId?.message}
                        </FormHelperText>
                    </FormControl>

                    {/* Category Select */}
                    <FormControl fullWidth error={!isUndefined(state.errors.category)}>
                        <FormLabel required>
                            <FormattedMessage id="globals.category" />
                        </FormLabel>
                        <Controller
                            name="category"
                            control={actions.control}
                            render={({ field }) => (
                                <Select {...field}>
                                    <MenuItem value="SERVICE">Service</MenuItem>
                                    <MenuItem value="COMMUNICATION">Communication</MenuItem>
                                    <MenuItem value="RELIABILITY">Reliability</MenuItem>
                                    <MenuItem value="OTHER">Other</MenuItem>
                                </Select>
                            )}
                        />
                        <FormHelperText hidden={isUndefined(state.errors.category)}>
                            {state.errors.category?.message}
                        </FormHelperText>
                    </FormControl>

                    {/* Rating Radio Group */}
                    <FormControl fullWidth error={!isUndefined(state.errors.rating)}>
                        <FormLabel required>
                            <FormattedMessage id="globals.rating" />
                        </FormLabel>
                        <Controller
                            name="rating"
                            control={actions.control}
                            render={({ field }) => (
                                <RadioGroup
                                    row
                                    value={String(field.value)}
                                    onChange={(e) => field.onChange(Number(e.target.value))}
                                >
                                    {[1, 2, 3, 4, 5].map((val) => (
                                        <FormControlLabel
                                            key={val}
                                            value={String(val)}
                                            control={<Radio />}
                                            label={
                                                <Typography variant="body2">
                                                    {val} {val === 1 ? "(Poor)" : val === 5 ? "(Excellent)" : ""}
                                                </Typography>
                                            }
                                        />
                                    ))}
                                </RadioGroup>
                            )}
                        />
                        <FormHelperText hidden={isUndefined(state.errors.rating)}>
                            {state.errors.rating?.message}
                        </FormHelperText>
                    </FormControl>

                    {/* Would Recommend Checkbox */}
                    <FormControl fullWidth>
                        <Controller
                            name="wouldRecommend"
                            control={actions.control}
                            render={({ field }) => (
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            checked={field.value}
                                            onChange={(e) => field.onChange(e.target.checked)}
                                        />
                                    }
                                    label={formatMessage({ id: "globals.wouldRecommend" })}
                                />
                            )}
                        />
                    </FormControl>

                    {/* Comment Text Area */}
                    <FormControl fullWidth>
                        <FormLabel>
                            <FormattedMessage id="globals.comment" />
                        </FormLabel>
                        <Controller
                            name="comment"
                            control={actions.control}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    multiline
                                    rows={4}
                                    placeholder={formatMessage({ id: "globals.placeholders.textInput" }, { fieldName: formatMessage({ id: "globals.comment" }) })}
                                />
                            )}
                        />
                    </FormControl>

                    <Button
                        type="submit"
                        variant="contained"
                        disabled={!isEmpty(state.errors) || computed.isSubmitting}
                        sx={{ alignSelf: "flex-end" }}
                    >
                        {!computed.isSubmitting && <FormattedMessage id="globals.submit" />}
                        {computed.isSubmitting && <CircularProgress size={24} />}
                    </Button>
                </div>
            </ContentCard>
        </Stack>
    </form>
};
