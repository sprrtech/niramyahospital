import {
  Box, Chip, CircularProgress, Fade,
  Stack, Typography,
} from '@mui/material';
import { Warning as EmergencyIcon } from '@mui/icons-material';
import { alpha, lighten } from '@mui/material/styles';
import { format } from 'date-fns';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getTodayQueue } from '../../services/api/QueueApi';

// ─── Constants ────────────────────────────────────────────────────────────────

const SWITCH_INTERVAL = 5000; // ms between doctor switches
const REFRESH_INTERVAL = 30000; // ms between API re-fetches

const STATUS_STYLE = {
  Waiting: { color: '#D98A0B', label: 'Waiting' },
  Called: { color: '#1EA0E6', label: 'Called' },
  InConsultation: { color: '#1E9A55', label: 'In Consultation' },
  Done: { color: '#7A8394', label: 'Done' },
  Skipped: { color: '#7C5CC4', label: 'Skipped' },
  Cancelled: { color: '#DC3545', label: 'Cancelled' },
};

// Readable status colour for the current theme (lighter on dark backgrounds).
const tone = (color) => (t) => (t.palette.mode === 'dark' ? lighten(color, 0.3) : color);
const BRAND_GRADIENT = 'linear-gradient(120deg, #0B2E6B 0%, #0F52AE 55%, #1478B8 85%, #1E9A55 120%)';

function maskMobile(mobile) {
  if (!mobile) return '';
  const s = String(mobile);
  // Show XXXXX + last 5 digits
  if (s.length <= 5) return 'X'.repeat(s.length);
  return `XXXXX${s.slice(-5)}`;
}

const ACTIVE_STATUSES = ['Waiting', 'Called', 'InConsultation'];

// ─── Single token card ────────────────────────────────────────────────────────

const TokenCard = ({ entry }) => {
  const s = STATUS_STYLE[entry.QueueStatus] ?? STATUS_STYLE.Waiting;
  const isActive = ACTIVE_STATUSES.includes(entry.QueueStatus);

  return (
    <Box
      sx={{
        border: '1px solid',
        borderColor: alpha(s.color, 0.35),
        borderLeft: `6px solid ${s.color}`,
        borderRadius: 2,
        p: 1.5,
        bgcolor: 'background.paper',
        backgroundImage: `linear-gradient(${alpha(s.color, 0.1)}, ${alpha(s.color, 0.1)})`,
        color: 'text.primary',
        opacity: isActive ? 1 : 0.45,
        display: 'flex',
        alignItems: 'center',
        gap: 2,
      }}
    >
      {/* Token number */}
      <Typography
        variant="h4"
        fontWeight="bold"
        sx={{ color: tone(s.color), minWidth: 56, textAlign: 'center', lineHeight: 1 }}
      >
        {entry.QueueNumber}
      </Typography>

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Typography
            variant="subtitle1"
            fontWeight="bold"
            noWrap
            sx={{ fontSize: '1.1rem' }}
          >
            {entry.PatientName}
          </Typography>
          {!!entry.IsEmergency && (
            <EmergencyIcon fontSize="small" color="error" />
          )}
        </Box>
        <Typography variant="body2" color="text.secondary" noWrap>
          {[entry.Age ? `${entry.Age}y` : null, entry.Gender, entry.Mobile ? maskMobile(entry.Mobile) : null]
            .filter(Boolean).join(' · ')}
        </Typography>
        {entry.ReasonForVisit && (
          <Typography variant="caption" color="text.secondary" noWrap display="block">
            {entry.ReasonForVisit}
          </Typography>
        )}
      </Box>

      {/* Status pill */}
      <Box
        component="span"
        sx={{
          px: 1.5,
          py: 0.5,
          borderRadius: '999px',
          bgcolor: s.color,
          color: '#FFFFFF',
          fontWeight: 700,
          fontSize: 13,
          whiteSpace: 'nowrap',
          flexShrink: 0,
        }}
      >
        {s.label}
      </Box>
    </Box>
  );
};

// ─── Doctor panel (full screen view) ─────────────────────────────────────────

const DoctorPanel = ({ doctorData, totalDoctors, currentIndex }) => {
  const active = doctorData.Queue.filter((e) => ACTIVE_STATUSES.includes(e.QueueStatus));
  const done = doctorData.Queue.filter((e) => !ACTIVE_STATUSES.includes(e.QueueStatus));
  const inConsultation = doctorData.Queue.find((e) => e.QueueStatus === 'InConsultation');
  const nextWaiting = doctorData.Queue.find((e) => e.QueueStatus === 'Waiting');

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Doctor header */}
      <Box
        sx={{
          background: BRAND_GRADIENT,
          color: '#fff',
          px: 4,
          py: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexShrink: 0,
        }}
      >
        <Box>
          <Typography variant="h4" fontWeight="bold">
            {doctorData.DoctorName ?? 'Unassigned'}
          </Typography>
          <Typography variant="h6" sx={{ opacity: 0.85 }}>
            {[doctorData.DepartmentName, doctorData.RoomNo ? `Room ${doctorData.RoomNo}` : null]
              .filter(Boolean).join(' · ')}
          </Typography>
        </Box>

        {/* Highlight: Now serving */}
        {inConsultation && (
          <Box sx={{ textAlign: 'right' }}>
            <Typography variant="caption" sx={{ opacity: 0.8, display: 'block' }}>
              NOW SERVING
            </Typography>
            <Typography variant="h2" fontWeight="bold" sx={{ lineHeight: 1 }}>
              #{inConsultation.QueueNumber}
            </Typography>
            <Typography variant="body1" noWrap>{inConsultation.PatientName}</Typography>
          </Box>
        )}

        {/* Next token */}
        {!inConsultation && nextWaiting && (
          <Box sx={{ textAlign: 'right' }}>
            <Typography variant="caption" sx={{ opacity: 0.8, display: 'block' }}>
              NEXT TOKEN
            </Typography>
            <Typography variant="h2" fontWeight="bold" sx={{ lineHeight: 1 }}>
              #{nextWaiting.QueueNumber}
            </Typography>
          </Box>
        )}
      </Box>

      {/* Stats bar */}
      <Box
        sx={{
          display: 'flex',
          gap: 2,
          px: 4,
          py: 1,
          bgcolor: 'background.paper',
          borderBottom: '1px solid',
          borderColor: 'divider',
          flexShrink: 0,
        }}
      >
        {Object.entries(STATUS_STYLE).map(([status, style]) => {
          const count = doctorData.Queue.filter((e) => e.QueueStatus === status).length;
          if (count === 0) return null;
          return (
            <Chip
              key={status}
              label={`${style.label}: ${count}`}
              size="small"
              sx={{ backgroundColor: alpha(style.color, 0.14), color: tone(style.color), fontWeight: 600 }}
            />
          );
        })}
        <Box sx={{ flex: 1 }} />
        <Typography variant="caption" color="text.secondary" sx={{ alignSelf: 'center' }}>
          {currentIndex + 1} / {totalDoctors}
        </Typography>
      </Box>

      {/* Queue list */}
      <Box sx={{ flex: 1, overflow: 'auto', px: 3, py: 2 }}>
        {active.length === 0 && done.length === 0 && (
          <Typography variant="h6" color="text.secondary" sx={{ textAlign: 'center', mt: 6 }}>
            No patients in queue
          </Typography>
        )}

        {active.length > 0 && (
          <>
            <Typography variant="overline" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
              Active ({active.length})
            </Typography>
            <Stack spacing={1} sx={{ mb: 2 }}>
              {active.map((e) => <TokenCard key={e.AppointmentID} entry={e} />)}
            </Stack>
          </>
        )}

        {done.length > 0 && (
          <>
            <Typography variant="overline" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
              Completed ({done.length})
            </Typography>
            <Stack spacing={0.75}>
              {done.map((e) => <TokenCard key={e.AppointmentID} entry={e} />)}
            </Stack>
          </>
        )}
      </Box>

      {/* Auto-switch progress bar */}
      <Box sx={{ height: 4, bgcolor: 'action.hover', flexShrink: 0 }}>
        <AutoSwitchBar key={`${doctorData.DoctorID}-progress`} duration={SWITCH_INTERVAL} />
      </Box>
    </Box>
  );
};

// ─── Thin animated progress bar for auto-switch countdown ────────────────────

const AutoSwitchBar = ({ duration }) => {
  const [width, setWidth] = useState(100);

  useEffect(() => {
    const start = Date.now();
    const frame = () => {
      const elapsed = Date.now() - start;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setWidth(remaining);
      if (remaining > 0) requestAnimationFrame(frame);
    };
    const raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [duration]);

  return (
    <Box
      sx={{
        height: '100%',
        width: `${width}%`,
        backgroundColor: '#1E9A55',
        transition: 'none',
      }}
    />
  );
};

// ─── Main Display Board ───────────────────────────────────────────────────────

// fullScreen: standalone TV view (no sidebar). Otherwise it fills the MainLayout content area.
const QueueDisplayBoard = ({ fullScreen = false }) => {
  const [doctors, setDoctors] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [visible, setVisible] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const switchTimerRef = useRef(null);
  const refreshTimerRef = useRef(null);

  const fetchQueue = useCallback(async () => {
    try {
      const todayStr = format(new Date(), 'yyyy-MM-dd');
      const resp = await getTodayQueue({ Date: todayStr });
      const docs = resp?.Doctors ?? [];
      setDoctors(docs);
      setLastUpdated(new Date());
    } catch (e) {
      console.error('Queue fetch error', e);
    }
    setIsLoading(false);
  }, []);

  // Initial fetch + periodic refresh
  useEffect(() => {
    fetchQueue();
    refreshTimerRef.current = setInterval(fetchQueue, REFRESH_INTERVAL);
    return () => clearInterval(refreshTimerRef.current);
  }, [fetchQueue]);

  // Auto-switch with fade transition
  useEffect(() => {
    if (doctors.length <= 1) return;

    switchTimerRef.current = setInterval(() => {
      // Fade out
      setVisible(false);
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % doctors.length);
        setVisible(true);
      }, 400); // fade duration
    }, SWITCH_INTERVAL);

    // eslint-disable-next-line consistent-return
    return () => clearInterval(switchTimerRef.current);
  }, [doctors.length]);

  // Reset index if doctors list shrinks
  useEffect(() => {
    if (currentIndex >= doctors.length && doctors.length > 0) {
      setCurrentIndex(0);
    }
  }, [doctors.length, currentIndex]);

  const currentDoctor = doctors[currentIndex] ?? null;

  return (
    <Box
      sx={{
        height: fullScreen ? '100vh' : '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.default',
        color: 'text.primary',
        overflow: 'hidden',
      }}
    >
      {/* Top bar */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 3,
          py: 1,
          background: BRAND_GRADIENT,
          color: '#fff',
          flexShrink: 0,
        }}
      >
        <Typography variant="h6" fontWeight="bold">
          HospitalCare — Patient Queue
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.8 }}>
          {format(new Date(), 'EEEE, dd MMM yyyy')}
          {lastUpdated && ` · Last updated: ${format(lastUpdated, 'HH:mm:ss')}`}
        </Typography>
      </Box>

      {/* Content */}
      <Box sx={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
        {isLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
            <CircularProgress size={48} />
          </Box>
        )}

        {!isLoading && doctors.length === 0 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
            <Typography variant="h5" color="text.secondary">
              No appointments scheduled for today
            </Typography>
          </Box>
        )}

        {!isLoading && currentDoctor && (
          <Fade in={visible} timeout={400}>
            <Box sx={{ height: '100%' }}>
              <DoctorPanel
                doctorData={currentDoctor}
                totalDoctors={doctors.length}
                currentIndex={currentIndex}
              />
            </Box>
          </Fade>
        )}
      </Box>

      {/* Doctor dots indicator */}
      {doctors.length > 1 && (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            gap: 1,
            py: 1,
            background: BRAND_GRADIENT,
            flexShrink: 0,
          }}
        >
          {doctors.map((doc, i) => (
            <Box
              key={doc.DoctorID ?? i}
              sx={{
                width: i === currentIndex ? 20 : 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: i === currentIndex ? '#fff' : 'rgba(255,255,255,0.4)',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
              }}
              onClick={() => {
                clearInterval(switchTimerRef.current);
                setVisible(false);
                setTimeout(() => { setCurrentIndex(i); setVisible(true); }, 400);
              }}
            />
          ))}
        </Box>
      )}
    </Box>
  );
};

export default QueueDisplayBoard;
