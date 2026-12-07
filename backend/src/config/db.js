// import mysql from 'mysql2/promise';
// import dotenv from 'dotenv';

// dotenv.config(); // Load environment variables from .env

// const pool = mysql.createPool({
//   host: process.env.DB_HOST,
//   user: process.env.DB_USER,
//   password: process.env.DB_PASSWORD,
//   database: process.env.DB_NAME,
//   waitForConnections: true,
//   connectionLimit: 10,
//   queueLimit: 0,
// });

// export const connection = mysql.createConnection({
//   host: process.env.DB_HOST,
//   user: process.env.DB_USER,
//   password: process.env.DB_PASSWORD,
//   database: process.env.DB_NAME,
// });

// console.log('DB HOST', process.env.DB_HOST);

// export default pool;

// // connection.execute(
// //   'CALL CreateUserFromJSON(?)',
// //   [jsonString],
// //   (err, results) => {
// //     if (err) {
// //       console.error('Error executing procedure:', err);
// //     } else {
// //       console.log('Procedure executed successfully:', results);
// //     }
// //   }
// // );

// // // Close the connection
// // connection.end();
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const dbConfig = {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
  connectTimeout: 20000,
};

const pool = mysql.createPool(dbConfig);

// Verify connectivity at startup without crashing the process on failure.
pool
  .getConnection()
  .then((conn) => {
    console.log('MySQL connected');
    conn.release();
  })
  .catch((err) => {
    console.error('MySQL connection failed:', err.code, err.message);
  });

console.log('DB HOST:', process.env.DB_HOST);
console.log('DB PORT:', process.env.DB_PORT);
console.log('DB NAME:', process.env.DB_NAME);
console.log('DB USER:', process.env.DB_USER);

export default pool;