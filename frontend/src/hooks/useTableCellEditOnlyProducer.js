import { useCallback } from 'react';
import { IconButton, TableCell } from '@mui/material';
import ModeEditIcon from '@mui/icons-material/ModeEdit';
import ViewIcon from '@mui/icons-material/Visibility';

const TableCellActionEdit = ({ rowItem, editFunc, viewIcon }) => (
  <TableCell>
    <IconButton size="small" onClick={editFunc(rowItem)} color="default">
      { viewIcon ? <ViewIcon fontSize="small" /> : <ModeEditIcon fontSize="small" /> }
    </IconButton>
  </TableCell>
);

const useTableCellEditOnlyProducer = (editFunc, rest) => {
  const cellActionEditOnlyProducer = useCallback(
    (col, rowItem) => {
      if (col?.ColField === 'Action') {
        return <TableCellActionEdit rowItem={rowItem} editFunc={editFunc} {...rest} />;
      }

      return null;
    },
    [editFunc]
  );

  return { cellActionEditOnlyProducer };
};

export default useTableCellEditOnlyProducer;
