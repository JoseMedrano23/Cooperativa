import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Producto } from '../entities/producto.entity';
import { CreateProductoDto } from '../dto/create-producto.dto';
import { UpdateProductoDto } from '../dto/update-producto.dto';
import { Marca } from '../entities/marca.entity';
import { Categoria } from '../entities/categoria.entity';

@Injectable()
export class ProductoService {
  constructor(
    @InjectRepository(Producto)
    private readonly productoRepository: Repository<Producto>,
    @InjectRepository(Marca)
    private readonly marcaRepository: Repository<Marca>,
    @InjectRepository(Categoria)
    private readonly categoriaRepository: Repository<Categoria>,
  ) {}

  /**
   * Validar que la marca existe y está activa
   */
  private async validateMarca(idMarca: number): Promise<void> {
    const marca = await this.marcaRepository.findOne({
      where: { idMarca },
    });

    if (!marca) {
      throw new NotFoundException(`Marca con ID ${idMarca} no encontrada`);
    }

    if (!marca.activo) {
      throw new BadRequestException(`La marca con ID ${idMarca} está inactiva`);
    }
  }

  /**
   * Validar que la categoría existe y está activa
   */
  private async validateCategoria(idCategoria: number): Promise<void> {
    const categoria = await this.categoriaRepository.findOne({
      where: { idCategoria },
    });

    if (!categoria) {
      throw new NotFoundException(`Categoría con ID ${idCategoria} no encontrada`);
    }

    if (!categoria.activo) {
      throw new BadRequestException(`La categoría con ID ${idCategoria} está inactiva`);
    }
  }

  /**
   * Crear un nuevo producto
   */
  async create(createProductoDto: CreateProductoDto): Promise<Producto> {
    // Validar marca y categoría
    await this.validateMarca(createProductoDto.idMarca);
    await this.validateCategoria(createProductoDto.idCategoria);

    try {
      const producto = this.productoRepository.create(createProductoDto);
      return await this.productoRepository.save(producto);
    } catch (error) {
      throw new BadRequestException('Error al crear el producto');
    }
  }

  /**
   * Obtener todos los productos
   */
  async findAll(): Promise<Producto[]> {
    return await this.productoRepository.find({
      relations: ['marca', 'categoria'],
      order: {
        fechaRegistro: 'DESC',
      },
    });
  }

  /**
   * Obtener solo productos activos
   */
  async findAllActive(): Promise<Producto[]> {
    return await this.productoRepository.find({
      where: { activo: true },
      relations: ['marca', 'categoria'],
      order: {
        nombreProducto: 'ASC',
      },
    });
  }

  /**
   * Obtener productos por marca
   */
  async findByMarca(idMarca: number): Promise<Producto[]> {
    await this.validateMarca(idMarca);
    
    return await this.productoRepository.find({
      where: { idMarca },
      relations: ['marca', 'categoria'],
      order: {
        nombreProducto: 'ASC',
      },
    });
  }

  /**
   * Obtener productos por categoría
   */
  async findByCategoria(idCategoria: number): Promise<Producto[]> {
    await this.validateCategoria(idCategoria);
    
    return await this.productoRepository.find({
      where: { idCategoria },
      relations: ['marca', 'categoria'],
      order: {
        nombreProducto: 'ASC',
      },
    });
  }

  /**
   * Obtener productos con stock bajo
   */
  async findLowStock(limite: number = 10): Promise<Producto[]> {
    return await this.productoRepository
      .createQueryBuilder('producto')
      .leftJoinAndSelect('producto.marca', 'marca')
      .leftJoinAndSelect('producto.categoria', 'categoria')
      .where('producto.stock <= :limite', { limite })
      .andWhere('producto.activo = :activo', { activo: true })
      .orderBy('producto.stock', 'ASC')
      .getMany();
  }

  /**
   * Obtener un producto por ID
   */
  async findOne(id: number): Promise<Producto> {
    const producto = await this.productoRepository.findOne({
      where: { idProducto: id },
      relations: ['marca', 'categoria'],
    });

    if (!producto) {
      throw new NotFoundException(`Producto con ID ${id} no encontrado`);
    }

    return producto;
  }

  /**
   * Actualizar un producto
   */
  async update(
    id: number,
    updateProductoDto: UpdateProductoDto,
  ): Promise<Producto> {
    const producto = await this.findOne(id);

    // Validar marca si se está actualizando
    if (updateProductoDto.idMarca) {
      await this.validateMarca(updateProductoDto.idMarca);
    }

    // Validar categoría si se está actualizando
    if (updateProductoDto.idCategoria) {
      await this.validateCategoria(updateProductoDto.idCategoria);
    }

    try {
      Object.assign(producto, updateProductoDto);
      return await this.productoRepository.save(producto);
    } catch (error) {
      throw new BadRequestException('Error al actualizar el producto');
    }
  }

  /**
   * Actualizar el stock de un producto
   */
  async updateStock(id: number, cantidad: number): Promise<Producto> {
    const producto = await this.findOne(id);

    if (cantidad < 0) {
      throw new BadRequestException('La cantidad no puede ser negativa');
    }

    producto.stock = cantidad;
    return await this.productoRepository.save(producto);
  }

  /**
   * Incrementar el stock de un producto
   */
  async incrementStock(id: number, cantidad: number): Promise<Producto> {
    const producto = await this.findOne(id);

    if (cantidad <= 0) {
      throw new BadRequestException('La cantidad debe ser mayor a cero');
    }

    producto.stock += cantidad;
    return await this.productoRepository.save(producto);
  }

  /**
   * Decrementar el stock de un producto
   */
  async decrementStock(id: number, cantidad: number): Promise<Producto> {
    const producto = await this.findOne(id);

    if (cantidad <= 0) {
      throw new BadRequestException('La cantidad debe ser mayor a cero');
    }

    if (producto.stock < cantidad) {
      throw new BadRequestException(
        `Stock insuficiente. Stock actual: ${producto.stock}`,
      );
    }

    producto.stock -= cantidad;
    return await this.productoRepository.save(producto);
  }

  /**
   * Eliminar (desactivar) un producto
   */
  async remove(id: number): Promise<{ message: string }> {
    const producto = await this.findOne(id);
    
    // Soft delete - solo desactivar
    producto.activo = false;
    await this.productoRepository.save(producto);

    return { message: `Producto con ID ${id} desactivado exitosamente` };
  }

  /**
   * Eliminar permanentemente un producto
   */
  async hardDelete(id: number): Promise<{ message: string }> {
    const producto = await this.findOne(id);

    try {
      await this.productoRepository.remove(producto);
      return { message: `Producto con ID ${id} eliminado permanentemente` };
    } catch (error) {
      throw new BadRequestException('Error al eliminar el producto');
    }
  }

  /**
   * Activar un producto
   */
  async activate(id: number): Promise<Producto> {
    const producto = await this.findOne(id);
    producto.activo = true;
    return await this.productoRepository.save(producto);
  }
}