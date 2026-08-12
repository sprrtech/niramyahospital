import React from 'react';
import { Box, Paper, Skeleton, TableContainer } from '@mui/material';
import FunctionalityTable from '../../../FunctionalityTable/FunctionalityTable';

const FUNCTIONALITY_COLUMNS = [
  'Checkbox',
  'FunctionalityName',
  // 'Module',
  'Search',
  'Add',
  'Edit',
  // 'Approve',
  'Export',
  'Cancel',
];

const FunctionalityResult = ({
  isLoading,
  functionalities,
  isEditMode,
  onUpdateCheckbox,
  onUpdateAllCheckbox,
  onUpdateRowCheckbox,
}) => {
  let roleTableContent = (
    <Box>
      <Skeleton sx={{ height: 450 }} variant="rectangular" animation="pulse" />
    </Box>
  );

  if (!isLoading) {
    roleTableContent = (
      <FunctionalityTable
        visibleColumns={FUNCTIONALITY_COLUMNS}
        items={functionalities ?? []}
        isLoading={isLoading}
        editMode={isEditMode}
        onUpdateCheckbox={onUpdateCheckbox}
        onUpdateAllCheckbox={onUpdateAllCheckbox}
        onUpdateRowCheckbox={onUpdateRowCheckbox}
      />
    );
  }

  const tableContent = (
    <Paper sx={{ width: '100%' }}>
      <TableContainer>{roleTableContent}</TableContainer>
    </Paper>
  );

  return <div>{tableContent}</div>;
};

export default FunctionalityResult;
