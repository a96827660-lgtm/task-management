import { Body, Controller, Get, Param, ParseIntPipe, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { AuthUser } from '../common/auth-user';
import { CurrentUser, Roles } from '../common/decorators';
import { UpdateRoleDto } from './dto/users.dto';
import { UsersService } from './users.service';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Roles('ADMIN')
  @Get()
  @ApiOperation({ summary: 'Хэрэглэгчдийн жагсаалт (ADMIN)' })
  @ApiResponse({ status: 401, description: 'Token хүчингүй' })
  @ApiResponse({ status: 403, description: 'ADMIN биш' })
  findAll() {
    return this.users.findAll();
  }

  // ':id'-аас өмнө зарлах ёстой
  @Get('assignees')
  @ApiOperation({ summary: 'Хариуцагч сонгох жагсаалт (зөвхөн нэр, ID)' })
  findAssignees() {
    return this.users.findAssignees();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Хэрэглэгчийн мэдээлэл (ADMIN эсвэл өөрөө)' })
  @ApiResponse({ status: 403, description: 'Бусдын мэдээлэл' })
  @ApiResponse({ status: 404, description: 'Олдсонгүй' })
  findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.users.findOne(id, user);
  }

  @Roles('ADMIN')
  @Patch(':id/role')
  @ApiOperation({ summary: 'Эрх өөрчлөх (ADMIN)' })
  @ApiResponse({ status: 400, description: 'Өөрийн эрхийг өөрчлөх гэсэн / validation' })
  @ApiResponse({ status: 403, description: 'ADMIN биш' })
  @ApiResponse({ status: 404, description: 'Олдсонгүй' })
  updateRole(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRoleDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.users.updateRole(id, dto.role, user);
  }
}
