import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Button, Divider, Popover, Stack, Typography } from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';

const renderLegendItem = (item, zHistoric) => (
  <Box
    key={`Cell-${item.Field}-${item.Value}`}
    sx={{ ...item.sx, px: 0.5, whiteSpace: 'nowrap', color: '#1D1D1B', display: 'flex', alignContent: 'center', alignItems: 'center', borderRadius: 0.3 }}
  >
    <Typography variant="body1" fontWeight={500}>{item.Field}</Typography>
    <Typography variant="body1" fontWeight={300}>{item.Value}</Typography>
    {(item.ShowPopover && zHistoric) && <KeyboardArrowDownIcon fontSize="small" sx={{ paddingLeft: '2px' }} />}
  </Box>
);

const ScoresLegend = ({ rangeList, rangeListHistoric }) => {
  const { t } = useTranslation();
  const anchorRef = useRef(null);

  const [open, setOpen] = useState(false);

  const handleToggle = () => {
    setOpen((prevOpen) => !prevOpen);
  };

  const handleClose = () => setOpen(false);

  const popoverContent = (
    <Popover
      anchorEl={anchorRef.current}
      anchorOrigin={{
        horizontal: 'left',
        vertical: 'bottom',
      }}
      keepMounted
      onClose={handleClose}
      open={open}
      slotProps={{
        paper: {
          sx: { minWidth: 170 },
        }
      }}
    >
      <Box sx={{ px: 1.5, textAlign: 'center' }}>
        <Typography color="textPrimary" variant="h6">
          {t('Title_HistoricZScore')}
        </Typography>
      </Box>

      <Divider />
      <Stack direction="row" spacing={0.5} alignItems="center" alignContent="center" p={1}>
        {rangeListHistoric?.map((item) => renderLegendItem(item))}
      </Stack>
    </Popover>
  );

  return (
    <>
      <Stack direction="row" spacing={0.5} alignItems="center" alignContent="center">
        {rangeList?.map((item) => (item.ShowPopover
          ? (
            <Box
              key={`Cell-${item.Field}-${item.Value}`}
              sx={{ paddingRight: 0, paddingLeft: '5px' }}
            >
              <Button ref={anchorRef} size="small" onClick={handleToggle} sx={{ paddingRight: 0 }}>
                {renderLegendItem(item, rangeListHistoric)}
              </Button>
            </Box>)
          : renderLegendItem(item, rangeListHistoric)))}
      </Stack>
      {popoverContent}
    </>
  );
};

export default ScoresLegend;
