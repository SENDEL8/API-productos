import { Type } from 'class-transformer';
import { IsIn, IsNumber, IsOptional, IsString, Min, ValidateNested } from 'class-validator';
import { FilterProductsDto } from './filter-products.dto';

export class SearchProductsDto {
  @IsOptional()
  @IsNumber()
  @Min(1)
  page: number = 1;

  @IsOptional()
  @IsNumber()
  @Min(1)
  limit: number = 10;

  @IsOptional()
  @IsString()
  sortBy: string = 'id';

  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  order: 'ASC' | 'DESC' = 'ASC';

  @IsOptional()
  @ValidateNested()
  @Type(() => FilterProductsDto)
  filters?: FilterProductsDto;
}