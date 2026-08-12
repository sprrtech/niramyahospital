// app.js
import express from 'express';
import dotenv from 'dotenv';
import bodyParser from 'body-parser';
import morgan from 'morgan';
import cors from 'cors';
import winston from 'winston';
import path from 'path';


import userRoutes from './routes/userRoute.js';
import patientRoutes from './routes/patientRoute.js';
import masterDataRoute from './routes/masterDataRoute.js';
import appointmentRoute from './routes/appointmentRoute.js';
import departmentRoute from './routes/departmentRoute.js';
import doctorRoute from './routes/doctorRoute.js';
import paymentRoute from './routes/paymentRoute.js';
import listRoute from './routes/listRoute.js';
import reportRoute from './routes/reportRoute.js';
import staffRoute from './routes/staffRoute.js';
import fileRoute from './routes/fileRoute.js';
import labOnlyPatientRoute from './routes/labOnlyPatientRoute.js';
import exportRoute from './routes/exportRoute.js';
import attendanceRoute from './routes/attendanceRoute.js';
import queueRoute from './routes/queueRoute.js';
import bloodBankRoute from './routes/bloodBankRoute.js';

import 'winston-daily-rotate-file';
import { swaggerUi, swaggerSpec } from './config/swagger.js';

// Create a logger instance
const logRotateTransport = new winston.transports.DailyRotateFile({
    filename: 'logs/%DATE%-combined.log',
    datePattern: 'YYYY-MM-DD',
    zippedArchive: true,
    maxSize: '20m',
    maxFiles: '14d', // Keep logs for 14 days
});

const logger = winston.createLogger({
    level: 'info',
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
    ),
    transports: [
        new winston.transports.Console({ format: winston.format.simple() }),
        logRotateTransport,
    ],
});

dotenv.config({
    path: `.env.${process.env.NODE_ENV || 'development'}`,
    override: true
});

const app = express();
const port = process.env.PORT || 3001;

// Custom stream to integrate morgan with winston
const stream = {
    write: (message) => {
        logger.info(message.trim()); // Trim to remove newline from morgan logs
    },
};
app.use(express.static(path.resolve('src', 'public')));

// Middleware to log HTTP requests with morgan and winston
app.use(morgan('combined', { stream }));
app.use(cors()); //

// Middleware to parse incoming requests as JSON
app.use(bodyParser.json());

// Serve Swagger UI at /api-docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Use routes
app.use('/api', userRoutes);
app.use('/api', patientRoutes);
app.use('/api', masterDataRoute);
app.use('/api', appointmentRoute);
app.use('/api', departmentRoute);
app.use('/api', doctorRoute);
app.use('/api', paymentRoute);
app.use('/api', listRoute);
app.use('/api', reportRoute);
app.use('/api', staffRoute);
app.use('/api', fileRoute);
app.use('/api', labOnlyPatientRoute);
app.use('/api', exportRoute);
app.use('/api', attendanceRoute);
app.use('/api', queueRoute);
app.use('/api', bloodBankRoute);

app.set('view engine', 'ejs');

// Basic route for testing
app.get('/', (req, res) => {
    res.send('Welcome to the Express API with MySQL!');
});

// Start the server
app.listen(port, () => {
    logger.info(`Server running on port ${port}`);
});
