import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  UseGuards,
  Request,
  ParseUUIDPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ReadingListService } from './reading-list.service';

@Controller('reading-list')
@UseGuards(JwtAuthGuard)
export class ReadingListController {
  constructor(private readonly readingListService: ReadingListService) {}

  @Get()
  findAll(@Request() req: any) {
    return this.readingListService.findAll(req.user.id);
  }

  @Post(':bookId')
  add(@Request() req: any, @Param('bookId', new ParseUUIDPipe()) bookId: string) {
    return this.readingListService.add(req.user.id, bookId);
  }

  @Delete(':bookId')
  remove(@Request() req: any, @Param('bookId', new ParseUUIDPipe()) bookId: string) {
    return this.readingListService.remove(req.user.id, bookId);
  }

  @Delete()
  clear(@Request() req: any) {
    return this.readingListService.clear(req.user.id);
  }
}
