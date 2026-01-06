-- =============================================
-- DATABASE SCHEMA - ADMIN TOKO
-- =============================================
-- Drop database jika sudah ada dan buat baru
DROP DATABASE IF EXISTS admintoko;
CREATE DATABASE admintoko;
USE admintoko;

-- =============================================
-- TABLE: produk
-- Menyimpan data produk yang dijual di toko
-- =============================================
CREATE TABLE produk (
    id_produk INT AUTO_INCREMENT PRIMARY KEY,
    nama_produk VARCHAR(100) NOT NULL,
    kategori VARCHAR(50) NOT NULL,
    harga_beli DECIMAL(10,2) NOT NULL,
    harga_jual DECIMAL(10,2) NOT NULL,
    deskripsi TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_nama (nama_produk),
    INDEX idx_kategori (kategori)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- TABLE: stock_produk
-- Menyimpan jumlah stock untuk setiap produk
-- =============================================
CREATE TABLE stock_produk (
    id_stock INT AUTO_INCREMENT PRIMARY KEY,
    id_produk INT NOT NULL,
    jumlah_stock INT NOT NULL DEFAULT 0,
    stock_minimum INT NOT NULL DEFAULT 5,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id_produk) REFERENCES produk(id_produk) ON DELETE CASCADE,
    UNIQUE KEY unique_produk (id_produk)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- TABLE: pembelian
-- Menyimpan data transaksi pembelian
-- Status: pending, completed, cancelled
-- =============================================
CREATE TABLE pembelian (
    id_pembelian INT AUTO_INCREMENT PRIMARY KEY,
    id_produk INT NOT NULL,
    jumlah INT NOT NULL,
    harga_satuan DECIMAL(10,2) NOT NULL,
    total_harga DECIMAL(10,2) NOT NULL,
    tanggal_pembelian DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    supplier VARCHAR(100),
    status ENUM('pending', 'completed', 'cancelled') DEFAULT 'pending',
    keterangan TEXT,
    cancelled_at DATETIME NULL,
    cancelled_reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id_produk) REFERENCES produk(id_produk),
    INDEX idx_status (status),
    INDEX idx_tanggal (tanggal_pembelian)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- TRIGGER: Update stock setelah pembelian completed
-- =============================================
DELIMITER $$

CREATE TRIGGER after_pembelian_completed
AFTER UPDATE ON pembelian
FOR EACH ROW
BEGIN
    -- Jika status berubah dari pending ke completed, tambah stock
    IF OLD.status = 'pending' AND NEW.status = 'completed' THEN
        UPDATE stock_produk 
        SET jumlah_stock = jumlah_stock + NEW.jumlah
        WHERE id_produk = NEW.id_produk;
    END IF;
    
    -- Jika status berubah dari completed ke cancelled, kurangi stock
    IF OLD.status = 'completed' AND NEW.status = 'cancelled' THEN
        UPDATE stock_produk 
        SET jumlah_stock = jumlah_stock - NEW.jumlah
        WHERE id_produk = NEW.id_produk;
    END IF;
END$$

DELIMITER ;

-- =============================================
-- VIEW: Dashboard summary
-- =============================================
CREATE VIEW v_dashboard_summary AS
SELECT 
    (SELECT COUNT(*) FROM produk) as total_produk,
    (SELECT COUNT(*) FROM pembelian WHERE status = 'pending') as pembelian_pending,
    (SELECT COUNT(*) FROM pembelian WHERE status = 'completed') as pembelian_completed,
    (SELECT COUNT(*) FROM pembelian WHERE status = 'cancelled') as pembelian_cancelled,
    (SELECT SUM(total_harga) FROM pembelian WHERE status = 'completed') as total_pembelian;

-- =============================================
-- VIEW: Produk dengan stock
-- =============================================
CREATE VIEW v_produk_stock AS
SELECT 
    p.id_produk,
    p.nama_produk,
    p.kategori,
    p.harga_beli,
    p.harga_jual,
    p.deskripsi,
    COALESCE(s.jumlah_stock, 0) as jumlah_stock,
    COALESCE(s.stock_minimum, 5) as stock_minimum,
    CASE 
        WHEN COALESCE(s.jumlah_stock, 0) <= COALESCE(s.stock_minimum, 5) THEN 'LOW'
        ELSE 'OK'
    END as status_stock
FROM produk p
LEFT JOIN stock_produk s ON p.id_produk = s.id_produk;
