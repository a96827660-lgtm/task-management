import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { AuthUser } from '../common/auth-user';
import { CurrentUser } from '../common/decorators';
import { CreateTaskDto, TaskQueryDto, UpdateStatusDto, UpdateTaskDto } from './dto/tasks.dto';
import { TasksService } from './tasks.service';

@ApiTags('tasks')
@ApiBearerAuth()
@ApiResponse({ status: 401, description: 'Token байхгүй / хүчингүй' })
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasks: TasksService) {}

  @Get()
  @ApiOperation({
    summary: 'Даалгаврын жагсаалт: хайлт, шүүлт, эрэмбэ, pagination',
    description: 'ADMIN бүгдийг, USER зөвхөн өөрийн үүсгэсэн / хуваарилагдсаныг харна.',
  })
  findAll(@CurrentUser() user: AuthUser, @Query() query: TaskQueryDto) {
    return this.tasks.findAll(user, query);
  }

  // ':id'-аас өмнө зарлах ёстой
  @Get('stats')
  @ApiOperation({ summary: 'Dashboard статистик (total, todo, inProgress, done, overdue)' })
  stats(@CurrentUser() user: AuthUser) {
    return this.tasks.stats(user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Даалгаврын дэлгэрэнгүй' })
  @ApiResponse({ status: 403, description: 'Харах эрхгүй' })
  @ApiResponse({ status: 404, description: 'Олдсонгүй' })
  findOne(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.tasks.findOne(user, id);
  }

  @Post()
  @ApiOperation({ summary: 'Даалгавар үүсгэх (анхны төлөв TODO, createdBy = JWT)' })
  @ApiResponse({ status: 400, description: 'Validation алдаа / хариуцагч бүртгэлгүй' })
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateTaskDto) {
    return this.tasks.create(user, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Даалгавар засах (үүсгэгч эсвэл ADMIN)' })
  @ApiResponse({ status: 400, description: 'Validation алдаа / хариуцагч бүртгэлгүй' })
  @ApiResponse({ status: 403, description: 'Үүсгэгч / ADMIN биш' })
  @ApiResponse({ status: 404, description: 'Олдсонгүй' })
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTaskDto,
  ) {
    return this.tasks.update(user, id, dto);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Төлөв өөрчлөх (үүсгэгч, ADMIN, хариуцагч)' })
  @ApiResponse({ status: 403, description: 'Эрхгүй' })
  @ApiResponse({ status: 404, description: 'Олдсонгүй' })
  updateStatus(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateStatusDto,
  ) {
    return this.tasks.updateStatus(user, id, dto.status);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Даалгавар устгах (үүсгэгч эсвэл ADMIN)' })
  @ApiResponse({ status: 204, description: 'Устгагдлаа' })
  @ApiResponse({ status: 403, description: 'Эрхгүй' })
  @ApiResponse({ status: 404, description: 'Олдсонгүй' })
  remove(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.tasks.remove(user, id);
  }
}
