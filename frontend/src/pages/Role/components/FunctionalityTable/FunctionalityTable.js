import { Checkbox, Skeleton, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import { useCallback } from 'react';
import { Box } from '@mui/system';
import { StyledHoverTableRow } from '../../../../components/ui/StyledTable';
import { PermissionRights } from '../../../../components/Guards/PermissionGuard/PermissionGuard';
import { useTranslation } from 'react-i18next';

const EDIT_PERMISSIONS = ['I', 'M', 'A', 'E', 'D'];

const FunctionalityTable = (props) => {
  const { t } = useTranslation();
  const { items,
    visibleColumns,
    isLoading,
    rowPerPage = 10,
    dense = true,
    editMode,
    onUpdateCheckbox,
    onUpdateAllCheckbox,
    onUpdateRowCheckbox,
  } = props;

  const dispatchAllCheckedValuesChanged = useCallback(
    (propName, checked) => {
      onUpdateAllCheckbox({
        propName,
        checked
      });
    },
    [onUpdateAllCheckbox]
  );

  const dispatchRowCheckedValuesChanged = useCallback(
    (propFuncID, checked) => {
      onUpdateRowCheckbox({
        propFuncID,
        checked,
      });
    },
    [onUpdateRowCheckbox]
  );

  // Check Value Changed Function
  const onRowCheckboxChangedHandler = useCallback(
    (event, FunctionalityID) => {
      const { checked } = event.target;

      dispatchRowCheckedValuesChanged(FunctionalityID, checked);
    },
    [dispatchRowCheckedValuesChanged]
  );

  // Check Value Changed Function
  const onCheckboxChangedHandler = useCallback(
    (event, FunctionalityID) => {
      const { name, checked } = event.target;

      onUpdateCheckbox({
        propName: name,
        propFuncID: FunctionalityID,
        checked,
      });
    },
    [onUpdateCheckbox]
  );

  // Check Value Changed Function
  const onAllCheckboxChangedHandler = useCallback(
    (event) => {
      const { checked } = event.target;
      let { name } = event.target;

      if (name === 'Search') name = PermissionRights.Search;
      if (name === 'Add') name = PermissionRights.Add;
      if (name === 'Edit') name = PermissionRights.Edit;
      // if (name === 'Approve') name = PermissionRights.Approve;
      if (name === 'Export') name = PermissionRights.Export;
      if (name === 'Cancel') name = PermissionRights.Delete;
      dispatchAllCheckedValuesChanged(name, checked);
    },
    [dispatchAllCheckedValuesChanged]
  );

  const tableHead = (
    <TableHead>
      <TableRow>
        {visibleColumns.map((col) => (
          <TableCell key={`RoleFunctionalityTableCol-${col}`} sx={{ whiteSpace: 'nowrap' }}>
            <>
              {col === 'Checkbox' && <Checkbox disabled />}
              {col === 'FunctionalityName' && <>Functionality Name</>}
              {/* {col === 'Module' && <>{col}</>} */}
              {col !== 'Checkbox' && col !== 'FunctionalityName' && col !== 'Module' && (
                <Stack flexDirection="row" alignItems="center">
                  <Box component="div">
                    <Checkbox name={col} onChange={onAllCheckboxChangedHandler} />
                  </Box>
                  <Box component="div">{col}</Box>
                </Stack>
              )}
            </>
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );

  let tableRowsContent = (
    <>
      {Array.from(Array(rowPerPage).keys()).map((item, index) => (
        // eslint-disable-next-line react/no-array-index-key
        <TableRow hover key={`RoleRow-${index}`}>
          <TableCell colSpan={visibleColumns.length}>
            <Skeleton animation="wave" sx={{ height: '22px', borderRadius: '4px' }} />
          </TableCell>
        </TableRow>
      ))}
    </>
  );

  if (!isLoading && editMode) {
    if (items.length === 0) {
      tableRowsContent = (
        <TableRow>
          <TableCell sx={{ textAlign: 'center' }} colSpan={visibleColumns.length}>
            <Typography variant="subtitle1">No Functionalities found!</Typography>
          </TableCell>
        </TableRow>
      );
    } else {
      tableRowsContent = (
        <>
          {items.map(({ FunctionalityID, FunctionalityName, Options, EnableSearch,
            EnableAdd, EnableEdit, EnableApprove, EnableExport, EnableDelete }) => (
              <StyledHoverTableRow key={`RoleRow-${FunctionalityID}`}>
                {
                  <>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      <Checkbox
                        onChange={(event) => {
                          onRowCheckboxChangedHandler(event, FunctionalityID);
                        }}
                      />
                    </TableCell>

                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{FunctionalityName}</TableCell>

                    {/* <TableCell sx={{ whiteSpace: 'nowrap' }} /> */}

                    <TableCell
                      sx={{
                        whiteSpace: 'nowrap',
                        textAlign: 'left',
                      }}
                    >
                      {EnableSearch
                        ? <Checkbox
                            name="S"
                            checked={Options.some((r) => EDIT_PERMISSIONS.indexOf(r) >= 0) || Options.includes('S')}
                            disabled={Options.some((r) => EDIT_PERMISSIONS.indexOf(r) >= 0)}
                            onChange={(event) => onCheckboxChangedHandler(event, FunctionalityID)}
                        />
                        : t('Label_NA')}
                    </TableCell>

                    <TableCell
                      sx={{
                        whiteSpace: 'nowrap',
                        textAlign: 'left',
                      }}
                    >
                      {EnableAdd
                        ? <Checkbox
                            name="I"
                            checked={Options.includes('I')}
                            onChange={(event) => onCheckboxChangedHandler(event, FunctionalityID)}
                        />
                        : t('Label_NA')}
                    </TableCell>

                    <TableCell
                      sx={{
                        whiteSpace: 'nowrap',
                        textAlign: 'left',
                      }}
                    >
                      {EnableEdit
                        ? <Checkbox
                            name="M"
                            checked={Options.includes('M')}
                            onChange={(event) => onCheckboxChangedHandler(event, FunctionalityID)}
                        />
                        : t('Label_NA')}
                    </TableCell>

                    <TableCell>
                      {EnableApprove
                        ? <Checkbox
                            name={PermissionRights.Approve}
                            checked={Options.includes(PermissionRights.Approve)}
                            onChange={(event) => onCheckboxChangedHandler(event, FunctionalityID)}
                        />
                        : t('Label_NA')}

                    </TableCell>

                    <TableCell>
                      {EnableExport
                        ? <Checkbox
                            name="E"
                            checked={Options.includes('E')}
                            onChange={(event) => onCheckboxChangedHandler(event, FunctionalityID)}
                        />
                        : t('Label_NA')}

                    </TableCell>

                    <TableCell
                      sx={{
                        whiteSpace: 'nowrap',
                        textAlign: 'left',
                      }}
                    >
                      {EnableDelete
                        ? <Checkbox
                            name="D"
                            checked={Options.includes('D')}
                            onChange={(event) => onCheckboxChangedHandler(event, FunctionalityID)}
                        />
                        : t('Label_NA')}

                    </TableCell>
                  </>
                  }
              </StyledHoverTableRow>
          ))}
        </>
      );
    }
  }

  return (
    <Table sx={{ minWidth: 750 }} size={dense ? 'small' : 'medium'}>
      {tableHead}
      <TableBody>{tableRowsContent}</TableBody>
    </Table>
  );
};

export default FunctionalityTable;
