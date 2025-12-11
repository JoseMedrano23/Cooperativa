import { IsString, IsNotEmpty, MaxLength, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateMarcaDto {
  @ApiProperty({
    description: 'Nombre de la marca',
    example: 'Samsung',
    maxLength: 100,
  })
  @IsString()
  @IsNotEmpty({ message: 'El nombre de la marca es obligatorio' })
  @MaxLength(100, { message: 'El nombre de la marca no puede exceder 100 caracteres' })
  nombreMarca: string;

  @ApiPropertyOptional({
    description: 'Estado activo de la marca',
    example: true,
    default: true,
  })
  @IsBoolean()
  @IsOptional()
  activo?: boolean;
}