/* eslint-disable react/no-array-index-key */
import { Table, TableBody, TableCell, TableRow, Skeleton, TableHead } from '@mui/material';
import { tableCellClasses } from '@mui/material/TableCell';

import React from 'react';
import { styled } from '@mui/system';

import HoverTableRow from '../HoverTableRow/HoverTableRow';

const StickyTableCellHeader = styled(TableCell)(({ theme }) => ({
  position: 'sticky',
  left: 0,
  //   background: "white",
  zIndex: 3,
  minWidth: '130px',
  padding: '0.1rem 0.3rem',
  fontSize: '0.8125rem',
  backgroundColor: theme.palette.background.default,
}));

const BorderTableCellHeader = styled(TableCell)(({ theme }) => ({
  border: '0 solid',
  borderColor: theme.palette.divider,
  borderBottomWidth: 1,
  borderLeftWidth: 1,
  padding: '0.1rem 0.3rem',
  fontSize: '0.8125rem',

  [`&.${tableCellClasses.head}`]: {
    backgroundColor: theme.palette.background.default,
    // color: theme.palette.common.white,
  },
  [`&.${tableCellClasses.body}`]: {
    // fontSize: 14,
  },
}));

const StickyTableCell = styled(TableCell)(({ theme }) => ({
  position: 'sticky',
  left: 0,
  // background: theme.palette.background.paper,
  backgroundColor: theme.palette.background.default,
  zIndex: 2,
  fontSize: '0.8125rem',
  padding: '0.2rem 0.3rem',
  fontWeight: 500,
  // "&:nth-of-type(odd)": {
  //   backgroundColor: theme.palette.action.hover,
  // },
}));

const BorderTableCell = styled(TableCell)(({ theme }) => ({
  border: '0 solid',
  borderColor: theme.palette.divider,
  borderBottomWidth: 1,
  borderLeftWidth: 1,
  padding: '0.2rem 0.3rem',
  fontSize: '0.8125rem',
}));

const ResultsTable = React.memo((props) => {
  const { columns, dataRows, isLoading, isFiltering } = props;

  const createTableHeaderRow = (dataDisplay, rowIndex) => (
    <TableRow>
      {columns.map((col, index) => {
        const top = 28.19 * rowIndex;
        if (index === 0) {
          return (
            <StickyTableCellHeader key={col.dataField} align="right" style={{ top }}>
              {col[dataDisplay] || '\u00A0'}
            </StickyTableCellHeader>
          );
        }

        return (
          <BorderTableCellHeader
            key={`jobResult-${col.dataField}-${index}`}
            align="right"
            style={{ top }}
          >
            {col[dataDisplay] || '\u00A0'}
          </BorderTableCellHeader>
        );
      })}
    </TableRow>
  );

  const headerRowContent = (
    <>
      {createTableHeaderRow('testName', 0)}
      {createTableHeaderRow('unit', 1)}
      {createTableHeaderRow('DL', 2)}
      {createTableHeaderRow('parameter', 3)}
    </>
  );

  let rowsContent = null;
  if (isLoading || isFiltering) {
    rowsContent = Array.from(Array(10).keys()).map((x, index) => (
      <TableRow key={`jobDetailRow-${index}`}>
        <TableCell colSpan={columns.length || 2} size="small">
          <Skeleton animation="wave" sx={{ height: '22px', borderRadius: '4px' }} />
        </TableCell>
      </TableRow>
    ));
  } else if (dataRows && dataRows.length > 0) {
    rowsContent = dataRows.map((row, rowIndex) => (
      <HoverTableRow tabIndex={-1} key={`${row.ClientSampleNo}-${rowIndex}`}>
        {columns.map((column, index) => {
          const value = row[column.dataField];
          if (index === 0) {
            return (
              <StickyTableCell key={`row-${rowIndex}-cell-${index}`} align="left">
                {value}
              </StickyTableCell>
            );
          }

          return (
            <BorderTableCell key={`row-${rowIndex}-cell-${index}`} align="right">
              {value}
            </BorderTableCell>
          );
        })}
      </HoverTableRow>
    ));
  }

  return (
    <Table stickyHeader aria-label="sticky table" size="small">
      <TableHead>{headerRowContent}</TableHead>
      <TableBody>{rowsContent}</TableBody>
    </Table>
  );
});

export default ResultsTable;
