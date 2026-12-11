import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ZodResponse } from 'nestjs-zod';
import { CreateGoalDayDto } from './dto/create-goal-day.dto.js';
import { CreateGoalDto } from './dto/create-goal.dto.js';
import { GoalDayResponseDto, ToggleGoalDayResponseDto } from './dto/goal-day-response.dto.js';
import { GoalMonthResponseDto } from './dto/goal-month-response.dto.js';
import { GoalListResponseDto, GoalResponseDto } from './dto/goal-response.dto.js';
import { ToggleGoalDayDto } from './dto/toggle-goal-day.dto.js';
import { UpdateGoalMonthDto } from './dto/update-goal-month.dto.js';
import { UpdateGoalDto } from './dto/update-goal.dto.js';
import { GoalsService } from './goals.service.js';

@Controller('goals')
export class GoalsController {
  constructor(private readonly goalsService: GoalsService) {}

  @Post()
  @ZodResponse({ type: GoalResponseDto })
  create(@Body() createGoalDto: CreateGoalDto) {
    return this.goalsService.create(createGoalDto);
  }

  @Get()
  @ZodResponse({ type: [GoalListResponseDto] })
  findAll() {
    return this.goalsService.findAll();
  }

  @Patch('months/:id')
  @ZodResponse({ type: GoalMonthResponseDto })
  updateMonth(@Param('id') id: string, @Body() updateGoalMonthDto: UpdateGoalMonthDto) {
    return this.goalsService.updateMonth(id, updateGoalMonthDto);
  }

  @Get('months/:monthId/days')
  @ZodResponse({ type: [GoalDayResponseDto] })
  findDays(@Param('monthId') monthId: string) {
    return this.goalsService.findDays(monthId);
  }

  @Post('months/:monthId/days')
  @ZodResponse({ type: GoalDayResponseDto })
  createDay(@Param('monthId') monthId: string, @Body() createGoalDayDto: CreateGoalDayDto) {
    return this.goalsService.createDay(monthId, createGoalDayDto);
  }

  @Patch('days/:id/toggle')
  @ZodResponse({ type: ToggleGoalDayResponseDto })
  toggleDay(@Param('id') id: string, @Body() toggleGoalDayDto: ToggleGoalDayDto) {
    return this.goalsService.toggleDay(id, toggleGoalDayDto);
  }

  @Get(':goalId/months')
  @ZodResponse({ type: [GoalMonthResponseDto] })
  findMonths(@Param('goalId') goalId: string) {
    return this.goalsService.findMonths(goalId);
  }

  @Get(':id')
  @ZodResponse({ type: GoalResponseDto })
  findOne(@Param('id') id: string) {
    return this.goalsService.findOne(id);
  }

  @Patch(':id')
  @ZodResponse({ type: GoalResponseDto })
  update(@Param('id') id: string, @Body() updateGoalDto: UpdateGoalDto) {
    return this.goalsService.update(id, updateGoalDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.goalsService.remove(id);
  }
}
