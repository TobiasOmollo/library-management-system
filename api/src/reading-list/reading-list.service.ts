import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReadingListService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: string) {
    return this.prisma.readingListItem.findMany({
      where: { userId },
      include: { book: { include: { genre: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async add(userId: string, bookId: string) {
    const book = await this.prisma.book.findUnique({ where: { id: bookId } });
    if (!book) throw new NotFoundException('Book not found.');

    return this.prisma.readingListItem.upsert({
      where: { userId_bookId: { userId, bookId } },
      create: { userId, bookId },
      update: {},
      include: { book: { include: { genre: true } } },
    });
  }

  async remove(userId: string, bookId: string) {
    await this.prisma.readingListItem.deleteMany({
      where: { userId, bookId },
    });
    return { message: 'Book removed from reading list.', bookId };
  }

  async clear(userId: string) {
    const result = await this.prisma.readingListItem.deleteMany({ where: { userId } });
    return { message: 'Reading list cleared.', count: result.count };
  }
}
