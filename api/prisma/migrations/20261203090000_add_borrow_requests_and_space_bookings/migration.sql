CREATE TYPE "BorrowStatus" AS ENUM ('REQUESTED', 'APPROVED', 'BORROWED', 'RETURNED', 'OVERDUE', 'CANCELLED');
CREATE TYPE "BookingStatus" AS ENUM ('PENDING', 'CONFIRMED', 'REJECTED', 'CANCELLED');
CREATE TABLE "BorrowRequest" (
  "id" SERIAL NOT NULL, "userId" TEXT NOT NULL, "bookId" TEXT NOT NULL,
  "bookTitle" TEXT NOT NULL, "bookAuthor" TEXT NOT NULL,
  "status" "BorrowStatus" NOT NULL DEFAULT 'REQUESTED',
  "requestDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "dueDate" TIMESTAMP(3), "returnDate" TIMESTAMP(3),
  "fineAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
  CONSTRAINT "BorrowRequest_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Space" (
  "id" SERIAL NOT NULL, "name" TEXT NOT NULL, "description" TEXT,
  "capacity" INTEGER NOT NULL DEFAULT 1, "active" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Space_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Booking" (
  "id" SERIAL NOT NULL, "userId" TEXT NOT NULL, "spaceId" INTEGER NOT NULL,
  "date" TIMESTAMP(3) NOT NULL, "startTime" TEXT NOT NULL, "endTime" TEXT NOT NULL,
  "purpose" TEXT, "status" "BookingStatus" NOT NULL DEFAULT 'PENDING',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Booking_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Space_name_key" ON "Space"("name");
CREATE INDEX "BorrowRequest_userId_idx" ON "BorrowRequest"("userId");
CREATE INDEX "BorrowRequest_bookId_idx" ON "BorrowRequest"("bookId");
CREATE INDEX "BorrowRequest_status_idx" ON "BorrowRequest"("status");
CREATE INDEX "Booking_spaceId_date_status_idx" ON "Booking"("spaceId", "date", "status");
CREATE INDEX "Booking_userId_idx" ON "Booking"("userId");
ALTER TABLE "BorrowRequest" ADD CONSTRAINT "BorrowRequest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "BorrowRequest" ADD CONSTRAINT "BorrowRequest_bookId_fkey" FOREIGN KEY ("bookId") REFERENCES "Book"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_spaceId_fkey" FOREIGN KEY ("spaceId") REFERENCES "Space"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
