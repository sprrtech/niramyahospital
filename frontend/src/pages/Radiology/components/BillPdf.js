/* eslint-disable react/self-closing-comp */
import React, { useCallback, useEffect } from 'react';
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
              <Text style={styles.tableCell}>ID</Text>
            </View>
            <View style={styles.tableCol}>
              <Text style={styles.tableCell}>Name</Text>
            </View>
            <View style={styles.tableCol}>
              <Text style={styles.tableCell}>Email</Text>
            </View>
            <View style={styles.tableCol}>
              <Text style={styles.tableCell}>Phone</Text>
            </View>
          </View>
          {data.map((item) => (
            <View style={styles.tableRow} key={item.id}>
              <View style={styles.tableCol}>
                <Text style={styles.tableCell}>{item.id}</Text>
              </View>
              <View style={styles.tableCol}>
                <Text style={styles.tableCell}>{item.name}</Text>
              </View>
              <View style={styles.tableCol}>
                <Text style={styles.tableCell}>{item.email}</Text>
              </View>
              <View style={styles.tableCol}>
                <Text style={styles.tableCell}>{item.phone}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </Page>
  </Document>
);

const PDFGenerator = ({ data }) => {
  const populateTemplate = useCallback(() => {
    // Populate patient information
    document.getElementById('patient-name').textContent = data.PatientName;
    document.getElementById('patient-mobile').textContent = data.Mobile;
    // document.getElementById('patient-age').textContent = data.Age;
    // document.getElementById('patient-sex').textContent = data.Sex;
    // document.getElementById('patient-doc-type').textContent = data.IdentificationDocType;
    // document.getElementById('patient-doc-number').textContent = data.IdentificationDocNumber;
    // document.getElementById('patient-identifier').textContent = data.PatientIdentifier;
    // document.getElementById('patient-type').textContent = data.PatientType;
    // document.getElementById('sample-collected-on').textContent = data.SampleCollectedOn;

    // Populate test details
    const testDetailsBody = document.getElementById('test-details-body');
    data.TestDetails.forEach((test) => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${test.ListEntryName}</td>
        <td>${test.ListEntryDescription}</td>
        <td>${test.Cost}</td>
      `;
      testDetailsBody.appendChild(row);
    });

    // Add total price row
    const totalRow = document.createElement('tr');
    totalRow.innerHTML = `
      <td colSpan="2" style="text-align: right;">Total Price:</td>
      <td>${data.PaymentAmount}</td>
    `;
    testDetailsBody.appendChild(totalRow);
  }, [data.Mobile, data.PatientName, data.PaymentAmount, data.TestDetails]);

  useEffect(() => {
    // Load the external HTML file
    fetch('/TestBookingSlip.html')
      .then((response) => response.text())
      .then((html) => {
        document.getElementById('pdf-template-container').innerHTML = html;
        populateTemplate();
      });
  }, [populateTemplate]);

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
      <div id="pdf-template-container"></div>
    </div>
  );
};

export default PDFGenerator;
