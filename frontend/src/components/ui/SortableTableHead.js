import { TableCell, TableHead, TableRow, TableSortLabel } from '@mui/material';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { SortDirection } from '../../utils/constants';
import UnfoldMoreIcon from '@mui/icons-material/UnfoldMore';
import IF from './IF';
/*
columns: [
{
    {
      "Caption": "List ID",
      "ColName": "ListID",
      "Visible": true,
      "ColField": "ListID",
      "Sequence": 2,
      "Orderable": false
      SortField?
      disablePadding:?
  }
}
]

*/
const SortableTableHead = ({
  sortDirection,
  sortBy,
  onRequestSort,
  columns,
  sxCellHeader,
}) => {
  const uniqueId = useId();
  const { t } = useTranslation();

  const createSortHandler = (property) => () => {
    if (onRequestSort) {
      const isAsc = sortBy === property && sortDirection === SortDirection.Asc;
      onRequestSort({
        sortBy: property,
        sortOrder: isAsc ? SortDirection.Desc : SortDirection.Asc,
      });
    }
  };

  return (
    <TableHead>
      <TableRow>
        {/* <TableCell padding="checkbox">
          <Checkbox
            color="primary"
            indeterminate={numSelected > 0 && numSelected < rowCount}
            checked={rowCount > 0 && numSelected === rowCount}
            onChange={onSelectAllClick}
            inputProps={{
              'aria-label': 'select all',
            }}
          />
        </TableCell> */}
        {columns.map((col) => {
          const sortField = col.SortField ?? col.ColField;

          return (
            <TableCell
              key={`${uniqueId}-col-${sortField}`}
              padding={col.disablePadding ? 'none' : 'normal'}
              sortDirection={sortBy === sortField ? sortDirection : false}
              sx={{ whiteSpace: 'nowrap', ...sxCellHeader }}
            >
              {col.Orderable && (
                <TableSortLabel
                  active={sortBy === sortField}
                  direction={sortBy === sortField ? sortDirection : SortDirection.Asc}
                  onClick={createSortHandler(sortField)}
                  style={{ whiteSpace: 'nowrap', display: 'flex' }}
                >
                  {t(`Column_${col.ColName}`, t(col.ColName))}
                  <IF condition={sortBy !== sortField}>
                    <UnfoldMoreIcon sx={{ ml: 0.5 }} fontSize="small" color="disabled" />
                  </IF>
                </TableSortLabel>
              )}

              {!col.Orderable && t(`Column_${col.ColName}`, t(col.ColName))}
            </TableCell>
          );
        })}
      </TableRow>
    </TableHead>
  );
};

export default SortableTableHead;
