/* eslint-disable react/jsx-closing-tag-location */
import { useMemo, useState } from 'react';
import {
  Box,
  Button,
  Card,
  Divider,
  Grid,
  Popover,
  Typography,
  Stack,
  useTheme
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import TableRowsIcon from '@mui/icons-material/TableRows';
import MapIcon from '@mui/icons-material/Map';
import BarChartIcon from '@mui/icons-material/BarChart';
import Filter1Icon from '@mui/icons-material/Filter1';

const WIDGET_ICON_OBJECT = {
  Table: <TableRowsIcon color="success" sx={{ fontSize: 60 }} />,
  Map: <MapIcon color="success" sx={{ fontSize: 60 }} />,
  BarChart: <BarChartIcon color="success" sx={{ fontSize: 60 }} />,
  Number: <Filter1Icon color="success" sx={{ fontSize: 60 }} />,
};

const AddWidgetModal = ({ open, onClose, availableWidgetSettings, visibleWidgets, anchorRef, onApplyConfig }) => {
  const { t: translate } = useTranslation();
  const theme = useTheme();
  const [selectedWidget, setSelectedWidget] = useState(null);

  const avaliableWidgets = useMemo(() => (availableWidgetSettings ?? []).filter((widget) => !visibleWidgets[widget.WidgetName]), [availableWidgetSettings, visibleWidgets]);

  const handleWidgetSelection = (_selectedWidget) => {
    setSelectedWidget(_selectedWidget);
  };

  const hangleApplyConfig = () => {
    onClose();
    onApplyConfig(selectedWidget);
  };

  let popoverContent = null;

  if (avaliableWidgets && avaliableWidgets?.length > 0) {
    popoverContent = avaliableWidgets?.map((item) => {
      const isSelected = item.id === selectedWidget?.id;

      return <Grid key={item.id} item xs={12} md={12}>
        <Box
          sx={{
            outline: 'none',
          }}
          px={1}
        >
          <Card
            variant="elevation"
            elevation={isSelected ? 6 : 3}
            sx={{ borderRadius: '8px', borderColor: theme.palette.action.active, border: isSelected ? 1 : 0 }}
            onClick={() => handleWidgetSelection(item)}
          >
            <Box p={1}>
              <Stack direction="row">
                <Stack direction="row" alignItems="center" spacing={0.5}>
                  <Box
                    sx={{
                      backgroundColor: isSelected ? theme.palette.action.active : '',
                      width: 6,
                      height: '125%',
                      ml: -1,
                    }}
                  />
                  {WIDGET_ICON_OBJECT[item.WidgetType]}
                  <Box>
                    <Typography sx={{ fontSize: 14, fontWeight: 'medium', textAlign: 'left' }} color="text.primary" gutterBottom>
                      {translate(item.WidgetName)}
                    </Typography>
                    <Typography sx={{ textAlign: 'left' }} variant="body2">{translate(`${item.WidgetName}_Description`)}</Typography>
                  </Box>
                </Stack>
              </Stack>
            </Box>
          </Card>
        </Box>
      </Grid>;
    });
  } else {
    popoverContent = (
      <Grid item xs={12} md={12}>
        {translate('Label_No_Widget')}
      </Grid>
    );
  }

  return (
    <Popover
      open={open}
      anchorEl={anchorRef.current}
      anchorOrigin={{
        horizontal: 'center',
        vertical: 'bottom',
      }}
      keepMounted
      onClose={onClose}
      role={undefined}
      PaperProps={{
        sx: { width: 325, left: 965, textAlign: 'center' },
      }}
    >
      <Box sx={{ p: 1 }}>
        <Typography color="textPrimary" variant="h6">
          {translate('Header_Add_New_Widget')}
        </Typography>
      </Box>
      <Divider />
      <div style={{ height: 150, maxHeight: 300, minHeight: 200, overflowY: 'auto', marginTop: 12 }}>
        <Grid container spacing={2}>
          {popoverContent}
        </Grid>
      </div>
      <Divider />
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          p: 1,
        }}
      >
        <Button
          color="primary"
          size="small"
          variant="contained"
          onClick={hangleApplyConfig}
          disabled={!selectedWidget}
        >
          {translate('Btn_Apply')}
        </Button>

      </Box>
    </Popover>
  );
};

export default AddWidgetModal;
