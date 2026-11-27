import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class UpdateGadgetDto {
  @IsOptional()
  @IsString({ message: 'title має бути рядком' })
  @IsNotEmpty({ message: 'title не може бути порожнім' })
  @MinLength(3, { message: 'title має містити щонайменше 3 символи' })
  @MaxLength(100, { message: 'title має містити не більше 100 символів' })
  readonly title?: string;

  @IsOptional()
  @IsNumber({}, { message: 'price має бути числом' })
  @IsPositive({ message: 'price must be a positive number' })
  readonly price?: number;

  @IsOptional()
  @IsInt({ message: 'warrantyMonths має бути цілим числом' })
  @Min(1, { message: 'warrantyMonths must not be less than 1' })
  @Max(60, { message: 'warrantyMonths must not be greater than 60' })
  readonly warrantyMonths?: number;

  @IsOptional()
  @IsString({ message: 'cpu має бути рядком' })
  @IsNotEmpty({ message: 'cpu не може бути порожнім' })
  readonly cpu?: string;

  @IsOptional()
  @IsInt({ message: 'ramGb має бути цілим числом' })
  @Min(2, { message: 'ramGb must not be less than 2' })
  readonly ramGb?: number;

  @IsOptional()
  @IsInt({ message: 'stock має бути цілим числом' })
  @Min(0, { message: "stock не може бути від'ємним" })
  readonly stock?: number;

  @IsOptional()
  @IsString({ message: 'description має бути рядком' })
  @MaxLength(500)
  readonly description?: string;
}
