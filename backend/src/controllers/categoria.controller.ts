import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';
import { CategoriaService } from '../services/categoria.service';
import { CreateCategoriaDto } from '../dto/create-categoria.dto';
import { UpdateCategoriaDto } from '../dto/update-categoria.dto';

@ApiTags('Categorías')
@Controller('categoria')
export class CategoriaController {
  constructor(private readonly categoriaService: CategoriaService) {}

  @Post()
  @ApiOperation({ summary: 'Crear una nueva categoría' })
  @ApiResponse({
    status: 201,
    description: 'Categoría creada exitosamente',
  })
  @ApiResponse({
    status: 400,
    description: 'Datos inválidos',
  })
  @ApiResponse({
    status: 409,
    description: 'La categoría ya existe',
  })
  create(@Body() createCategoriaDto: CreateCategoriaDto) {
    return this.categoriaService.create(createCategoriaDto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todas las categorías' })
  @ApiResponse({
    status: 200,
    description: 'Lista de categorías obtenida exitosamente',
  })
  findAll() {
    return this.categoriaService.findAll();
  }

  @Get('activas')
  @ApiOperation({ summary: 'Obtener solo las categorías activas' })
  @ApiResponse({
    status: 200,
    description: 'Lista de categorías activas obtenida exitosamente',
  })
  findAllActive() {
    return this.categoriaService.findAllActive();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener una categoría por ID' })
  @ApiParam({
    name: 'id',
    description: 'ID de la categoría',
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Categoría encontrada',
  })
  @ApiResponse({
    status: 404,
    description: 'Categoría no encontrada',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.categoriaService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar una categoría' })
  @ApiParam({
    name: 'id',
    description: 'ID de la categoría',
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Categoría actualizada exitosamente',
  })
  @ApiResponse({
    status: 404,
    description: 'Categoría no encontrada',
  })
  @ApiResponse({
    status: 409,
    description: 'El nombre de la categoría ya existe',
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCategoriaDto: UpdateCategoriaDto,
  ) {
    return this.categoriaService.update(id, updateCategoriaDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Desactivar una categoría (soft delete)' })
  @ApiParam({
    name: 'id',
    description: 'ID de la categoría',
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Categoría desactivada exitosamente',
  })
  @ApiResponse({
    status: 404,
    description: 'Categoría no encontrada',
  })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.categoriaService.remove(id);
  }

  @Delete(':id/hard')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Eliminar permanentemente una categoría' })
  @ApiParam({
    name: 'id',
    description: 'ID de la categoría',
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Categoría eliminada permanentemente',
  })
  @ApiResponse({
    status: 400,
    description: 'No se puede eliminar - tiene productos asociados',
  })
  @ApiResponse({
    status: 404,
    description: 'Categoría no encontrada',
  })
  hardDelete(@Param('id', ParseIntPipe) id: number) {
    return this.categoriaService.hardDelete(id);
  }

  @Patch(':id/activar')
  @ApiOperation({ summary: 'Activar una categoría' })
  @ApiParam({
    name: 'id',
    description: 'ID de la categoría',
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Categoría activada exitosamente',
  })
  @ApiResponse({
    status: 404,
    description: 'Categoría no encontrada',
  })
  activate(@Param('id', ParseIntPipe) id: number) {
    return this.categoriaService.activate(id);
  }
}