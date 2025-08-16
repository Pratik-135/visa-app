import { Get, Injectable, Query } from '@nestjs/common';
import { PrismaService } from 'src/app-prisma/prisma.service';
import { BlogArticleDto } from './dto';
import { generateSlug } from 'src/utils';
import { PaginationDto } from 'src/common/common.dto';
import { paginate } from 'src/utils/paginate';
import { PERPAGE_ITEMS } from 'src/constants';
import { UpdateArticleDto } from './dto/update-article.dto';
import { CreateArticleDto } from './dto/create-article.dto';

@Injectable()
export class ArticleService {
  constructor(private readonly prisma: PrismaService) {}
  async create(dto: CreateArticleDto) {
    if (!dto.categories) throw new Error('Category names are required');
    if (!dto.authorId) throw new Error('Author ID is required');

    const article = await this.prisma.article.create({
      data: {
        title: dto.title,
        content: dto.content,
        excerpt: dto.excerpt,
        slug: generateSlug(dto.title),
        imageUrl: dto.imageUrl,
        published: dto.published ?? false,
        country: dto.country,
        authorId: dto.authorId,
      },
    });

    await Promise.all(
      dto.categories.map(async (categoryName) => {
        const category = await this.prisma.category.findFirst({
          where: { name: categoryName },
        });
        if (!category) {
          throw new Error(`Category with name "${categoryName}" not found`);
        }
        await this.prisma.articleCategory.create({
          data: {
            articleId: article.id,
            categoryId: category.id,
          },
        });
      }),
    );

    return this.prisma.article.findUnique({
      where: { id: article.id },
      include: {
        ArticleCategory: {
          include: { category: true }, // Include related Category
        },
        author: true,
      },
    });
  }

  blogList(query: BlogArticleDto) {
    const { page, perPage, search, category, country } = query;

    const filter: any = { published: true };

    if (search) {
      filter.title = {
        contains: search,
        mode: 'insensitive',
      };
    }
    if (category) {
      filter.ArticleCategory = {
        some: {
          category: {
            name: category,
          },
        },
      };
    }

    if (country) {
      filter.country = country;
    }

    return paginate(
      this.prisma.article,
      {
        where: filter,
        orderBy: { createdAt: 'desc' },
        select: {
          uuid: true,
          title: true,
          excerpt: true,
          slug: true,
          imageUrl: true,
          country: true,
          createdAt: true,
          updatedAt: true,
          ArticleCategory: {
            select: {
              category: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
      },
      {
        page: page || 1,
        perPage: perPage || PERPAGE_ITEMS,
      },
    );
  }

  findAll(query: PaginationDto) {
    const { page, perPage, search, country } = query;
    const filter = {} as any;
    if (search) {
      filter.title = {
        contains: search,
        mode: 'insensitive',
      };
    }
    if (country) {
      filter.country = country;
    }
    return paginate(
      this.prisma.article,
      {
        where: filter,
        orderBy: { createdAt: 'desc' },
        include: {
          author: {
            select: {
              uuid: true,
              name: true,
            },
          },
          ArticleCategory: {
            select: {
              category: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
      },
      {
        page: page || 1,
        perPage: perPage || PERPAGE_ITEMS,
      },
    );
  }

  findOne(uuid: string) {
    return this.prisma.article.findUnique({
      where: { uuid },
      include: {
        ArticleCategory: {
          select: {
            category: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });
  }

  findBySlug(slug: string) {
    return this.prisma.article.findUnique({
      where: { slug },
      include: {
        ArticleCategory: {
          select: {
            category: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });
  }
  async update(uuid: string, dto: UpdateArticleDto) {
    if (dto.title) dto.slug = generateSlug(dto.title);

    // Extract categories from dto
    const { categories, ...rest } = dto;

    // Update the article (without categories)
    const updatedArticle = await this.prisma.article.update({
      where: { uuid },
      data: rest,
    });

    if (categories) {
      // Remove existing articleCategories
      await this.prisma.articleCategory.deleteMany({
        where: { articleId: updatedArticle.id },
      });

      // Add new articleCategories
      for (const categoryName of categories) {
        const category = await this.prisma.category.findFirst({
          where: { name: categoryName },
        });
        if (category) {
          await this.prisma.articleCategory.create({
            data: {
              articleId: updatedArticle.id,
              categoryId: category.id,
            },
          });
        }
      }
    }

    // Return the updated article with categories
    return this.prisma.article.findUnique({
      where: { id: updatedArticle.id },
      include: {
        ArticleCategory: { include: { category: true } },
        author: true,
      },
    });
  }

  @Get('blog')
  blogArticles(@Query() query: BlogArticleDto) {
    return this.blogList(query);
  }
}
