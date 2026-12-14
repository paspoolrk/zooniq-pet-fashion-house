ALTER TABLE orders ADD COLUMN cancelled_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE orders ADD COLUMN cancellation_reason VARCHAR(500);
ALTER TABLE orders ADD COLUMN cancelled_by VARCHAR(20);

ALTER TABLE custom_stitching_orders ADD COLUMN cancelled_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE custom_stitching_orders ADD COLUMN cancellation_reason VARCHAR(500);
ALTER TABLE custom_stitching_orders ADD COLUMN cancelled_by VARCHAR(20);
