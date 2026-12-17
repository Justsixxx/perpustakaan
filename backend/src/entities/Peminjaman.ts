import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Anggota } from "./Anggota";
import { Buku } from "./Buku";

export type StatusPinjam = "dipinjam" | "dikembalikan";

@Entity("peminjaman")
export class Peminjaman {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Anggota, { eager: true, onDelete: "CASCADE", nullable: false })
  anggota!: Anggota;

  @ManyToOne(() => Buku, { eager: true, onDelete: "CASCADE", nullable: false })
  buku!: Buku;

  @Column({ type: "date" })
  tanggalPinjam!: string;

  @Column({ type: "date", nullable: true })
  tanggalKembali!: string | null;

  @Column({ type: "varchar", length: 15, default: "dipinjam" })
  status!: StatusPinjam;

  @CreateDateColumn()
  createdAt!: Date;
}
