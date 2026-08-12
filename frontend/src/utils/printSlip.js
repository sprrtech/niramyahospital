import html2pdf from 'html2pdf.js';
import { format } from 'date-fns';
import { numberToWords } from '.';

const pdfOptions = {
  margin: [0, 10, 10, 10],
  html2canvas: { scale: 2 },
  jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
};

const openPdf = (blob) => {
  const url = URL.createObjectURL(blob);
  const win = window.open(url, '_blank');
  // eslint-disable-next-line func-names
  win.onload = function () { win.print(); };
};

/**
 * Generates and prints a slip from an HTML template.
 * @param {string} templatePath - Path to the HTML template under /templates/
 * @param {object} data - Row data from the booked tests table
 * @param {string} filename - Output PDF filename
 */
export const printBookingSlip = async (templatePath, data, filename) => {
  try {
    const response = await fetch(templatePath);
    let text = await response.text();

    const sampleCollectedOn = data.SampleCollectedOn
      ? format(new Date(data.SampleCollectedOn), 'dd-MM-yyyy HH:mm:ss')
      : format(new Date(), 'dd-MM-yyyy HH:mm:ss');

    let tests = [];
    if (data.TestDetails) {
      try {
        const parsed = JSON.parse(data.TestDetails);
        tests = Array.isArray(parsed) ? parsed : [];
      } catch (_) {
        tests = [];
      }
    }

    const totalAmount = data.PaymentAmount ?? tests.reduce((acc, t) => acc + (t?.Cost ?? 0), 0);
    const testRows = tests
      .map((t, i) => `<tr><td>${i + 1}</td><td>${t.ListEntryName}</td><td style="text-align:right;">&#8377; ${t.Cost ?? 0}</td></tr>`)
      .join('');

    text = text
      .replace('{{patientName}}', data.PatientName ?? '')
      .replace('{{patientAge}}', data.Age ?? '')
      .replace('{{patientSex}}', data.Sex ?? data.Gender ?? '')
      .replace('{{patientMobile}}', data.Mobile ?? '')
      .replace('{{bookingID}}', data.PatientIdentifier ?? '')
      .replace('{{bookedOn}}', sampleCollectedOn) // radiology template
      .replace('{{sampleCollectedOn}}', sampleCollectedOn) // pathology template
      .replace('{{patientType}}', data.PatientType ?? '')
      .replace('{{referredBy}}', data.ReferredBy ?? data.DoctorName ?? 'NA')
      .replace('{{testRows}}', testRows)
      .replace('{{totalAmount}}', totalAmount)
      .replace('{{totalAmountWords}}', numberToWords(totalAmount ?? 0));

    html2pdf()
      .set({ ...pdfOptions, filename })
      .from(text)
      .output('blob')
      .then((blob) => openPdf(blob, filename))
      .catch((err) => console.error('Error generating slip:', err));
  } catch (err) {
    console.error('Error printing slip:', err);
  }
};
