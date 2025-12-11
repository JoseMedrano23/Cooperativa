import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Categoria } from '../entities/categoria.entity';
import { CreateCategoriaDto } from '../dto/create-categoria.dto';
import { UpdateCategoriaDto } from '../dto/update-categoria.dto';

@Injectable()
export class CategoriaService {
  private readonly logger = new Logger(CategoriaService.name);

  constructor(
    @InjectRepository(Categoria)
    private readonly categoriaRepository: Repository<Categoria>,
  ) {
    this.logger.log('CategoriaService inicializado correctamente');
  }


  async create(createCategoriaDto: CreateCategoriaDto): Promise<Categoria> {
    try {
      this.logger.log(`Creando categoría: ${createCategoriaDto.nombreCategoria}`);
      const categoria = this.categoriaRepository.create(createCategoriaDto);
      const savedCategoria = await this.categoriaRepository.save(categoria);
      this.logger.log(`Categoría creada con ID: ${savedCategoria.idCategoria}`);
      return savedCategoria;
    } catch (error) {
      this.logger.error(`Error al crear categoría: ${error.message}`);
      if (error.code === 'ER_DUP_ENTRY') {
        throw new ConflictException(
          `La categoría con el nombre "${createCategoriaDto.nombreCategoria}" ya existe`,
        );
      }
      throw new BadRequestException('Error al crear la categoría');
    }
  }

  async findAll(): Promise<Categoria[]> {
    try {
      this.logger.log('Obteniendo todas las categorías...');
      const categorias = await this.categoriaRepository.find({
        order: {
          fechaRegistro: 'DESC',
        },
      });
      this.logger.log(`Se encontraron ${categorias.length} categorías`);
      return categorias;
    } catch (error) {
      this.logger.error(`Error al obtener categorías: ${error.message}`);
      throw new BadRequestException('Error al obtener las categorías');
    }
  }

  async findAllActive(): Promise<Categoria[]> {
    try {
      this.logger.log('Obteniendo categorías activas...');
      const categorias = await this.categoriaRepository.find({
        where: { activo: true },
        order: {
          nombreCategoria: 'ASC',
        },
      });
      this.logger.log(`Se encontraron ${categorias.length} categorías activas`);
      return categorias;
    } catch (error) {
      this.logger.error(`Error al obtener categorías activas: ${error.message}`);
      throw new BadRequestException('Error al obtener las categorías activas');
    }
  }

  async findOne(id: number): Promise<Categoria> {
    const categoria = await this.categoriaRepository.findOne({
      where: { idCategoria: id },
      relations: ['productos'],
    });

    if (!categoria) {
      throw new NotFoundException(`Categoría con ID ${id} no encontrada`);
    }

    return categoria;
  }

  async update(
    id: number,
    updateCategoriaDto: UpdateCategoriaDto,
  ): Promise<Categoria> {
    const categoria = await this.findOne(id);

    try {
      Object.assign(categoria, updateCategoriaDto);
      return await this.categoriaRepository.save(categoria);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new ConflictException(
          `La categoría con el nombre "${updateCategoriaDto.nombreCategoria}" ya existe`,
        );
      }
      throw new BadRequestException('Error al actualizar la categoría');
    }
  }

  async remove(id: number): Promise<{ message: string }> {
    const categoria = await this.findOne(id);
    
    categoria.activo = false;
    await this.categoriaRepository.save(categoria);

    return { message: `Categoría con ID ${id} desactivada exitosamente` };
  }

  async hardDelete(id: number): Promise<{ message: string }> {
    const categoria = await this.findOne(id);

    try {
      await this.categoriaRepository.remove(categoria);
      return { message: `Categoría con ID ${id} eliminada permanentemente` };
    } catch (error) {
      if (error.code === 'ER_ROW_IS_REFERENCED_2') {
        throw new BadRequestException(
          'No se puede eliminar la categoría porque tiene productos asociados',
        );
      }
      throw new BadRequestException('Error al eliminar la categoría');
    }
  }


  async activate(id: number): Promise<Categoria> {
    const categoria = await this.findOne(id);
    categoria.activo = true;
    return await this.categoriaRepository.save(categoria);
  }
}
