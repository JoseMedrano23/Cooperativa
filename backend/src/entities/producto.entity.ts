import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Marca } from './marca.entity';
import { Categoria } from './categoria.entity';

@Entity('Producto')
export class Producto {
  @PrimaryGeneratedColumn({ name: 'id_producto' })
  idProducto: number;

  @Column({
    name: 'nombre_producto',
    type: 'varchar',
    length: 150,
    nullable: false,
  })
  nombreProducto: string;

  @Column({
    name: 'descripcion',
    type: 'text',
    nullable: true,
  })
  descripcion: string;

  @Column({
    name: 'precio',
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: false,
  })
  precio: number;

  @Column({
    name: 'stock',
    type: 'int',
    nullable: false,
    default: 0,
  })
  stock: number;

  @Column({
    name: 'id_marca',
    type: 'int',
    nullable: false,
  })
  idMarca: number;

  @Column({
    name: 'id_categoria',
    type: 'int',
    nullable: false,
  })
  idCategoria: number;

  @CreateDateColumn({
    name: 'fecha_registro',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  fechaRegistro: Date;

  @UpdateDateColumn({
    name: 'fecha_actualizacion',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  fechaActualizacion: Date;

  @Column({
    name: 'activo',
    type: 'boolean',
    default: true,
  })
  activo: boolean;

  // Relaciones Many-to-One
  @ManyToOne(() => Marca, (marca) => marca.productos, {
    nullable: false,
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  })
  @JoinColumn({ name: 'id_marca' })
  marca: Marca;

  @ManyToOne(() => Categoria, (categoria) => categoria.productos, {
    nullable: false,
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  })
  @JoinColumn({ name: 'id_categoria' })
  categoria: Categoria;
}