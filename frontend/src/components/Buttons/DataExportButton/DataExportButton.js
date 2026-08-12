import { useTranslation } from 'react-i18next';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import IF from '../../ui/IF';
import usePermissionCheck from '../../../hooks/usePermissionCheck';
import { utils, writeFileXLSX, writeFile } from 'xlsx';
import { useCallback } from 'react';
import ExcelIcon from '../../../asset/icons/ExcelIcon';
import CSVIcon from '../../../asset/icons/CSVIcon';
import SplitButton from '../SplitButton';

const exportOptions = [{
  value: 'xlsx',
  content: <><ExcelIcon fontSize="small" sx={{ mr: 1.5 }} /> Excel (.xlsx)</>
},
{
  value: 'csv',
  content: <><CSVIcon fontSize="small" sx={{ mr: 1.5 }} /> CSV (.csv)</>
}];

const DataExportButton = ({
  dataRows,
  columns,
  fileName = 'Exported_Data',
  permissionCode,
  columnCustomMappings
}) => {
  const { t } = useTranslation();
  // const uniqueId = useId();
  const { canExport } = usePermissionCheck(permissionCode);

  const handleExportData = useCallback((option) => {
    const isExcel = !option || option === 'xlsx';

    const mappedColumns = columns.map((x) => {
      if (columnCustomMappings && columnCustomMappings[x.ColField]) {
        return x.Visible && columnCustomMappings[x.ColField];
      }
      return x.Visible && x.ColField;
    });

    const updatedDataRows = dataRows.map((data) => Object.keys(data)
      .filter((key) => mappedColumns.includes(key))
      .reduce((obj, key) => {
        obj[key] = data[key];
        return obj;
      }, {}));

    const orderedRows = updatedDataRows.map((x) => mappedColumns.reduce((obj, key) => {
      obj[key] = x[key];
      return obj;
    }, {}));

    const ws = utils.json_to_sheet(orderedRows);
    const wb = utils.book_new();
    utils.book_append_sheet(wb, ws, 'Data');
    if (isExcel) {
      writeFileXLSX(wb, `${fileName}.xlsx`);
    } else {
      writeFile(wb, `${fileName}.csv`);
    }
  }, [columnCustomMappings, columns, dataRows, fileName]);

  return (
    <IF condition={canExport}>
      <SplitButton
        label={t('Btn_Export')}
        onClick={handleExportData}
        options={exportOptions}
        onSelect={handleExportData}
        startIcon={<FileDownloadIcon />}
      />
    </IF>
  );
};

export default DataExportButton;
