import {
  IsString,
  IsNotEmpty,
  MaxLength,
  IsOptional,
  IsBoolean,
  IsNumber,
  IsPositive,
  Min,
  IsInt,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateProductoDto {
  @ApiProperty({
    description: 'Nombre del producto',
    example: 'Samsung Galaxy S24',
    maxLength: 150,
  })
  @IsString()
  @IsNotEmpty({ message: 'El nombre del producto es obligatorio' })
  @MaxLength(150, { message: 'El nombre del producto no puede exceder 150 caracteres' })
  nombreProducto: string;

  @ApiPropertyOptional({
    description: 'Descripción del producto',
    example: 'Smartphone de última generación con 256GB de almacenamiento',
  })
  @IsString()
  @IsOptional()
  descripcion?: string;

  @ApiProperty({
    description: 'Precio del producto',
    example: 899.99,
    minimum: 0,
  })
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'El precio debe ser un número con máximo 2 decimales' },
  )
  @IsPositive({ message: 'El precio debe ser un número positivo' })
  @Min(0, { message: 'El precio no puede ser negativo' })
  @Type(() => Number)
  precio: number;

  @ApiProperty({
    description: 'Cantidad en stock del producto',
    example: 50,
    minimum: 0,
    default: 0,
  })
  @IsInt({ message: 'El stock debe ser un número entero' })
  @Min(0, { message: 'El stock no puede ser negativo' })
  @Type(() => Number)
  stock: number;

  @ApiProperty({
    description: 'ID de la marca del producto',
    example: 1,
  })
  @IsInt({ message: 'El ID de marca debe ser un número entero' })
  @IsPositive({ message: 'El ID de marca debe ser un número positivo' })
  @Type(() => Number)
  idMarca: number;

  @ApiProperty({
    description: 'ID de la categoría del producto',
    example: 1,
  })
  @IsInt({ message: 'El ID de categoría debe ser un número entero' })
  @IsPositive({ message: 'El ID de categoría debe ser un número positivo' })
  @Type(() => Number)
  idCategoria: number;

  @ApiPropertyOptional({
    description: 'Estado activo del producto',
    example: true,
    default: true,
  })
  @IsBoolean()
  @IsOptional()
  activo?: boolean;
}