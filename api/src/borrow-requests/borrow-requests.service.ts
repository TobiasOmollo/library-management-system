import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { calculateFine } from './fine-calculator';

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  create(userId: string, dto: CreateBorrowRequestDto) {
    return this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId: dto.bookId,
        bookTitle: dto.bookTitle,
        bookAuthor: dto.bookAuthor,
      },
    });
  }

  findMine(userId: string) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      orderBy: { requestDate: 'desc' },
    });
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      include: { user: { select: { id: true, name: true, email: true } } },
      orderBy: { requestDate: 'desc' },
    });
  }

  async updateStatus(id: number, status: BorrowStatus, dueDate?: string) {
    const request = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!request) throw new NotFoundException('Borrow request not found');

    const data: Prisma.BorrowRequestUpdateInput = { status };
    if (status === BorrowStatus.APPROVED || status === BorrowStatus.BORROWED) {
      if (dueDate) data.dueDate = new Date(dueDate);
    }
    if (status === BorrowStatus.RETURNED) {
      const returnedAt = new Date();
      data.returnDate = returnedAt;
      data.fineAmount = request.dueDate
        ? calculateFine(request.dueDate, returnedAt)
        : 0;
    }

    return this.prisma.borrowRequest.update({ where: { id }, data });
  }
}
