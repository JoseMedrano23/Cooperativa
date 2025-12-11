import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductoService } from '../services/producto.service';
import { ProductoController } from '../controllers/producto.controller';
import { Producto } from '../entities/producto.entity';
import { MarcaModule } from '../modules/marca.module';
import { CategoriaModule } from '../modules/categoria.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Producto]),
    MarcaModule,
    CategoriaModule,
  ],
  controllers: [ProductoController],
  providers: [ProductoService],
  exports: [ProductoService, TypeOrmModule],
})
export class ProductoModule {}