import { Button, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material';
import Dialog from '@mui/material/Dialog';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';

const ConfirmDialog = ({ onClose, open, dialogTitle, message, onConfirm, ...other }) => {
  const { t } = useTranslation();
  const okBtnRef = useRef();
  const handleEntering = () => {
    if (okBtnRef.current != null) {
      okBtnRef.current.focus();
    }
  };

  const handleCancel = () => {
    onClose();
  };

  const handleOk = () => {
    onConfirm();
  };

  return (
    <Dialog
      sx={{ '& .MuiDialog-paper': { width: '80%', maxHeight: 435 } }}
      maxWidth="xs"
      TransitionProps={{ onEntering: handleEntering }}
      open={open}
      onBackdropClick={handleCancel}
      {...other}
    >
      <DialogTitle>{dialogTitle}</DialogTitle>

      <DialogContent dividers sx={{ minHeight: 100 }}>
        <Typography>{message}</Typography>
      </DialogContent>

      <DialogActions>
        <Button variant="outlined" size="small" onClick={handleCancel}>
          {t('Btn_No')}
        </Button>
        <Button autoFocus ref={okBtnRef} onClick={handleOk} size="small" variant="contained">
          {t('Btn_Yes')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmDialog;
