import * as SQLite from 'expo-sqlite';
import type {
  Cari,
  CariBakiyeIle,
  CariFormVerisi,
  Hareket,
  HareketCariAdiIle,
  HareketFormVerisi,
  Ozet,
  AylikOzet,
} from '../types';

let db: SQLite.SQLiteDatabase | null = null;

export async function openDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  db = await SQLite.openDatabaseAsync('caritakip.db');
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS cariler (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ad TEXT NOT NULL,
      tur TEXT NOT NULL CHECK (tur IN ('musteri', 'tedarikci')),
      telefon TEXT,
      adres TEXT,
      kayit_tarihi TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS hareketler (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cari_id INTEGER NOT NULL REFERENCES cariler(id) ON DELETE CASCADE,
      tur TEXT NOT NULL CHECK (tur IN ('borc', 'alacak')),
      tutar REAL NOT NULL CHECK (tutar > 0),
      aciklama TEXT,
      tarih TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_hareketler_cari ON hareketler(cari_id);
  `);
  return db;
}

function getDb(): SQLite.SQLiteDatabase {
  if (!db) throw new Error('Veritabani acilmamis. Once openDatabase() cagirin.');
  return db;
}

export async function cariEkle(cari: CariFormVerisi): Promise<number> {
  const result = await getDb().runAsync(
    'INSERT INTO cariler (ad, tur, telefon, adres, kayit_tarihi) VALUES (?, ?, ?, ?, ?)',
    [cari.ad, cari.tur, cari.telefon ?? null, cari.adres ?? null, new Date().toISOString()]
  );
  return result.lastInsertRowId;
}

export async function cariGuncelle(id: number, cari: CariFormVerisi): Promise<void> {
  await getDb().runAsync(
    'UPDATE cariler SET ad = ?, tur = ?, telefon = ?, adres = ? WHERE id = ?',
    [cari.ad, cari.tur, cari.telefon ?? null, cari.adres ?? null, id]
  );
}

export async function cariSil(id: number): Promise<void> {
  await getDb().runAsync('DELETE FROM cariler WHERE id = ?', [id]);
}

export async function tumCarileriGetir(): Promise<Cari[]> {
  return await getDb().getAllAsync<Cari>(
    'SELECT * FROM cariler ORDER BY ad COLLATE NOCASE ASC'
  );
}

export async function cariGetir(id: number): Promise<Cari | null> {
  return await getDb().getFirstAsync<Cari>(
    'SELECT * FROM cariler WHERE id = ?',
    [id]
  );
}

export async function carileriBakiyeIleGetir(): Promise<CariBakiyeIle[]> {
  return await getDb().getAllAsync<CariBakiyeIle>(`
    SELECT
      c.*,
      COALESCE(SUM(CASE WHEN h.tur = 'borc' THEN h.tutar ELSE -h.tutar END), 0) AS bakiye,
      COUNT(h.id) AS hareket_sayisi
    FROM cariler c
    LEFT JOIN hareketler h ON h.cari_id = c.id
    GROUP BY c.id
    ORDER BY c.ad COLLATE NOCASE ASC
  `);
}

export async function hareketEkle(hareket: HareketFormVerisi & { cari_id: number }): Promise<number> {
  const result = await getDb().runAsync(
    'INSERT INTO hareketler (cari_id, tur, tutar, aciklama, tarih) VALUES (?, ?, ?, ?, ?)',
    [hareket.cari_id, hareket.tur, hareket.tutar, hareket.aciklama ?? null, new Date().toISOString()]
  );
  return result.lastInsertRowId;
}

export async function hareketSil(id: number): Promise<void> {
  await getDb().runAsync('DELETE FROM hareketler WHERE id = ?', [id]);
}

export async function cariHareketleriniGetir(cariId: number): Promise<Hareket[]> {
  return await getDb().getAllAsync<Hareket>(
    'SELECT * FROM hareketler WHERE cari_id = ? ORDER BY tarih DESC',
    [cariId]
  );
}

export async function sonHareketleriGetir(limit: number = 10): Promise<HareketCariAdiIle[]> {
  return await getDb().getAllAsync<HareketCariAdiIle>(
    `SELECT h.*, c.ad AS cari_adi
     FROM hareketler h
     JOIN cariler c ON c.id = h.cari_id
     ORDER BY h.tarih DESC
     LIMIT ?`,
    [limit]
  );
}

export async function tumHareketleriGetir(): Promise<HareketCariAdiIle[]> {
  return await getDb().getAllAsync<HareketCariAdiIle>(
    `SELECT h.*, c.ad AS cari_adi
     FROM hareketler h
     JOIN cariler c ON c.id = h.cari_id
     ORDER BY h.tarih DESC`
  );
}

export async function ozetGetir(): Promise<Ozet | null> {
  return await getDb().getFirstAsync<Ozet>(`
    SELECT
      (SELECT COUNT(*) FROM cariler) AS cari_sayisi,
      COALESCE(SUM(CASE WHEN tur = 'borc' THEN tutar ELSE 0 END), 0) AS toplam_borc,
      COALESCE(SUM(CASE WHEN tur = 'alacak' THEN tutar ELSE 0 END), 0) AS toplam_alacak
    FROM hareketler
  `);
}

export async function son6AyOzetiGetir(): Promise<AylikOzet[]> {
  return await getDb().getAllAsync<AylikOzet>(`
    SELECT
      strftime('%Y-%m', tarih) AS ay,
      SUM(CASE WHEN tur = 'borc' THEN tutar ELSE 0 END) AS borc,
      SUM(CASE WHEN tur = 'alacak' THEN tutar ELSE 0 END) AS alacak
    FROM hareketler
    WHERE tarih >= date('now', '-5 months', 'start of month')
    GROUP BY ay
    ORDER BY ay ASC
  `);
}
