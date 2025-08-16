import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { PaginationDto } from 'src/common/common.dto';
import { ArticleService } from './article.service';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { Permissions } from 'src/user-management/guard/permission/permission.decorator';
import { ROUTE_PERMS } from 'src/constants/perms';
import { JwtGuard } from 'src/user-management/guard';
import { PermissionGuard } from 'src/user-management/guard/permission/permission.guard';
import {
  CUI,
  CurrentUser,
} from 'src/user-management/decorator/current-user.decorator';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { BlogArticleDto } from './dto';

@Controller('articles')
@ApiTags('Article')
@ApiBearerAuth('JWT')
export class ArticleController {
  constructor(private readonly articleService: ArticleService) {}

  @Permissions(ROUTE_PERMS.ARTICLE.WRITE)
  @UseGuards(JwtGuard, PermissionGuard)
  @Post()
  create(@Body() dto: CreateArticleDto, @CurrentUser() cu: CUI) {
    dto.authorId = cu.uuid;
    return this.articleService.create(dto);
  }

  @Get('blog')
  blogArticles(@Query() query: BlogArticleDto) {
    return this.articleService.blogList(query);
  }

  @Get()
  findAll(@Query() query: PaginationDto) {
    return this.articleService.findAll(query);
  }

  @Get(':slug/details')
  findBySlugUrl(@Param('slug') slug: string) {
    return this.articleService.findBySlug(slug);
  }

  @Get(':uuid')
  findOne(@Param('uuid') uuid: string) {
    return this.articleService.findOne(uuid);
  }

  @Permissions(ROUTE_PERMS.ARTICLE.WRITE)
  @UseGuards(JwtGuard, PermissionGuard)
  @Patch(':uuid')
  update(@Param('uuid') uuid: string, @Body() dto: UpdateArticleDto) {
    return this.articleService.update(uuid, dto);
  }
}
