import {
  Box, Button, Card, CardContent, Chip, CircularProgress,
  Dialog, DialogActions, DialogContent, DialogTitle, Divider,
  FormControl, Grid, IconButton, InputLabel, MenuItem,
  Select, Stack, TextField, Tooltip, Typography,
} from '@mui/material';
import {
  ArrowForward as CallNextIcon,
  Close as CloseIcon,
  Refresh as RefreshIcon,
  Warning as EmergencyIcon,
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
  Waiting: { bg: '#e3f2fd', color: '#1565c0', label: 'Waiting' },
  Called: { bg: '#fff8e1', color: '#f57f17', label: 'Called' },
  InConsultation: { bg: '#e8f5e9', color: '#2e7d32', label: 'In Consultation' },
  Done: { bg: '#f5f5f5', color: '#616161', label: 'Done' },
  Skipped: { bg: '#fce4ec', color: '#880e4f', label: 'Skipped' },
  Cancelled: { bg: '#ffebee', color: '#b71c1c', label: 'Cancelled' },
};

const AUTO_REFRESH_INTERVAL = 30000; // 30 seconds

// ─── Status chip ──────────────────────────────────────────────────────────────

const StatusChip = ({ status }) => {
  const s = STATUS_STYLE[status] ?? { bg: '#f5f5f5', color: '#333', label: status };
  return (
    <Chip
      label={s.label}
      size="small"
      sx={{ backgroundColor: s.bg, color: s.color, fontWeight: 600, fontSize: 11 }}
    />
  );
};

// ─── Stats bar per doctor ─────────────────────────────────────────────────────

const DoctorStatsBar = ({ stats }) => (
  <Stack direction="row" spacing={1} flexWrap="wrap">
    {['Waiting', 'Called', 'InConsultation', 'Done', 'Skipped', 'Cancelled'].map((s) => (
      <Chip
        key={s}
        label={`${STATUS_STYLE[s]?.label ?? s}: ${stats[s] ?? 0}`}
        size="small"
        sx={{ backgroundColor: STATUS_STYLE[s]?.bg, color: STATUS_STYLE[s]?.color, fontSize: 11 }}
      />
    ))}
    {stats.Emergency > 0 && (
      <Chip
        icon={<EmergencyIcon fontSize="small" />}
        label={`Emergency: ${stats.Emergency}`}
        size="small"
        color="error"
      />
    )}
  </Stack>
);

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

// ─── Queue card for a single patient ─────────────────────────────────────────

const QueueCard = ({ entry, onStatusClick }) => {
  const s = STATUS_STYLE[entry.QueueStatus] ?? STATUS_STYLE.Waiting;
  return (
    <Card
      variant="outlined"
      sx={{
        borderLeft: `4px solid ${s.color}`,
        opacity: ['Done', 'Cancelled'].includes(entry.QueueStatus) ? 0.55 : 1,
        cursor: 'pointer',
        '&:hover': { boxShadow: 2 },
      }}
      onClick={() => onStatusClick(entry)}
    >
      <CardContent sx={{ py: 1, px: 1.5, '&:last-child': { pb: 1 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Typography variant="h6" sx={{ lineHeight: 1, fontWeight: 700, color: s.color }}>
                #{entry.QueueNumber}
              </Typography>
              {entry.IsEmergency ? (
                <Tooltip title="Emergency">
                  <EmergencyIcon fontSize="small" color="error" />
                </Tooltip>
              ) : null}
            </Box>
            <Typography variant="subtitle2" fontWeight="bold" sx={{ mt: 0.25 }}>
              {entry.PatientName}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {entry.Age ? `${entry.Age}y` : ''}{entry.Gender ? ` · ${entry.Gender}` : ''}
              {entry.Mobile ? ` · ${entry.Mobile}` : ''}
            </Typography>
            {entry.ReasonForVisit && (
              <Typography variant="caption" display="block" color="text.secondary" noWrap>
                {entry.ReasonForVisit}
              </Typography>
            )}
          </Box>
          <StatusChip status={entry.QueueStatus} />
        </Box>
      </CardContent>
    </Card>
  );
};

// ─── Doctor panel ─────────────────────────────────────────────────────────────

const DoctorPanel = ({ doctorData, statsMap, onStatusClick, onCallNext, callingNext }) => {
  const stats = statsMap[doctorData.DoctorID] ?? {};
  const activeEntries = doctorData.Queue.filter(
    (e) => !['Done', 'Cancelled'].includes(e.QueueStatus)
  );
  const doneEntries = doctorData.Queue.filter(
    (e) => ['Done', 'Cancelled'].includes(e.QueueStatus)
  );

  return (
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardContent sx={{ pb: 1 }}>
        {/* Doctor header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
          <Box>
            <Typography variant="subtitle1" fontWeight="bold">
              {doctorData.DoctorName ?? 'Unassigned'}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {doctorData.DepartmentName ?? ''}
              {doctorData.RoomNo ? ` · Room ${doctorData.RoomNo}` : ''}
            </Typography>
          </Box>
          <LoadingButton
            size="small"
            variant="contained"
            startIcon={<CallNextIcon fontSize="small" />}
            loading={callingNext}
            loadingPosition="start"
            onClick={() => onCallNext(doctorData.DoctorID)}
            disabled={!activeEntries.some((e) => e.QueueStatus === 'Waiting')}
          >
            Call Next
          </LoadingButton>
        </Box>

        <DoctorStatsBar stats={stats} />
        <Divider sx={{ my: 1 }} />

        {/* Active queue */}
        <Stack spacing={0.75}>
          {activeEntries.length === 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 1 }}>
              No active patients
            </Typography>
          )}
          {activeEntries.map((e) => (
            <QueueCard key={e.AppointmentID} entry={e} onStatusClick={onStatusClick} />
          ))}
        </Stack>

        {/* Completed (collapsed) */}
        {doneEntries.length > 0 && (
          <Box sx={{ mt: 1 }}>
            <Typography variant="caption" color="text.secondary">
              Completed / Cancelled ({doneEntries.length})
            </Typography>
            <Stack spacing={0.5} sx={{ mt: 0.5 }}>
              {doneEntries.map((e) => (
                <QueueCard key={e.AppointmentID} entry={e} onStatusClick={onStatusClick} />
              ))}
            </Stack>
          </Box>
        )}
      </CardContent>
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
          {/* Global stats bar */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, flexWrap: 'wrap' }}>
            <Typography variant="body2" color="text.secondary" sx={{ mr: 1 }}>
              {queueData?.Date ?? format(new Date(), 'yyyy-MM-dd')} &nbsp;·&nbsp; {totalStats.Total} total
            </Typography>
            {['Waiting', 'Called', 'InConsultation', 'Done', 'Skipped', 'Cancelled'].map((s) => (
              <Chip
                key={s}
                label={`${STATUS_STYLE[s]?.label}: ${totalStats[s]}`}
                size="small"
                sx={{ backgroundColor: STATUS_STYLE[s]?.bg, color: STATUS_STYLE[s]?.color, fontSize: 11 }}
              />
            ))}
            {totalStats.Emergency > 0 && (
              <Chip
                icon={<EmergencyIcon fontSize="small" />}
                label={`Emergency: ${totalStats.Emergency}`}
                size="small" color="error"
              />
            )}
            <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto' }}>
              Auto-refreshes every 30s
            </Typography>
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
                  <Grid item xs={12} md={6} lg={4} key={doc.DoctorID ?? 'unassigned'}>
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
