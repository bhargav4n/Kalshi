-- CreateEnum
CREATE TYPE "StockType" AS ENUM ('YES', 'NO');

-- CreateTable
CREATE TABLE "stockbalance" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "marketId" TEXT NOT NULL,
    "type" "StockType" NOT NULL,
    "qty" INTEGER NOT NULL DEFAULT 0,
    "locked" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "stockbalance_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "stockbalance_userId_marketId_type_key" ON "stockbalance"("userId", "marketId", "type");

-- AddForeignKey
ALTER TABLE "stockbalance" ADD CONSTRAINT "stockbalance_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stockbalance" ADD CONSTRAINT "stockbalance_marketId_fkey" FOREIGN KEY ("marketId") REFERENCES "markets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
