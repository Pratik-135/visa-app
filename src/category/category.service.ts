import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/app-prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoryService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createCategoryDto: CreateCategoryDto) {
    const { name, slug } = createCategoryDto;

    // Check for existing category by name
    const existingByName = await this.prisma.category.findFirst({
      where: { name },
    });
    if (existingByName) {
      throw new ConflictException(`Category with name "${name}" already exists`,);
    }

    // Check for existing category by slug (if slug is part of CreateCategoryDto)
    if (slug) { 
      const existingBySlug = await this.prisma.category.findUnique({
        where: { slug },
      });
      if (existingBySlug) {
        throw new ConflictException(`Category with slug "${slug}" already exists`,);
      }
    }

    return this.prisma.category.create({
      data: {
        name,
        slug, // Include slug if it's part of the DTO
      },
    });
  }

  async findAll() {
    return this.prisma.category.findMany();
  }

  async findOne(id: number) {
    const category = await this.prisma.category.findUnique({
      where: { id },
    });
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  async findBySlug(slug: string) {
    const category = await this.prisma.category.findUnique({
      where: { slug },
    });
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  async update(id: number, updateCategoryDto: UpdateCategoryDto) {
    await this.findOne(id); // throws if not found
    return this.prisma.category.update({
      where: { id },
      data: updateCategoryDto,
    });
  }

  async remove(id: number) {
    await this.findOne(id); // throws if not found
    return this.prisma.category.delete({
      where: { id },
    });
  }
}
