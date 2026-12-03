import {
  Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards,
} from '@nestjs/common';
import { BookingStatus } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Controller('bookings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BookingsController {
  constructor(private readonly service: BookingsService) {}

  @Get('spaces')
  getSpaces() {
    return this.service.getSpaces();
  }

  @Post()
  create(@Req() req: any, @Body() dto: CreateBookingDto) {
    return this.service.create(req.user.id, dto);
  }

  @Get('mine')
  findMine(@Req() req: any) {
    return this.service.findMine(req.user.id);
  }

  @Get()
  @Roles('LIBRARIAN')
  findAll() {
    return this.service.findAll();
  }

  @Post('spaces')
  @Roles('LIBRARIAN')
  createSpace(@Body() body: { name: string; description?: string; capacity?: number }) {
    return this.service.createSpace(body);
  }

  @Patch(':id/status')
  @Roles('LIBRARIAN')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { status: BookingStatus },
  ) {
    if (!Object.values(BookingStatus).includes(body.status)) {
      throw new Error('Invalid booking status');
    }
    return this.service.updateStatus(id, body.status);
  }
}
