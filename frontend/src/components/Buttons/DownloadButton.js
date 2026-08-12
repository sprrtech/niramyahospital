import { Box, IconButton, CircularProgress, Tooltip } from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import FileDownloadDoneIcon from '@mui/icons-material/FileDownloadDone';
import { useTranslation } from 'react-i18next';

const DownloadButton = ({ isDownloading, isDownloaded, onClick }) => {
  const { t } = useTranslation();
  return (
    <Box sx={{ position: 'relative' }}>
      <Tooltip title={t('Tooltip_Download')}>
        <IconButton size="small" color="primary" onClick={onClick}>
          {isDownloaded && <FileDownloadDoneIcon fontSize="small" />}
          {!isDownloaded && <DownloadIcon fontSize="small" />}
        </IconButton>
      </Tooltip>

      {isDownloading && (
        <CircularProgress
          size={24}
          sx={{
            position: 'absolute',
            top: 3,
            left: 3,
            zIndex: 1,
          }}
        />
      )}
    </Box>
  );
};

export default DownloadButton;
