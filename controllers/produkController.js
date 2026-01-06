/**
 * PRODUK CONTROLLER
 * Mengatur operasi CRUD untuk produk
 */

const db = require('../config/database');

// Menampilkan semua produk dengan stock
exports.index = async (req, res) => {
    try {
        const [produk] = await db.query('SELECT * FROM v_produk_stock ORDER BY nama_produk');
        
        res.render('pages/produk', {
            title: 'Kelola Produk',
            produk
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).send('Error loading produk');
    }
};

// Menampilkan form tambah produk
exports.create = async (req, res) => {
    try {
        res.render('pages/produk-form', {
            title: 'Tambah Produk Baru',
            action: 'create',
            produk: {}
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).send('Error loading form');
    }
};

// Simpan produk baru
exports.store = async (req, res) => {
    const connection = await db.getConnection();
    
    try {
        await connection.beginTransaction();
        
        const { nama_produk, kategori, harga_beli, harga_jual, deskripsi, stock_awal, stock_minimum } = req.body;
        
        // Validasi
        if (!nama_produk || !kategori || !harga_beli || !harga_jual) {
            throw new Error('Data produk tidak lengkap');
        }
        
        // Insert produk
        const [result] = await connection.query(`
            INSERT INTO produk (nama_produk, kategori, harga_beli, harga_jual, deskripsi)
            VALUES (?, ?, ?, ?, ?)
        `, [nama_produk, kategori, harga_beli, harga_jual, deskripsi || null]);
        
        const id_produk = result.insertId;
        
        // Insert stock
        await connection.query(`
            INSERT INTO stock_produk (id_produk, jumlah_stock, stock_minimum)
            VALUES (?, ?, ?)
        `, [id_produk, stock_awal || 0, stock_minimum || 5]);
        
        await connection.commit();
        
        res.redirect('/produk?success=Produk berhasil ditambahkan');
        
    } catch (error) {
        await connection.rollback();
        console.error('Error:', error);
        res.redirect('/produk/create?error=' + encodeURIComponent(error.message));
    } finally {
        connection.release();
    }
};

// Menampilkan form edit produk
exports.edit = async (req, res) => {
    try {
        const { id } = req.params;
        
        const [produk] = await db.query(`
            SELECT p.*, s.jumlah_stock, s.stock_minimum
            FROM produk p
            LEFT JOIN stock_produk s ON p.id_produk = s.id_produk
            WHERE p.id_produk = ?
        `, [id]);
        
        if (produk.length === 0) {
            return res.status(404).send('Produk tidak ditemukan');
        }
        
        res.render('pages/produk-form', {
            title: 'Edit Produk',
            action: 'edit',
            produk: produk[0]
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).send('Error loading form');
    }
};

// Update produk
exports.update = async (req, res) => {
    const connection = await db.getConnection();
    
    try {
        await connection.beginTransaction();
        
        const { id } = req.params;
        const { nama_produk, kategori, harga_beli, harga_jual, deskripsi } = req.body;
        
        // Update produk
        await connection.query(`
            UPDATE produk 
            SET nama_produk = ?, kategori = ?, harga_beli = ?, harga_jual = ?, deskripsi = ?
            WHERE id_produk = ?
        `, [nama_produk, kategori, harga_beli, harga_jual, deskripsi, id]);
        
        await connection.commit();
        
        res.redirect('/produk?success=Produk berhasil diupdate');
        
    } catch (error) {
        await connection.rollback();
        console.error('Error:', error);
        res.redirect('/produk/' + req.params.id + '/edit?error=' + encodeURIComponent(error.message));
    } finally {
        connection.release();
    }
};

// Hapus produk
exports.delete = async (req, res) => {
    try {
        const { id } = req.params;
        
        await db.query('DELETE FROM produk WHERE id_produk = ?', [id]);
        
        res.redirect('/produk?success=Produk berhasil dihapus');
    } catch (error) {
        console.error('Error:', error);
        res.redirect('/produk?error=' + encodeURIComponent(error.message));
    }
};

// Menampilkan detail produk
exports.detail = async (req, res) => {
    try {
        const { id } = req.params;
        
        const [produk] = await db.query(`
            SELECT * FROM v_produk_stock WHERE id_produk = ?
        `, [id]);
        
        if (produk.length === 0) {
            return res.status(404).send('Produk tidak ditemukan');
        }
        
        // Ambil riwayat pembelian produk ini
        const [riwayat] = await db.query(`
            SELECT * FROM pembelian 
            WHERE id_produk = ? 
            ORDER BY tanggal_pembelian DESC
        `, [id]);
        
        res.render('pages/produk-detail', {
            title: 'Detail Produk',
            produk: produk[0],
            riwayat
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).send('Error loading detail produk');
    }
};
