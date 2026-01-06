/**
 * DASHBOARD CONTROLLER
 * Mengatur halaman dashboard dan summary data
 */

const db = require('../config/database');

// Menampilkan halaman dashboard
exports.index = async (req, res) => {
    try {
        // Query untuk mendapatkan summary data
        const [summary] = await db.query('SELECT * FROM v_dashboard_summary');
        
        // Query untuk produk dengan stock rendah
        const [lowStock] = await db.query(`
            SELECT * FROM v_produk_stock 
            WHERE status_stock = 'LOW' 
            ORDER BY jumlah_stock ASC 
            LIMIT 5
        `);
        
        // Query untuk pembelian terbaru
        const [recentPurchases] = await db.query(`
            SELECT p.*, pr.nama_produk 
            FROM pembelian p
            JOIN produk pr ON p.id_produk = pr.id_produk
            ORDER BY p.created_at DESC 
            LIMIT 10
        `);
        
        res.render('pages/dashboard', {
            title: 'Dashboard',
            summary: summary[0],
            lowStock,
            recentPurchases
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).send('Error loading dashboard');
    }
};
