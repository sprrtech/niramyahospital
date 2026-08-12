import { useRef, useState } from 'react';
import { Box, Button, Popover, Stack, Tooltip } from '@mui/material';
import { useTranslation } from 'react-i18next';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import ExcelIcon from '../../../asset/icons/ExcelIcon';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { LoadingButton } from '@mui/lab';
import IF from '../../ui/IF';
import { CustomPermissions } from '../../Guards/PermissionGuard/PermissionGuard';
import useAuth from '../../../hooks/useAuth';

const DownloadPopover = ({
  isPDFLoading,
  isDownloadingExcel,
  onClickDownloadExcel,
  handleOnClickPrint
}) => {
  const anchorRef = useRef(null);
  const { t } = useTranslation();
  const { hasCustomFunction } = useAuth();

  const { CanExportToXlsx } = CustomPermissions;
  const canExportToXlsx = hasCustomFunction(CanExportToXlsx);

  const [open, setOpen] = useState(false);

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const popoverContent = (
    <Popover
      anchorEl={anchorRef.current}
      anchorOrigin={{
        horizontal: 'center',
        vertical: 'bottom',
      }}
      keepMounted
      onClose={handleClose}
      open={open}
      slotProps={{
        paper: {
          sx: { width: 150 },
        }
      }}
    >
      <Box p={1}>
        <Stack alignItems="flex-start" spacing={1}>
          <IF condition={!!onClickDownloadExcel && canExportToXlsx}>
            <LoadingButton
              size="small"
              loading={isDownloadingExcel}
              onClick={onClickDownloadExcel}
              startIcon={<ExcelIcon fontSize="small" />}
              loadingPosition="start"
              color="inherit"
            >
              Excel (.xlsx)
            </LoadingButton>
          </IF>
          <IF condition={!!handleOnClickPrint}>
            <LoadingButton
              size="small"
              loading={isPDFLoading}
              onClick={handleOnClickPrint}
              startIcon={<PictureAsPdfIcon fontSize="small" />}
              loadingPosition="start"
              color="inherit"
            >
              PDF (.pdf)
            </LoadingButton>
          </IF>
        </Stack>
      </Box>
    </Popover>
  );

  return (
    <>
      <Tooltip title={t('Btn_Export')}>
        <Button
          size="small"
          variant="text"
          ref={anchorRef}
          onClick={handleOpen}
          startIcon={<FileDownloadIcon fontSize="small" />}
          endIcon={<KeyboardArrowDownIcon fontSize="small" />}
        >
          {t('Btn_Export')}
        </Button>
      </Tooltip>
      {popoverContent}
    </>
  );
};

export default DownloadPopover;
