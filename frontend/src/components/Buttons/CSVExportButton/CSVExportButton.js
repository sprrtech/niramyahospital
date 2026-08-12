import { useRef } from 'react';
import { Button, Tooltip } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { CSVLink } from 'react-csv';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import toast from 'react-hot-toast';
import IF from '../../ui/IF';
import usePermissionCheck from '../../../hooks/usePermissionCheck';

const CSVExportButton = ({ dataRows, columns, filename = 'Exported_Data.csv', permissionCode, ...other }) => {
  const { t } = useTranslation();
  const csvLink = useRef(); // setup the ref that we'll use for the hidden CsvLink click once we've updated the data

  const { canExport } = usePermissionCheck(permissionCode);

  let headers = [];
  let filterDataRows = [];
  if (Array.isArray(columns)) {
    filterDataRows = dataRows.map((dataRow) => {
      const filterRow = {};
      columns.forEach((col) => {
        filterRow[col.ColField] = dataRow[col.ColField] || '';
      });

      return filterRow;
    });

    headers = columns.map((x) => ({
      label: x.Caption,
      key: x.ColField,
    }));
  }

  const exportDataHandler = async () => {
    try {
      csvLink.current.link.click();
      toast.success(t('Info_Message_ExportSuccess'));
    } catch (error) {
      // console.log(error);
      toast.success(t('Error_Message_ExportSuccess'));
    }
  };

  return (
    <IF condition={canExport}>
      <Tooltip title={t('Tooltip_Export_To_CSV')}>
        <Button
          {...other}
          size="small"
          variant="text"
          startIcon={<FileDownloadIcon />}
          onClick={exportDataHandler}
        >
          {t('Btn_Export')}
        </Button>
      </Tooltip>
      {/* <Tooltip title={t('Tooltip_Export_To_CSV')}>
        <IconButton size="small" color="primary" onClick={exportDataHandler}>
          <FileDownloadIcon />
        </IconButton>
      </Tooltip> */}

      <CSVLink
        headers={headers}
        data={filterDataRows}
        filename={filename}
        style={{ visibility: 'hidden' }}
        ref={csvLink}
        target="_blank"
      />
    </IF>
  );
};

export default CSVExportButton;
