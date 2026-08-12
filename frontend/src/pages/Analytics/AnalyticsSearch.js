import {
  Accordion, AccordionDetails, AccordionSummary,
  Box, Chip, CircularProgress, FormControl, Grid,
  InputLabel, MenuItem, Select, Table, TableBody,
  TableCell, TableHead, TableRow, TextField, Tooltip, Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { FileDownload } from '@mui/icons-material';
import { LoadingButton } from '@mui/lab';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Bar, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  PointElement, LineElement, Title, Tooltip as ChartTooltip, Legend,
} from 'chart.js';
import { format } from 'date-fns';
import { DatePicker } from '@mui/x-date-pickers';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import SearchPageLayout from '../../components/layouts/SearchPageLayout/SearchPageLayout';
import { useTranslation } from 'react-i18next';
import RemoteDataAutoComplete from '../../components/AutoComplete/CustomAutoComplete/RemoteDataAutoComplete';
import { autoCompleteDataFetcher, searchTypes } from '../../services/GenericService/GenericService';
import {
  getAnyaliticalDataForAppointments,
  getAnyaliticalDataForIPD,
  exportAppointments,
  exportPayments,
  exportPathology,
  exportRadiology,
} from '../../services/api/MasterDataApi';

ChartJS.register(
  CategoryScale, LinearScale, BarElement,
  PointElement, LineElement, Title, ChartTooltip, Legend,
);

// ─── Helpers ──────────────────────────────────────────────────────────────────

const CHART_COLORS = {
  blue: { bg: 'rgba(51,66,181,0.7)', border: 'rgb(51,66,181)' },
  green: { bg: 'rgba(0,152,70,0.7)', border: 'rgb(0,152,70)' },
  purple: { bg: 'rgba(153,102,255,0.7)', border: 'rgb(153,102,255)' },
  orange: { bg: 'rgba(255,159,64,0.7)', border: 'rgb(255,159,64)' },
};

const makeChartOptions = (title) => ({
  responsive: true,
  plugins: {
    legend: { position: 'bottom' },
    title: { display: !!title, text: title },
  },
});

const makeLineData = (data, label, color = CHART_COLORS.blue) => ({
  labels: data.map((m) => m?.Month ?? 'NA'),
  datasets: [{
    label,
    data: data.map((m) => m?.RecordCount ?? 0),
    fill: false,
    backgroundColor: color.bg,
    borderColor: color.border,
    tension: 0.3,
  }],
});

/** Build a bar chart from export rows grouped by month */
const makeBarFromRows = (rows, dateField, label, color = CHART_COLORS.blue) => {
  const counts = {};
  rows.forEach((r) => {
    if (r[dateField]) {
      const month = format(new Date(r[dateField]), 'MMM yyyy');
      counts[month] = (counts[month] ?? 0) + 1;
    }
  });
  const labels = Object.keys(counts);
  return {
    labels,
    datasets: [{
      label,
      data: labels.map((l) => counts[l]),
      backgroundColor: color.bg,
      borderColor: color.border,
      borderWidth: 1,
    }],
  };
};

/** Build a bar chart for payment amounts grouped by month */
const makePaymentBarFromRows = (rows) => {
  const totals = {};
  rows.forEach((r) => {
    if (r.PaymentDate) {
      const month = format(new Date(r.PaymentDate), 'MMM yyyy');
      totals[month] = (totals[month] ?? 0) + (Number(r.PaymentAmount) || 0);
    }
  });
  const labels = Object.keys(totals);
  return {
    labels,
    datasets: [{
      label: 'Total Amount (₹)',
      data: labels.map((l) => totals[l]),
      backgroundColor: CHART_COLORS.green.bg,
      borderColor: CHART_COLORS.green.border,
      borderWidth: 1,
    }],
  };
};

const fmtDate = (d) => (d ? format(new Date(d), 'dd-MM-yyyy HH:mm') : '—');

/** Export rows to .xlsx and trigger download */
const exportToExcel = (rows, columns, filename) => {
  const header = columns.map((c) => c.label);
  const data = rows.map((row) => columns.map((c) => (c.render ? c.renderText?.(row) ?? row[c.key] ?? '' : row[c.key] ?? '')));
  const ws = XLSX.utils.aoa_to_sheet([header, ...data]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  saveAs(new Blob([buf], { type: 'application/octet-stream' }), filename);
};

// ─── Shared date-range filter row ─────────────────────────────────────────────

const DateRangeFilter = ({ filters, onChange, children, onSearch, isLoading }) => (
  <Grid container spacing={2} alignItems="center">
    <Grid item xs={6} md={3}>
      <DatePicker
        inputFormat="dd/MM/yyyy"
        label="Date From"
        value={filters.DateFrom}
        onChange={(d) => onChange('DateFrom', d?.getTime() > 0 ? d.toISOString() : null)}
        renderInput={(p) => <TextField size="small" fullWidth {...p} />}
      />
    </Grid>
    <Grid item xs={6} md={3}>
      <DatePicker
        inputFormat="dd/MM/yyyy"
        label="Date To"
        value={filters.DateTo}
        onChange={(d) => onChange('DateTo', d?.getTime() > 0 ? d.toISOString() : null)}
        renderInput={(p) => <TextField size="small" fullWidth {...p} />}
      />
    </Grid>
    {children}
    <Grid item xs={6} md={2}>
      <LoadingButton
        size="small"
        variant="contained"
        loading={isLoading}
        loadingPosition="start"
        onClick={onSearch}
      >
        Search
      </LoadingButton>
    </Grid>
  </Grid>
);

// ─── Accordion header with count badge + Excel export button ─────────────────

const SectionHeader = ({ title, count, columns, rows }) => (
  <Box
    sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', pr: 1 }}
    onClick={(e) => e.stopPropagation()} // prevent accordion toggle when clicking export
  >
    <Box
      sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
      onClick={(e) => { e.stopPropagation(); /* let accordion handle */ }}
    >
      <Typography variant="subtitle1" fontWeight="bold">{title}</Typography>
      {count > 0 && <Chip label={`${count} records`} size="small" color="primary" />}
    </Box>
    <Tooltip title={count === 0 ? 'Search first to enable export' : 'Export to Excel'}>
      <span>
        <LoadingButton
          size="small"
          variant="outlined"
          startIcon={<FileDownload fontSize="small" />}
          disabled={count === 0}
          onClick={(e) => {
            e.stopPropagation();
            exportToExcel(rows, columns, `${title.toLowerCase().replace(/\s+/g, '-')}-export.xlsx`);
          }}
        >
          Export Excel
        </LoadingButton>
      </span>
    </Tooltip>
  </Box>
);

// ─── Generic results table ────────────────────────────────────────────────────

const ExportTable = ({ rows, columns, isLoading }) => {
  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress size={28} />
      </Box>
    );
  }
  if (!rows.length) {
    return (
      <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>
        No records found. Apply filters above and click Search.
      </Typography>
    );
  }
  return (
    <Box sx={{ overflowX: 'auto' }}>
      <Table size="small" stickyHeader>
        <TableHead>
          <TableRow>
            {columns.map((c) => (
              <TableCell key={c.key} sx={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                {c.label}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row, i) => (
            <TableRow key={row.AppointmentID ?? row.PaymentID ?? i} hover>
              {columns.map((c) => (
                <TableCell key={c.key} sx={{ whiteSpace: 'nowrap' }}>
                  {c.render ? c.render(row) : (row[c.key] ?? '—')}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  );
};

// ─── Column definitions ───────────────────────────────────────────────────────

const APPOINTMENT_COLS = [
  { key: 'AppointmentID', label: 'Apt ID' },
  { key: 'PatientID', label: 'Patient ID' },
  { key: 'PatientName', label: 'Patient Name' },
  { key: 'Mobile', label: 'Mobile' },
  { key: 'Age', label: 'Age' },
  { key: 'Gender', label: 'Gender' },
  { key: 'AppointmentDate', label: 'Date', render: (r) => fmtDate(r.AppointmentDate), renderText: (r) => fmtDate(r.AppointmentDate) },
  { key: 'DoctorName', label: 'Doctor' },
  { key: 'DepartmentName', label: 'Department' },
  { key: 'ReasonForVisit', label: 'Reason' },
  { key: 'Emergency', label: 'Emergency', render: (r) => (r.Emergency ? 'Yes' : 'No'), renderText: (r) => (r.Emergency ? 'Yes' : 'No') },
];

const PAYMENT_COLS = [
  { key: 'PaymentID', label: 'Payment ID' },
  { key: 'PatientID', label: 'Patient ID' },
  { key: 'PatientName', label: 'Patient Name' },
  { key: 'Mobile', label: 'Mobile' },
  { key: 'AppointmentID', label: 'Apt ID' },
  { key: 'PaymentDate', label: 'Date', render: (r) => fmtDate(r.PaymentDate), renderText: (r) => fmtDate(r.PaymentDate) },
  { key: 'PaymentAmount', label: 'Amount (₹)' },
  { key: 'PaymentFor', label: 'For' },
  { key: 'PaymentMethod', label: 'Method' },
  { key: 'PaymentReference', label: 'Reference' },
  { key: 'PaymentStatus', label: 'Status' },
];

const LAB_COLS = [
  { key: 'AppointmentID', label: 'Apt ID' },
  { key: 'PatientID', label: 'Patient ID' },
  { key: 'PatientName', label: 'Patient Name' },
  { key: 'Mobile', label: 'Mobile' },
  { key: 'Age', label: 'Age' },
  { key: 'Gender', label: 'Gender' },
  { key: 'AppointmentDate', label: 'Date', render: (r) => fmtDate(r.AppointmentDate), renderText: (r) => fmtDate(r.AppointmentDate) },
  { key: 'DepartmentName', label: 'Department' },
  { key: 'ReasonForVisit', label: 'Reason' },
];

// ─── Main Component ───────────────────────────────────────────────────────────

const AnalyticsSearch = () => {
  const { t } = useTranslation();

  // ── Chart data (existing) ──
  const [opdData, setOPData] = useState([]);
  const [ipdData, setIPData] = useState([]);

  // ── Export section state ──
  const [aptFilters, setAptFilters] = useState({ DateFrom: null, DateTo: new Date(), Doctor: null, Department: null });
  const [aptRows, setAptRows] = useState([]);
  const [aptLoading, setAptLoading] = useState(false);

  const [payFilters, setPayFilters] = useState({ DateFrom: null, DateTo: new Date(), PaymentFor: '' });
  const [payRows, setPayRows] = useState([]);
  const [payLoading, setPayLoading] = useState(false);

  const [pathFilters, setPathFilters] = useState({ DateFrom: null, DateTo: new Date() });
  const [pathRows, setPathRows] = useState([]);
  const [pathLoading, setPathLoading] = useState(false);

  const [radFilters, setRadFilters] = useState({ DateFrom: null, DateTo: new Date() });
  const [radRows, setRadRows] = useState([]);
  const [radLoading, setRadLoading] = useState(false);

  // ── Fetch chart data on mount ──
  useEffect(() => {
    const ac = new AbortController();
    getAnyaliticalDataForAppointments(ac).then((r) => setOPData(r?.Data ?? [])).catch(() => {});
    getAnyaliticalDataForIPD(ac).then((r) => setIPData(r?.Data ?? [])).catch(() => {});
    return () => ac.abort();
  }, []);

  const breadcrumbsLinks = useMemo(() => [
    { to: '/', text: t('Breadcrumb_Home') },
    { text: t('Analytics') },
  ], [t]);

  // ── Existing trend charts ──
  const opdChartData = useMemo(() => makeLineData(opdData, 'OPD Patients', CHART_COLORS.blue), [opdData]);
  const ipdChartData = useMemo(() => makeLineData(ipdData, 'IPD Patients', CHART_COLORS.purple), [ipdData]);

  // ── Per-section bar charts (built from fetched rows) ──
  const aptChart = useMemo(() => makeBarFromRows(aptRows, 'AppointmentDate', 'Appointments', CHART_COLORS.blue), [aptRows]);
  const payChart = useMemo(() => makePaymentBarFromRows(payRows), [payRows]);
  const pathChart = useMemo(() => makeBarFromRows(pathRows, 'AppointmentDate', 'Pathology', CHART_COLORS.green), [pathRows]);
  const radChart = useMemo(() => makeBarFromRows(radRows, 'AppointmentDate', 'Radiology', CHART_COLORS.orange), [radRows]);

  const makeFilterChange = (setter) => (field, value) => setter((prev) => ({ ...prev, [field]: value }));

  // ── Fetch handlers ──
  const handleFetchAppointments = useCallback(async () => {
    setAptLoading(true);
    try {
      const res = await exportAppointments({
        DateFrom: aptFilters.DateFrom,
        DateTo: aptFilters.DateTo,
        DoctorID: aptFilters.Doctor?.id ?? null,
        DepartmentID: aptFilters.Department?.id ?? null,
        currentPage: 1,
        pageSize: 1000,
      });
      setAptRows(res?.Data ?? []);
    } catch (e) { console.error(e); }
    setAptLoading(false);
  }, [aptFilters]);

  const handleFetchPayments = useCallback(async () => {
    setPayLoading(true);
    try {
      const res = await exportPayments({
        DateFrom: payFilters.DateFrom,
        DateTo: payFilters.DateTo,
        PaymentFor: payFilters.PaymentFor || null,
        currentPage: 1,
        pageSize: 1000,
      });
      setPayRows(res?.Data ?? []);
    } catch (e) { console.error(e); }
    setPayLoading(false);
  }, [payFilters]);

  const handleFetchPathology = useCallback(async () => {
    setPathLoading(true);
    try {
      const res = await exportPathology({
        DateFrom: pathFilters.DateFrom,
        DateTo: pathFilters.DateTo,
        currentPage: 1,
        pageSize: 1000,
      });
      setPathRows(res?.Data ?? []);
    } catch (e) { console.error(e); }
    setPathLoading(false);
  }, [pathFilters]);

  const handleFetchRadiology = useCallback(async () => {
    setRadLoading(true);
    try {
      const res = await exportRadiology({
        DateFrom: radFilters.DateFrom,
        DateTo: radFilters.DateTo,
        currentPage: 1,
        pageSize: 1000,
      });
      setRadRows(res?.Data ?? []);
    } catch (e) { console.error(e); }
    setRadLoading(false);
  }, [radFilters]);

  return (
    <SearchPageLayout
      title="Analytics"
      headerText="Analytics"
      navLinks={breadcrumbsLinks}
      FilterComponent={null}
      ResultComponent={
        <Box p={2} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>

          {/* ── OPD Trend ── */}
          <Accordion defaultExpanded>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <SectionHeader
                title="OPD Appointments Trend"
                count={opdData.length}
                rows={opdData}
                columns={[
                  { key: 'Month', label: 'Month' },
                  { key: 'RecordCount', label: 'Count' },
                ]}
              />
            </AccordionSummary>
            <AccordionDetails>
              <Line data={opdChartData} options={makeChartOptions('OPD Appointments')} />
            </AccordionDetails>
          </Accordion>

          {/* ── IPD Trend ── */}
          <Accordion defaultExpanded>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <SectionHeader
                title="IPD Patients Trend"
                count={ipdData.length}
                rows={ipdData}
                columns={[
                  { key: 'Month', label: 'Month' },
                  { key: 'RecordCount', label: 'Count' },
                ]}
              />
            </AccordionSummary>
            <AccordionDetails>
              <Line data={ipdChartData} options={makeChartOptions('IPD Patients')} />
            </AccordionDetails>
          </Accordion>

          {/* ── Appointments export ── */}
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <SectionHeader
                title="Appointments"
                count={aptRows.length}
                rows={aptRows}
                columns={APPOINTMENT_COLS}
              />
            </AccordionSummary>
            <AccordionDetails>
              <Box sx={{ mb: 2 }}>
                <DateRangeFilter
                  filters={aptFilters}
                  onChange={makeFilterChange(setAptFilters)}
                  onSearch={handleFetchAppointments}
                  isLoading={aptLoading}
                >
                  <Grid item xs={6} md={3}>
                    <RemoteDataAutoComplete
                      label="Doctor"
                      placeholder="Select a doctor"
                      objectType={searchTypes.Doctors}
                      serverFilter
                      fetcher={autoCompleteDataFetcher}
                      name="Doctor"
                      selectedItem={aptFilters.Doctor}
                      onSelectedItemChanged={(val) => makeFilterChange(setAptFilters)('Doctor', val)}
                    />
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <RemoteDataAutoComplete
                      label="Department"
                      placeholder="Select a department"
                      objectType={searchTypes.Departments}
                      serverFilter
                      fetcher={autoCompleteDataFetcher}
                      name="Department"
                      selectedItem={aptFilters.Department}
                      onSelectedItemChanged={(val) => makeFilterChange(setAptFilters)('Department', val)}
                    />
                  </Grid>
                </DateRangeFilter>
              </Box>
              {aptRows.length > 0 && (
                <Box sx={{ mb: 3 }}>
                  <Bar data={aptChart} options={makeChartOptions('Appointments by Month')} />
                </Box>
              )}
              <ExportTable rows={aptRows} columns={APPOINTMENT_COLS} isLoading={aptLoading} />
            </AccordionDetails>
          </Accordion>

          {/* ── Payments export ── */}
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <SectionHeader
                title="Payments"
                count={payRows.length}
                rows={payRows}
                columns={PAYMENT_COLS}
              />
            </AccordionSummary>
            <AccordionDetails>
              <Box sx={{ mb: 2 }}>
                <DateRangeFilter
                  filters={payFilters}
                  onChange={makeFilterChange(setPayFilters)}
                  onSearch={handleFetchPayments}
                  isLoading={payLoading}
                >
                  <Grid item xs={6} md={3}>
                    <FormControl fullWidth size="small">
                      <InputLabel>Payment For</InputLabel>
                      <Select
                        label="Payment For"
                        value={payFilters.PaymentFor}
                        onChange={(e) => makeFilterChange(setPayFilters)('PaymentFor', e.target.value)}
                      >
                        <MenuItem value="">All</MenuItem>
                        <MenuItem value="OPD">OPD</MenuItem>
                        <MenuItem value="IPD">IPD</MenuItem>
                        <MenuItem value="Lab">Lab</MenuItem>
                        <MenuItem value="Surgery">Surgery</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                </DateRangeFilter>
              </Box>
              {payRows.length > 0 && (
                <Box sx={{ mb: 3 }}>
                  <Bar data={payChart} options={makeChartOptions('Payment Amount by Month (₹)')} />
                </Box>
              )}
              <ExportTable rows={payRows} columns={PAYMENT_COLS} isLoading={payLoading} />
            </AccordionDetails>
          </Accordion>

          {/* ── Pathology export ── */}
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <SectionHeader
                title="Pathology"
                count={pathRows.length}
                rows={pathRows}
                columns={LAB_COLS}
              />
            </AccordionSummary>
            <AccordionDetails>
              <Box sx={{ mb: 2 }}>
                <DateRangeFilter
                  filters={pathFilters}
                  onChange={makeFilterChange(setPathFilters)}
                  onSearch={handleFetchPathology}
                  isLoading={pathLoading}
                />
              </Box>
              {pathRows.length > 0 && (
                <Box sx={{ mb: 3 }}>
                  <Bar data={pathChart} options={makeChartOptions('Pathology Bookings by Month')} />
                </Box>
              )}
              <ExportTable rows={pathRows} columns={LAB_COLS} isLoading={pathLoading} />
            </AccordionDetails>
          </Accordion>

          {/* ── Radiology export ── */}
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <SectionHeader
                title="Radiology"
                count={radRows.length}
                rows={radRows}
                columns={LAB_COLS}
              />
            </AccordionSummary>
            <AccordionDetails>
              <Box sx={{ mb: 2 }}>
                <DateRangeFilter
                  filters={radFilters}
                  onChange={makeFilterChange(setRadFilters)}
                  onSearch={handleFetchRadiology}
                  isLoading={radLoading}
                />
              </Box>
              {radRows.length > 0 && (
                <Box sx={{ mb: 3 }}>
                  <Bar data={radChart} options={makeChartOptions('Radiology Bookings by Month')} />
                </Box>
              )}
              <ExportTable rows={radRows} columns={LAB_COLS} isLoading={radLoading} />
            </AccordionDetails>
          </Accordion>

        </Box>
      }
    />
  );
};

export default AnalyticsSearch;
