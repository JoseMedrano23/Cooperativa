import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MarcaService } from '../services/marca.service';
import { MarcaController } from '../controllers/marca.controller';
import { Marca } from '../entities/marca.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Marca])],
  controllers: [MarcaController],
  providers: [MarcaService],
  exports: [MarcaService, TypeOrmModule],
})
export class MarcaModule {}