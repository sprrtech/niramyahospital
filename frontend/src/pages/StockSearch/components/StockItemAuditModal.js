import { Close } from '@mui/icons-material';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Typography } from '@mui/material';
import { getAuditRecordByRecordID } from '../../../services/api/MasterDataApi';
import { useCallback, useEffect, useState } from 'react';
import { format } from 'date-fns';
import ReactDataGrid from '../../../components/Table/HCDataGrid';

const rowKeyGetter = (row) => row.AuditID;

const StockItemAuditModal = ({ open, onClose, recordID }) => {
  const [auditHistory, setAuditHistory] = useState([]);
  const fetchAuditRecord = useCallback(async () => {
    if (!recordID) {
      return;
    }

    try {
      const response = await getAuditRecordByRecordID({ recordID });
      console.log('Respnse', response);
      if (response) {
        setAuditHistory(response.Data);
      }
    } catch (err) {
      console.log('Error', err);
    }
  }, [recordID]);

  useEffect(() => {
    fetchAuditRecord();
  }, [fetchAuditRecord]);

  const columns = [
    {
      key: 'CreatedOn',
      name: 'Action',
      resizable: true,
      minWidth: 80,
      renderCell: ({ row }) => (row.CreatedOn ? format(new Date(row.CreatedOn), 'dd-MM-yyyy') : '')
    },
    {
      key: 'AuditType',
      name: 'Audit Type',
      resizable: true,
      minWidth: 80,
    },
    {
      key: 'ItemName',
      name: 'Item',
      resizable: true,
      minWidth: 80,
    },
    {
      key: 'ItemQuantity',
      name: 'Quantity',
      resizable: true,
      width: 80,
    },
    {
      key: 'Details',
      name: 'Details',
      resizable: true,
      minWidth: 120,
    },
  ];

  return (
    <Dialog
      sx={{
        '& .MuiDialog-paper': { width: '60%', maxHeight: 600, minHeight: 400 },
      }}
      maxWidth="md"
      fullWidth
      open={open}
      onClose={onClose}
    >
      <DialogTitle>
        <Box sx={{ justifyContent: 'space-between', display: 'flex' }}>
          <Typography color="textPrimary" variant="h6">
            History
          </Typography>
          <IconButton size="small" onClick={onClose}>
            <Close fontSize="medium" />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent dividers sx={{ overflowY: 'hidden' }}>
        <ReactDataGrid
          className="rdg-light"
          columns={columns}
          rows={auditHistory ?? []}
          rowKeyGetter={rowKeyGetter}
        />
      </DialogContent>
      <DialogActions>
        <Box onClick={onClose} px={1} sx={{ textAlign: 'right' }}>
          <Button sx={{ mr: 1 }} variant="outlined" size="small">
            Close
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default StockItemAuditModal;
