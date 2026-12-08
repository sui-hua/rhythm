import { Injectable } from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { UserContextService } from '../common/context/user-context.service.js';

@Injectable()
export class CategoriesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly userContext: UserContextService
  ) { }
  create(createCategoryDto: CreateCategoryDto) {
    return this.prisma.category.create({
      data: {
        ...createCategoryDto,
        user: {
          connect: {
            id: this.userContext.getUserId()
          }
        }
      }
    });
  }

  findAll() {
    return this.prisma.category.findMany({
      where: {
        userId: this.userContext.getUserId()
      },
      orderBy: { sortOrder: 'asc' }
    });
  }

  update(id: string, updateCategoryDto: UpdateCategoryDto) {
    return this.prisma.category.updateMany({
      data: updateCategoryDto,
      where: {
        id,
        userId: this.userContext.getUserId()
      }
    });
  }

  remove(id: string) {
    return this.prisma.category.deleteMany({
      where: {
        id,
        userId: this.userContext.getUserId()
      }
    })
  }
}
