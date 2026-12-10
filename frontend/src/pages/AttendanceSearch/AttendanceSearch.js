import { alpha as hcAlpha } from '@mui/material/styles';
import {
  Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
  Divider, FormControl, Grid, IconButton, InputLabel, MenuItem,
  Select, TextField, ToggleButton, ToggleButtonGroup, Typography,
} from '@mui/material';
import { Close as CloseIcon, Edit as EditIcon, Save as SaveIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { LoadingButton } from '@mui/lab';
import { DatePicker } from '@mui/x-date-pickers';
import { format } from 'date-fns';
import { useCallback, useEffect, useMemo, useState } from 'react';
import DataGrid from '../../components/Table/HCDataGrid';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import GridSearchSkeleton from '../../components/GridSearchSkeleton/GridSearchSkeleton';
import SearchPageLayout from '../../components/layouts/SearchPageLayout/SearchPageLayout';
import WidgetCard from '../../components/Cards/WidgetCard/WidgetCard';
import IF from '../../components/ui/IF';
import {
  getAttendanceSheet,
  recordAttendance,
  updateAttendance,
  deleteAttendanceByID,
  bulkRecordAttendance,
} from '../../services/api/AttendanceApi';

// ─── Constants ────────────────────────────────────────────────────────────────

const ATTENDANCE_TYPES = [
  'Present', 'Absent', 'HalfDayFirst', 'HalfDaySecond',
  'Leave', 'Overtime', 'Holiday', 'WeekOff',
];

const ATTENDANCE_COLORS = {
  Present: { bg: '#e8f5e9', color: '#2e7d32' },
  Absent: { bg: '#ffebee', color: '#c62828' },
  HalfDayFirst: { bg: '#fff8e1', color: '#f57f17' },
  HalfDaySecond: { bg: '#fff8e1', color: '#e65100' },
  Leave: { bg: '#e3f2fd', color: '#1565c0' },
  Overtime: { bg: '#f3e5f5', color: '#6a1b9a' },
  Holiday: { bg: '#fce4ec', color: '#880e4f' },
  WeekOff: { bg: '#eceff1', color: '#7A8394' },
};

const PERSON_TYPES = ['All', 'Doctor', 'Staff'];

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 5 }, (_, i) => currentYear - i);
const MONTHS = [
  { value: 1, label: 'January' }, { value: 2, label: 'February' },
  { value: 3, label: 'March' }, { value: 4, label: 'April' },
  { value: 5, label: 'May' }, { value: 6, label: 'June' },
  { value: 7, label: 'July' }, { value: 8, label: 'August' },
  { value: 9, label: 'September' }, { value: 10, label: 'October' },
  { value: 11, label: 'November' }, { value: 12, label: 'December' },
];

const fmtTime = (t) => (t ? format(new Date(t), 'HH:mm') : '—');
const fmtDate = (d) => (d ? format(new Date(d), 'dd-MM-yyyy') : '—');

// ─── Attendance chip ──────────────────────────────────────────────────────────

const AttendanceChip = ({ type }) => {
  if (!type) return <Chip label="—" size="small" variant="outlined" sx={{ fontSize: 11 }} />;
  const style = ATTENDANCE_COLORS[type] ?? { bg: '#f5f5f5', color: '#7A8394' };
  return (
    <Chip
      label={type}
      size="small"
      sx={{ fontSize: 11, backgroundColor: hcAlpha(style.color, 0.12), color: style.color, border: `1px solid ${hcAlpha(style.color, 0.24)}`, fontWeight: 600 }}
    />
  );
};

// ─── Mark / Edit Attendance Modal ─────────────────────────────────────────────

const AttendanceModal = ({ open, onClose, row, onSuccess }) => {
  const isEdit = !!row?.AttendanceID;
  const [isProcessing, setIsProcessing] = useState(false);
  const [form, setForm] = useState({
    AttendanceType: '',
    CheckIn: null,
    CheckOut: null,
    OvertimeHours: '',
    LeaveType: '',
    Remarks: '',
  });

  useEffect(() => {
    if (row) {
      setForm({
        AttendanceType: row.AttendanceType ?? '',
        CheckIn: row.CheckIn ? new Date(row.CheckIn) : null,
        CheckOut: row.CheckOut ? new Date(row.CheckOut) : null,
        OvertimeHours: row.OvertimeHours ?? '',
        LeaveType: row.LeaveType ?? '',
        Remarks: row.Remarks ?? '',
      });
    }
  }, [row]);

  const handleChange = (field, value) => setForm((p) => ({ ...p, [field]: value }));

  const handleSave = async () => {
    if (!form.AttendanceType) {
      toast.error('Attendance type is required');
      return;
    }
    setIsProcessing(true);
    try {
      let resp;
      if (isEdit) {
        resp = await updateAttendance({
          AttendanceID: row.AttendanceID,
          AttendanceType: form.AttendanceType,
          CheckIn: form.CheckIn ? form.CheckIn.toISOString() : null,
          CheckOut: form.CheckOut ? form.CheckOut.toISOString() : null,
          OvertimeHours: form.OvertimeHours || null,
          LeaveType: form.LeaveType || null,
          Remarks: form.Remarks || null,
        });
      } else {
        resp = await recordAttendance({
          PersonType: row.PersonType,
          PersonID: row.PersonID,
          AttendanceDate: row.AttendanceDate,
          AttendanceType: form.AttendanceType,
          CheckIn: form.CheckIn ? form.CheckIn.toISOString() : null,
          CheckOut: form.CheckOut ? form.CheckOut.toISOString() : null,
          OvertimeHours: form.OvertimeHours || null,
          LeaveType: form.LeaveType || null,
          Remarks: form.Remarks || null,
        });
      }
      if (resp?.IsSuccess) {
        toast.success(isEdit ? 'Attendance updated' : 'Attendance marked');
        onSuccess();
        onClose();
      } else {
        toast.error(resp?.Message ?? 'Something went wrong');
      }
    } catch (e) {
      toast.error('Something went wrong');
    }
    setIsProcessing(false);
  };

  const handleDelete = async () => {
    if (!row?.AttendanceID) return;
    setIsProcessing(true);
    try {
      const resp = await deleteAttendanceByID(row.AttendanceID);
      if (resp?.IsSuccess) {
        toast.success('Attendance record deleted');
        onSuccess();
        onClose();
      } else {
        toast.error(resp?.Message ?? 'Delete failed');
      }
    } catch (e) {
      toast.error('Something went wrong');
    }
    setIsProcessing(false);
  };

  if (!row) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">
            {isEdit ? 'Edit' : 'Mark'} Attendance — {row.PersonName}
          </Typography>
          <IconButton size="small" onClick={onClose}><CloseIcon /></IconButton>
        </Box>
        <Typography variant="body2" color="text.secondary">
          {row.PersonType} &nbsp;|&nbsp; {fmtDate(row.AttendanceDate)}
        </Typography>
      </DialogTitle>
      <Divider />
      <DialogContent>
        <Grid container spacing={2} sx={{ pt: 1 }}>
          <Grid item xs={12}>
            <FormControl fullWidth size="small" required>
              <InputLabel>Attendance Type</InputLabel>
              <Select
                label="Attendance Type"
                value={form.AttendanceType}
                onChange={(e) => handleChange('AttendanceType', e.target.value)}
              >
                {ATTENDANCE_TYPES.map((t) => (
                  <MenuItem key={t} value={t}>{t}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <DatePicker
              label="Check In"
              value={form.CheckIn}
              onChange={(v) => handleChange('CheckIn', v)}
              renderInput={(p) => <TextField size="small" fullWidth {...p} />}
            />
          </Grid>
          <Grid item xs={6}>
            <DatePicker
              label="Check Out"
              value={form.CheckOut}
              onChange={(v) => handleChange('CheckOut', v)}
              renderInput={(p) => <TextField size="small" fullWidth {...p} />}
            />
          </Grid>
          <IF condition={form.AttendanceType === 'Overtime'}>
            <Grid item xs={6}>
              <TextField
                fullWidth size="small" label="Overtime Hours" type="number"
                value={form.OvertimeHours}
                onChange={(e) => handleChange('OvertimeHours', e.target.value)}
              />
            </Grid>
          </IF>
          <IF condition={form.AttendanceType === 'Leave'}>
            <Grid item xs={6}>
              <TextField
                fullWidth size="small" label="Leave Type"
                placeholder="e.g. Sick, Casual, Earned"
                value={form.LeaveType}
                onChange={(e) => handleChange('LeaveType', e.target.value)}
              />
            </Grid>
          </IF>
          <Grid item xs={12}>
            <TextField
              fullWidth size="small" label="Remarks" multiline minRows={2}
              value={form.Remarks}
              onChange={(e) => handleChange('Remarks', e.target.value)}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: 2, py: 1.5, gap: 1 }}>
        <IF condition={isEdit}>
          <Button
            size="small" variant="outlined" color="error"
            startIcon={<DeleteIcon fontSize="small" />}
            onClick={handleDelete}
            disabled={isProcessing}
          >
            Delete
          </Button>
        </IF>
        <Box sx={{ flex: 1 }} />
        <Button size="small" variant="outlined" onClick={onClose}>Cancel</Button>
        <LoadingButton
          size="small" variant="contained"
          startIcon={<SaveIcon fontSize="small" />}
          loading={isProcessing} loadingPosition="start"
          onClick={handleSave}
        >
          {isEdit ? 'Update' : 'Mark'}
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
};

// ─── Bulk Mark Modal ──────────────────────────────────────────────────────────

const BulkMarkModal = ({ open, onClose, rows, attendanceDate, onSuccess }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [bulkType, setBulkType] = useState('Present');

  const handleBulkMark = async () => {
    if (!bulkType) return;
    setIsProcessing(true);
    try {
      const records = rows
        .filter((r) => !r.AttendanceID) // only unrecorded
        .map((r) => ({
          PersonType: r.PersonType,
          PersonID: r.PersonID,
          AttendanceDate: attendanceDate,
          AttendanceType: bulkType,
        }));
      if (records.length === 0) {
        toast('All records already marked for this date');
        onClose();
        setIsProcessing(false);
        return;
      }
      const resp = await bulkRecordAttendance({ Records: records });
      if (resp?.IsSuccess) {
        toast.success(`Bulk marked: ${resp.Inserted} inserted, ${resp.Skipped} skipped`);
        onSuccess();
        onClose();
      } else {
        toast.error(resp?.Message ?? 'Bulk mark failed');
      }
    } catch (e) {
      toast.error('Something went wrong');
    }
    setIsProcessing(false);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">Bulk Mark Attendance</Typography>
          <IconButton size="small" onClick={onClose}><CloseIcon /></IconButton>
        </Box>
        <Typography variant="body2" color="text.secondary">
          Marks all unrecorded entries for {fmtDate(attendanceDate)}
        </Typography>
      </DialogTitle>
      <Divider />
      <DialogContent>
        <FormControl fullWidth size="small" sx={{ mt: 1 }}>
          <InputLabel>Attendance Type</InputLabel>
          <Select
            label="Attendance Type"
            value={bulkType}
            onChange={(e) => setBulkType(e.target.value)}
          >
            {ATTENDANCE_TYPES.map((t) => (
              <MenuItem key={t} value={t}>{t}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: 2, py: 1.5 }}>
        <Button size="small" variant="outlined" onClick={onClose}>Cancel</Button>
        <LoadingButton
          size="small" variant="contained"
          loading={isProcessing} loadingPosition="start"
          onClick={handleBulkMark}
        >
          Mark All
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────

const AttendanceSearch = () => {
  const { t } = useTranslation();
  const today = new Date();

  const [records, setRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [modalRow, setModalRow] = useState(null);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [personType, setPersonType] = useState('All');
  const [filterFields, setFilterFields] = useState({
    AttendanceDate: today,
    Month: today.getMonth() + 1,
    Year: today.getFullYear(),
    useDate: true, // true = filter by single date, false = by month/year
  });

  const breadcrumbsLinks = useMemo(() => [
    { to: '/', text: t('Breadcrumb_Home') },
    { to: '/payroll', text: t('Payroll') },
    { text: t('Attendance') },
  ], [t]);

  const fetchRecords = useCallback(async (_filter, _personType) => {
    setIsLoading(true);
    try {
      const payload = {
        PersonType: (_personType ?? personType) === 'All' ? undefined : (_personType ?? personType),
      };
      if (_filter?.useDate && _filter?.AttendanceDate) {
        payload.AttendanceDate = format(new Date(_filter.AttendanceDate), 'yyyy-MM-dd');
      } else {
        payload.Month = _filter?.Month;
        payload.Year = _filter?.Year;
      }
      const resp = await getAttendanceSheet(payload);
      setRecords(resp?.Data ?? []);
    } catch (e) {
      console.error(e);
    }
    setIsLoading(false);
  }, [personType]);

  useEffect(() => {
    fetchRecords(filterFields, personType);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilterChange = (field, value) => {
    setFilterFields((p) => ({ ...p, [field]: value }));
  };

  const handleSearch = () => fetchRecords(filterFields, personType);

  const handlePersonTypeChange = (_, val) => {
    if (!val) return;
    setPersonType(val);
    fetchRecords(filterFields, val);
  };

  const handleRefresh = () => fetchRecords(filterFields, personType);

  const attendanceDateStr = filterFields.useDate && filterFields.AttendanceDate
    ? format(new Date(filterFields.AttendanceDate), 'yyyy-MM-dd')
    : null;

  const columns = useMemo(() => [
    {
      key: 'PersonType',
      name: 'Type',
      width: 70,
      resizable: true,
      renderCell: ({ row }) => (
        <Chip
          label={row.PersonType}
          size="small"
          color={row.PersonType === 'Doctor' ? 'primary' : 'default'}
          variant="outlined"
          sx={{ fontSize: 11 }}
        />
      ),
    },
    { key: 'PersonName', name: 'Name', resizable: true, width: 180 },
    { key: 'DepartmentName', name: 'Department', resizable: true, width: 140 },
    { key: 'Speciality', name: 'Speciality / Role', resizable: true, width: 140 },
    {
      key: 'AttendanceDate',
      name: 'Date',
      resizable: true,
      width: 110,
      renderCell: ({ row }) => fmtDate(row.AttendanceDate),
    },
    {
      key: 'AttendanceType',
      name: 'Status',
      resizable: true,
      width: 140,
      renderCell: ({ row }) => <AttendanceChip type={row.AttendanceType} />,
    },
    {
      key: 'CheckIn',
      name: 'Check In',
      resizable: true,
      width: 90,
      renderCell: ({ row }) => fmtTime(row.CheckIn),
    },
    {
      key: 'CheckOut',
      name: 'Check Out',
      resizable: true,
      width: 90,
      renderCell: ({ row }) => fmtTime(row.CheckOut),
    },
    {
      key: 'OvertimeHours',
      name: 'OT Hrs',
      resizable: true,
      width: 80,
      renderCell: ({ row }) => row.OvertimeHours ?? '—',
    },
    { key: 'LeaveType', name: 'Leave Type', resizable: true, width: 100 },
    { key: 'Remarks', name: 'Remarks', resizable: true },
    {
      key: 'action',
      name: 'Action',
      width: 80,
      frozen: true,
      renderCell: ({ row }) => (
        <IconButton
          size="small"
          onClick={() => setModalRow({
            ...row,
            // If no attendance recorded yet, pre-fill date for new record
            AttendanceDate: row.AttendanceDate ?? attendanceDateStr,
          })}
        >
          <EditIcon fontSize="small" />
        </IconButton>
      ),
    },
  ], [attendanceDateStr]);

  const presentCount = records.filter((r) => r.AttendanceType === 'Present').length;
  const absentCount = records.filter((r) => r.AttendanceType === 'Absent').length;
  const unmarkedCount = records.filter((r) => !r.AttendanceType).length;

  return (
    <SearchPageLayout
      title="Attendance Management"
      headerText="Attendance Management"
      navLinks={breadcrumbsLinks}
      FilterComponent={
        <WidgetCard
          bodyPadding={2}
          title={<Box p={1}>Filter</Box>}
          body={
            <Box p={1}>
              <Grid container spacing={2} alignItems="center">
                {/* Mode toggle */}
                <Grid item xs={12} md={3}>
                  <ToggleButtonGroup
                    size="small" exclusive
                    value={filterFields.useDate ? 'date' : 'month'}
                    onChange={(_, v) => { if (v) handleFilterChange('useDate', v === 'date'); }}
                  >
                    <ToggleButton value="date">Single Date</ToggleButton>
                    <ToggleButton value="month">Month / Year</ToggleButton>
                  </ToggleButtonGroup>
                </Grid>

                <IF condition={filterFields.useDate}>
                  <Grid item xs={6} md={3}>
                    <DatePicker
                      inputFormat="dd/MM/yyyy" label="Attendance Date"
                      value={filterFields.AttendanceDate}
                      onChange={(d) => handleFilterChange('AttendanceDate', d)}
                      renderInput={(p) => <TextField size="small" fullWidth {...p} />}
                    />
                  </Grid>
                </IF>

                <IF condition={!filterFields.useDate}>
                  <Grid item xs={6} md={2}>
                    <FormControl fullWidth size="small">
                      <InputLabel>Month</InputLabel>
                      <Select
                        label="Month" value={filterFields.Month}
                        onChange={(e) => handleFilterChange('Month', e.target.value)}
                      >
                        {MONTHS.map((m) => (
                          <MenuItem key={m.value} value={m.value}>{m.label}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={6} md={2}>
                    <FormControl fullWidth size="small">
                      <InputLabel>Year</InputLabel>
                      <Select
                        label="Year" value={filterFields.Year}
                        onChange={(e) => handleFilterChange('Year', e.target.value)}
                      >
                        {YEARS.map((y) => (
                          <MenuItem key={y} value={y}>{y}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                </IF>

                {/* Person type filter */}
                <Grid item xs={6} md={3}>
                  <ToggleButtonGroup
                    size="small" exclusive color="primary"
                    value={personType}
                    onChange={handlePersonTypeChange}
                  >
                    {PERSON_TYPES.map((pt) => (
                      <ToggleButton key={pt} value={pt}>{pt}</ToggleButton>
                    ))}
                  </ToggleButtonGroup>
                </Grid>

                <Grid item xs={6} md={2}>
                  <LoadingButton size="small" variant="contained" onClick={handleSearch}>
                    Search
                  </LoadingButton>
                </Grid>
              </Grid>
            </Box>
          }
        />
      }
      ResultComponent={
        <Box py={2} px={3}>
          {/* Summary chips + action buttons */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, flexWrap: 'wrap' }}>
            <Chip label={`Total: ${records.length}`} size="small" />
            <Chip label={`Present: ${presentCount}`} size="small" sx={{ backgroundColor: ATTENDANCE_COLORS.Present.bg, color: ATTENDANCE_COLORS.Present.color }} />
            <Chip label={`Absent: ${absentCount}`} size="small" sx={{ backgroundColor: ATTENDANCE_COLORS.Absent.bg, color: ATTENDANCE_COLORS.Absent.color }} />
            <Chip label={`Unmarked: ${unmarkedCount}`} size="small" variant="outlined" />
            <Box sx={{ flex: 1 }} />
            <IF condition={filterFields.useDate}>
              <Button
                size="small" variant="outlined"
                disabled={records.length === 0}
                onClick={() => setShowBulkModal(true)}
              >
                Bulk Mark
              </Button>
            </IF>
          </Box>

          <GridSearchSkeleton isLoading={isLoading} isDataGrid>
            <DataGrid
              className="rdg-light"
              columns={columns}
              rows={records}
              rowKeyGetter={(row) => `${row.PersonType}-${row.PersonID}-${row.AttendanceDate ?? 'nodate'}`}
              style={{ height: 520 }}
            />
          </GridSearchSkeleton>

          {/* Mark / Edit modal */}
          <IF condition={!!modalRow}>
            <AttendanceModal
              open={!!modalRow}
              onClose={() => setModalRow(null)}
              row={modalRow}
              onSuccess={handleRefresh}
            />
          </IF>

          {/* Bulk mark modal */}
          <IF condition={showBulkModal}>
            <BulkMarkModal
              open={showBulkModal}
              onClose={() => setShowBulkModal(false)}
              rows={records}
              attendanceDate={attendanceDateStr}
              onSuccess={handleRefresh}
            />
          </IF>
        </Box>
      }
    />
  );
};

export default AttendanceSearch;
