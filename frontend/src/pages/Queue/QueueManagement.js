import { alpha as hcAlpha } from '@mui/material/styles';
import {
  Avatar, Box, Button, ButtonBase, Card, Chip, CircularProgress, Collapse,
  Dialog, DialogActions, DialogContent, DialogTitle, Divider,
  FormControl, Grid, IconButton, InputLabel, MenuItem,
  Select, Stack, TextField, Tooltip, Typography,
} from '@mui/material';
import {
  Campaign as CallNextIcon,
  Close as CloseIcon,
  Refresh as RefreshIcon,
  Warning as EmergencyIcon,
  ExpandMore as ExpandMoreIcon,
  PeopleAltOutlined as TotalIcon,
  HourglassTopRounded as WaitingIcon,
  RecordVoiceOverOutlined as CalledIcon,
  MedicalServicesOutlined as ConsultIcon,
  TaskAltRounded as DoneIcon,
} from '@mui/icons-material';
import { LoadingButton } from '@mui/lab';
import { DatePicker } from '@mui/x-date-pickers';
import { format } from 'date-fns';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import SearchPageLayout from '../../components/layouts/SearchPageLayout/SearchPageLayout';
import WidgetCard from '../../components/Cards/WidgetCard/WidgetCard';
import RemoteDataAutoComplete from '../../components/AutoComplete/CustomAutoComplete/RemoteDataAutoComplete';
import { autoCompleteDataFetcher, searchTypes } from '../../services/GenericService/GenericService';
import {
  getTodayQueue,
  getQueueStats,
  updateQueueStatus,
  callNextInQueue,
} from '../../services/api/QueueApi';

// ─── Constants ────────────────────────────────────────────────────────────────

const QUEUE_STATUSES = ['Waiting', 'Called', 'InConsultation', 'Done', 'Skipped', 'Cancelled'];

const ALLOWED_TRANSITIONS = {
  Waiting: ['Called', 'Skipped', 'Cancelled'],
  Called: ['InConsultation', 'Waiting', 'Skipped', 'Cancelled'],
  InConsultation: ['Done', 'Cancelled'],
  Done: [],
  Skipped: ['Waiting', 'Cancelled'],
  Cancelled: [],
};


const STATUS_STYLE = {
  Waiting: { color: '#D98A0B', label: 'Waiting' },
  Called: { color: '#1EA0E6', label: 'Called' },
  InConsultation: { color: '#0F52AE', label: 'In Consultation' },
  Done: { color: '#1E9A55', label: 'Done' },
  Skipped: { color: '#7C5CC4', label: 'Skipped' },
  Cancelled: { color: '#DC3545', label: 'Cancelled' },
};

const AUTO_REFRESH_INTERVAL = 30000; // 30 seconds

const initialsOf = (name) => String(name || '')
  .replace(/^dr\.?\s*/i, '')
  .split(/\s+/)
  .filter(Boolean)
  .slice(0, 2)
  .map((p) => p[0])
  .join('')
  .toUpperCase() || 'DR';

// ─── Status chip ──────────────────────────────────────────────────────────────

const StatusChip = ({ status }) => {
  const s = STATUS_STYLE[status] ?? { color: '#7A8394', label: status };
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        px: 1,
        height: 24,
        borderRadius: '12px',
        bgcolor: hcAlpha(s.color, 0.1),
        color: s.color,
        fontSize: 12,
        fontWeight: 600,
        whiteSpace: 'nowrap',
        flexShrink: 0,
      }}
    >
      <Box component="span" sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: s.color }} />
      {s.label}
    </Box>
  );
};

// ─── Summary tiles (whole day) ────────────────────────────────────────────────

const SummaryTile = ({ icon, label, value, color }) => (
  <Box
    sx={{
      p: 1.75,
      borderRadius: '14px',
      border: '1px solid',
      borderColor: 'divider',
      bgcolor: 'background.paper',
      display: 'flex',
      alignItems: 'center',
      gap: 1.5,
      minWidth: 0,
    }}
  >
    <Box sx={{ width: 38, height: 38, borderRadius: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color, bgcolor: hcAlpha(color, 0.12), '& svg': { fontSize: 20 } }}>
      {icon}
    </Box>
    <Box sx={{ minWidth: 0 }}>
      <Typography sx={{ fontWeight: 700, fontSize: '1.375rem', lineHeight: 1.1, fontVariantNumeric: 'tabular-nums' }}>{value}</Typography>
      <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>{label}</Typography>
    </Box>
  </Box>
);

// ─── Progress bar per doctor ──────────────────────────────────────────────────

const ProgressStrip = ({ stats }) => {
  const parts = ['Done', 'InConsultation', 'Called', 'Waiting', 'Skipped', 'Cancelled']
    .map((k) => ({ k, n: Number(stats[k] ?? 0) }))
    .filter((p) => p.n > 0);
  const total = parts.reduce((a, p) => a + p.n, 0);
  return (
    <Box>
      <Stack direction="row" sx={{ height: 8, borderRadius: 4, overflow: 'hidden', bgcolor: 'action.hover', gap: '2px' }}>
        {parts.map((p) => (
          <Tooltip key={p.k} title={`${STATUS_STYLE[p.k].label}: ${p.n}`}>
            <Box sx={{ width: `${(p.n / total) * 100}%`, bgcolor: STATUS_STYLE[p.k].color }} />
          </Tooltip>
        ))}
      </Stack>
      <Stack direction="row" sx={{ mt: 1, flexWrap: 'wrap', columnGap: 1.75, rowGap: 0.5 }}>
        {parts.map((p) => (
          <Stack key={p.k} direction="row" alignItems="center" spacing={0.6}>
            <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: STATUS_STYLE[p.k].color }} />
            <Typography variant="caption" color="text.secondary">{STATUS_STYLE[p.k].label}</Typography>
            <Typography variant="caption" sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{p.n}</Typography>
          </Stack>
        ))}
        {total === 0 && <Typography variant="caption" color="text.secondary">No patients yet</Typography>}
      </Stack>
    </Box>
  );
};

// ─── Update Status Modal ──────────────────────────────────────────────────────

const UpdateStatusModal = ({ open, onClose, appointment, onSuccess }) => {
  const [newStatus, setNewStatus] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const allowed = ALLOWED_TRANSITIONS[appointment?.QueueStatus] ?? [];

  useEffect(() => {
    setNewStatus(allowed[0] ?? '');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appointment]);

  const handleUpdate = async () => {
    if (!newStatus) return;
    setIsProcessing(true);
    try {
      const resp = await updateQueueStatus({
        AppointmentID: appointment.AppointmentID,
        QueueStatus: newStatus,
      });
      if (resp?.IsSuccess) {
        toast.success(`Status updated to ${newStatus}`);
        onSuccess();
        onClose();
      } else {
        toast.error(resp?.Message ?? 'Update failed');
      }
    } catch (e) {
      toast.error('Something went wrong');
    }
    setIsProcessing(false);
  };

  if (!appointment) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">Update Queue Status</Typography>
          <IconButton size="small" onClick={onClose}><CloseIcon /></IconButton>
        </Box>
      </DialogTitle>
      <Divider />
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Box>
            <Typography variant="body2" color="text.secondary">Patient</Typography>
            <Typography variant="subtitle1" fontWeight="bold">
              {appointment.PatientName}
              {appointment.IsEmergency ? (
                <Chip label="Emergency" size="small" color="error" sx={{ ml: 1 }} />
              ) : null}
            </Typography>
            <Typography variant="body2">Token #{appointment.QueueNumber}</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <StatusChip status={appointment.QueueStatus} />
            <Typography variant="body2" color="text.secondary">→</Typography>
            <FormControl size="small" sx={{ minWidth: 160 }}>
              <InputLabel>New Status</InputLabel>
              <Select
                label="New Status"
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                disabled={allowed.length === 0}
              >
                {allowed.length === 0
                  ? <MenuItem value="">Terminal state — no transitions</MenuItem>
                  : allowed.map((s) => (
                    <MenuItem key={s} value={s}>{STATUS_STYLE[s]?.label ?? s}</MenuItem>
                  ))}
              </Select>
            </FormControl>
          </Box>
          {allowed.length === 0 && (
            <Typography variant="caption" color="text.secondary">
              This appointment is in a terminal state and cannot be updated.
            </Typography>
          )}
        </Stack>
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: 2, py: 1.5 }}>
        <Button size="small" variant="outlined" onClick={onClose}>Cancel</Button>
        <LoadingButton
          size="small" variant="contained"
          loading={isProcessing} loadingPosition="start"
          disabled={!newStatus || allowed.length === 0}
          onClick={handleUpdate}
        >
          Update
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
};

// ─── Queue row for a single patient ──────────────────────────────────────────

const QueueRow = ({ entry, onStatusClick }) => {
  const s = STATUS_STYLE[entry.QueueStatus] ?? STATUS_STYLE.Waiting;
  const closed = ['Done', 'Cancelled'].includes(entry.QueueStatus);
  const meta = [entry.Age ? `${entry.Age}y` : '', entry.Gender, entry.Mobile].filter(Boolean).join(' · ');
  return (
    <ButtonBase
      onClick={() => onStatusClick(entry)}
      sx={{
        width: '100%',
        textAlign: 'left',
        justifyContent: 'flex-start',
        gap: 1.5,
        px: 1.25,
        py: 1,
        borderRadius: '12px',
        opacity: closed ? 0.6 : 1,
        transition: 'background-color 120ms',
        '&:hover': { bgcolor: 'action.hover' },
      }}
    >
      <Box
        sx={{
          width: 38,
          height: 38,
          flexShrink: 0,
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 700,
          fontSize: 15,
          color: s.color,
          bgcolor: hcAlpha(s.color, 0.1),
          border: `1px solid ${hcAlpha(s.color, 0.25)}`,
          position: 'relative',
        }}
      >
        {entry.QueueNumber}
        {entry.IsEmergency ? (
          <Tooltip title="Emergency">
            <EmergencyIcon sx={{ position: 'absolute', top: -7, right: -7, fontSize: 16, color: 'error.main', bgcolor: 'background.paper', borderRadius: '50%' }} />
          </Tooltip>
        ) : null}
      </Box>
      <Box sx={{ minWidth: 0, flexGrow: 1 }}>
        <Typography variant="body2" noWrap sx={{ fontWeight: 600, color: 'text.primary' }}>{entry.PatientName}</Typography>
        <Tooltip title={entry.ReasonForVisit || ''} placement="bottom-start">
          <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
            {[meta, entry.ReasonForVisit].filter(Boolean).join(' — ')}
          </Typography>
        </Tooltip>
      </Box>
      <StatusChip status={entry.QueueStatus} />
    </ButtonBase>
  );
};

// ─── Doctor panel ─────────────────────────────────────────────────────────────

const DoctorPanel = ({ doctorData, statsMap, onStatusClick, onCallNext, callingNext }) => {
  const [showClosed, setShowClosed] = useState(false);
  const stats = statsMap[doctorData.DoctorID] ?? {};
  const activeEntries = doctorData.Queue.filter(
    (e) => !['Done', 'Cancelled'].includes(e.QueueStatus)
  );
  const doneEntries = doctorData.Queue.filter(
    (e) => ['Done', 'Cancelled'].includes(e.QueueStatus)
  );
  const serving = activeEntries.find((e) => e.QueueStatus === 'InConsultation')
    ?? activeEntries.find((e) => e.QueueStatus === 'Called');
  const upcoming = activeEntries.filter((e) => e !== serving);
  const waitingCount = activeEntries.filter((e) => e.QueueStatus === 'Waiting').length;

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Doctor header */}
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ p: 2, pb: 1.75 }}>
        <Avatar sx={{ width: 42, height: 42, fontSize: 14, fontWeight: 700, bgcolor: (t) => hcAlpha(t.palette.primary.main, 0.12), color: 'primary.main' }}>
          {initialsOf(doctorData.DoctorName)}
        </Avatar>
        <Box sx={{ minWidth: 0, flexGrow: 1 }}>
          <Typography variant="subtitle1" noWrap sx={{ fontWeight: 700, lineHeight: 1.3 }}>
            {doctorData.DoctorName ?? 'Unassigned'}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>
            {[doctorData.DepartmentName, doctorData.RoomNo && `Room ${doctorData.RoomNo}`].filter(Boolean).join(' · ')}
          </Typography>
        </Box>
        {Number(stats.Emergency) > 0 && (
          <Tooltip title={`${stats.Emergency} emergency`}>
            <Chip size="small" color="error" icon={<EmergencyIcon />} label={stats.Emergency} sx={{ fontWeight: 700 }} />
          </Tooltip>
        )}
      </Stack>

      <Box sx={{ px: 2 }}>
        <ProgressStrip stats={stats} />
      </Box>

      {/* Now serving */}
      <Box
        sx={{
          mx: 2,
          mt: 2,
          p: 1.5,
          borderRadius: '14px',
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          color: serving ? '#FFFFFF' : 'text.secondary',
          background: serving ? 'linear-gradient(120deg, #0F52AE 0%, #1478B8 70%, #1E9A55 130%)' : 'none',
          bgcolor: serving ? undefined : 'action.hover',
        }}
      >
        <Box sx={{ minWidth: 0, flexGrow: 1 }}>
          <Typography sx={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', opacity: 0.8 }}>
            Now serving
          </Typography>
          {serving ? (
            <ButtonBase onClick={() => onStatusClick(serving)} sx={{ display: 'block', textAlign: 'left', borderRadius: 1, maxWidth: '100%' }}>
              <Typography noWrap sx={{ fontWeight: 600, fontSize: 14 }}>
                <Box component="span" sx={{ fontSize: 20, fontWeight: 800, mr: 1 }}>#{serving.QueueNumber}</Box>
                {serving.PatientName}
              </Typography>
              <Typography noWrap sx={{ fontSize: 12, opacity: 0.8 }}>
                {STATUS_STYLE[serving.QueueStatus]?.label}{serving.ReasonForVisit ? ` · ${serving.ReasonForVisit}` : ''}
              </Typography>
            </ButtonBase>
          ) : (
            <Typography sx={{ fontSize: 14 }}>No one with the doctor</Typography>
          )}
        </Box>
        <LoadingButton
          size="small"
          variant="contained"
          startIcon={<CallNextIcon fontSize="small" />}
          loading={callingNext}
          loadingPosition="start"
          onClick={() => onCallNext(doctorData.DoctorID)}
          disabled={!activeEntries.some((e) => e.QueueStatus === 'Waiting')}
          sx={serving ? { bgcolor: '#FFFFFF', color: '#0F52AE', '&:hover': { bgcolor: '#EEF4FD' }, flexShrink: 0 } : { flexShrink: 0 }}
        >
          Call Next
        </LoadingButton>
      </Box>

      {/* Up next */}
      <Box sx={{ px: 1, pt: 1.5, pb: 1, flexGrow: 1 }}>
        <Stack direction="row" justifyContent="space-between" sx={{ px: 1.25, mb: 0.5 }}>
          <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Up next
          </Typography>
          <Typography variant="caption" color="text.secondary">{waitingCount} waiting</Typography>
        </Stack>
        {upcoming.length === 0 && (
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
            No patients waiting
          </Typography>
        )}
        <Stack spacing={0.25}>
          {upcoming.map((e) => (
            <QueueRow key={e.AppointmentID} entry={e} onStatusClick={onStatusClick} />
          ))}
        </Stack>
      </Box>

      {/* Completed (collapsed) */}
      {doneEntries.length > 0 && (
        <Box sx={{ borderTop: '1px solid', borderColor: 'divider' }}>
          <ButtonBase
            onClick={() => setShowClosed((v) => !v)}
            sx={{ width: '100%', justifyContent: 'space-between', px: 2.25, py: 1.25, color: 'text.secondary', fontSize: 13, fontWeight: 600 }}
          >
            Completed / cancelled ({doneEntries.length})
            <ExpandMoreIcon fontSize="small" sx={{ transition: 'transform 160ms', transform: showClosed ? 'rotate(180deg)' : 'none' }} />
          </ButtonBase>
          <Collapse in={showClosed}>
            <Stack spacing={0.25} sx={{ px: 1, pb: 1 }}>
              {doneEntries.map((e) => (
                <QueueRow key={e.AppointmentID} entry={e} onStatusClick={onStatusClick} />
              ))}
            </Stack>
          </Collapse>
        </Box>
      )}
    </Card>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────

const QueueManagement = () => {
  const { t } = useTranslation();
  const [queueData, setQueueData] = useState(null); // { Date, TotalAppointments, Doctors }
  const [statsData, setStatsData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [callingNextFor, setCallingNextFor] = useState(null); // DoctorID
  const [modalEntry, setModalEntry] = useState(null);
  const [filterDate, setFilterDate] = useState(new Date());
  const [filterDoctor, setFilterDoctor] = useState(null);
  const [filterDept, setFilterDept] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');
  const autoRefreshRef = useRef(null);

  const breadcrumbsLinks = useMemo(() => [
    { to: '/', text: t('Breadcrumb_Home') },
    { text: 'Queue Management' },
  ], [t]);

  const buildPayload = useCallback(() => ({
    Date: filterDate ? format(new Date(filterDate), 'yyyy-MM-dd') : undefined,
    DoctorID: filterDoctor?.id ?? undefined,
    DepartmentID: filterDept?.id ?? undefined,
    QueueStatus: filterStatus || undefined,
  }), [filterDate, filterDoctor, filterDept, filterStatus]);

  const fetchQueue = useCallback(async () => {
    setIsLoading(true);
    try {
      const payload = buildPayload();
      const [qResp, sResp] = await Promise.all([
        getTodayQueue(payload),
        getQueueStats(payload),
      ]);
      setQueueData(qResp ?? null);
      setStatsData(sResp?.Data ?? []);
    } catch (e) {
      console.error(e);
    }
    setIsLoading(false);
  }, [buildPayload]);

  // Initial fetch + auto-refresh
  useEffect(() => {
    fetchQueue();
    autoRefreshRef.current = setInterval(fetchQueue, AUTO_REFRESH_INTERVAL);
    return () => clearInterval(autoRefreshRef.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = () => {
    clearInterval(autoRefreshRef.current);
    fetchQueue();
    autoRefreshRef.current = setInterval(fetchQueue, AUTO_REFRESH_INTERVAL);
  };

  const handleCallNext = async (doctorID) => {
    setCallingNextFor(doctorID);
    try {
      const resp = await callNextInQueue({
        DoctorID: doctorID,
        Date: filterDate ? format(new Date(filterDate), 'yyyy-MM-dd') : undefined,
      });
      if (resp?.IsSuccess) {
        if (resp.NextPatient) {
          toast.success(`Token #${resp.NextPatient.QueueNumber} — ${resp.NextPatient.PatientName} called`);
        } else {
          toast('No more patients waiting');
        }
        fetchQueue();
      } else {
        toast.error(resp?.Message ?? 'Failed to call next');
      }
    } catch (e) {
      toast.error('Something went wrong');
    }
    setCallingNextFor(null);
  };

  // Build stats map keyed by DoctorID for quick lookup
  const statsMap = useMemo(() => {
    const map = {};
    statsData.forEach((s) => { map[s.DoctorID] = s; });
    return map;
  }, [statsData]);

  const totalStats = useMemo(() => {
    const totals = { Total: 0, Waiting: 0, Called: 0, InConsultation: 0, Done: 0, Skipped: 0, Cancelled: 0, Emergency: 0 };
    statsData.forEach((s) => {
      Object.keys(totals).forEach((k) => { totals[k] += Number(s[k] ?? 0); });
    });
    return totals;
  }, [statsData]);

  return (
    <SearchPageLayout
      title="Queue Management"
      headerText="Queue Management"
      navLinks={breadcrumbsLinks}
      FilterComponent={
        <WidgetCard
          bodyPadding={2}
          title={<Box p={1}>Filter</Box>}
          body={
            <Box p={1}>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={6} md={2}>
                  <DatePicker
                    inputFormat="dd/MM/yyyy"
                    label="Date"
                    value={filterDate}
                    onChange={(d) => setFilterDate(d)}
                    renderInput={(p) => <TextField size="small" fullWidth {...p} />}
                  />
                </Grid>
                <Grid item xs={6} md={3}>
                  <RemoteDataAutoComplete
                    label="Doctor"
                    placeholder="All doctors"
                    objectType={searchTypes.Doctors}
                    serverFilter
                    fetcher={autoCompleteDataFetcher}
                    name="Doctor"
                    selectedItem={filterDoctor}
                    onSelectedItemChanged={(v) => setFilterDoctor(v)}
                  />
                </Grid>
                <Grid item xs={6} md={3}>
                  <RemoteDataAutoComplete
                    label="Department"
                    placeholder="All departments"
                    objectType={searchTypes.Departments}
                    serverFilter
                    fetcher={autoCompleteDataFetcher}
                    name="Department"
                    selectedItem={filterDept}
                    onSelectedItemChanged={(v) => setFilterDept(v)}
                  />
                </Grid>
                <Grid item xs={6} md={2}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Status</InputLabel>
                    <Select
                      label="Status"
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                    >
                      <MenuItem value="">All</MenuItem>
                      {QUEUE_STATUSES.map((s) => (
                        <MenuItem key={s} value={s}>{STATUS_STYLE[s]?.label ?? s}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={6} md={2}>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <LoadingButton size="small" variant="contained" onClick={handleSearch}>
                      Search
                    </LoadingButton>
                    <Tooltip title="Refresh">
                      <IconButton size="small" onClick={handleSearch}>
                        <RefreshIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          }
        />
      }
      ResultComponent={
        <Box p={2}>
          {/* Day summary */}
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.5, flexWrap: 'wrap', gap: 1 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              {format(queueData?.Date ? new Date(queueData.Date) : (filterDate ? new Date(filterDate) : new Date()), 'EEEE, d MMM yyyy')}
            </Typography>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'success.main', boxShadow: (t) => `0 0 0 4px ${hcAlpha(t.palette.success.main, 0.18)}` }} />
              <Typography variant="caption" color="text.secondary">Live · refreshes every 30s</Typography>
            </Stack>
          </Stack>
          <Box sx={{ display: 'grid', gap: 1.5, mb: 2.5, gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(3, minmax(0, 1fr))', lg: 'repeat(6, minmax(0, 1fr))' } }}>
            <SummaryTile icon={<TotalIcon />} label="Total tokens" value={totalStats.Total} color="#0B2E6B" />
            <SummaryTile icon={<WaitingIcon />} label="Waiting" value={totalStats.Waiting} color={STATUS_STYLE.Waiting.color} />
            <SummaryTile icon={<CalledIcon />} label="Called" value={totalStats.Called} color={STATUS_STYLE.Called.color} />
            <SummaryTile icon={<ConsultIcon />} label="In consultation" value={totalStats.InConsultation} color={STATUS_STYLE.InConsultation.color} />
            <SummaryTile icon={<DoneIcon />} label="Done" value={totalStats.Done} color={STATUS_STYLE.Done.color} />
            <SummaryTile
              icon={<EmergencyIcon />}
              label={totalStats.Skipped || totalStats.Cancelled ? `Emergency · ${totalStats.Skipped} skipped · ${totalStats.Cancelled} cancelled` : 'Emergency'}
              value={totalStats.Emergency}
              color="#DC3545"
            />
          </Box>

          {/* Loading */}
          {isLoading && (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
              <CircularProgress />
            </Box>
          )}

          {/* Doctor panels grid */}
          {!isLoading && (
            <>
              {(!queueData?.Doctors || queueData.Doctors.length === 0) && (
                <Typography variant="body1" color="text.secondary" sx={{ textAlign: 'center', py: 6 }}>
                  No appointments found for the selected filters.
                </Typography>
              )}
              <Grid container spacing={2}>
                {(queueData?.Doctors ?? []).map((doc) => (
                  <Grid item xs={12} md={6} xl={4} key={doc.DoctorID ?? 'unassigned'}>
                    <DoctorPanel
                      doctorData={doc}
                      statsMap={statsMap}
                      onStatusClick={(entry) => setModalEntry(entry)}
                      onCallNext={handleCallNext}
                      callingNext={callingNextFor === doc.DoctorID}
                    />
                  </Grid>
                ))}
              </Grid>
            </>
          )}

          {/* Update status modal */}
          {modalEntry && (
            <UpdateStatusModal
              open={!!modalEntry}
              onClose={() => setModalEntry(null)}
              appointment={modalEntry}
              onSuccess={() => { setModalEntry(null); fetchQueue(); }}
            />
          )}
        </Box>
      }
    />
  );
};

export default QueueManagement;
