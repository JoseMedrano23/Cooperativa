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
import { MarcaService } from '../services/marca.service';
import { CreateMarcaDto } from '../dto/create-marca.dto';
import { UpdateMarcaDto } from '../dto/update-marca.dto';

@ApiTags('Marcas')
@Controller('marca')
export class MarcaController {
  constructor(private readonly marcaService: MarcaService) {}

  @Post()
  @ApiOperation({ summary: 'Crear una nueva marca' })
  @ApiResponse({
    status: 201,
    description: 'Marca creada exitosamente',
  })
  @ApiResponse({
    status: 400,
    description: 'Datos inválidos',
  })
  @ApiResponse({
    status: 409,
    description: 'La marca ya existe',
  })
  create(@Body() createMarcaDto: CreateMarcaDto) {
    return this.marcaService.create(createMarcaDto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todas las marcas' })
  @ApiResponse({
    status: 200,
    description: 'Lista de marcas obtenida exitosamente',
  })
  findAll() {
    return this.marcaService.findAll();
  }

  @Get('activas')
  @ApiOperation({ summary: 'Obtener solo las marcas activas' })
  @ApiResponse({
    status: 200,
    description: 'Lista de marcas activas obtenida exitosamente',
  })
  findAllActive() {
    return this.marcaService.findAllActive();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener una marca por ID' })
  @ApiParam({
    name: 'id',
    description: 'ID de la marca',
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Marca encontrada',
  })
  @ApiResponse({
    status: 404,
    description: 'Marca no encontrada',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.marcaService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar una marca' })
  @ApiParam({
    name: 'id',
    description: 'ID de la marca',
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Marca actualizada exitosamente',
  })
  @ApiResponse({
    status: 404,
    description: 'Marca no encontrada',
  })
  @ApiResponse({
    status: 409,
    description: 'El nombre de la marca ya existe',
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateMarcaDto: UpdateMarcaDto,
  ) {
    return this.marcaService.update(id, updateMarcaDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Desactivar una marca (soft delete)' })
  @ApiParam({
    name: 'id',
    description: 'ID de la marca',
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Marca desactivada exitosamente',
  })
  @ApiResponse({
    status: 404,
    description: 'Marca no encontrada',
  })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.marcaService.remove(id);
  }

  @Delete(':id/hard')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Eliminar permanentemente una marca' })
  @ApiParam({
    name: 'id',
    description: 'ID de la marca',
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Marca eliminada permanentemente',
  })
  @ApiResponse({
    status: 400,
    description: 'No se puede eliminar - tiene productos asociados',
  })
  @ApiResponse({
    status: 404,
    description: 'Marca no encontrada',
  })
  hardDelete(@Param('id', ParseIntPipe) id: number) {
    return this.marcaService.hardDelete(id);
  }

  @Patch(':id/activar')
  @ApiOperation({ summary: 'Activar una marca' })
  @ApiParam({
    name: 'id',
    description: 'ID de la marca',
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Marca activada exitosamente',
  })
  @ApiResponse({
    status: 404,
    description: 'Marca no encontrada',
  })
  activate(@Param('id', ParseIntPipe) id: number) {
    return this.marcaService.activate(id);
  }
}