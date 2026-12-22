export type CariTuru = 'musteri' | 'tedarikci';
export type HareketTuru = 'borc' | 'alacak';

export type Cari = {
  id: number;
  ad: string;
  tur: CariTuru;
  telefon: string | null;
  adres: string | null;
  kayit_tarihi: string;
};

export type CariBakiyeIle = Cari & {
  bakiye: number;
  hareket_sayisi: number;
};

export type Hareket = {
  id: number;
  cari_id: number;
  tur: HareketTuru;
  tutar: number;
  aciklama: string | null;
  tarih: string;
};

export type HareketCariAdiIle = Hareket & {
  cari_adi: string;
};

export type CariFormVerisi = {
  ad: string;
  tur: CariTuru;
  telefon: string | null;
  adres: string | null;
};

export type HareketFormVerisi = {
  tur: HareketTuru;
  tutar: number;
  aciklama: string | null;
};

export type Ozet = {
  cari_sayisi: number;
  toplam_borc: number;
  toplam_alacak: number;
};

export type AylikOzet = {
  ay: string;
  borc: number;
  alacak: number;
};

export type RootTabParamList = {
  Ozet: undefined;
  Cariler: undefined;
  Hareketler: undefined;
};

export type CarilerStackParamList = {
  CariListesi: undefined;
  CariDetay: { cariId: number };
};

export type HareketlerStackParamList = {
  HareketListesi: undefined;
};
