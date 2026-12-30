const mysql = require('mysql2');

const db = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: process.env.DB_PASSWORD,
    database: 'student_db',
    port: 3306,
    waitForConnections: true,
    connectionLimit: 10,
    allowPublicKeyRetrieval: true
});

db.getConnection((err, connection) => {
    if (err) {
        console.log('Database connection failed:', err.message);
    } else {
        console.log('MySQL Connected Successfully!');
        connection.release();
    }
});

module.exports = db;