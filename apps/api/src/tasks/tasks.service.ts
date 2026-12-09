import { Injectable } from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { UserContextService } from '../common/context/user-context.service.js';
import { QueryTaskDto } from './dto/query-task.dto.js';
import { parseDate, parseTime } from '../common/utils/date.util.js';

@Injectable()
export class TasksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly userContext: UserContextService
  ) { }
  create(createTaskDto: CreateTaskDto) {
    return this.prisma.task.create({
      data: {
        ...createTaskDto,
        user: {
          connect: {
            id: this.userContext.getUserId()
          }
        }
      }
    });
  }

  findAll(queryTaskDto: QueryTaskDto) {
    return this.prisma.task.findMany({
      where: {
        date: queryTaskDto.date,
        userId: this.userContext.getUserId()
      },
      orderBy: {
        time: "asc"
      }
    });
  }

  update(id: number, updateTaskDto: UpdateTaskDto) {
    return `This action updates a #${id} task`;
  }

  remove(id: number) {
    return `This action removes a #${id} task`;
  }
}
