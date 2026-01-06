/**
 * PEMBELIAN CONTROLLER
 * Mengatur operasi pembelian produk
 */

const db = require('../config/database');

// Menampilkan semua pembelian
exports.index = async (req, res) => {
    try {
        const { status } = req.query;
        
        let query = `
            SELECT p.*, pr.nama_produk, pr.kategori
            FROM pembelian p
            JOIN produk pr ON p.id_produk = pr.id_produk
        `;
        
        const params = [];
        
        if (status) {
            query += ' WHERE p.status = ?';
            params.push(status);
        }
        
        query += ' ORDER BY p.tanggal_pembelian DESC';
        
        const [pembelian] = await db.query(query, params);
        
        res.render('pages/pembelian', {
            title: 'Kelola Pembelian',
            pembelian,
            filterStatus: status || 'all'
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).send('Error loading pembelian');
    }
};

// Menampilkan form tambah pembelian
exports.create = async (req, res) => {
    try {
        // Ambil semua produk untuk dropdown
        const [produk] = await db.query('SELECT * FROM produk ORDER BY nama_produk');
        
        res.render('pages/pembelian-form', {
            title: 'Input Pembelian Baru',
            produk,
            action: 'create',
            data: {}
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).send('Error loading form');
    }
};

// Menyimpan pembelian baru
exports.store = async (req, res) => {
    const connection = await db.getConnection();
    
    try {
        await connection.beginTransaction();
        
        const { id_produk, jumlah, harga_satuan, supplier, keterangan, status } = req.body;
        
        // Validasi input
        if (!id_produk || !jumlah || !harga_satuan) {
            throw new Error('Data tidak lengkap');
        }
        
        // Hitung total harga
        const total_harga = parseFloat(jumlah) * parseFloat(harga_satuan);
        
        // Insert pembelian
        const [result] = await connection.query(`
            INSERT INTO pembelian 
            (id_produk, jumlah, harga_satuan, total_harga, supplier, keterangan, status)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [id_produk, jumlah, harga_satuan, total_harga, supplier, keterangan, status || 'pending']);
        
        // Jika status completed, langsung update stock
        if (status === 'completed') {
            await connection.query(`
                UPDATE stock_produk 
                SET jumlah_stock = jumlah_stock + ? 
                WHERE id_produk = ?
            `, [jumlah, id_produk]);
        }
        
        await connection.commit();
        
        res.redirect('/pembelian?success=Pembelian berhasil ditambahkan');
    } catch (error) {
        await connection.rollback();
        console.error('Error:', error);
        res.redirect('/pembelian/create?error=' + error.message);
    } finally {
        connection.release();
    }
};

// Menampilkan detail pembelian
exports.detail = async (req, res) => {
    try {
        const { id } = req.params;
        
        const [pembelian] = await db.query(`
            SELECT p.*, pr.nama_produk, pr.kategori, pr.harga_beli, pr.harga_jual
            FROM pembelian p
            JOIN produk pr ON p.id_produk = pr.id_produk
            WHERE p.id_pembelian = ?
        `, [id]);
        
        if (pembelian.length === 0) {
            return res.status(404).send('Pembelian tidak ditemukan');
        }
        
        res.render('pages/pembelian-detail', {
            title: 'Detail Pembelian',
            pembelian: pembelian[0]
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).send('Error loading detail');
    }
};

// Update status pembelian menjadi completed
exports.complete = async (req, res) => {
    const connection = await db.getConnection();
    
    try {
        await connection.beginTransaction();
        
        const { id } = req.params;
        
        // Cek status pembelian saat ini
        const [current] = await connection.query(
            'SELECT * FROM pembelian WHERE id_pembelian = ?',
            [id]
        );
        
        if (current.length === 0) {
            throw new Error('Pembelian tidak ditemukan');
        }
        
        if (current[0].status !== 'pending') {
            throw new Error('Hanya pembelian dengan status pending yang bisa di-complete');
        }
        
        // Update status pembelian
        await connection.query(`
            UPDATE pembelian 
            SET status = 'completed' 
            WHERE id_pembelian = ?
        `, [id]);
        
        // Update stock (trigger akan handle ini, tapi kita bisa handle manual juga)
        await connection.query(`
            UPDATE stock_produk 
            SET jumlah_stock = jumlah_stock + ? 
            WHERE id_produk = ?
        `, [current[0].jumlah, current[0].id_produk]);
        
        await connection.commit();
        
        res.redirect('/pembelian?success=Pembelian berhasil di-complete');
    } catch (error) {
        await connection.rollback();
        console.error('Error:', error);
        res.redirect('/pembelian?error=' + error.message);
    } finally {
        connection.release();
    }
};

// Cancel pembelian
exports.cancel = async (req, res) => {
    const connection = await db.getConnection();
    
    try {
        await connection.beginTransaction();
        
        const { id } = req.params;
        const { cancelled_reason } = req.body;
        
        // Cek status pembelian saat ini
        const [current] = await connection.query(
            'SELECT * FROM pembelian WHERE id_pembelian = ?',
            [id]
        );
        
        if (current.length === 0) {
            throw new Error('Pembelian tidak ditemukan');
        }
        
        if (current[0].status === 'cancelled') {
            throw new Error('Pembelian sudah di-cancel sebelumnya');
        }
        
        const wasCompleted = current[0].status === 'completed';
        
        // Update status pembelian
        await connection.query(`
            UPDATE pembelian 
            SET status = 'cancelled',
                cancelled_at = NOW(),
                cancelled_reason = ?
            WHERE id_pembelian = ?
        `, [cancelled_reason || 'Dibatalkan oleh admin', id]);
        
        // Jika sebelumnya completed, kurangi stock
        if (wasCompleted) {
            await connection.query(`
                UPDATE stock_produk 
                SET jumlah_stock = jumlah_stock - ? 
                WHERE id_produk = ?
            `, [current[0].jumlah, current[0].id_produk]);
        }
        
        await connection.commit();
        
        res.redirect('/pembelian?success=Pembelian berhasil dibatalkan');
    } catch (error) {
        await connection.rollback();
        console.error('Error:', error);
        res.redirect('/pembelian?error=' + error.message);
    } finally {
        connection.release();
    }
};
