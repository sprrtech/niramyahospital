
import pool from '../config/db.js';

export const getAllList = async (req, res) => {
    const testType = req.params.testType;
    console.log('dsds', testType, req.params);
    try {
        const [rows] = await pool.query('SELECT * FROM list WHERE ListType = ?', [testType]);
        res.json({
            Count: rows?.length,
            Data: rows
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const insertListItem = async (req, res) => {
    const { ListName, ListDescription, Active, ListType } = req.body;
    try {
        const resp = await pool.query('INSERT INTO list(ListName, ListDescription, Active, ListType) VALUES(?, ? , ?, ?)', [ListName, ListDescription, Active, ListType]);
        if (resp) {
            res.json({
                IsSuccess: true,
                Message: ''
            });
        }
        return;
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const getListEntryByListID = async (req, res) => {
    const { listID } = req.params
    try {
        const [rows] = await pool.query(`SELECT le.*, l.ListName FROM list_entry le 
            LEFT JOIN list l ON l.ListID = le.ListID 
            WHERE le.ListID= ?`, [listID]);
        res.json({
            Count: rows?.length,
            Data: rows
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const insertListEntryItem = async (req, res) => {
    const { ListID, ListEntryName, ListEntryDescription, Active, Cost } = req.body;
    try {
        const resp = await pool.query('INSERT INTO list_entry(ListID, ListEntryName, ListEntryDescription, Active, Cost) VALUES(?, ? , ?, ?, ?)', [ListID, ListEntryName, ListEntryDescription, Active, Cost]);
        if (resp) {
            res.json({
                IsSuccess: true,
                Message: ''
            });
        }
        return;
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};
