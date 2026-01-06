/**
 * STOCK CONTROLLER
 * Mengatur update stock manual
 */

const db = require('../config/database');

// Menampilkan halaman kelola stock
exports.index = async (req, res) => {
    try {
        const [produk] = await db.query('SELECT * FROM v_produk_stock ORDER BY status_stock DESC, nama_produk');
        
        res.render('pages/stock', {
            title: 'Kelola Stock',
            produk
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).send('Error loading stock');
    }
};

// Update stock manual
exports.update = async (req, res) => {
    try {
        const { id_produk, jumlah_stock, stock_minimum } = req.body;
        
        // Validasi
        if (!id_produk || jumlah_stock === undefined) {
            throw new Error('Data tidak lengkap');
        }
        
        // Update stock
        await db.query(`
            UPDATE stock_produk 
            SET jumlah_stock = ?, stock_minimum = ?
            WHERE id_produk = ?
        `, [jumlah_stock, stock_minimum || 5, id_produk]);
        
        res.redirect('/stock?success=Stock berhasil diupdate');
        
    } catch (error) {
        console.error('Error:', error);
        res.redirect('/stock?error=' + encodeURIComponent(error.message));
    }
};

// Adjust stock (tambah/kurang)
exports.adjust = async (req, res) => {
    try {
        const { id_produk, adjustment, keterangan } = req.body;
        
        // Validasi
        if (!id_produk || !adjustment) {
            throw new Error('Data tidak lengkap');
        }
        
        // Update stock dengan adjustment
        await db.query(`
            UPDATE stock_produk 
            SET jumlah_stock = jumlah_stock + ?
            WHERE id_produk = ?
        `, [parseInt(adjustment), id_produk]);
        
        // Log adjustment (optional - bisa tambahkan tabel log nanti)
        console.log(`Stock adjusted for product ${id_produk}: ${adjustment} (${keterangan})`);
        
        res.redirect('/stock?success=Stock berhasil disesuaikan');
        
    } catch (error) {
        console.error('Error:', error);
        res.redirect('/stock?error=' + encodeURIComponent(error.message));
    }
};
