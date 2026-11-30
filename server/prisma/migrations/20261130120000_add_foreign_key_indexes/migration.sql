-- Postgres does not index foreign key columns automatically.
-- Additive and non-destructive: indexes only, no data or column changes.

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Cart_userId_idx" ON "Cart"("userId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Device_categoryid_idx" ON "Device"("categoryid");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Transaction_userId_idx" ON "Transaction"("userId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Order_userId_idx" ON "Order"("userId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "OrderItem_orderId_idx" ON "OrderItem"("orderId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "OrderItem_deviceId_idx" ON "OrderItem"("deviceId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Review_deviceId_idx" ON "Review"("deviceId");
