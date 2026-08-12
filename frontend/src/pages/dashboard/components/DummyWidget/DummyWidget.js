import React from 'react';
import { Paper } from '@mui/material';

const DummyWidget = () => (
  <Paper
    sx={{
      display: 'flex',
      flexDirection: 'coloumn',
      flexWrap: 'wrap',
      p: 2,
      pb: 1.5,
      overflow: 'hidden',
      height: '100%',
    }}
  >
    Widget 1
  </Paper>
);

export default DummyWidget;
