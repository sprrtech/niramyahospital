// import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { StyledHoverTableRow } from '../../ui/StyledTable';

const DynamicTable = ({
  dataItems = [],
  visibleColumns,
  isLoading,
  rowPerPage = 100,
  dense = true,
  tableName = 'DynamicTable',
  getIdValue,
  onFieldRender,
}) => {
  const { t } = useTranslation();
  const tableHead = (
    <TableHead>
      <TableRow>
        {visibleColumns.map((col) => {
          if (col.ColField === 'Action') {
            return (
              <TableCell key={`tableCol-${col.ColField}`} sx={{ whiteSpace: 'nowrap', width: 30 }}>
                {t(col.Caption)}
              </TableCell>
            );
          }

          return (
            <TableCell key={`tableCol-${col.ColField}`} sx={{ whiteSpace: 'nowrap' }}>
              {t(col.Caption)}
            </TableCell>
          );
        })}
      </TableRow>
    </TableHead>
  );

  let tableRowsContent = (
    <>
      {Array.from(Array(rowPerPage).keys()).map((item) => (
        <TableRow hover key={`documentRow-loading-${item}`}>
          <TableCell colSpan={visibleColumns.length}>
            <Skeleton animation="wave" sx={{ height: '22px', borderRadius: '4px' }} />
          </TableCell>
        </TableRow>
      ))}
    </>
  );

  if (!isLoading) {
    if (dataItems.length === 0) {
      tableRowsContent = (
        <TableRow>
          <TableCell sx={{ textAlign: 'center' }} colSpan={visibleColumns.length}>
            <Typography variant="subtitle1">{t('Label_No_Records_Found')}</Typography>
          </TableCell>
        </TableRow>
      );
    } else {
      tableRowsContent = (
        <>
          {dataItems.map((dataItem, rowIndex) => {
            let rowId = rowIndex;
            if (getIdValue) {
              rowId = getIdValue(dataItem);
            }

            return (
              <StyledHoverTableRow key={`${tableName}-Row-${rowId}`}>
                {visibleColumns.map((col) => {
                  let fieldUI = dataItem[col.ColField] || ' ';
                  if (onFieldRender) {
                    const customRenderUi = onFieldRender(col, dataItem);
                    if (customRenderUi) {
                      fieldUI = customRenderUi;
                    }
                  }

                  return (
                    <TableCell
                      key={`${tableName}-row-${rowId}-${col.ColField}`}
                      sx={{ whiteSpace: 'nowrap' }}
                    >
                      {fieldUI}
                    </TableCell>
                  );
                })}
              </StyledHoverTableRow>
            );
          })}
        </>
      );
    }
  }

  return (
    <>
      <Table sx={{ minWidth: 750 }} size={dense ? 'small' : 'medium'} stickyHeader>
        {tableHead}
        <TableBody>{tableRowsContent}</TableBody>
      </Table>
    </>
  );
};

export default DynamicTable;
