-- Use the supermarket database
USE supermarket;

-- Disable foreign key checks
SET FOREIGN_KEY_CHECKS = 0;

-- Drop existing tables
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS categories;

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

-- Create categories table
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    image_url VARCHAR(255)
);

-- Create products table with price in KES
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    category_id INT NOT NULL,
    name VARCHAR(200) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    description TEXT,
    image_url VARCHAR(255),
    stock INT DEFAULT 10,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
);

-- Insert categories
INSERT INTO categories (name, description, image_url) VALUES
('Fruits & Vegetables', 'Fresh organic fruits and vegetables', 'https://via.placeholder.com/300?text=Fruits'),
('Dairy & Eggs', 'Milk, cheese, eggs, and butter', 'https://via.placeholder.com/300?text=Dairy'),
('Beverages', 'Soft drinks, juices, water, and coffee', 'https://via.placeholder.com/300?text=Beverages'),
('Snacks', 'Chips, cookies, and healthy snacks', 'https://via.placeholder.com/300?text=Snacks'),
('Meat & Seafood', 'Fresh chicken, beef, and fish', 'https://via.placeholder.com/300?text=Meat');

-- Insert products with KES prices
INSERT INTO products (category_id, name, price, description, image_url, stock) VALUES
(1, 'Organic Apples', 650.00, 'Sweet and crisp organic apples (1 kg)', 'https://via.placeholder.com/200?text=Apples', 50),
(1, 'Bananas', 320.00, 'Fresh ripe bananas (1 bunch)', 'https://via.placeholder.com/200?text=Bananas', 30),
(1, 'Carrots', 260.00, 'Crunchy organic carrots (1 kg)', 'https://via.placeholder.com/200?text=Carrots', 40),
(2, 'Whole Milk', 450.00, '1 liter of fresh whole milk', 'https://via.placeholder.com/200?text=Milk', 20),
(2, 'Cheddar Cheese', 780.00, 'Sharp cheddar cheese block (500g)', 'https://via.placeholder.com/200?text=Cheese', 15),
(2, 'Free-Range Eggs', 580.00, 'Dozen free-range brown eggs', 'https://via.placeholder.com/200?text=Eggs', 25),
(3, 'Coca Cola', 320.00, '6-pack 330ml cans', 'https://via.placeholder.com/200?text=Coke', 60),
(3, 'Orange Juice', 520.00, 'Fresh squeezed orange juice (1 liter)', 'https://via.placeholder.com/200?text=OJ', 18),
(3, 'Spring Water', 195.00, '1.5 liter bottle', 'https://via.placeholder.com/200?text=Water', 100),
(4, 'Potato Chips', 430.00, 'Classic salted chips (150g)', 'https://via.placeholder.com/200?text=Chips', 45),
(4, 'Chocolate Cookies', 390.00, 'Double chocolate chip cookies (200g)', 'https://via.placeholder.com/200?text=Cookies', 35),
(5, 'Chicken Breast', 1040.00, 'Boneless skinless chicken breast (1 kg)', 'https://via.placeholder.com/200?text=Chicken', 12),
(5, 'Salmon Fillet', 1690.00, 'Fresh Atlantic salmon fillet (500g)', 'https://via.placeholder.com/200?text=Salmon', 8);