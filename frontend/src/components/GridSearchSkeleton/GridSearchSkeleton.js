import { Skeleton, Table, TableBody, TableCell, TableHead, TableRow, TableSortLabel, Typography, useTheme } from '@mui/material';
import { Box } from '@mui/system';
import React from 'react';
import { useTranslation } from 'react-i18next';
import UnfoldMoreIcon from '@mui/icons-material/UnfoldMore';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import IF from '../ui/IF';
import { SortDirection } from '../../utils/constants';

const TableSurface = ({ children }) => (
  <Box
    sx={{
      border: '1px solid',
      borderColor: 'divider',
      borderRadius: '12px',
      bgcolor: 'background.paper',
      overflow: 'auto',
      boxShadow: (th) => th.tokens?.shadowSm,
    }}
  >
    {children}
  </Box>
);

const GridSearchSkeleton = ({
  children = null,
  isLoading = true,
  isLoadingGridSetting,
  isDataGrid,
  sortBy,
  sortDirection
}) => {
  const theme = useTheme();
  const { t } = useTranslation();

  const { columns = [], rows = [] } = children?.props || {};

  const tableHead = (
    <TableHead>
      <TableRow sx={{ py: 1 }}>
        {columns?.map((col) => (
          <TableCell
            key={`Sketeton-Table-Col-${col.key}`}
            sx={{ whiteSpace: 'nowrap' }}
          >
            {t(`Column_${col.name}`, t(col.name))}
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );

  const dataGridHeader = (
    <Box
      className="rdg-header-row-custom" role="row" sx={{ width: 'max-content', minWidth: '100%' }}
    >
      {columns?.map((col) => {
        const sortField = col.SortField ?? col.ColField;
        return (
          <Box
            role="columnheader"
            className="rdg-cell"
            key={`Sketeton-Table-Col-${col.key}`}
            sx={{
              whiteSpace: 'nowrap',
              flex: '1 0 auto',
              width: col?.width || col?.minWidth || 150,
              minWidth: col?.width || col?.minWidth || 150,
              px: 2,
              textAlign: 'left',
              display: 'flex',
              alignItems: 'center',
              borderRight: '1px solid var(--hc-border)',
              '&:last-of-type': { borderRight: 'none' },
            }}
          >
            {col?.orderable
              ? (
                <TableSortLabel
                  active={sortBy === sortField}
                  direction={sortBy === sortField ? sortDirection : SortDirection.Asc}
                  style={{ whiteSpace: 'nowrap', width: col?.width || col?.minWidth }}
                >
                  {t(`Column_${col?.name}`, t(col?.name))}
                  <IF condition={sortBy !== sortField}>
                    <UnfoldMoreIcon sx={{ ml: 0.5 }} fontSize="small" color="disabled" />
                  </IF>
                </TableSortLabel>
              )
              : t(`Column_${col.name}`, t(col.name))}
          </Box>
        );
      })}
    </Box>
  );

  const tableRowsContent = (Array.from(Array(rows?.length || 10).keys()).map((item) => (
    <TableRow hover key={`ignoreListRow-loading-${item}`}>
      <TableCell colSpan={columns?.length ?? 1} sx={{ p: 1 }}>
        <Skeleton variant="rectangular" animation="wave" sx={{ height: '14px', borderRadius: '4px' }} />
      </TableCell>
    </TableRow>
  )));

  const gridRowsContent = (Array.from(Array(rows?.length || 10).keys()).map((item) => (
    <Box className="rdg-row" key={`ignoreListRow-loading-${item}`}>
      <Box className="rdg-cell" colSpan={columns?.length ?? 1} sx={{ p: 1 }}>
        <Skeleton variant="rectangular" animation="wave" sx={{ height: '14px', borderRadius: '4px' }} />
      </Box>
    </Box>
  )));

  if (isLoadingGridSetting) {
    return (
      <Box>
        <Skeleton sx={{ height: 450, borderRadius: '12px' }} variant="rectangular" animation="pulse" />
      </Box>
    );
  }

  const customChildren = rows?.length === 0 ? (
    <Table sx={{ minWidth: 750 }} size="small" stickyHeader>
      {dataGridHeader}
      <TableBody>
        <TableRow>
          <TableCell
            sx={{ textAlign: 'center', borderBottom: 0 }}
            colSpan={columns.length ?? 1}
          >
            <Box sx={{ py: 5, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 40, height: 40, borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'action.hover', color: 'text.secondary' }}>
                <InboxOutlinedIcon fontSize="small" />
              </Box>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>{t('Error_NoItemsFound')}</Typography>
              <Typography variant="caption" color="text.secondary">Try changing the filters or search again.</Typography>
            </Box>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ) : children;

  if (isDataGrid) {
    return (
      <TableSurface>
        {isLoading
        ? (
          <Box
            className={theme?.dataGrid?.className}
            role="grid"
            sx={{ minWidth: 750 }}
            size="small"
          >
            {dataGridHeader}
            {gridRowsContent}
          </Box>
        ) : children}
      </TableSurface>
    );
  }
  return (
    <TableSurface>
      {isLoading
      ? (
        <Table sx={{ minWidth: 750 }} size="small" stickyHeader>
          {tableHead}
          <TableBody>{tableRowsContent}</TableBody>
        </Table>
      ) : customChildren}
    </TableSurface>
  );
};

export default GridSearchSkeleton;
