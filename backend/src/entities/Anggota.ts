import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from "typeorm";

export type Peran = "admin" | "anggota";

@Entity("anggota")
export class Anggota {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar", length: 120 })
  nama!: string;

  @Column({ type: "varchar", length: 150, unique: true })
  email!: string;

  // select:false -> kolom tidak ikut terbaca kecuali diminta eksplisit (saat login)
  @Column({ type: "varchar", length: 100, select: false })
  password!: string;

  @Column({ type: "varchar", length: 10, default: "anggota" })
  role!: Peran;

  @CreateDateColumn()
  createdAt!: Date;
}
