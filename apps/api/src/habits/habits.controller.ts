import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { HabitsService } from './habits.service.js';
import { CreateHabitDto } from './dto/create-habit.dto.js';
import { UpdateHabitDto } from './dto/update-habit.dto.js';
import { ZodResponse } from 'nestjs-zod';
import { HabitDetailResponseDto, HabitListResponseDto, HabitResponseDto } from './dto/habit-response.dto.js';
import { ArchiveHabitDto } from './dto/archive-habit.dto.js';
import { QueryHabitLogDto, SaveHabitLogDto } from './dto/habit-log.dto.js';
import { HabitLogResponseDto } from './dto/habit-log-response.dto.js';

@Controller('habits')
export class HabitsController {

  constructor(private readonly habitsService: HabitsService) { }

  @Post()
  @ZodResponse({ type: HabitResponseDto })
  create(@Body() createHabitDto: CreateHabitDto) {
    return this.habitsService.create(createHabitDto);
  }

  @Get()
  @ZodResponse({ type: [HabitListResponseDto] })
  findAll() {
    return this.habitsService.findAll();
  }

  @Get(':id')
  @ZodResponse({ type: HabitDetailResponseDto })
  findOne(@Param('id') id: string) {
    return this.habitsService.findOne(id);
  }

  @Patch(':id')
  @ZodResponse({ type: HabitResponseDto })
  update(@Param('id') id: string, @Body() updateHabitDto: UpdateHabitDto) {
    return this.habitsService.update(id, updateHabitDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.habitsService.remove(id);
  }

  @Patch(':id/archive')
  archive(@Param('id') id: string, @Body() archiveHabitDto: ArchiveHabitDto) {
    return this.habitsService.archive(id, archiveHabitDto)
  }

  @Post(':id/logs')
  @ZodResponse({ type: HabitLogResponseDto })
  saveLog(@Param('id') id: string, @Body() saveHabitLogDto: SaveHabitLogDto) {
    return this.habitsService.saveLog(id, saveHabitLogDto);
  }

  @Delete('/logs/:id')
  removeLog(@Param('id') id: string) {
    return this.habitsService.removeLog(id);
  }

  @Get(':id/logs')
  @ZodResponse({ type: [HabitLogResponseDto] })
  findLogs(@Param('id') id: string, @Query() queryHabitLogDto: QueryHabitLogDto) {
    return this.habitsService.findLogs(id, queryHabitLogDto);
  }
}
