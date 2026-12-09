import { Injectable } from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { UserContextService } from '../common/context/user-context.service.js';
import { QueryTaskDto } from './dto/query-task.dto.js';
import { ToggleTaskDto } from './dto/toggle-task.dto.js';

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

  update(id: string, updateTaskDto: UpdateTaskDto) {
    return this.prisma.task.update({
      data: { ...updateTaskDto },
      where: {
        id,
        userId: this.userContext.getUserId()
      }
    });
  }

  toggle(id: string, toggleTaskDto: ToggleTaskDto) {
    return this.prisma.task.update({
      data: {
        ...toggleTaskDto
      },
      where: {
        id,
        userId: this.userContext.getUserId()
      },
      select: {
        id: true,
        completed: true
      }
    })
  }

  async remove(id: string) {
    await this.prisma.task.delete({
      where: {
        id,
        userId: this.userContext.getUserId()
      }
    });
  }

}
