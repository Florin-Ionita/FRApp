import {useIntl} from "react-intl";
import {isUndefined} from "lodash";
import {IconButton, TablePagination} from "@mui/material";
import {DataLoadingContainer} from "../../LoadingDisplay";
import {useUserTableController} from "./UserTable.controller";
import DeleteIcon from '@mui/icons-material/Delete';
import {UserAddDialog} from "../../Dialogs/UserAddDialog";
import {useAppSelector} from "@application/store";
import {DataTable} from "@presentation/components/ui/Tables/DataTable";

const useHeader = () => {
    const {formatMessage} = useIntl();

    return [
        {key: "name" as const, name: formatMessage({id: "globals.name"}), order: 1},
        {key: "email" as const, name: formatMessage({id: "globals.email"}), order: 2},
        {key: "role" as const, name: formatMessage({id: "globals.role"}), order: 3}
    ]
};

const getRowValues = (entries: any[] | null | undefined, orderMap: { [key: string]: number }) =>
    entries?.map(
        entry => {
            return {
                entry: entry,
                data: Object.entries(entry).filter(([e]) => !isUndefined(orderMap[e])).sort(([a], [b]) => orderMap[a] - orderMap[b]).map(([key, value]) => { return {key, value} })
            }
        });

export const UserTable = () => {
    const {userId: ownUserId} = useAppSelector(x => x.profileReducer);
    const {formatMessage} = useIntl();
    const header = useHeader();
    const {handleChangePage, handleChangePageSize, pagedData, isError, isLoading, tryReload, labelDisplay, remove} = useUserTableController();

    return <DataLoadingContainer isError={isError} isLoading={isLoading} tryReload={tryReload}>
        <UserAddDialog/>
        {!isUndefined(pagedData) && !isUndefined(pagedData?.totalElements) && !isUndefined(pagedData?.page) && !isUndefined(pagedData?.pageSize) &&
            <TablePagination
                component="div"
                count={pagedData.totalElements}
                page={pagedData.totalElements !== 0 ? pagedData.page : 0}
                onPageChange={handleChangePage}
                rowsPerPage={pagedData.pageSize}
                onRowsPerPageChange={handleChangePageSize}
                labelRowsPerPage={formatMessage({id: "labels.itemsPerPage"})}
                labelDisplayedRows={labelDisplay}
                showFirstButton
                showLastButton
            />}

        <DataTable data={pagedData?.content ?? []}
                   header={header}
                   extraHeader={[{
                       key: "actions",
                       name: formatMessage({id: "labels.actions"}),
                       render: (entry: any) => <>
                           {entry.id !== ownUserId && <IconButton color="error" onClick={() => remove(entry.id || '')}>
                               <DeleteIcon color="error" fontSize="small"/>
                           </IconButton>
                           }</>,
                       order: 4
                   }]}
        />
    </DataLoadingContainer>
}
