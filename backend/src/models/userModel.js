// models/userModel.js
import bcrypt from 'bcryptjs';
import pool from '../config/db.js';

// Helper function to hash a password
export const hashPassword = async (password) => {
  console.log('sdsdsd', password);
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
};

// Helper function to create a new user
export const createUserInDb = async (username, email, hashedPassword, 
  mobile, firstName, lastName) => {
  const [result] = await pool.query(
    'INSERT INTO users (FirstName, LastName, Username, Email, Password, Mobile) VALUES (?, ?, ?, ?, ?, ?)',
    [firstName, lastName, username, email, hashedPassword, mobile]
  );
  return result.insertId;
};
