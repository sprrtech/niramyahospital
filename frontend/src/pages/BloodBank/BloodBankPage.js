/* eslint-disable no-nested-ternary */
import {
  Box, Button, Card, Chip, Dialog, DialogActions, DialogContent,
  DialogTitle, Divider, FormControl, Grid, IconButton, InputLabel, MenuItem,
  Paper, Select, Stack, Tab, Table, TableBody, TableCell, TableHead, TableRow,
  Tabs, TextField, Tooltip, Typography,
} from '@mui/material';
import {
  Add as AddIcon, Close as CloseIcon, Delete as DeleteIcon,
  Edit as EditIcon, LocalHospital as BloodIcon, Refresh as RefreshIcon,
  Save as SaveIcon, Search as SearchIcon,
} from '@mui/icons-material';
import { LoadingButton } from '@mui/lab';
import { DatePicker } from '@mui/x-date-pickers';
import { format } from 'date-fns';
import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import GridSearchSkeleton from '../../components/GridSearchSkeleton/GridSearchSkeleton';
import SearchPageLayout from '../../components/layouts/SearchPageLayout/SearchPageLayout';
import WidgetCard from '../../components/Cards/WidgetCard/WidgetCard';
import IF from '../../components/ui/IF';
import { getPatientByMobileOrPatientID } from '../../services/api/PatientApi';
import {
  getBloodBankAvailability,
  addBloodStock, updateBloodStock, deleteBloodStock, searchBloodStock,
  assignBlood, updateBloodAssignment, deleteBloodAssignment, searchBloodAssignments,
  getBloodStockSummary, getBloodAssignmentSummary, getPatientBloodHistory,
} from '../../services/api/BloodBankApi';
import { BLOOD_GROUP_OPTIONS } from '../../utils/constants/FormOptions.Constants';
import DataGrid from '../../components/Table/HCDataGrid';

// ─── Constants ────────────────────────────────────────────────────────────────

const STOCK_SOURCES = ['Donor', 'Purchase', 'Transfer'];

const BG_COLORS = {
  'A+': '#ffccbc',
  'A-': '#ffe0b2',
  'B+': '#c8e6c9',
  'B-': '#dcedc8',
  'O+': '#bbdefb',
  'O-': '#e3f2fd',
  'AB+': '#e1bee7',
  'AB-': '#f3e5f5',
};

const fmtDate = (d) => (d ? format(new Date(d), 'dd-MM-yyyy') : '—');
const fmtDateTime = (d) => (d ? format(new Date(d), 'dd-MM-yyyy HH:mm') : '—');

// ─── Blood Group Availability Board ──────────────────────────────────────────

const AvailabilityBoard = ({ data, onRefresh, isLoading }) => (
  <Box>
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
      <Typography variant="subtitle1" fontWeight="bold">Current Availability</Typography>
      <Tooltip title="Refresh">
        <IconButton size="small" onClick={onRefresh}><RefreshIcon fontSize="small" /></IconButton>
      </Tooltip>
    </Box>
    {isLoading ? (
      <Typography variant="body2" color="text.secondary">Loading…</Typography>
    ) : (
      <Grid container spacing={1.5}>
        {(data ?? BLOOD_GROUP_OPTIONS.map((bg) => ({ BloodGroup: bg, AvailableUnits: 0 }))).map((item) => (
          <Grid item xs={6} sm={3} key={item.BloodGroup}>
            <Card
              variant="outlined"
              sx={{ backgroundColor: BG_COLORS[item.BloodGroup] ?? '#f5f5f5', color: '#0D1421', textAlign: 'center', py: 1.5, '& .MuiTypography-caption': { color: 'rgba(13,20,33,0.6)' } }}
            >
              <Typography variant="h5" fontWeight="bold">{item.BloodGroup}</Typography>
              <Typography variant="h4" fontWeight="bold">{item.AvailableUnits ?? 0}</Typography>
              <Typography variant="caption" color="text.secondary">units available</Typography>
            </Card>
          </Grid>
        ))}
      </Grid>
    )}
  </Box>
);

// ─── Patient Search Row ────────────────────────────────────────────────────────

const PatientSearchRow = ({ onFound }) => {
  const [search, setSearch] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    if (!search.trim()) return;
    setIsSearching(true);
    try {
      const resp = await getPatientByMobileOrPatientID(search.trim());
      if (resp && resp.ID) {
        onFound(resp);
        toast.success(`Patient found: ${resp.Name}`);
      } else {
        toast.error('No patient found');
      }
    } catch (e) {
      toast.error('Search failed');
    }
    setIsSearching(false);
  };

  return (
    <Stack direction="row" spacing={1} alignItems="center">
      <TextField
        size="small" label="Patient ID / Mobile" value={search}
        onChange={(e) => setSearch(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
        sx={{ width: 260 }}
      />
      <LoadingButton
        size="small" variant="contained"
        startIcon={<SearchIcon fontSize="small" />}
        loading={isSearching} loadingPosition="start"
        onClick={handleSearch}
      >
        Search
      </LoadingButton>
    </Stack>
  );
};

// ─── Add / Edit Stock Modal ────────────────────────────────────────────────────

const StockModal = ({ open, onClose, editRow, onSuccess }) => {
  const isEdit = !!editRow?.StockID;
  const [isProcessing, setIsProcessing] = useState(false);
  const [form, setForm] = useState({
    BloodGroup: '',
    Units: '',
    Source: 'Donor',
    DonorName: '',
    DonorMobile: '',
    CollectedOn: new Date(),
    ExpiryDate: null,
    Remarks: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editRow) {
      setForm({
        BloodGroup: editRow.BloodGroup ?? '',
        Units: editRow.Units ?? '',
        Source: editRow.Source ?? 'Donor',
        DonorName: editRow.DonorName ?? '',
        DonorMobile: editRow.DonorMobile ?? '',
        CollectedOn: editRow.CollectedOn ? new Date(editRow.CollectedOn) : new Date(),
        ExpiryDate: editRow.ExpiryDate ? new Date(editRow.ExpiryDate) : null,
        Remarks: editRow.Remarks ?? '',
      });
    } else {
      setForm({ BloodGroup: '', Units: '', Source: 'Donor', DonorName: '', DonorMobile: '', CollectedOn: new Date(), ExpiryDate: null, Remarks: '' });
    }
    setErrors({});
  }, [editRow, open]);

  const set = (f, v) => { setForm((p) => ({ ...p, [f]: v })); if (errors[f]) setErrors((p) => ({ ...p, [f]: '' })); };

  const validate = () => {
    const e = {};
    if (!form.BloodGroup) e.BloodGroup = 'Required';
    if (!form.Units || Number(form.Units) <= 0) e.Units = 'Must be > 0';
    if (!form.Source) e.Source = 'Required';
    return e;
  };

  const handleSave = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setIsProcessing(true);
    try {
      const payload = {
        ...form,
        Units: Number(form.Units),
        CollectedOn: form.CollectedOn?.toISOString() ?? null,
        ExpiryDate: form.ExpiryDate?.toISOString() ?? null,
      };
      const resp = isEdit
        ? await updateBloodStock({ ...payload, StockID: editRow.StockID })
        : await addBloodStock(payload);
      if (resp?.IsSuccess) {
        toast.success(isEdit ? 'Stock updated' : 'Stock added');
        onSuccess(); onClose();
      } else {
        toast.error(resp?.Message ?? 'Failed');
      }
    } catch (err) { toast.error('Something went wrong'); }
    setIsProcessing(false);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">{isEdit ? 'Edit' : 'Add'} Blood Stock</Typography>
          <IconButton size="small" onClick={onClose}><CloseIcon /></IconButton>
        </Box>
      </DialogTitle>
      <Divider />
      <DialogContent>
        <Grid container spacing={2} sx={{ pt: 1 }}>
          <Grid item xs={6}>
            <FormControl fullWidth size="small" error={!!errors.BloodGroup}>
              <InputLabel>Blood Group *</InputLabel>
              <Select label="Blood Group *" value={form.BloodGroup} onChange={(e) => set('BloodGroup', e.target.value)}>
                {BLOOD_GROUP_OPTIONS.map((bg) => <MenuItem key={bg} value={bg}>{bg}</MenuItem>)}
              </Select>
              {errors.BloodGroup && <Typography variant="caption" color="error">{errors.BloodGroup}</Typography>}
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth size="small" label="Units *" type="number"
              value={form.Units} onChange={(e) => set('Units', e.target.value)}
              error={!!errors.Units} helperText={errors.Units}
            />
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth size="small" error={!!errors.Source}>
              <InputLabel>Source *</InputLabel>
              <Select label="Source *" value={form.Source} onChange={(e) => set('Source', e.target.value)}>
                {STOCK_SOURCES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <DatePicker
              label="Collected On" value={form.CollectedOn}
              onChange={(d) => set('CollectedOn', d)}
              renderInput={(p) => <TextField size="small" fullWidth {...p} />}
            />
          </Grid>
          <IF condition={form.Source === 'Donor'}>
            <Grid item xs={6}>
              <TextField
                fullWidth size="small" label="Donor Name"
                value={form.DonorName} onChange={(e) => set('DonorName', e.target.value)}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth size="small" label="Donor Mobile"
                value={form.DonorMobile} onChange={(e) => set('DonorMobile', e.target.value)}
              />
            </Grid>
          </IF>
          <Grid item xs={6}>
            <DatePicker
              label="Expiry Date" value={form.ExpiryDate}
              onChange={(d) => set('ExpiryDate', d)}
              renderInput={(p) => <TextField size="small" fullWidth {...p} />}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth size="small" label="Remarks" multiline minRows={2}
              value={form.Remarks} onChange={(e) => set('Remarks', e.target.value)}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: 2, py: 1.5 }}>
        <Button size="small" variant="outlined" onClick={onClose}>Cancel</Button>
        <LoadingButton
          size="small" variant="contained" startIcon={<SaveIcon fontSize="small" />}
          loading={isProcessing} loadingPosition="start" onClick={handleSave}
        >
          {isEdit ? 'Update' : 'Add Stock'}
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
};

// ─── Assign Blood Modal ────────────────────────────────────────────────────────

const AssignModal = ({ open, onClose, editRow, onSuccess }) => {
  const isEdit = !!editRow?.AssignmentID;
  const [isProcessing, setIsProcessing] = useState(false);
  const [patient, setPatient] = useState(null);
  const [form, setForm] = useState({
    BloodGroup: '',
    Units: '',
    AssignedOn: new Date(),
    Purpose: '',
    Remarks: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editRow) {
      setForm({
        BloodGroup: editRow.BloodGroup ?? '',
        Units: editRow.Units ?? '',
        AssignedOn: editRow.AssignedOn ? new Date(editRow.AssignedOn) : new Date(),
        Purpose: editRow.Purpose ?? '',
        Remarks: editRow.Remarks ?? '',
      });
    } else {
      setForm({ BloodGroup: '', Units: '', AssignedOn: new Date(), Purpose: '', Remarks: '' });
      setPatient(null);
    }
    setErrors({});
  }, [editRow, open]);

  const set = (f, v) => { setForm((p) => ({ ...p, [f]: v })); if (errors[f]) setErrors((p) => ({ ...p, [f]: '' })); };

  const validate = () => {
    const e = {};
    if (!isEdit && !patient) e.patient = 'Search and select a patient';
    if (!form.BloodGroup) e.BloodGroup = 'Required';
    if (!form.Units || Number(form.Units) <= 0) e.Units = 'Must be > 0';
    return e;
  };

  const handleSave = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setIsProcessing(true);
    try {
      const payload = {
        ...form,
        Units: Number(form.Units),
        AssignedOn: form.AssignedOn?.toISOString() ?? null,
        PatientID: patient?.ID ?? editRow?.PatientID,
      };
      const resp = isEdit
        ? await updateBloodAssignment({ ...payload, AssignmentID: editRow.AssignmentID })
        : await assignBlood(payload);
      if (resp?.IsSuccess) {
        toast.success(isEdit ? 'Assignment updated' : 'Blood assigned successfully');
        onSuccess(); onClose();
      } else {
        toast.error(resp?.Message ?? 'Failed');
      }
    } catch (err) { toast.error('Something went wrong'); }
    setIsProcessing(false);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">{isEdit ? 'Edit Assignment' : 'Assign Blood to Patient'}</Typography>
          <IconButton size="small" onClick={onClose}><CloseIcon /></IconButton>
        </Box>
      </DialogTitle>
      <Divider />
      <DialogContent>
        <Grid container spacing={2} sx={{ pt: 1 }}>
          <IF condition={!isEdit}>
            <Grid item xs={12}>
              <PatientSearchRow onFound={(p) => { setPatient(p); setErrors((prev) => ({ ...prev, patient: '' })); }} />
              {patient && (
                <Box sx={{ mt: 1, p: 1, borderRadius: 1, backgroundColor: 'action.selected' }}>
                  <Typography variant="body2" fontWeight="bold">{patient.Name}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {patient.PatientID} · {patient.Mobile} · {patient.BloodGroup ?? 'Blood group not set'}
                  </Typography>
                </Box>
              )}
              {errors.patient && <Typography variant="caption" color="error">{errors.patient}</Typography>}
            </Grid>
          </IF>
          <Grid item xs={6}>
            <FormControl fullWidth size="small" error={!!errors.BloodGroup}>
              <InputLabel>Blood Group *</InputLabel>
              <Select label="Blood Group *" value={form.BloodGroup} onChange={(e) => set('BloodGroup', e.target.value)}>
                {BLOOD_GROUP_OPTIONS.map((bg) => <MenuItem key={bg} value={bg}>{bg}</MenuItem>)}
              </Select>
              {errors.BloodGroup && <Typography variant="caption" color="error">{errors.BloodGroup}</Typography>}
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth size="small" label="Units *" type="number"
              value={form.Units} onChange={(e) => set('Units', e.target.value)}
              error={!!errors.Units} helperText={errors.Units}
            />
          </Grid>
          <Grid item xs={6}>
            <DatePicker
              label="Assigned On" value={form.AssignedOn}
              onChange={(d) => set('AssignedOn', d)}
              renderInput={(p) => <TextField size="small" fullWidth {...p} />}
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              fullWidth size="small" label="Purpose"
              value={form.Purpose} onChange={(e) => set('Purpose', e.target.value)}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth size="small" label="Remarks" multiline minRows={2}
              value={form.Remarks} onChange={(e) => set('Remarks', e.target.value)}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: 2, py: 1.5 }}>
        <Button size="small" variant="outlined" onClick={onClose}>Cancel</Button>
        <LoadingButton
          size="small" variant="contained" startIcon={<SaveIcon fontSize="small" />}
          loading={isProcessing} loadingPosition="start" onClick={handleSave}
        >
          {isEdit ? 'Update' : 'Assign'}
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
};

// ─── Tab: Stock Management ────────────────────────────────────────────────────

const StockTab = () => {
  const [rows, setRows] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editRow, setEditRow] = useState(null);
  const [filters, setFilters] = useState({ BloodGroup: '', Source: '', DateFrom: null, DateTo: null });

  const fetchStock = useCallback(async () => {
    setIsLoading(true);
    try {
      const resp = await searchBloodStock({
        BloodGroup: filters.BloodGroup || null,
        Source: filters.Source || null,
        DateFrom: filters.DateFrom?.toISOString() ?? null,
        DateTo: filters.DateTo?.toISOString() ?? null,
      });
      setRows(resp?.Data ?? []);
    } catch (e) { console.error(e); }
    setIsLoading(false);
  }, [filters]);

  useEffect(() => { fetchStock(); }, [fetchStock]);

  const handleDelete = async (row) => {
    if (!window.confirm(`Delete ${row.Units} units of ${row.BloodGroup}?`)) return;
    try {
      const resp = await deleteBloodStock({ StockID: row.StockID });
      if (resp?.IsSuccess) { toast.success('Stock deleted'); fetchStock(); } else toast.error(resp?.Message ?? 'Delete failed');
    } catch (e) { toast.error('Something went wrong'); }
  };

  const columns = useMemo(() => [
    { key: 'BloodGroup',
      name: 'Blood Group',
      width: 100,
      resizable: true,
      renderCell: ({ row }) => <Chip label={row.BloodGroup} size="small" sx={{ backgroundColor: BG_COLORS[row.BloodGroup], fontWeight: 700 }} /> },
    { key: 'Units', name: 'Units', width: 80, resizable: true },
    { key: 'Source', name: 'Source', width: 100, resizable: true },
    { key: 'DonorName', name: 'Donor Name', resizable: true },
    { key: 'DonorMobile', name: 'Donor Mobile', resizable: true },
    { key: 'CollectedOn', name: 'Collected On', width: 120, resizable: true, renderCell: ({ row }) => fmtDate(row.CollectedOn) },
    { key: 'ExpiryDate', name: 'Expiry', width: 110, resizable: true, renderCell: ({ row }) => fmtDate(row.ExpiryDate) },
    { key: 'Remarks', name: 'Remarks', resizable: true },
    {
      key: 'actions',
      name: 'Actions',
      width: 90,
      frozen: true,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={0.5}>
          <IconButton size="small" onClick={() => { setEditRow(row); setShowModal(true); }}><EditIcon fontSize="small" /></IconButton>
          <IconButton size="small" color="error" onClick={() => handleDelete(row)}><DeleteIcon fontSize="small" /></IconButton>
        </Stack>
      ),
    },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ], []);

  return (
    <Box>
      {/* Filters */}
      <WidgetCard
        bodyPadding={1} title={<Box px={1} pt={0.5}>Filter</Box>} body={
          <Box p={1}>
            <Grid container spacing={1.5} alignItems="center">
              <Grid item xs={6} md={2}>
                <FormControl fullWidth size="small">
                  <InputLabel>Blood Group</InputLabel>
                  <Select label="Blood Group" value={filters.BloodGroup} onChange={(e) => setFilters((p) => ({ ...p, BloodGroup: e.target.value }))}>
                    <MenuItem value="">All</MenuItem>
                    {BLOOD_GROUP_OPTIONS.map((bg) => <MenuItem key={bg} value={bg}>{bg}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6} md={2}>
                <FormControl fullWidth size="small">
                  <InputLabel>Source</InputLabel>
                  <Select label="Source" value={filters.Source} onChange={(e) => setFilters((p) => ({ ...p, Source: e.target.value }))}>
                    <MenuItem value="">All</MenuItem>
                    {STOCK_SOURCES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6} md={2}>
                <DatePicker
                  label="Date From" value={filters.DateFrom} onChange={(d) => setFilters((p) => ({ ...p, DateFrom: d }))}
                  renderInput={(p) => <TextField size="small" fullWidth {...p} />}
                />
              </Grid>
              <Grid item xs={6} md={2}>
                <DatePicker
                  label="Date To" value={filters.DateTo} onChange={(d) => setFilters((p) => ({ ...p, DateTo: d }))}
                  renderInput={(p) => <TextField size="small" fullWidth {...p} />}
                />
              </Grid>
              <Grid item xs={6} md={2}>
                <LoadingButton size="small" variant="contained" onClick={fetchStock}>Search</LoadingButton>
              </Grid>
            </Grid>
          </Box>
      }
      />

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', my: 1 }}>
        <Button
          size="small" variant="contained" startIcon={<AddIcon fontSize="small" />}
          onClick={() => { setEditRow(null); setShowModal(true); }}
        >
          Add Stock
        </Button>
      </Box>

      <GridSearchSkeleton isLoading={isLoading} isDataGrid>
        <DataGrid className="rdg-light" columns={columns} rows={rows} rowKeyGetter={(r) => r.StockID ?? Math.random()} style={{ height: 420 }} />
      </GridSearchSkeleton>

      <IF condition={showModal}>
        <StockModal open={showModal} onClose={() => { setShowModal(false); setEditRow(null); }} editRow={editRow} onSuccess={fetchStock} />
      </IF>
    </Box>
  );
};

// ─── Tab: Assignments ─────────────────────────────────────────────────────────

const AssignmentsTab = () => {
  const [rows, setRows] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editRow, setEditRow] = useState(null);
  const [filters, setFilters] = useState({ BloodGroup: '', PatientSearch: '', DateFrom: null, DateTo: null });
  const [searchPatientInput, setSearchPatientInput] = useState('');

  const fetchAssignments = useCallback(async () => {
    setIsLoading(true);
    try {
      const resp = await searchBloodAssignments({
        BloodGroup: filters.BloodGroup || null,
        PatientSearch: filters.PatientSearch || null,
        DateFrom: filters.DateFrom?.toISOString() ?? null,
        DateTo: filters.DateTo?.toISOString() ?? null,
      });
      setRows(resp?.Data ?? []);
    } catch (e) { console.error(e); }
    setIsLoading(false);
  }, [filters]);

  useEffect(() => { fetchAssignments(); }, [fetchAssignments]);

  const handleDelete = async (row) => {
    if (!window.confirm(`Reverse assignment of ${row.Units} units of ${row.BloodGroup} for ${row.PatientName}? Units will return to stock.`)) return;
    try {
      const resp = await deleteBloodAssignment({ AssignmentID: row.AssignmentID });
      if (resp?.IsSuccess) { toast.success('Assignment reversed — units returned to stock'); fetchAssignments(); } else toast.error(resp?.Message ?? 'Failed');
    } catch (e) { toast.error('Something went wrong'); }
  };

  const columns = useMemo(() => [
    { key: 'BloodGroup',
      name: 'Blood Group',
      width: 100,
      resizable: true,
      renderCell: ({ row }) => <Chip label={row.BloodGroup} size="small" sx={{ backgroundColor: BG_COLORS[row.BloodGroup], fontWeight: 700 }} /> },
    { key: 'PatientName', name: 'Patient Name', resizable: true },
    { key: 'PatientCode', name: 'Patient ID', width: 110, resizable: true },
    { key: 'Units', name: 'Units', width: 80, resizable: true },
    { key: 'AssignedOn', name: 'Assigned On', width: 130, resizable: true, renderCell: ({ row }) => fmtDateTime(row.AssignedOn) },
    { key: 'Purpose', name: 'Purpose', resizable: true },
    { key: 'Remarks', name: 'Remarks', resizable: true },
    {
      key: 'actions',
      name: 'Actions',
      width: 90,
      frozen: true,
      renderCell: ({ row }) => (
        <Stack direction="row" spacing={0.5}>
          <IconButton size="small" onClick={() => { setEditRow(row); setShowModal(true); }}><EditIcon fontSize="small" /></IconButton>
          <IconButton size="small" color="error" onClick={() => handleDelete(row)}><DeleteIcon fontSize="small" /></IconButton>
        </Stack>
      ),
    },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ], []);

  return (
    <Box>
      <WidgetCard
        bodyPadding={1} title={<Box px={1} pt={0.5}>Filter</Box>} body={
          <Box p={1}>
            <Grid container spacing={1.5} alignItems="center">
              <Grid item xs={6} md={2}>
                <FormControl fullWidth size="small">
                  <InputLabel>Blood Group</InputLabel>
                  <Select label="Blood Group" value={filters.BloodGroup} onChange={(e) => setFilters((p) => ({ ...p, BloodGroup: e.target.value }))}>
                    <MenuItem value="">All</MenuItem>
                    {BLOOD_GROUP_OPTIONS.map((bg) => <MenuItem key={bg} value={bg}>{bg}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6} md={3}>
                <TextField
                  fullWidth size="small" label="Patient ID / Name"
                  value={searchPatientInput}
                  onChange={(e) => setSearchPatientInput(e.target.value)}
                  onBlur={() => setFilters((p) => ({ ...p, PatientSearch: searchPatientInput }))}
                />
              </Grid>
              <Grid item xs={6} md={2}>
                <DatePicker
                  label="Date From" value={filters.DateFrom} onChange={(d) => setFilters((p) => ({ ...p, DateFrom: d }))}
                  renderInput={(p) => <TextField size="small" fullWidth {...p} />}
                />
              </Grid>
              <Grid item xs={6} md={2}>
                <DatePicker
                  label="Date To" value={filters.DateTo} onChange={(d) => setFilters((p) => ({ ...p, DateTo: d }))}
                  renderInput={(p) => <TextField size="small" fullWidth {...p} />}
                />
              </Grid>
              <Grid item xs={6} md={2}>
                <LoadingButton size="small" variant="contained" onClick={fetchAssignments}>Search</LoadingButton>
              </Grid>
            </Grid>
          </Box>
      }
      />

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', my: 1 }}>
        <Button
          size="small" variant="contained" startIcon={<AddIcon fontSize="small" />}
          onClick={() => { setEditRow(null); setShowModal(true); }}
        >
          Assign Blood
        </Button>
      </Box>

      <GridSearchSkeleton isLoading={isLoading} isDataGrid>
        <DataGrid className="rdg-light" columns={columns} rows={rows} rowKeyGetter={(r) => r.AssignmentID ?? Math.random()} style={{ height: 420 }} />
      </GridSearchSkeleton>

      <IF condition={showModal}>
        <AssignModal open={showModal} onClose={() => { setShowModal(false); setEditRow(null); }} editRow={editRow} onSuccess={fetchAssignments} />
      </IF>
    </Box>
  );
};

// ─── Tab: Summary ─────────────────────────────────────────────────────────────

const SummaryTab = () => {
  const [stockSummary, setStockSummary] = useState([]);
  const [assignSummary, setAssignSummary] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [dateFrom, setDateFrom] = useState(null);
  const [dateTo, setDateTo] = useState(new Date());

  // Patient history
  const [patientSearch, setPatientSearch] = useState('');
  const [patientHistory, setPatientHistory] = useState(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  const fetchSummary = async () => {
    setIsLoading(true);
    try {
      const payload = { DateFrom: dateFrom?.toISOString() ?? null, DateTo: dateTo?.toISOString() ?? null };
      const [s, a] = await Promise.all([getBloodStockSummary(payload), getBloodAssignmentSummary(payload)]);
      setStockSummary(s?.Data ?? []);
      setAssignSummary(a?.Data ?? []);
    } catch (e) { console.error(e); }
    setIsLoading(false);
  };

  useEffect(() => { fetchSummary(); }, []); // eslint-disable-line

  const fetchPatientHistory = async () => {
    if (!patientSearch.trim()) return;
    setIsLoadingHistory(true);
    try {
      const patient = await getPatientByMobileOrPatientID(patientSearch.trim());
      if (!patient?.ID) { toast.error('Patient not found'); setIsLoadingHistory(false); return; }
      const resp = await getPatientBloodHistory({ PatientID: patient.ID });
      setPatientHistory({ patient, ...resp });
    } catch (e) { toast.error('Failed to fetch history'); }
    setIsLoadingHistory(false);
  };

  // Merge stock + assign summaries by blood group
  const mergedSummary = useMemo(() => BLOOD_GROUP_OPTIONS.map((bg) => {
    const s = stockSummary.find((x) => x.BloodGroup === bg) ?? {};
    const a = assignSummary.find((x) => x.BloodGroup === bg) ?? {};
    return { BloodGroup: bg, TotalAdded: s.TotalUnits ?? 0, TotalAssigned: a.TotalUnits ?? 0, Net: (s.TotalUnits ?? 0) - (a.TotalUnits ?? 0) };
  }), [stockSummary, assignSummary]);

  return (
    <Box>
      {/* Date range filter */}
      <Grid container spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
        <Grid item xs={6} md={2}>
          <DatePicker
            label="Date From" value={dateFrom} onChange={setDateFrom}
            renderInput={(p) => <TextField size="small" fullWidth {...p} />}
          />
        </Grid>
        <Grid item xs={6} md={2}>
          <DatePicker
            label="Date To" value={dateTo} onChange={setDateTo}
            renderInput={(p) => <TextField size="small" fullWidth {...p} />}
          />
        </Grid>
        <Grid item xs={6} md={2}>
          <LoadingButton size="small" variant="contained" loading={isLoading} onClick={fetchSummary}>Load Summary</LoadingButton>
        </Grid>
      </Grid>

      {/* Summary table */}
      <Table size="small" sx={{ mb: 3 }}>
        <TableHead>
          <TableRow sx={{ backgroundColor: 'background.subtle' }}>
            <TableCell sx={{ fontWeight: 'bold' }}>Blood Group</TableCell>
            <TableCell align="right" sx={{ fontWeight: 'bold' }}>Total Added</TableCell>
            <TableCell align="right" sx={{ fontWeight: 'bold' }}>Total Assigned</TableCell>
            <TableCell align="right" sx={{ fontWeight: 'bold' }}>Net Available</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {mergedSummary.map((row) => (
            <TableRow key={row.BloodGroup} hover>
              <TableCell>
                <Chip label={row.BloodGroup} size="small" sx={{ backgroundColor: BG_COLORS[row.BloodGroup], fontWeight: 700 }} />
              </TableCell>
              <TableCell align="right">{row.TotalAdded}</TableCell>
              <TableCell align="right">{row.TotalAssigned}</TableCell>
              <TableCell align="right">
                <Typography fontWeight="bold" color={row.Net <= 0 ? 'error' : row.Net < 5 ? 'warning.main' : 'success.main'}>
                  {row.Net}
                </Typography>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Divider sx={{ my: 2 }} />

      {/* Patient history */}
      <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 1 }}>Patient Blood History</Typography>
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
        <TextField
          size="small" label="Patient ID / Mobile" value={patientSearch}
          onChange={(e) => setPatientSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && fetchPatientHistory()}
          sx={{ width: 260 }}
        />
        <LoadingButton
          size="small" variant="contained" startIcon={<SearchIcon fontSize="small" />}
          loading={isLoadingHistory} loadingPosition="start" onClick={fetchPatientHistory}
        >
          Search
        </LoadingButton>
      </Stack>
      {patientHistory && (
        <Box>
          <Box sx={{ p: 1.5, mb: 1, borderRadius: 1, backgroundColor: 'action.selected' }}>
            <Typography variant="subtitle2" fontWeight="bold">{patientHistory.patient?.Name}</Typography>
            <Typography variant="caption" color="text.secondary">
              {patientHistory.patient?.PatientID} · {patientHistory.patient?.Mobile} · Blood Group: {patientHistory.patient?.BloodGroup ?? 'N/A'}
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.5 }}>
              Total units received: <strong>{patientHistory.TotalUnits ?? 0}</strong>
            </Typography>
          </Box>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ backgroundColor: 'background.subtle' }}>
                <TableCell sx={{ fontWeight: 'bold' }}>Blood Group</TableCell>
                <TableCell align="right" sx={{ fontWeight: 'bold' }}>Units</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Assigned On</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Purpose</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Remarks</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(patientHistory.Data ?? []).map((r, i) => (
                <TableRow key={i} hover>
                  <TableCell><Chip label={r.BloodGroup} size="small" sx={{ backgroundColor: BG_COLORS[r.BloodGroup], fontWeight: 700 }} /></TableCell>
                  <TableCell align="right">{r.Units}</TableCell>
                  <TableCell>{fmtDateTime(r.AssignedOn)}</TableCell>
                  <TableCell>{r.Purpose ?? '—'}</TableCell>
                  <TableCell>{r.Remarks ?? '—'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}
    </Box>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────

const BloodBankPage = () => {
  const { t } = useTranslation();
  const [tab, setTab] = useState(0);
  const [availability, setAvailability] = useState(null);
  const [availLoading, setAvailLoading] = useState(true);

  const breadcrumbsLinks = useMemo(() => [
    { to: '/', text: t('Breadcrumb_Home') },
    { text: 'Blood Bank' },
  ], [t]);

  const fetchAvailability = useCallback(async () => {
    setAvailLoading(true);
    try {
      const resp = await getBloodBankAvailability();
      setAvailability(resp?.Data ?? null);
    } catch (e) { console.error(e); }
    setAvailLoading(false);
  }, []);

  useEffect(() => { fetchAvailability(); }, [fetchAvailability]);

  return (
    <SearchPageLayout
      title="Blood Bank"
      headerText="Blood Bank"
      navLinks={breadcrumbsLinks}
      FilterComponent={null}
      ResultComponent={
        <Box p={2}>
          {/* Availability board always visible at top */}
          <WidgetCard
            bodyPadding={2}
            title={<Box px={1} pt={0.5} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><BloodIcon color="error" fontSize="small" /><Typography fontWeight="bold">Blood Availability</Typography></Box>}
            body={<AvailabilityBoard data={availability} onRefresh={fetchAvailability} isLoading={availLoading} />}
          />

          {/* Tabs */}
          <Paper elevation={0} variant="outlined" sx={{ mt: 2 }}>
            <Tabs value={tab} onChange={(_, v) => setTab(v)} indicatorColor="primary" textColor="primary">
              <Tab label="Stock Management" />
              <Tab label="Assignments" />
              <Tab label="Summary & Reports" />
            </Tabs>
            <Divider />
            <Box sx={{ p: 2 }}>
              {tab === 0 && <StockTab />}
              {tab === 1 && <AssignmentsTab />}
              {tab === 2 && <SummaryTab />}
            </Box>
          </Paper>
        </Box>
      }
    />
  );
};

export default BloodBankPage;
