import { IsEmail, IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class CreateOrderDto {
  @IsString({ message: 'productId має бути рядком' })
  @IsNotEmpty({ message: "productId є обов'язковим" })
  readonly productId: string;

  @IsInt({ message: 'quantity має бути цілим числом' })
  @Min(1, { message: 'quantity must not be less than 1' })
  readonly quantity: number;

  @IsEmail({}, { message: 'Некоректний формат email' })
  readonly customerEmail: string;
}
