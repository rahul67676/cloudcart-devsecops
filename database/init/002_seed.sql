BEGIN;

INSERT INTO products (name, description, price, stock)
VALUES
    (
        'Laptop',
        'High-performance laptop for work and study',
        55000.00,
        20
    ),
    (
        'Mobile',
        'Smartphone with advanced features',
        25000.00,
        50
    ),
    (
        'Headphones',
        'Wireless headphones with clear audio',
        2000.00,
        100
    ),
    (
        'Keyboard',
        'Comfortable keyboard for everyday use',
        1500.00,
        75
    );

COMMIT;