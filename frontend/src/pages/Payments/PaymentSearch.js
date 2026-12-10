import { Add, Print, FileDownload, Close as CloseIcon } from '@mui/icons-material';
import {
  Box, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle,
  Divider, FormControl, Grid, IconButton, InputLabel, MenuItem, Select,
  Table, TableBody, TableCell, TableHead, TableRow, TablePagination,
  TextField, Typography,
} from '@mui/material';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import DataGrid from '../../components/Table/HCDataGrid';
import IF from '../../components/ui/IF';
import { getPaymentRecords } from '../../services/api/PaymentApi';
import { format } from 'date-fns';
import SearchPageLayout from '../../components/layouts/SearchPageLayout/SearchPageLayout';
import { useTranslation } from 'react-i18next';
import WidgetCard from '../../components/Cards/WidgetCard/WidgetCard';
import { DatePicker } from '@mui/x-date-pickers';
import { LoadingButton } from '@mui/lab';
import AddPaymentModal from './components/AddPaymentModal';
import GridSearchSkeleton from '../../components/GridSearchSkeleton/GridSearchSkeleton';
import { defaultPageOptions } from '../../utils/constants/DefaultSettings';

const PAGE_SIZE = 20;

const rowKeyGetter = (row) => row.PaymentID;

// ─── Payment Detail Modal (print / export) ───────────────────────────────────

const PaymentDetailModal = ({ open, onClose, selectedRows }) => {
  const printRef = useRef(null);

  const patientID = selectedRows[0]?.PatientID ?? 'N/A';
  const patientName = selectedRows[0]?.PatientName ?? selectedRows[0]?.LabPatientName ?? '';
  const totalAmount = selectedRows.reduce((sum, r) => sum + (Number(r.PaymentAmount) || 0), 0);

  const handlePrint = () => {
    const content = printRef.current?.innerHTML;
    if (!content) return;
    const win = window.open('', '_blank');
    win.document.write(`
      <html><head><title>Payment Details</title>
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; padding: 20px; color: #333; }
        h2 { margin-bottom: 4px; }
        p { margin: 2px 0 12px; font-size: 13px; color: #555; }
        table { width: 100%; border-collapse: collapse; font-size: 13px; }
        th { background: #f0f0f0; border: 1px solid #ccc; padding: 7px 10px; text-align: left; }
        td { border: 1px solid #ccc; padding: 7px 10px; }
        tfoot td { font-weight: bold; background: #f9f9f9; }
        @media print { body { padding: 0; } }
      </style></head>
      <body>${content}</body></html>
    `);
    win.document.close();
    // eslint-disable-next-line func-names
    win.onload = function () { win.print(); };
  };

  const handleExportCSV = () => {
    const headers = ['Patient ID', 'Patient Name', 'Appointment ID', 'Payment Date', 'Amount', 'Status', 'For', 'Method', 'Reference'];
    const rows = selectedRows.map((r) => [
      r.PatientID ?? '',
      r.PatientName ?? r.LabPatientName ?? '',
      r.AppointmentID ?? '',
      r.PaymentDate ? format(new Date(r.PaymentDate), 'dd-MM-yyyy') : '',
      r.PaymentAmount ?? '',
      r.PaymentStatus ?? '',
      r.PaymentFor ?? '',
      r.PaymentMethod ?? '',
      r.PaymentReference ?? '',
    ]);
    const csv = [headers, ...rows].map((row) => row.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `payments-${patientID}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">
            Payment Details — {patientName} [{patientID}]
          </Typography>
          <IconButton size="small" onClick={onClose}>
            <CloseIcon fontSize="medium" />
          </IconButton>
        </Box>
      </DialogTitle>
      <Divider />
      <DialogContent>
        <Box ref={printRef}>
          <Typography variant="h6" gutterBottom>HospitalCare</Typography>
          <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary' }}>
            Payment summary for Patient ID: {patientID} &nbsp;|&nbsp; {selectedRows.length} record{selectedRows.length !== 1 ? 's' : ''} selected
          </Typography>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>#</TableCell>
                <TableCell>Patient Name</TableCell>
                <TableCell>Appointment ID</TableCell>
                <TableCell>Payment Date</TableCell>
                <TableCell align="right">Amount (₹)</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>For</TableCell>
                <TableCell>Method</TableCell>
                <TableCell>Reference</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {selectedRows.map((r, i) => (
                <TableRow key={r.PaymentID ?? i}>
                  <TableCell>{i + 1}</TableCell>
                  <TableCell>{r.PatientName ?? r.LabPatientName ?? '—'}</TableCell>
                  <TableCell>{r.AppointmentID ?? '—'}</TableCell>
                  <TableCell>{r.PaymentDate ? format(new Date(r.PaymentDate), 'dd-MM-yyyy') : '—'}</TableCell>
                  <TableCell align="right">₹ {r.PaymentAmount ?? 0}</TableCell>
                  <TableCell>{r.PaymentStatus ?? '—'}</TableCell>
                  <TableCell>{r.PaymentFor ?? '—'}</TableCell>
                  <TableCell>{r.PaymentMethod ?? '—'}</TableCell>
                  <TableCell>{r.PaymentReference ?? '—'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableBody>
              <TableRow>
                <TableCell colSpan={4} align="right" sx={{ fontWeight: 'bold' }}>Total</TableCell>
                <TableCell align="right" sx={{ fontWeight: 'bold' }}>₹ {totalAmount}</TableCell>
                <TableCell colSpan={4} />
              </TableRow>
            </TableBody>
          </Table>
        </Box>
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: 2, py: 1.5, gap: 1 }}>
        <Button variant="outlined" size="small" onClick={onClose}>Close</Button>
        <Button
          variant="outlined"
          size="small"
          startIcon={<FileDownload fontSize="small" />}
          onClick={handleExportCSV}
        >
          Export CSV
        </Button>
        <Button
          variant="contained"
          size="small"
          startIcon={<Print fontSize="small" />}
          onClick={handlePrint}
        >
          Print
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────

const PaymentSearch = () => {
  const { t } = useTranslation();
  const [records, setRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [recordCount, setRecordCount] = useState(0);
  const [pageNum, setPageNum] = useState(0);
  const [pageSize, setPageSize] = useState(PAGE_SIZE);
  const [showAddModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  // selectedRecords: array of selected rows — all must share the same PatientID
  const [selectedRecords, setSelectedRecords] = useState([]);
  const [filterFields, setFilterFields] = useState({
    PatientID: '',
    PatientName: '',
    PaymentDateFrom: null,
    PaymentDateTo: new Date(),
    PaymentReference: '',
    PaymentFor: '',
  });

  const breadcrumbsLinks = useMemo(
    () => [
      { to: '/', text: t('Breadcrumb_Home') },
      { text: t('Payments') },
    ],
    [t]
  );

  const fetchPaymentRecords = useCallback(async (_filterFields, _page, _pageSize) => {
    try {
      setIsLoading(true);
      const response = await getPaymentRecords({
        ..._filterFields,
        currentPage: (_page ?? pageNum) + 1,
        pageSize: _pageSize ?? pageSize,
      });
      if (response) {
        setRecords(response.Data ?? []);
        setRecordCount(response.Count ?? 0);
      }
      setIsLoading(false);
    } catch (err) {
      setIsLoading(false);
      console.log('Error', err);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageNum, pageSize]);

  useEffect(() => {
    fetchPaymentRecords(filterFields);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchPaymentRecords]);

  const handleCheckboxChange = (_row, checked) => {
    setSelectedRecords((prev) => {
      if (!checked) {
        return prev.filter((r) => r.PaymentID !== _row.PaymentID);
      }
      if (prev.length === 0 || prev[0].PatientID === _row.PatientID) {
        return [...prev, _row];
      }
      // Different patient — replace selection
      return [_row];
    });
  };

  const selectedIDs = useMemo(
    () => new Set(selectedRecords.map((r) => r.PaymentID)),
    [selectedRecords]
  );

  const columns = useMemo(() => [
    {
      key: 'select',
      name: 'Select',
      width: 60,
      renderCell: ({ row }) => (
        <Checkbox
          size="small"
          checked={selectedIDs.has(row.PaymentID)}
          onChange={(evt) => handleCheckboxChange(row, evt.target.checked)}
        />
      ),
    },
    {
      key: 'PatientID',
      name: 'PatientID',
      resizable: true,
      renderCell: ({ row }) => row?.PatientID ?? 'NA',
    },
    {
      key: 'PatientName',
      name: 'Patient Name',
      resizable: true,
      renderCell: ({ row }) => row?.PatientName ?? row?.LabPatientName,
    },
    {
      key: 'PaymentDate',
      name: 'Payment Date',
      resizable: true,
      renderCell: ({ row }) => (row.PaymentDate ? format(new Date(row.PaymentDate), 'dd-MM-yyyy') : ''),
    },
    {
      key: 'PaymentAmount',
      name: 'Paid Amount',
      resizable: true,
    },
    {
      key: 'PaymentStatus',
      name: 'Payment Status',
      resizable: true,
    },
    {
      key: 'PaymentFor',
      name: 'Payment For',
      resizable: true,
    },
    {
      key: 'PaymentMethod',
      name: 'Payment Method',
      resizable: true,
    },
    {
      key: 'PaymentReference',
      name: 'Payment Ref',
      resizable: true,
    },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [selectedIDs]);

  const toggleAddModal = () => setShowModal((prev) => !prev);

  const handleAddEditSuccess = () => fetchPaymentRecords(filterFields);

  const handleFilterChange = (field, value) => {
    setFilterFields((prev) => ({ ...prev, [field]: value }));
  };

  const handleSearchWithFilter = () => {
    setSelectedRecords([]);
    setPageNum(0);
    fetchPaymentRecords(filterFields, 0, pageSize);
  };

  const handleClearFilter = () => {
    const cleared = {
      PatientID: '',
      PatientName: '',
      PaymentDateFrom: null,
      PaymentDateTo: new Date(),
      PaymentReference: '',
      PaymentFor: '',
    };
    setFilterFields(cleared);
    setSelectedRecords([]);
    setPageNum(0);
    fetchPaymentRecords(cleared, 0, pageSize);
  };

  const handlePageChange = (evt, newPage) => {
    setPageNum(newPage);
    setSelectedRecords([]);
    fetchPaymentRecords(filterFields, newPage, pageSize);
  };

  const handlePageSizeChange = (evt) => {
    const newSize = parseInt(evt.target.value, 10);
    setPageSize(newSize);
    setPageNum(0);
    setSelectedRecords([]);
    fetchPaymentRecords(filterFields, 0, newSize);
  };

  return (
    <SearchPageLayout
      title="Payments"
      headerText="Payments"
      navLinks={breadcrumbsLinks}
      FilterComponent={
        <WidgetCard
          bodyPadding={2}
          title={<Box p={1}>Filter</Box>}
          body={
            <Box p={1}>
              <Grid container spacing={2}>
                <Grid item xs={6} md={3} xl={3} lg={3}>
                  <TextField
                    fullWidth label="PatientID" name="PatientID" size="small"
                    placeholder="PatientID" value={filterFields.PatientID}
                    onChange={(evt) => handleFilterChange('PatientID', evt.target.value)}
                  />
                </Grid>
                <Grid item xs={6} md={3} xl={3} lg={3}>
                  <TextField
                    fullWidth label="PatientName" name="PatientName" size="small"
                    placeholder="PatientName" value={filterFields.PatientName}
                    onChange={(evt) => handleFilterChange('PatientName', evt.target.value)}
                  />
                </Grid>
                <Grid item xs={6} md={3} xl={3} lg={3}>
                  <TextField
                    fullWidth label="PaymentReference" name="PaymentReference" size="small"
                    placeholder="PaymentReference" value={filterFields.PaymentReference}
                    onChange={(evt) => handleFilterChange('PaymentReference', evt.target.value)}
                  />
                </Grid>
                <Grid item xs={6} md={3} xl={3} lg={3}>
                  <DatePicker
                    inputFormat="dd/MM/yyyy" label="Payment Date From"
                    value={filterFields.PaymentDateFrom}
                    renderInput={(params) => <TextField size="small" fullWidth {...params} />}
                    name="PaymentDateFrom"
                    onChange={(date) => {
                      handleFilterChange('PaymentDateFrom', date?.getTime() > 0 ? date.toISOString() : '');
                    }}
                  />
                </Grid>
                <Grid item xs={6} md={3} xl={3} lg={3}>
                  <DatePicker
                    inputFormat="dd/MM/yyyy" label="Payment Date To"
                    value={filterFields.PaymentDateTo}
                    renderInput={(params) => <TextField size="small" fullWidth {...params} />}
                    name="PaymentDateTo"
                    onChange={(date) => {
                      handleFilterChange('PaymentDateTo', date?.getTime() > 0 ? date.toISOString() : '');
                    }}
                  />
                </Grid>
                <Grid item xs={6} md={3} lg={3} xl={3}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Payment For</InputLabel>
                    <Select
                      size="small" label="Payment For" value={filterFields.PaymentFor}
                      onChange={(evt) => handleFilterChange('PaymentFor', evt.target.value)}
                    >
                      <MenuItem value="">All</MenuItem>
                      <MenuItem value="OPD">OPD</MenuItem>
                      <MenuItem value="IPD">IPD</MenuItem>
                      <MenuItem value="Surgery">Surgery</MenuItem>
                      <MenuItem value="Lab Test">Lab Test</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={6} md={3} xl={3} lg={3}>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<CloseIcon fontSize="small" />}
                      onClick={handleClearFilter}
                    >
                      Clear
                    </Button>
                    <LoadingButton size="small" variant="contained" onClick={handleSearchWithFilter}>
                      Search
                    </LoadingButton>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          }
        />
      }
      ResultComponent={
        <Box py={3} px={3}>
          {/* Action bar */}
          <Box p={1} sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
            <Button
              variant="outlined"
              size="small"
              startIcon={<Print fontSize="small" />}
              disabled={selectedRecords.length === 0}
              onClick={() => setShowDetailModal(true)}
            >
              View / Print {selectedRecords.length > 1 ? `(${selectedRecords.length})` : ''}
            </Button>
            <Button
              variant="contained"
              size="small"
              startIcon={<Add fontSize="small" />}
              onClick={toggleAddModal}
              disabled={selectedRecords.length === 0}
            >
              Add Payment
            </Button>
          </Box>

          <GridSearchSkeleton isLoading={isLoading} isDataGrid>
            <DataGrid
              className="rdg-light"
              columns={columns}
              rows={records ?? []}
              rowKeyGetter={rowKeyGetter}
            />
          </GridSearchSkeleton>

          <TablePagination
            component="div"
            count={recordCount}
            page={pageNum}
            onPageChange={handlePageChange}
            rowsPerPage={pageSize}
            onRowsPerPageChange={handlePageSizeChange}
            rowsPerPageOptions={defaultPageOptions}
          />

          <IF condition={showAddModal}>
            <AddPaymentModal
              open={showAddModal}
              onClose={() => setShowModal(false)}
              selectedAppointmentID={selectedRecords[0]}
              appointmentInfo={selectedRecords[0]}
              onSuccess={handleAddEditSuccess}
            />
          </IF>

          <IF condition={showDetailModal && selectedRecords.length > 0}>
            <PaymentDetailModal
              open={showDetailModal}
              onClose={() => setShowDetailModal(false)}
              selectedRows={selectedRecords}
            />
          </IF>
        </Box>
      }
    />
  );
};

export default PaymentSearch;
