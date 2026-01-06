/**
 * KONFIGURASI DATABASE
 * File ini mengatur koneksi ke MySQL database
 */

const mysql = require('mysql2');
require('dotenv').config();

// Membuat connection pool untuk performa lebih baik
// Pool akan mengatur multiple connections secara otomatis
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'admintoko',
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Menggunakan promise wrapper untuk async/await
const promisePool = pool.promise();

// Test koneksi database
pool.getConnection((err, connection) => {
    if (err) {
        console.error('❌ Error koneksi database:', err.message);
        return;
    }
    console.log('✅ Database terhubung!');
    connection.release();
});

module.exports = promisePool;
