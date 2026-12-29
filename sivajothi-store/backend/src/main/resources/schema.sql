-- MySQL baseline schema. All statements are additive and safe to run against a
-- database that already contains these tables. Hibernate ddl-auto=update adds
-- missing columns when upgrading an existing installation without dropping rows.
CREATE TABLE IF NOT EXISTS product (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL UNIQUE,
  stock INT NOT NULL CHECK (stock >= 0), reserved INT NOT NULL DEFAULT 0 CHECK (reserved >= 0),
  reorder_level INT NOT NULL, version INT NOT NULL DEFAULT 0, image_path VARCHAR(500),
  description VARCHAR(4000), category VARCHAR(100), price DECIMAL(12,2), hsn_code VARCHAR(30), active BOOLEAN DEFAULT TRUE);
CREATE TABLE IF NOT EXISTS orders (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, customer VARCHAR(100) NOT NULL, product_id BIGINT,
  quantity INT NOT NULL, status VARCHAR(20) NOT NULL, version INT NOT NULL DEFAULT 0,
  product_name_snapshot VARCHAR(100), unit_price_snapshot DECIMAL(12,2), total_amount DECIMAL(12,2) DEFAULT 0,
  created_at TIMESTAMP(6), FOREIGN KEY (product_id) REFERENCES product(id));
CREATE TABLE IF NOT EXISTS order_event (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, order_id BIGINT NOT NULL, status VARCHAR(20) NOT NULL,
  changed_by VARCHAR(100) NOT NULL, created_at TIMESTAMP(6) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id));
CREATE TABLE IF NOT EXISTS quotation (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL, email VARCHAR(100), company VARCHAR(100), phone VARCHAR(20) NOT NULL,
  product VARCHAR(100) NOT NULL, size VARCHAR(60), flute VARCHAR(10), quantity INT NOT NULL, details VARCHAR(1000),
  status VARCHAR(20) NOT NULL DEFAULT 'NEW', created_at TIMESTAMP(6), subtotal DECIMAL(12,2) DEFAULT 0,
  gst_rate DECIMAL(6,3) DEFAULT 0, gst_amount DECIMAL(12,2) DEFAULT 0, total_amount DECIMAL(12,2) DEFAULT 0,
  valid_until DATE, terms TEXT, source_enquiry_id BIGINT, converted_order_id BIGINT);
CREATE TABLE IF NOT EXISTS account (
  email VARCHAR(100) PRIMARY KEY, name VARCHAR(100) NOT NULL, password_hash VARCHAR(100) NOT NULL,
  phone VARCHAR(30), address VARCHAR(500), customer_gstin VARCHAR(30), active BOOLEAN NOT NULL DEFAULT TRUE);
CREATE TABLE IF NOT EXISTS blog (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, title VARCHAR(180) NOT NULL, content TEXT NOT NULL, category VARCHAR(100),
  cover_image_path VARCHAR(500), published BOOLEAN NOT NULL DEFAULT FALSE, publication_date TIMESTAMP(6),
  created_at TIMESTAMP(6) NOT NULL, updated_at TIMESTAMP(6));
CREATE TABLE IF NOT EXISTS website_content (
  content_key VARCHAR(100) PRIMARY KEY, content_value TEXT NOT NULL, updated_by VARCHAR(100), updated_at TIMESTAMP(6));
CREATE TABLE IF NOT EXISTS enquiry (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL, company VARCHAR(255), email VARCHAR(255), phone VARCHAR(30) NOT NULL,
  description VARCHAR(4000) NOT NULL, requirements VARCHAR(2000), status VARCHAR(20) NOT NULL DEFAULT 'NEW',
  created_at TIMESTAMP(6), updated_at TIMESTAMP(6));
CREATE TABLE IF NOT EXISTS enquiry_note (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, enquiry_id BIGINT NOT NULL, note VARCHAR(1000) NOT NULL,
  created_by VARCHAR(100) NOT NULL, created_at TIMESTAMP(6) NOT NULL,
  FOREIGN KEY (enquiry_id) REFERENCES enquiry(id));
CREATE TABLE IF NOT EXISTS quotation_item (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, quotation_id BIGINT NOT NULL, product_id BIGINT,
  description VARCHAR(180) NOT NULL, quantity INT NOT NULL, rate DECIMAL(12,2) NOT NULL, amount DECIMAL(12,2) NOT NULL,
  FOREIGN KEY (quotation_id) REFERENCES quotation(id));
CREATE TABLE IF NOT EXISTS invoice (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, invoice_number VARCHAR(40) NOT NULL UNIQUE, order_id BIGINT,
  customer_email VARCHAR(100) NOT NULL, customer_name VARCHAR(180) NOT NULL, customer_address VARCHAR(500), customer_gstin VARCHAR(30),
  product_description VARCHAR(180), hsn_code VARCHAR(30), quantity INT NOT NULL DEFAULT 0, unit_rate DECIMAL(12,2), gst_rate DECIMAL(6,3),
  invoice_date DATE NOT NULL, taxable_amount DECIMAL(12,2) NOT NULL, gst_amount DECIMAL(12,2) NOT NULL,
  total_amount DECIMAL(12,2) NOT NULL, payment_status VARCHAR(20) NOT NULL, cancelled BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP(6));
CREATE TABLE IF NOT EXISTS payment (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, invoice_id BIGINT NOT NULL, amount DECIMAL(12,2) NOT NULL,
  method VARCHAR(20) NOT NULL, reference VARCHAR(200), recorded_at TIMESTAMP(6) NOT NULL, recorded_by VARCHAR(100) NOT NULL,
  cancelled BOOLEAN NOT NULL DEFAULT FALSE, cancelled_at TIMESTAMP(6), cancelled_by VARCHAR(100),
  FOREIGN KEY (invoice_id) REFERENCES invoice(id));
CREATE TABLE IF NOT EXISTS document_record (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, original_name VARCHAR(180) NOT NULL, storage_name VARCHAR(100) NOT NULL UNIQUE,
  content_type VARCHAR(120) NOT NULL, size_bytes BIGINT NOT NULL, category VARCHAR(80) NOT NULL,
  customer_email VARCHAR(255), order_id BIGINT, deleted BOOLEAN NOT NULL DEFAULT FALSE,
  uploaded_at TIMESTAMP(6), uploaded_by VARCHAR(100));
CREATE TABLE IF NOT EXISTS admin_activity (
  id BIGINT AUTO_INCREMENT PRIMARY KEY, administrator VARCHAR(100) NOT NULL, action VARCHAR(80) NOT NULL,
  target VARCHAR(180) NOT NULL, created_at TIMESTAMP(6) NOT NULL);
INSERT IGNORE INTO product (name,stock,reorder_level) VALUES
 ('Regular slotted box',500,100),('Die cutting box',300,100),('Tray type box',80,100),('Corrugated rolls',60,20);
INSERT IGNORE INTO product (name,stock,reorder_level,image_path,description,category,price,hsn_code) VALUES
 ('Telescopic and custom boxes',100,20,'photos/product-0.jpeg','Two-piece box where one part slides over the other, made to your size.','Custom boxes',0,'481910'),
 ('Heavy duty industrial boxes',100,20,'photos/product-1.jpeg','Large, strong carton with a lid, shown here on a pallet.','Industrial',0,'481910'),
 ('Printed boxes',100,20,'photos/product-2.jpeg','Carton printed with your brand and handling marks.','Printed packaging',0,'481910'),
 ('PDQ trays',100,20,'photos/product-3.jpeg','Open-front display trays that move straight to the shelf.','Retail display',0,'481910'),
 ('Die cut boxes',100,20,'photos/product-4.jpeg','Cut and creased to shape, with hand holes and locking tabs.','Die cut',0,'481910'),
 ('Corrugated rolls',100,20,'photos/product-5.jpeg','Flexible fluted paper supplied in rolls.','Protective packaging',0,'480810'),
 ('Tray type boxes',100,20,'photos/product-6.jpeg','Shallow open box for garments, food packs and stacked goods.','Tray boxes',0,'481910'),
 ('Corrugated partition',100,20,'photos/product-7.jpeg','Interlocking dividers that keep items apart inside a carton.','Partitions',0,'481910'),
 ('Multi colour oil boxes',100,20,'photos/product-8.jpeg','Multi-colour printed cartons for oil packs.','Printed packaging',0,'481910');
