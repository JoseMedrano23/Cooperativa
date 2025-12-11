import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Producto } from './producto.entity';

@Entity('Marca')
export class Marca {
  @PrimaryGeneratedColumn({ name: 'id_marca' })
  idMarca: number;

  @Column({
    name: 'nombre_marca',
    type: 'varchar',
    length: 100,
    unique: true,
    nullable: false,
  })
  nombreMarca: string;

  @CreateDateColumn({
    name: 'fecha_registro',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  fechaRegistro: Date;

  @UpdateDateColumn({
    name: 'fecha_modificacion',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  fechaModificacion: Date;

  @Column({
    name: 'activo',
    type: 'boolean',
    default: true,
  })
  activo: boolean;

  // Relación uno a muchos con Producto
  @OneToMany(() => Producto, (producto) => producto.marca)
  productos: Producto[];
}