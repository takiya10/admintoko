-- =============================================
-- SEED DATA - 10 PRODUK
-- =============================================
USE admintoko;

-- Insert 10 produk dengan berbagai kategori
INSERT INTO produk (nama_produk, kategori, harga_beli, harga_jual, deskripsi) VALUES
('Indomie Goreng', 'Makanan', 2500.00, 3000.00, 'Mie instan rasa goreng original'),
('Aqua 600ml', 'Minuman', 2000.00, 3000.00, 'Air mineral kemasan 600ml'),
('Teh Botol Sosro', 'Minuman', 3000.00, 4000.00, 'Teh kemasan botol 350ml'),
('Molto Refill 800ml', 'Kebutuhan Rumah', 15000.00, 18000.00, 'Pewangi pakaian refill'),
('Sabun Lifebuoy', 'Kebutuhan Rumah', 3500.00, 5000.00, 'Sabun batangan 90gr'),
('Beras 5kg', 'Makanan', 55000.00, 65000.00, 'Beras premium 5kg'),
('Telur Ayam 1kg', 'Makanan', 25000.00, 30000.00, 'Telur ayam segar per kg'),
('Coca Cola 390ml', 'Minuman', 4000.00, 5500.00, 'Minuman berkarbonasi kaleng'),
('Rinso Detergen 800gr', 'Kebutuhan Rumah', 18000.00, 22000.00, 'Detergen bubuk 800gr'),
('Kopi Kapal Api', 'Minuman', 1000.00, 1500.00, 'Kopi sachet per pcs');

-- Insert stock awal untuk semua produk
INSERT INTO stock_produk (id_produk, jumlah_stock, stock_minimum) VALUES
(1, 50, 20),
(2, 100, 30),
(3, 75, 25),
(4, 30, 10),
(5, 40, 15),
(6, 20, 5),
(7, 25, 10),
(8, 60, 20),
(9, 35, 10),
(10, 80, 30);

-- Insert beberapa data pembelian contoh
INSERT INTO pembelian (id_produk, jumlah, harga_satuan, total_harga, supplier, status, keterangan) VALUES
(1, 100, 2500.00, 250000.00, 'PT Indofood', 'completed', 'Pembelian rutin bulanan'),
(2, 200, 2000.00, 400000.00, 'PT Aqua Golden', 'completed', 'Stock minuman'),
(3, 50, 3000.00, 150000.00, 'PT Sinar Sosro', 'pending', 'Menunggu pengiriman'),
(5, 100, 3500.00, 350000.00, 'PT Unilever', 'completed', 'Stock sabun');
