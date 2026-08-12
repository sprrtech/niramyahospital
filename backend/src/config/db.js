import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config(); // Load environment variables from .env

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export const connection = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

console.log('DB HOST', process.env.DB_HOST);

export default pool;

// connection.execute(
//   'CALL CreateUserFromJSON(?)',
//   [jsonString],
//   (err, results) => {
//     if (err) {
//       console.error('Error executing procedure:', err);
//     } else {
//       console.log('Procedure executed successfully:', results);
//     }
//   }
// );

// // Close the connection
// connection.end();
