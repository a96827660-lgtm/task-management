import { PartialType } from '@nestjs/swagger';
import { TaskPriority, TaskStatus } from '@prisma/client';
import { Transform, Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  Max,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class CreateTaskDto {
  /** @example Login page хөгжүүлэх */
  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'Даалгаврын нэр заавал оруулна' })
  @MaxLength(255)
  title: string;

  @IsOptional()
  @IsString()
  description?: string | null;

  /** Анхдагч MEDIUM */
  @IsOptional()
  @IsEnum(TaskPriority)
  priority?: TaskPriority;

  /** ISO 8601 огноо @example 2026-12-31T00:00:00.000Z */
  @IsOptional()
  @IsDateString()
  dueDate?: string | null;

  /** Хариуцагчийн user ID (DB-д бүртгэлтэй байх ёстой) */
  @IsOptional()
  @IsInt()
  assignedTo?: number | null;
}

export class UpdateTaskDto extends PartialType(CreateTaskDto) {
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;
}

export class UpdateStatusDto {
  /** @example IN_PROGRESS */
  @IsEnum(TaskStatus, { message: 'status нь TODO, IN_PROGRESS, DONE-ийн нэг байх ёстой' })
  status: TaskStatus;
}

export const TASK_SORT_FIELDS = ['createdAt', 'dueDate', 'title', 'priority', 'status'] as const;
export type TaskSortField = (typeof TASK_SORT_FIELDS)[number];

export class TaskQueryDto {
  /** Нэрээр хайх */
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(255)
  search?: string;

  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @IsOptional()
  @IsEnum(TaskPriority)
  priority?: TaskPriority;

  /** Хариуцагчийн ID */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  assignedTo?: number;

  @IsOptional()
  @IsIn(TASK_SORT_FIELDS)
  sortBy: TaskSortField = 'createdAt';

  @IsOptional()
  @IsIn(['asc', 'desc'])
  sortOrder: 'asc' | 'desc' = 'desc';

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 10;
}
