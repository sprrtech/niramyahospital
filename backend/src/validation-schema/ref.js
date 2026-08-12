import express from 'express';
import * as Yup from 'Yup';
import pool from '../config/db';
const app = express();

// Middleware to parse JSON body
app.use(express.json());

// Define a validation schema using Yup
const patientSchema = Yup.object({
  fullName: Yup.string().required('Full name is required'),
  dateOfBirth: Yup.date().nullable(),
  gender: Yup.string().required('Gender is required'),
  nationality: Yup.object({
    id: Yup.string().required('Nationality ID is required'),
    text: Yup.string().required('Nationality Text is required')
  }).required(),
  email: Yup.string().email('Invalid email address').required('Email is required'),
  occupation: Yup.string(),
  altContactNumber: Yup.string(),
  maritalStatus: Yup.string(),
  currentAddress: Yup.string(),
  permanentAddress: Yup.string(),
  nationalID: Yup.string(),
  referrelSource: Yup.string().nullable(),
  paymentMethod: Yup.object({
    id: Yup.string().required('Payment method ID is required'),
    text: Yup.string().required('Payment method Text is required')
  }).required(),
  emergencyContactName: Yup.string(),
  emergencyContactNumber: Yup.string(),
  emergencyContactRelation: Yup.string(),
  bloodGroup: Yup.string(),
  knownAllergies: Yup.string(),
  chronicDiseases: Yup.string(),
  currentMedications: Yup.string(),
  pastSurgeries: Yup.string(),
  familyMedicalHistory: Yup.string(),
  previousHospitalizationDate: Yup.date().nullable(),
  previousHospitalizationDetails: Yup.string(),
  reasonForVisit: Yup.string(),
  department: Yup.string(),
  preferredDoctor: Yup.string(),
  appointmentDateTime: Yup.date().nullable(),
  remarks: Yup.string()
});

// Middleware to validate the body using Yup
const validateRequestBody = (schema) => async (req, res, next) => {
  try {
    // Validate the request body with the schema
    await schema.validate(req.body, { abortEarly: false });
    next(); // If validation passes, move to the next middleware
  } catch (err) {
    // If validation fails, return the validation errors
    res.status(400).json({
      errors: err.inner.map((e) => ({
        path: e.path,
        message: e.message,
      })),
    });
  }
};

// POST route to insert patient data into MySQL
app.post('/patient', validateRequestBody(patientSchema), async (req, res) => {
  // const {
  //   Mobile,
  //   FullName,
  //   DateOfBirth,
  //   Gender,
  //   Nationality,
  //   Email,
  //   Occupation,
  //   AltContactNumber,
  //   MaritalStatus,
  //   CurrentAddress,
  //   PermanentAddress,
  //   NationalID,
  //   ReferrelSource,
  //   PaymentMethod,
  //   EmergencyContactName,
  //   EmergencyContactNumber,
  //   EmergencyContactRelation,
  //   BloodGroup,
  //   KnownAllergies,
  //   ChronicDiseases,
  //   CurrentMedications,
  //   PastSurgeries,
  //   FamilyMedicalHistory,
  //   PreviousHospitalizationDate,
  //   PreviousHospitalizationDetails,
  //   ReasonForVisit,
  //   Department,
  //   PreferredDoctor,
  //   AppointmentDateTime,
  //   Remarks
  // } = req.body;

  try {
    // Insert patient data into the MySQL database
    const [message, newID] = await pool.query(
      'CALL SP_RegisterPatient(?, @new_patient_id)',
      [JSON.stringify(req.body)]
    );
    console.log(message, newID);
    // Send a success response with the inserted patient ID
    res.status(201).json({ message: 'Patient data added successfully', patientId: 'result.insertId' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Database error', error: error.message });
  }
});

// Start the server
const port = 3000;
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
