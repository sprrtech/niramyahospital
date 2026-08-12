import React, { useCallback, useEffect, useState } from 'react';
import { downloadDocument, getReportsByAppointmentID } from '../../../services/api/DocumentApi';
import SearchTable from '../CommonTable/SearchTable';
import { Box, CircularProgress, Link, Paper, TableContainer } from '@mui/material';
import { isEmpty } from 'lodash';

const visibleGridColumns = [
  { ColField: 'PatientID', Caption: 'PatientID', ColName: 'PatientID', },
  { ColField: 'PatientName', Caption: 'Patient Name', ColName: 'Patient Name', },
  { ColField: 'AppointmentID', Caption: 'AppointmentID', ColName: 'AppointmentID', },
  { ColField: 'ReportFileName', Caption: 'Report File Name', ColName: 'Report File Name', },
  { ColField: 'ReportGeneratedOn', Caption: 'Report Date', ColName: 'Report Date', DataType: 'date' },
];

const ReportTable = ({ appointmentID, records }) => {
  const [reportList, setReportList] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [downloading, setDownloading] = useState(new Set());

  useEffect(() => {
    if (!isEmpty(records)) {
      setReportList(records);
    } else {
      setReportList([]);
    }
  }, [records]);

  const fetchReportsByAppointmentID = useCallback(async () => {
    if (!appointmentID || !isEmpty(records)) {
      return;
    }
    try {
      setIsSearching(true);
      const response = await getReportsByAppointmentID(appointmentID);
      setReportList(response.Data);
      setIsSearching(false);
    } catch (err) {
      setIsSearching(false);
      console.log('Error', err);
    }
  }, [appointmentID, records]);

  useEffect(() => {
    fetchReportsByAppointmentID();
  }, [fetchReportsByAppointmentID]);

  const downloadSelectedReport = async (fileName, reportID) => {
    try {
      setDownloading((prep) => new Set([...prep, reportID]));
      await downloadDocument(fileName);
      setDownloading((prep) => new Set([...prep].filter((x) => x !== reportID)));
    } catch (err) {
      setDownloading((prep) => new Set([...prep].filter((x) => x !== reportID)));
      console.log('Error', err);
    }
  };

  const columnMappingFormatter = {
    ReportFileName: ({ row }) => (
      <Box sx={{ position: 'relative', display: 'flex' }}>
        {downloading.has(row?.ReportID) && (
        <CircularProgress
          size={20}
          sx={{
            position: 'absolute',
            top: 5,
            left: 5,
            zIndex: 1,
          }}
        />
        )}
        <Link onClick={() => downloadSelectedReport(row.ReportFileName, row?.ReportID)} sx={{ cursor: 'pointer' }}>{row?.ReportFileName}</Link>
      </Box>)
  };

  return (
    <Paper>
      <TableContainer>
        <SearchTable
          visibleColumns={visibleGridColumns}
          dataItems={reportList || []}
          isLoading={isSearching ?? false}
          columnMappingFormatter={columnMappingFormatter}
        />
      </TableContainer>
    </Paper>
  );
};

export default ReportTable;
