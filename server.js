/**
 * SERVER.JS - ENTRY POINT APLIKASI
 * File utama untuk menjalankan Express.js server
 */

const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// =============================================
// MIDDLEWARE SETUP
// =============================================

// Body parser - untuk membaca data dari form
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Static files - untuk CSS, JS, images
app.use(express.static(path.join(__dirname, 'public')));

// View engine setup - menggunakan EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// =============================================
// ROUTES
// =============================================
const routes = require('./routes');
app.use('/', routes);

// =============================================
// ERROR HANDLING
// =============================================

// 404 Handler
app.use((req, res) => {
    res.status(404).render('pages/404', {
        title: '404 - Halaman Tidak Ditemukan'
    });
});

// Error Handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).render('pages/error', {
        title: 'Error',
        error: err.message
    });
});

// =============================================
// START SERVER
// =============================================
app.listen(PORT, () => {
    console.log('='.repeat(50));
    console.log('🚀 Admin Toko Server Running!');
    console.log('='.repeat(50));
    console.log(`📍 URL: http://localhost:${PORT}`);
    console.log(`⏰ Started at: ${new Date().toLocaleString('id-ID')}`);
    console.log('='.repeat(50));
});
