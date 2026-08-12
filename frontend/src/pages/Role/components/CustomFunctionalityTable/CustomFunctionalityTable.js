import {
  Checkbox,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { StyledHoverTableRow } from '../../../../components/ui/StyledTable';
import { useCallback } from 'react';

const CustomFunctionalityTable = (props) => {
  const {
    items,
    visibleColumns,
    isLoading,
    rowPerPage = 10,
    dense = true,
    editMode,
    onCustomFunctionChange
  } = props;

  const dispatchRowCheckedValuesChanged = useCallback(
    (propFuncID, checked) => {
      onCustomFunctionChange({
        customFunctionID: propFuncID,
        checked,
      });
    },
    [onCustomFunctionChange]
  );

  const onRowCheckboxChangedHandler = useCallback(
    (event, CustomFunctionID) => {
      const { checked } = event.target;

      dispatchRowCheckedValuesChanged(CustomFunctionID, checked);
    },
    [dispatchRowCheckedValuesChanged]
  );
  const tableHead = (
    <TableHead>
      <TableRow>
        {visibleColumns.map((col) => (
          <TableCell key={`RoleCustomFunctionalityTableCol-${col}`} sx={{ whiteSpace: 'nowrap' }}>
            <>
              {col === 'Checkbox' && <Checkbox disabled />}
              {col === 'FunctionalityName' && <>Functionality Name</>}
            </>
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );

  let tableRowsContent = (
    <>
      {Array.from(Array(rowPerPage).keys()).map((item) => (
        <TableRow hover key={`RoleRow_CustomFunction-${item}`}>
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
            <Typography variant="subtitle1">No Custom Functions found!</Typography>
          </TableCell>
        </TableRow>
      );
    } else {
      tableRowsContent = (
        <>
          {items.map(({ CustomFunctionID, CustomFunctionName, IsSelected }) => (
            <StyledHoverTableRow key={`RoleRow-CustomFunction-${CustomFunctionID}`}>
              <>
                <TableCell sx={{ whiteSpace: 'nowrap' }}>
                  <Checkbox
                    checked={IsSelected || false}
                    onChange={(event) => onRowCheckboxChangedHandler(event, CustomFunctionID)}
                  />
                </TableCell>

                <TableCell sx={{ whiteSpace: 'nowrap' }}>{CustomFunctionName}</TableCell>
              </>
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

export default CustomFunctionalityTable;
