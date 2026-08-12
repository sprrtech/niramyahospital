import ftp from 'basic-ftp';
import fs from 'fs';
import path from 'path';

import pool from '../config/db.js';
import { format, parseISO } from 'date-fns';

const ftpConfig = {
    host: "ftp.niramyahospital.com",
    user: "u436236262.sandeep",
    password: "Admin1@niramya",
    secure: false, // set to true if using FTPS
};

function replaceFilename(originalPath, newFilename) {
    const lastDotIndex = originalPath.lastIndexOf('.');
    if (lastDotIndex === -1) return newFilename; // No extension found

    const extension = originalPath.slice(lastDotIndex);
    return newFilename + extension;
}

export const getReportSearch = async(req, res) => {
    const { Name, PatientID, AppointmentID = null, GeneratedDateFrom, GeneratedDateTo, currentPage = 1, pageSize = 20 } = req.body;
        const _fromDate = GeneratedDateFrom ? format(parseISO(GeneratedDateFrom), 'yyyy-MM-dd HH:mm:ss') : null;
        const _toDate = GeneratedDateTo ? format(parseISO(GeneratedDateTo), 'yyyy-MM-dd HH:mm:ss') : null;

    try {
        const [rows] = await pool.query('CALL SP_GetReportSearch(?, ?, ?, ?, ?, ?, ?)', [PatientID?.length > 0 ? PatientID : null, AppointmentID?.length > 0 ? AppointmentID : null, Name, _fromDate, _toDate, currentPage, pageSize]);
        res.json({
            Count: rows[0][0].RowCount ?? 0,
            Data: rows[1] ?? []
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
}

export const getReportsByAppointmentID = async(req, res) => {
    const { appointmentID } = req.params;
    try {
        const [rows] = await pool.query('SELECT * FROM report WHERE AppointmentID=?', [appointmentID]);
        res.json({
            Count: rows?.length,
            Data: rows
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
}

export const uploadDocument = async (req, res) => {
    const tempPath = req.file.path;
    let originalName = req.file.originalname;
    const targetPath = path.join("uploads", originalName);
    const {
        reportName, AppointmentID, PatientID
    } = req.body;
    if (reportName) {
        originalName = replaceFilename(originalName, reportName);
    }

    const aptID = AppointmentID == null ? 0 : AppointmentID;
    console.log('dsdsd', aptID, AppointmentID)

    const client = new ftp.Client();
    client.ftp.verbose = true;

    try {
        fs.renameSync(tempPath, targetPath);

        await client.access(ftpConfig);
        await client.uploadFrom(targetPath, originalName);

        await pool.query('INSERT INTO report (AppointmentID, PatientID, ReportFileName) VALUES(?, ?, ?)', [aptID, PatientID, originalName]);
        return res.json({
            IsSuccess: true,
            Message: 'Report uploaded successfully'
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({ IsSuccess: false, Message: 'Document upload failed' })
    } finally {
        client.close();
        fs.unlinkSync(targetPath); // Remove temp file
    }
};

export const downloadDocument = async (req, res) => {
    const filename = req.params.filename;
    const client = new ftp.Client();
    client.ftp.verbose = false;

    try {
        await client.access(ftpConfig);

        res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
        res.setHeader("Content-Type", "application/octet-stream");

        // Stream directly from FTP to response
        await client.downloadTo(res, filename);

        // Note: No need to manually pipe or use PassThrough
    } catch (err) {
        console.error("FTP Download Error:", err.message);
        if (!res.headersSent) {
            res.status(500).send("Failed to download file.");
        }
    } finally {
        client.close(); // Close only after the stream finishes
    }
};
