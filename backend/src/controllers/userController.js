// controllers/userController.js
import { hashPassword, createUserInDb } from '../models/userModel.js';
import pool from '../config/db.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

export const getUsers = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM users');
        res.json({
            Count: rows?.length,
            Data: rows
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

export const getPassword = async (req, res) => {
    const { username } = req.params;

        try {
        // Retrieve the user by email
        const [rows] = await pool.query('CALL SP_AuthenticateUser(?)', [username]);
        console.log('users', rows);

        if (rows.length === 0) {
            return res.status(400).json({ error: 'User not found' });
        }

        const user = rows[0][0];
       res.status(200).json({ message: 'Login successful', pwd: user.Password });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
}

export const authenticateUser = async (req, res) => {
    const { Username, Password } = req.body;

    try {
        // Retrieve the user by email
        const [rows] = await pool.query('CALL SP_AuthenticateUser(?)', [Username]);
        console.log('users', rows);

        if (rows.length === 0) {
            return res.status(400).json({ error: 'User not found' });
        }

        const user = rows[0][0];

        // Compare the provided password with the stored hashed password
        const passwordMatch = await bcrypt.compare(Password, user.Password);

        if (!passwordMatch) {
            return res.status(400).json({ error: 'Invalid password' });
        }

        // If the password matches, create a JWT token
        const payload = {
            UserID: user.UserID,    // Payload can include user info (like userId, email, etc.)
            Username: user.Username,
            Email: user.Email,
            FirstName: user.FirstName,
            LastName: user.LastName,
            RoleID: user.RoleID,
        };

        // Generate the token (expire in 1 hour)
        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });

        // Respond with the token
        res.status(200).json({ message: 'Login successful', token });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};

// Create a new user

export const createUser = async (req, res) => {
    const { FirstName, LastName, Username, Email, Password, Mobile } = req.body;

    try {
        // Check if the user already exists
        const [existingUser] = await pool.query('SELECT * FROM users WHERE Mobile = ? OR Email = ?', [Mobile, Email]);
        if (existingUser.length > 0) {
            return res.status(400).json({ error: 'User with this email/phone already exists' });
        }

        // Hash the password before saving to the database
        const hashedPassword = await hashPassword(Password);
        console.log('hashed password', hashedPassword);

        // Insert the user into the database
        const userId = await createUserInDb(Username, Email, hashedPassword, Mobile, FirstName, LastName);

        // Respond with the created user (excluding the password)
        const newUser = { UserID: userId, Username, Email, FirstName, LastName };
        res.status(201).json(newUser);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: new Error(err).message ?? 'Database query failed' });
    }
};
