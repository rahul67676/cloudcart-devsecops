
\set ON_ERROR_STOP on

BEGIN;

-- Safety guard: only allow the isolated test database.

DO $$
BEGIN
    IF current_database() <> 'cloudcart_auto' THEN
        RAISE EXCEPTION
            'Unsafe database target: %',
            current_database();
    END IF;

    IF current_user <> 'cloudcart_auto_admin' THEN
        RAISE EXCEPTION
            'Unauthorized reset user: %',
            current_user;
    END IF;
END
$$;

-- Reset order records and identity sequence.

TRUNCATE TABLE public.orders RESTART IDENTITY;

-- Restore the original product inventory.

UPDATE public.products
SET stock = CASE id
    WHEN 1 THEN 20
    WHEN 2 THEN 50
    WHEN 3 THEN 100
    WHEN 4 THEN 75
END
WHERE id IN (1, 2, 3, 4);

-- Verify the expected baseline.

DO $$
BEGIN
    IF (SELECT COUNT(*) FROM public.products) <> 4 THEN
        RAISE EXCEPTION 'Unexpected product count';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM (
            VALUES
                (1, 'Laptop', 55000.00, 20),
                (2, 'Mobile', 25000.00, 50),
                (3, 'Headphones', 2000.00, 100),
                (4, 'Keyboard', 1500.00, 75)
        ) AS expected(id, name, price, stock)
        LEFT JOIN public.products p
            ON p.id = expected.id
        WHERE p.id IS NULL
           OR p.name IS DISTINCT FROM expected.name
           OR p.price IS DISTINCT FROM expected.price
           OR p.stock IS DISTINCT FROM expected.stock
    ) THEN
        RAISE EXCEPTION 'Unexpected product baseline';
    END IF;

    IF (SELECT COUNT(*) FROM public.orders) <> 0 THEN
        RAISE EXCEPTION 'Order reset failed';
    END IF;
END
$$;

COMMIT;

SELECT 'Test database reset successfully' AS result;
