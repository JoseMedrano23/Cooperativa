import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Marca } from '../entities/marca.entity';
import { CreateMarcaDto } from '../dto/create-marca.dto';
import { UpdateMarcaDto } from '../dto/update-marca.dto';

@Injectable()
export class MarcaService {
  private readonly logger = new Logger(MarcaService.name);

  constructor(
    @InjectRepository(Marca)
    private readonly marcaRepository: Repository<Marca>,
  ) {
    this.logger.log('MarcaService inicializado correctamente');
  }

  async create(createMarcaDto: CreateMarcaDto): Promise<Marca> {
    try {
      this.logger.log(`Creando marca: ${createMarcaDto.nombreMarca}`);
      const marca = this.marcaRepository.create(createMarcaDto);
      const savedMarca = await this.marcaRepository.save(marca);
      this.logger.log(`Marca creada con ID: ${savedMarca.idMarca}`);
      return savedMarca;
    } catch (error) {
      this.logger.error(` Error al crear marca: ${error.message}`);
      if (error.code === 'ER_DUP_ENTRY') {
        throw new ConflictException(
          `La marca con el nombre "${createMarcaDto.nombreMarca}" ya existe`,
        );
      }
      throw new BadRequestException('Error al crear la marca');
    }
  }

  async findAll(): Promise<Marca[]> {
    try {
      this.logger.log(' Obteniendo todas las marcas...');
      const marcas = await this.marcaRepository.find({
        order: {
          fechaRegistro: 'DESC',
        },
      });
      this.logger.log(`Se encontraron ${marcas.length} marcas`);
      return marcas;
    } catch (error) {
      this.logger.error(`Error al obtener marcas: ${error.message}`);
      throw new BadRequestException('Error al obtener las marcas');
    }
  }

  async findAllActive(): Promise<Marca[]> {
    try {
      this.logger.log(' Obteniendo marcas activas...');
      const marcas = await this.marcaRepository.find({
        where: { activo: true },
        order: {
          nombreMarca: 'ASC',
        },
      });
      this.logger.log(` Se encontraron ${marcas.length} marcas activas`);
      return marcas;
    } catch (error) {
      this.logger.error(`Error al obtener marcas activas: ${error.message}`);
      throw new BadRequestException('Error al obtener las marcas activas');
    }
  }


  async findOne(id: number): Promise<Marca> {
    const marca = await this.marcaRepository.findOne({
      where: { idMarca: id },
      relations: ['productos'],
    });

    if (!marca) {
      throw new NotFoundException(`Marca con ID ${id} no encontrada`);
    }

    return marca;
  }

  async update(id: number, updateMarcaDto: UpdateMarcaDto): Promise<Marca> {
    const marca = await this.findOne(id);

    try {
      Object.assign(marca, updateMarcaDto);
      return await this.marcaRepository.save(marca);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new ConflictException(
          `La marca con el nombre "${updateMarcaDto.nombreMarca}" ya existe`,
        );
      }
      throw new BadRequestException('Error al actualizar la marca');
    }
  }


  async remove(id: number): Promise<{ message: string }> {
    const marca = await this.findOne(id);
    
    // Soft delete - solo desactivar
    marca.activo = false;
    await this.marcaRepository.save(marca);

    return { message: `Marca con ID ${id} desactivada exitosamente` };
  }

  async hardDelete(id: number): Promise<{ message: string }> {
    const marca = await this.findOne(id);

    try {
      await this.marcaRepository.remove(marca);
      return { message: `Marca con ID ${id} eliminada permanentemente` };
    } catch (error) {
      if (error.code === 'ER_ROW_IS_REFERENCED_2') {
        throw new BadRequestException(
          'No se puede eliminar la marca porque tiene productos asociados',
        );
      }
      throw new BadRequestException('Error al eliminar la marca');
    }
  }

  async activate(id: number): Promise<Marca> {
    const marca = await this.findOne(id);
    marca.activo = true;
    return await this.marcaRepository.save(marca);
  }
}
