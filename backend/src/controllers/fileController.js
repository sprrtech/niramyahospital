import ftp from 'basic-ftp';
import fs from 'fs';
import path from 'path';

import pool from '../config/db.js';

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

export const uploadPhoto = async (req, res) => {
    const tempPath = req.file.path;
    let originalName = req.file.originalname;
    const targetPath = path.join("uploads", originalName);
    const {
        StaffID, FileName
    } = req.body;
    if (FileName) {
        originalName = replaceFilename(originalName, FileName);
    }

    const client = new ftp.Client();
    client.ftp.verbose = true;

    try {
        fs.renameSync(tempPath, targetPath);

        await client.access(ftpConfig);
        await client.uploadFrom(targetPath, originalName);

        const [rows] = await pool.query('SELECT Source, SourceID, Target, TargetID, TargetValue FROM link_table WHERE Source = ? AND SourceID = ? AND Target = ?', ['Staff', StaffID, 'Photo']);
        if (rows) {
            await pool.query('UPDATE link_table SET TargetValue = ? WHERE Source = ? AND SourceID = ?;', [originalName, 'Staff', StaffID]);
        } else {
            await pool.query('INSERT INTO link_table (Source, SourceID, Target, TargetValue) VALUES(?, ?, ?, ?)', ['Staff', StaffID, 'Photo', originalName]);
        }
        return res.json({
            IsSuccess: true,
            Message: 'Photo uploaded successfully'
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({ IsSuccess: false, Message: 'Photo upload failed' })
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
