import { useRef, useState, useCallback, useEffect } from 'react';
import { Box, Button, ButtonGroup, Divider, Paper, Popover, styled, ToggleButton, ToggleButtonGroup, Tooltip, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { utils, writeFile, writeFileXLSX } from 'xlsx';
import { LoadingButton } from '@mui/lab';
import { toast } from 'react-hot-toast';
import CSVIcon from '../../../asset/icons/CSVIcon';
import ExcelIcon from '../../../asset/icons/ExcelIcon';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { equalsIgnoringCase } from '../../../utils/stringUtils';
import { formatInZonedTime } from '../../../utils/dateTime';
import useAuth from '../../../hooks/useAuth';
import usePermissionCheck from '../../../hooks/usePermissionCheck';
import IF from '../../ui/IF';

const StyledToggleButtonGroup = styled(ToggleButtonGroup)(({ theme }) => ({
  '& .MuiToggleButtonGroup-grouped': {
    margin: theme.spacing(0.5),
    border: 0,
    '&.Mui-disabled': {
      border: 0,
    },
    '&:not(:first-of-type)': {
      borderRadius: theme.shape.borderRadius,
    },
    '&:first-of-type': {
      borderRadius: theme.shape.borderRadius,
    },
  },
}));

const defaultPageSize = 100;
const defaultFileFormat = 'xlsx';

const defaultPageOptions = [
  { value: 100, text: '100' },
  { value: 500, text: '500' },
  { value: 1000, text: '1K' },
  { value: -1, text: 'All' }
];

const ExportPopover = (props) => {
  const {
    permissionCode,
    columns,
    columnCustomMappings,
    filename = 'Exported_Data.csv',
    pageOpotions = defaultPageOptions,
    getExportingDataHandler,
    currentPageSize,
    totalCount,
    ...other } = props;

  const { canExport } = usePermissionCheck(permissionCode);

  const { dateFormat, dateTimeFormat, timezone } = useAuth();
  const anchorRef = useRef(null);
  const { t } = useTranslation();

  const [open, setOpen] = useState(false);

  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [fileFormat, setFileFormat] = useState(defaultFileFormat);
  const [isExporting, setIsExporting] = useState(false);

  const handlePageSizeChanged = (event, newPageSize) => {
    if (newPageSize !== null) {
      setPageSize(newPageSize);
    }
  };

  const handleFileFormatChanged = (event, newFileFormat) => {
    if (newFileFormat !== null) {
      setFileFormat(newFileFormat);
    }
  };

  useEffect(() => {
    if (open) {
      setPageSize(defaultPageSize);
      setFileFormat(defaultFileFormat);
    }
  }, [open]);

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const exportDataHandler = useCallback(async (env, forcedPageSize) => {
    try {
      setIsExporting(true);
      const fetchingPageSize = forcedPageSize ?? pageSize;
      const dataItems = fetchingPageSize !== -1
        ? await getExportingDataHandler(fetchingPageSize)
        : await getExportingDataHandler(totalCount);
      const headerCols = columns.map((x) => ({
        label: t(`Column_${x.ColName}`, t(x.Caption)),
        key: (columnCustomMappings && columnCustomMappings[x.ColField]) ? columnCustomMappings[x.ColField] : x.ColField,
        dataType: x.DataType
      }));

      const mappedColumns = columns.map((x) => {
        if (columnCustomMappings && columnCustomMappings[x.ColField]) {
          return x.Visible && columnCustomMappings[x.ColField];
        }
        return x.Visible && x.ColField;
      });

      const updatedDataRows = dataItems.map((data) => Object.keys(data)
        .filter((key) => mappedColumns.includes(key))
        .reduce((obj, key) => {
          obj[key] = data[key];
          return obj;
        }, {}));

      const orderedRows = updatedDataRows
        .map((row) => headerCols.reduce((obj, curr) => {
          const rawVal = row[curr.key];
          if (equalsIgnoringCase('date', curr.dataType)) {
            obj[curr.label] = formatInZonedTime(rawVal, dateFormat, timezone);
          } else if (equalsIgnoringCase('datetime', curr.dataType)) {
            obj[curr.label] = formatInZonedTime(rawVal, dateTimeFormat, timezone);
          } else {
            obj[curr.label] = rawVal;
          }
          return obj;
        }, {}));

      const ws = utils.json_to_sheet(orderedRows);
      const wb = utils.book_new();
      utils.book_append_sheet(wb, ws, 'Data');
      if (fileFormat === 'xlsx') {
        writeFileXLSX(wb, `${filename}.xlsx`);
      } else {
        writeFile(wb, `${filename}.csv`);
      }
    } catch (error) {
      console.log(error);
      toast.error('Something went wrong!');
    }

    setIsExporting(false);
  }, [pageSize, getExportingDataHandler, totalCount, columns, fileFormat, t, columnCustomMappings, dateFormat, timezone, dateTimeFormat, filename]);

  const exportDataHandlerWithCurrentPageSize = useCallback((env) => {
    exportDataHandler(env, currentPageSize ?? defaultPageSize);
  }, [exportDataHandler, currentPageSize]);

  const pageOptionsContent = pageOpotions.map(({ value, text }) => (
    <ToggleButton key={`ExportPageOption-${value}`} value={value} aria-label="left aligned">
      <Typography variant="button" sx={{ px: 0.5 }} color={pageSize === value ? 'primary' : 'inherit'}>{t(text)}</Typography>
    </ToggleButton>));

  const popoverContent = (
    <Popover
      anchorEl={anchorRef.current}
      anchorOrigin={{
        horizontal: 'right',
        vertical: 'bottom',
      }}
      keepMounted
      onClose={handleClose}
      open={open}
      slotProps={{
        paper: {
          sx: { width: 300 },
        }
      }}
    >
      <Box sx={{ p: 2 }}>
        <Typography color="textPrimary" variant="h6">
          {t('Title_DataExport')}
        </Typography>
      </Box>

      <Divider />

      <Box p={0.5}>
        <Paper
          elevation={0}
          sx={{
            display: 'flex',
            // border: (theme) => `1px solid ${theme.palette.divider}`,
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            // borderRadius: 0,
          }}
        >
          <StyledToggleButtonGroup
            size="small"
            value={pageSize}
            exclusive
            onChange={handlePageSizeChanged}
            aria-label="text alignment"
            sx={{ borderRadius: 0.5 }}
          >
            {pageOptionsContent}
          </StyledToggleButtonGroup>
          <Divider flexItem orientation="vertical" sx={{ mx: 0.5, my: 1 }} />
          <StyledToggleButtonGroup
            size="small"
            value={fileFormat}
            exclusive
            onChange={handleFileFormatChanged}
            aria-label="text alignment"
            sx={{ borderRadius: 0.5 }}
          >
            <ToggleButton value="xlsx" aria-label="left aligned">
              <ExcelIcon color={fileFormat === 'xlsx' ? 'primary' : 'inherit'} />
            </ToggleButton>
            <ToggleButton value="csv" aria-label="centered">
              <CSVIcon color={fileFormat === 'csv' ? 'primary' : 'inherit'} />
            </ToggleButton>
          </StyledToggleButtonGroup>
        </Paper>
      </Box>

      <Divider />
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          p: 1,
        }}
      >
        <LoadingButton
          {...other}
          size="medium"
          variant="text"
          startIcon={<FileDownloadIcon />}
          loading={isExporting}
          onClick={exportDataHandler}
        >
          {t('Btn_Export')}
        </LoadingButton>

      </Box>
    </Popover>
  );

  return (
    <IF condition={canExport}>
      <Tooltip title={t('Btn_Export')}>
        <ButtonGroup
          size="small"
          variant="text"
          ref={anchorRef}
          aria-label="split button"
          disableElevation
          sx={{
            '& button': {
              borderRight: '0!important',
              marginRight: 0
            },
          }}
        >
          <LoadingButton loading={isExporting} startIcon={<FileDownloadIcon fontSize="small" />} onClick={exportDataHandlerWithCurrentPageSize} {...other}>
            {t('Btn_Export')}
          </LoadingButton>
          <Button onClick={handleOpen} sx={{ ml: -0.75 }}>
            <KeyboardArrowDownIcon fontSize="small" />
          </Button>
        </ButtonGroup>
      </Tooltip>

      {popoverContent}
    </IF>
  );
};

export default ExportPopover;
