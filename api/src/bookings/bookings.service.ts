import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { BookingStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateBookingDto) {
    if (dto.startTime >= dto.endTime) {
      throw new ConflictException('Booking end time must be after start time');
    }

    const date = new Date(dto.date);
    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        date,
        status: BookingStatus.CONFIRMED,
        startTime: { lt: dto.endTime },
        endTime: { gt: dto.startTime },
      },
    });

    if (conflict) {
      throw new ConflictException('This space is already booked for that time');
    }

    return this.prisma.booking.create({
      data: { ...dto, date, userId, status: BookingStatus.PENDING },
    });
  }

  findMine(userId: string) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: { space: true },
      orderBy: { date: 'desc' },
    });
  }

  findAll() {
    return this.prisma.booking.findMany({
      include: {
        space: true,
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { date: 'desc' },
    });
  }

  async updateStatus(id: number, status: BookingStatus) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new NotFoundException('Booking not found');

    if (status === BookingStatus.CONFIRMED) {
      const conflict = await this.prisma.booking.findFirst({
        where: {
          id: { not: id },
          spaceId: booking.spaceId,
          date: booking.date,
          status: BookingStatus.CONFIRMED,
          startTime: { lt: booking.endTime },
          endTime: { gt: booking.startTime },
        },
      });
      if (conflict) throw new ConflictException('This space is already booked for that time');
    }

    return this.prisma.booking.update({ where: { id }, data: { status } });
  }

  getSpaces() {
    return this.prisma.space.findMany({ where: { active: true }, orderBy: { name: 'asc' } });
  }

  async createSpace(data: { name: string; description?: string; capacity?: number }) {
    return this.prisma.space.create({ data });
  }
}
