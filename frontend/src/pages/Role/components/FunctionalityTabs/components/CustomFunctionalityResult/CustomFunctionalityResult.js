import React from 'react';
import { Box, Paper, Skeleton, TableContainer } from '@mui/material';
import CustomFunctionalityTable from '../../../CustomFunctionalityTable/CustomFunctionalityTable';

const customFunctionalityColumns = ['Checkbox', 'FunctionalityName'];

const CustomFunctionalityResult = ({ customFunctions, isEditMode, isLoading, onCustomFunctionChange }) => {
  let roleTableContent = (
    <Box>
      <Skeleton sx={{ height: 450 }} variant="rectangular" animation="pulse" />
    </Box>
  );

  if (!isLoading) {
    roleTableContent = (
      <CustomFunctionalityTable
        visibleColumns={customFunctionalityColumns}
        items={customFunctions || []}
        isLoading={isLoading}
        editMode={isEditMode}
        onCustomFunctionChange={onCustomFunctionChange}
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

export default CustomFunctionalityResult;
