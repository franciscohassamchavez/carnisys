const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.BD_HOST,
  user: process.env.BD_USER,
  password: process.env.BD_PASSWORD,
  database: process.env.BD_NAME,
  waitForConnections: true,
  connectionLimit: 20,
  decimalNumbers: true,
});

async function query(sql, params) {
  try {
    const [rows] = await pool.query(sql, params);
    return rows;
  } catch (err) {
    console.error('[DB ERROR]', err.message);
    throw err;
  }
}

async function getConnection() {
  return pool.getConnection(); // presta una conexión del pool
}

module.exports = { query, getConnection };
