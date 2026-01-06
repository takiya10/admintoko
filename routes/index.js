/**
 * ROUTES - ROUTING UTAMA
 * Mendefinisikan semua URL dan controller yang menanganinya
 */

const express = require('express');
const router = express.Router();

// Import controllers
const dashboardController = require('../controllers/dashboardController');
const produkController = require('../controllers/produkController');
const pembelianController = require('../controllers/pembelianController');
const stockController = require('../controllers/stockController');

// =============================================
// DASHBOARD ROUTES
// =============================================
router.get('/', dashboardController.index);
router.get('/dashboard', dashboardController.index);

// =============================================
// PRODUK ROUTES
// =============================================
router.get('/produk', produkController.index);
router.get('/produk/create', produkController.create);
router.post('/produk/store', produkController.store);
router.get('/produk/:id/edit', produkController.edit);
router.post('/produk/:id/update', produkController.update);
router.post('/produk/:id/delete', produkController.delete);
router.get('/produk/:id', produkController.detail);

// =============================================
// STOCK ROUTES
// =============================================
router.get('/stock', stockController.index);
router.post('/stock/update', stockController.update);
router.post('/stock/adjust', stockController.adjust);

// =============================================
// PEMBELIAN ROUTES
// =============================================
router.get('/pembelian', pembelianController.index);
router.get('/pembelian/create', pembelianController.create);
router.post('/pembelian/store', pembelianController.store);
router.get('/pembelian/:id', pembelianController.detail);
router.post('/pembelian/:id/complete', pembelianController.complete);
router.post('/pembelian/:id/cancel', pembelianController.cancel);

module.exports = router;
