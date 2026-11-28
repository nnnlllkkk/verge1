-- Очистка таблиц, если они существуют (с каскадным удалением зависимостей)
DROP TABLE IF EXISTS lookbook_items CASCADE;
DROP TABLE IF EXISTS lookbooks CASCADE;
DROP TABLE IF EXISTS returns CASCADE;
DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS cart_items CASCADE;
DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS product_images CASCADE;
DROP TABLE IF EXISTS product_variants CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS brands CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS user_measurements CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- 1. Таблица пользователей
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('customer', 'supplier', 'admin')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Таблица параметров пользователей
CREATE TABLE user_measurements (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    height NUMERIC(5,2) NULL,          -- Рост в см
    chest_girth NUMERIC(5,2) NULL,     -- Обхват груди в см
    waist_girth NUMERIC(5,2) NULL,     -- Обхват талии в см
    hip_girth NUMERIC(5,2) NULL,       -- Обхват бедер в см
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT FK_user_measurements_users FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. Таблица категорий
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    parent_id INT NULL,
    CONSTRAINT FK_categories_parent FOREIGN KEY (parent_id) REFERENCES categories(id)
);

-- 4. Таблица брендов
CREATE TABLE brands (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT NULL
);

-- 5. Таблица продуктов
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NULL,
    base_price NUMERIC(10,2) NOT NULL,
    category_id INT NOT NULL,
    brand_id INT NOT NULL,
    supplier_id INT NOT NULL,
    season VARCHAR(50) NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT FK_products_category FOREIGN KEY (category_id) REFERENCES categories(id),
    CONSTRAINT FK_products_brand FOREIGN KEY (brand_id) REFERENCES brands(id),
    CONSTRAINT FK_products_supplier FOREIGN KEY (supplier_id) REFERENCES users(id)
);

-- 6. Таблица вариантов продуктов (размер, цвет, SKU)
CREATE TABLE product_variants (
    id SERIAL PRIMARY KEY,
    product_id INT NOT NULL,
    size VARCHAR(20) NOT NULL,          -- S, M, L, XL или 42, 44, 46
    color VARCHAR(50) NOT NULL,
    sku VARCHAR(100) NOT NULL UNIQUE,   -- Уникальный артикул
    stock_quantity INT NOT NULL DEFAULT 0,
    CONSTRAINT FK_product_variants_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- 7. Таблица изображений продуктов
CREATE TABLE product_images (
    id SERIAL PRIMARY KEY,
    product_id INT NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    is_main BOOLEAN DEFAULT FALSE,      -- Главное фото карточки
    CONSTRAINT FK_product_images_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- 8. Таблица отзывов
CREATE TABLE reviews (
    id SERIAL PRIMARY KEY,
    product_id INT NOT NULL,
    user_id INT NOT NULL,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT FK_reviews_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    CONSTRAINT FK_reviews_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 9. Таблица корзины
CREATE TABLE cart_items (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    product_variant_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1 CHECK (quantity > 0),
    CONSTRAINT FK_cart_items_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT FK_cart_items_variant FOREIGN KEY (product_variant_id) REFERENCES product_variants(id) ON DELETE CASCADE
);

-- 10. Таблица заказов
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'created' 
        CHECK (status IN ('created', 'paid', 'delivering', 'completed', 'returned')),
    total_amount NUMERIC(10,2) NOT NULL,
    delivery_address TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT FK_orders_user FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 11. Таблица позиций в заказе
CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id INT NOT NULL,
    product_variant_id INT NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    price_at_moment NUMERIC(10,2) NOT NULL, -- Фиксация цены на момент покупки
    CONSTRAINT FK_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    CONSTRAINT FK_order_items_variant FOREIGN KEY (product_variant_id) REFERENCES product_variants(id)
);

-- 12. Таблица возвратов
CREATE TABLE returns (
    id SERIAL PRIMARY KEY,
    order_id INT NOT NULL,
    user_id INT NOT NULL,
    reason TEXT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'requested' 
        CHECK (status IN ('requested', 'approved', 'completed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT FK_returns_order FOREIGN KEY (order_id) REFERENCES orders(id),
    CONSTRAINT FK_returns_user FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 13. Таблица лукбуков/капсул
CREATE TABLE lookbooks (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NULL,
    created_by INT NOT NULL,            -- Администратор или стилист, создавший капсулу
    is_premade BOOLEAN DEFAULT TRUE,    -- Готовая капсула или пользовательская
    CONSTRAINT FK_lookbooks_user FOREIGN KEY (created_by) REFERENCES users(id)
);

-- 14. Связующая таблица лукбуков и продуктов
CREATE TABLE lookbook_items (
    lookbook_id INT NOT NULL,
    product_id INT NOT NULL,
    PRIMARY KEY (lookbook_id, product_id),
    CONSTRAINT FK_lookbook_items_lookbook FOREIGN KEY (lookbook_id) REFERENCES lookbooks(id) ON DELETE CASCADE,
    CONSTRAINT FK_lookbook_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);