import React from 'react';
import { Document, Page, Text, View, StyleSheet, pdf } from '@react-pdf/renderer';
import { saveAs } from 'file-saver';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Button } from '@mui/material';

// Create styles
const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#E4E4E4',
    padding: 10,
  },
  section: {
    margin: 10,
    padding: 10,
    flexGrow: 1,
  },
  table: {
    display: 'table',
    width: 'auto',
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: '#bfbfbf',
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  tableRow: {
    margin: 'auto',
    flexDirection: 'row',
  },
  tableCol: {
    width: '25%',
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: '#bfbfbf',
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  tableCell: {
    margin: 'auto',
    marginTop: 5,
    fontSize: 10,
  },
});

// Create Document Component
const MyDocument = ({ data }) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={styles.section}>
        <Text>Tabular Data</Text>
        <View style={styles.table}>
          <View style={styles.tableRow}>
            <View style={styles.tableCol}>
              <Text style={styles.tableCell}>Test Name</Text>
            </View>
            <View style={styles.tableCol}>
              <Text style={styles.tableCell}>Cost</Text>
            </View>
          </View>
          {data?.TestDetails && JSON.parse(data?.TestDetails)?.map((item) => (
            <View style={styles.tableRow} key={item.ListEntryID}>
              <View style={styles.tableCol}>
                <Text style={styles.tableCell}>{item.ListEntryName}</Text>
              </View>
              <View style={styles.tableCol}>
                <Text style={styles.tableCell}>{item.Cost}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </Page>
  </Document>
);

const PDFGenerator = ({ data }) => {
  console.log('dsdsds', data);
  const generatePDF = async () => {
    const blob = await pdf(<MyDocument data={data} />).toBlob();
    saveAs(blob, 'table.pdf');
  };

  const printPDF = () => {
    const input = document.getElementById('table-to-print');
    html2canvas(input).then((canvas) => {
      const imgData = canvas.toDataURL('image/png');
      // eslint-disable-next-line new-cap
      const _pdf = new jsPDF();
      _pdf.addImage(imgData, 'PNG', 0, 0);
      _pdf.autoPrint();
      _pdf.output('dataurlnewwindow'); // This will open the print dialog on the same page
    });
  };

  return (
    <div>
      <Button onClick={generatePDF}>Generate PDF</Button>
      <Button onClick={printPDF}>Print PDF</Button>
      <div id="table-to-print">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>PatientName: {data.PatientName}</div>
          <div>Age/Sex: {data.Age}/{data.Sex}</div>
          {/* <div></div> */}
        </div>
        <table>
          <thead>
            <tr>
              <th>Test Name</th>
              <th>Cost</th>
            </tr>
          </thead>
          <tbody>
            {data?.TestDetails && JSON.parse(data?.TestDetails)?.map((item) => (
              <tr key={item.ListEntryID}>
                <td>{item.ListEntryName}</td>
                <td>{item.Cost}</td>
              </tr>
            ))}
            <tr><td><b>Total</b></td><td>{data?.PaymentAmount}</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PDFGenerator;
