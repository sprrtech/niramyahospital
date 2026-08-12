import {
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Typography,
} from '@mui/material';

import { StyledHoverTableRow } from '../../ui/StyledTable';
import { useTranslation } from 'react-i18next';
import SortableTableHead from '../../ui/SortableTableHead';
import { Fragment, useId } from 'react';

const CommonTable = ({
  visibleColumns = [],
  dataItems = [],
  selectedSortColumn,
  sortDirection,
  updateSortingHandler,

  cellProducer,

  isLoading,
  rowPerPage = 100,
  dense = true,
  stickyHeader = true,
  sx = { minWidth: 750 },
  sxCellHeader,
}) => {
  const uniqueId = useId();

  const { t } = useTranslation();

  const tableHead = (
    <SortableTableHead
      columns={visibleColumns}
      sortBy={selectedSortColumn}
      sortDirection={sortDirection}
      onRequestSort={updateSortingHandler}
      sxCellHeader={sxCellHeader}
    />
  );

  let tableRowsContent = (
    <>
      {Array.from(Array(rowPerPage).keys()).map((item) => (
        <TableRow hover key={`${uniqueId}-Row-busy-${item}`}>
          <TableCell colSpan={visibleColumns.length}>
            <Skeleton
              animation="wave"
              sx={{ height: '22px', borderRadius: '4px' }}
            />
          </TableCell>
        </TableRow>
      ))}
    </>
  );

  if (!isLoading) {
    if (dataItems.length === 0) {
      tableRowsContent = (
        <TableRow>
          <TableCell
            sx={{ textAlign: 'center' }}
            colSpan={visibleColumns.length}
          >
            <Typography variant="subtitle1">
              {t('Error_NoItemsFound')}
            </Typography>
          </TableCell>
        </TableRow>
      );
    } else {
      tableRowsContent = (
        <>
          {dataItems.map((rowItem, rowIndex) => (
            // eslint-disable-next-line react/no-array-index-key
            <StyledHoverTableRow key={`${uniqueId}-Row-${rowIndex}`}>
              {visibleColumns.map((col, colIndex) => {
                const cellKey = `${uniqueId}-Row-${rowIndex}-Col-${colIndex}`;
                let cellContent = null;
                if (cellProducer) {
                  cellContent = cellProducer(col, rowItem);
                }

                if (typeof rowItem[col.ColField] === 'boolean') {
                  cellContent = (
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      {rowItem[col.ColField] === true ? 'True' : 'False'}
                    </TableCell>
                  );
                }

                if (!cellContent) {
                  cellContent = (
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      {rowItem[col.ColField] === 0 ? rowItem[col.ColField] : `${rowItem[col.ColField] ?? ''}`}
                    </TableCell>
                  );
                }

                return <Fragment key={cellKey}>{cellContent}</Fragment>;
              })}
            </StyledHoverTableRow>
          ))}
        </>
      );
    }
  }

  return (
    <>
      <Table
        sx={sx}
        size={dense ? 'small' : 'medium'}
        stickyHeader={stickyHeader}
      >
        {tableHead}
        <TableBody>{tableRowsContent}</TableBody>
      </Table>
    </>
  );
};

export default CommonTable;
