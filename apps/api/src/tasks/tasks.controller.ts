import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { TasksService } from './tasks.service.js';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';
import { QueryTaskDto } from './dto/query-task.dto.js';
import { TaskResponseDto } from './dto/task-response.dto.js';
import { ZodResponse } from 'nestjs-zod';
import { ToggleTaskDto } from './dto/toggle-task.dto.js';

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) { }

  @Post()
  @ZodResponse({ type: TaskResponseDto })
  create(@Body() createTaskDto: CreateTaskDto) {
    return this.tasksService.create(createTaskDto);
  }

  @Get()
  @ZodResponse({ type: [TaskResponseDto] })
  findAll(@Query() queryTaskDto: QueryTaskDto) {
    return this.tasksService.findAll(queryTaskDto);
  }

  @Patch(':id')
  @ZodResponse({ type: TaskResponseDto })
  update(@Param('id') id: string, @Body() updateTaskDto: UpdateTaskDto) {
    return this.tasksService.update(id, updateTaskDto);
  }

  @Patch(':id/toggle')
  toggle(@Param('id') id: string, @Body() toggleTaskDto: ToggleTaskDto) {
    return this.tasksService.toggle(id, toggleTaskDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.tasksService.remove(id);
  }

}
