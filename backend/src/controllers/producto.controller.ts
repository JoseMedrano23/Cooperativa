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
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { ProductoService } from '../services/producto.service';
import { CreateProductoDto } from '../dto/create-producto.dto';
import { UpdateProductoDto } from '../dto/update-producto.dto';

@ApiTags('Productos')
@Controller('producto')
export class ProductoController {
  constructor(private readonly productoService: ProductoService) {}

  @Post()
  @ApiOperation({ summary: 'Crear un nuevo producto' })
  @ApiResponse({
    status: 201,
    description: 'Producto creado exitosamente',
  })
  @ApiResponse({
    status: 400,
    description: 'Datos inválidos o marca/categoría inactiva',
  })
  @ApiResponse({
    status: 404,
    description: 'Marca o categoría no encontrada',
  })
  create(@Body() createProductoDto: CreateProductoDto) {
    return this.productoService.create(createProductoDto);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los productos' })
  @ApiResponse({
    status: 200,
    description: 'Lista de productos obtenida exitosamente',
  })
  findAll() {
    return this.productoService.findAll();
  }

  @Get('activos')
  @ApiOperation({ summary: 'Obtener solo los productos activos' })
  @ApiResponse({
    status: 200,
    description: 'Lista de productos activos obtenida exitosamente',
  })
  findAllActive() {
    return this.productoService.findAllActive();
  }

  @Get('marca/:idMarca')
  @ApiOperation({ summary: 'Obtener productos por marca' })
  @ApiParam({
    name: 'idMarca',
    description: 'ID de la marca',
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de productos de la marca obtenida exitosamente',
  })
  @ApiResponse({
    status: 404,
    description: 'Marca no encontrada',
  })
  findByMarca(@Param('idMarca', ParseIntPipe) idMarca: number) {
    return this.productoService.findByMarca(idMarca);
  }

  @Get('categoria/:idCategoria')
  @ApiOperation({ summary: 'Obtener productos por categoría' })
  @ApiParam({
    name: 'idCategoria',
    description: 'ID de la categoría',
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de productos de la categoría obtenida exitosamente',
  })
  @ApiResponse({
    status: 404,
    description: 'Categoría no encontrada',
  })
  findByCategoria(@Param('idCategoria', ParseIntPipe) idCategoria: number) {
    return this.productoService.findByCategoria(idCategoria);
  }

  @Get('stock-bajo')
  @ApiOperation({ summary: 'Obtener productos con stock bajo' })
  @ApiQuery({
    name: 'limite',
    required: false,
    description: 'Límite de stock para considerar bajo',
    type: 'number',
    example: 10,
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de productos con stock bajo obtenida exitosamente',
  })
  findLowStock(@Query('limite', ParseIntPipe) limite?: number) {
    return this.productoService.findLowStock(limite);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un producto por ID' })
  @ApiParam({
    name: 'id',
    description: 'ID del producto',
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Producto encontrado',
  })
  @ApiResponse({
    status: 404,
    description: 'Producto no encontrado',
  })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productoService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar un producto' })
  @ApiParam({
    name: 'id',
    description: 'ID del producto',
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Producto actualizado exitosamente',
  })
  @ApiResponse({
    status: 404,
    description: 'Producto, marca o categoría no encontrada',
  })
  @ApiResponse({
    status: 400,
    description: 'Datos inválidos o marca/categoría inactiva',
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProductoDto: UpdateProductoDto,
  ) {
    return this.productoService.update(id, updateProductoDto);
  }

  @Patch(':id/stock')
  @ApiOperation({ summary: 'Actualizar el stock de un producto' })
  @ApiParam({
    name: 'id',
    description: 'ID del producto',
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Stock actualizado exitosamente',
  })
  @ApiResponse({
    status: 404,
    description: 'Producto no encontrado',
  })
  @ApiResponse({
    status: 400,
    description: 'Cantidad inválida',
  })
  updateStock(
    @Param('id', ParseIntPipe) id: number,
    @Body('cantidad', ParseIntPipe) cantidad: number,
  ) {
    return this.productoService.updateStock(id, cantidad);
  }

  @Patch(':id/stock/incrementar')
  @ApiOperation({ summary: 'Incrementar el stock de un producto' })
  @ApiParam({
    name: 'id',
    description: 'ID del producto',
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Stock incrementado exitosamente',
  })
  @ApiResponse({
    status: 404,
    description: 'Producto no encontrado',
  })
  @ApiResponse({
    status: 400,
    description: 'Cantidad inválida',
  })
  incrementStock(
    @Param('id', ParseIntPipe) id: number,
    @Body('cantidad', ParseIntPipe) cantidad: number,
  ) {
    return this.productoService.incrementStock(id, cantidad);
  }

  @Patch(':id/stock/decrementar')
  @ApiOperation({ summary: 'Decrementar el stock de un producto' })
  @ApiParam({
    name: 'id',
    description: 'ID del producto',
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Stock decrementado exitosamente',
  })
  @ApiResponse({
    status: 404,
    description: 'Producto no encontrado',
  })
  @ApiResponse({
    status: 400,
    description: 'Cantidad inválida o stock insuficiente',
  })
  decrementStock(
    @Param('id', ParseIntPipe) id: number,
    @Body('cantidad', ParseIntPipe) cantidad: number,
  ) {
    return this.productoService.decrementStock(id, cantidad);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Desactivar un producto (soft delete)' })
  @ApiParam({
    name: 'id',
    description: 'ID del producto',
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Producto desactivado exitosamente',
  })
  @ApiResponse({
    status: 404,
    description: 'Producto no encontrado',
  })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.productoService.remove(id);
  }

  @Delete(':id/hard')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Eliminar permanentemente un producto' })
  @ApiParam({
    name: 'id',
    description: 'ID del producto',
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Producto eliminado permanentemente',
  })
  @ApiResponse({
    status: 404,
    description: 'Producto no encontrado',
  })
  hardDelete(@Param('id', ParseIntPipe) id: number) {
    return this.productoService.hardDelete(id);
  }

  @Patch(':id/activar')
  @ApiOperation({ summary: 'Activar un producto' })
  @ApiParam({
    name: 'id',
    description: 'ID del producto',
    type: 'number',
  })
  @ApiResponse({
    status: 200,
    description: 'Producto activado exitosamente',
  })
  @ApiResponse({
    status: 404,
    description: 'Producto no encontrado',
  })
  activate(@Param('id', ParseIntPipe) id: number) {
    return this.productoService.activate(id);
  }
}