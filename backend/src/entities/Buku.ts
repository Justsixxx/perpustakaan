import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("buku")
export class Buku {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar", length: 200 })
  judul!: string;

  @Column({ type: "varchar", length: 150 })
  penulis!: string;

  @Column({ type: "varchar", length: 20, unique: true })
  isbn!: string;

  @Column({ type: "int", default: 0 })
  stok!: number;

  // Foto sampul (data URL kecil) dari fitur kamera
  @Column({ type: "text", nullable: true })
  sampul!: string | null;

  @CreateDateColumn()
  createdAt!: Date;
}
