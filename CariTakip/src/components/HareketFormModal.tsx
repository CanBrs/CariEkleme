import { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Keyboard,
  StyleSheet,
} from 'react-native';
import { renkler, bosluklar, yariCap, yaziBoyu } from '../theme';
import type { HareketFormVerisi, HareketTuru } from '../types';

type HareketFormModalProps = {
  gorunur: boolean;
  kapat: () => void;
  kaydet: (hareket: HareketFormVerisi) => void | Promise<void>;
};

export default function HareketFormModal({ gorunur, kapat, kaydet }: HareketFormModalProps) {
  const [tur, setTur] = useState<HareketTuru>('borc');
  const [tutar, setTutar] = useState('');
  const [aciklama, setAciklama] = useState('');
  const [hata, setHata] = useState('');

  const kaydetVeKapat = () => {
    const tutarSayi = parseFloat(tutar.replace(',', '.'));
    if (!tutar.trim() || Number.isNaN(tutarSayi) || tutarSayi <= 0) {
      setHata('Geçerli bir tutar giriniz (sıfırdan büyük).');
      return;
    }
    kaydet({ tur, tutar: tutarSayi, aciklama: aciklama.trim() || null });
  };

  const secenekler: { deger: HareketTuru; etiket: string; aciklama: string; renk: string }[] = [
    { deger: 'borc', etiket: 'Borç', aciklama: 'Cariye satış/hizmet', renk: renkler.kirmizi },
    { deger: 'alacak', etiket: 'Alacak', aciklama: 'Tahsilat / ödeme', renk: renkler.yesil },
  ];

  return (
    <Modal visible={gorunur} animationType="slide" transparent>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View style={stil.arka}>
          <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
            <View style={stil.icerik}>
              <Text style={stil.baslik}>Yeni Hareket</Text>

              <View style={stil.turSatiri}>
                {secenekler.map((secenek) => (
                  <TouchableOpacity
                    key={secenek.deger}
                    style={[
                      stil.turButonu,
                      tur === secenek.deger && {
                        backgroundColor: secenek.renk,
                        borderColor: secenek.renk,
                      },
                    ]}
                    onPress={() => setTur(secenek.deger)}
                  >
                    <Text
                      style={[
                        stil.turEtiketi,
                        tur === secenek.deger && stil.turEtiketiSecili,
                      ]}
                    >
                      {secenek.etiket}
                    </Text>
                    <Text
                      style={[
                        stil.turAciklamasi,
                        tur === secenek.deger && stil.turEtiketiSecili,
                      ]}
                    >
                      {secenek.aciklama}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={stil.etiket}>Tutar (₺) *</Text>
              <TextInput
                style={stil.input}
                value={tutar}
                onChangeText={setTutar}
                placeholder="Örn: 1250,50"
                placeholderTextColor={renkler.ikincilMetin}
                keyboardType="decimal-pad"
              />

              <Text style={stil.etiket}>Açıklama</Text>
              <TextInput
                style={stil.input}
                value={aciklama}
                onChangeText={setAciklama}
                placeholder="Örn: Fatura #2026-118"
                placeholderTextColor={renkler.ikincilMetin}
              />
              {hata ? <Text style={stil.hata}>{hata}</Text> : null}

              <View style={stil.butonSatiri}>
                <TouchableOpacity style={stil.iptalButonu} onPress={kapat}>
                  <Text style={stil.iptalYazisi}>Vazgeç</Text>
                </TouchableOpacity>
                <TouchableOpacity style={stil.kaydetButonu} onPress={kaydetVeKapat}>
                  <Text style={stil.kaydetYazisi}>Kaydet</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const stil = StyleSheet.create({
  arka: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  icerik: {
    backgroundColor: renkler.beyaz,
    borderTopLeftRadius: yariCap.lg,
    borderTopRightRadius: yariCap.lg,
    paddingHorizontal: bosluklar.lg,
    paddingTop: bosluklar.lg,
    paddingBottom: bosluklar.xl,
  },
  baslik: {
    fontSize: yaziBoyu.buyuk,
    fontWeight: '700',
    color: renkler.metin,
    marginBottom: bosluklar.md,
  },
  turSatiri: {
    flexDirection: 'row',
    gap: bosluklar.sm,
  },
  turButonu: {
    flex: 1,
    paddingVertical: bosluklar.md,
    borderRadius: yariCap.sm,
    borderWidth: 1.5,
    borderColor: renkler.cizgi,
    alignItems: 'center',
  },
  turEtiketi: {
    fontWeight: '700',
    fontSize: yaziBoyu.normal,
    color: renkler.ikincilMetin,
  },
  turAciklamasi: {
    fontSize: yaziBoyu.kucuk,
    color: renkler.ikincilMetin,
    marginTop: 2,
  },
  turEtiketiSecili: {
    color: renkler.beyaz,
  },
  etiket: {
    fontSize: yaziBoyu.kucuk,
    fontWeight: '600',
    color: renkler.ikincilMetin,
    marginBottom: bosluklar.xs,
    marginTop: bosluklar.md,
  },
  input: {
    borderWidth: 1.5,
    borderColor: renkler.cizgi,
    borderRadius: yariCap.sm,
    paddingHorizontal: bosluklar.md,
    paddingVertical: 10,
    fontSize: yaziBoyu.normal,
    color: renkler.metin,
  },
  hata: {
    color: renkler.kirmizi,
    fontSize: yaziBoyu.kucuk,
    marginTop: bosluklar.xs,
  },
  butonSatiri: {
    flexDirection: 'row',
    gap: bosluklar.sm,
    marginTop: bosluklar.lg,
  },
  iptalButonu: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: yariCap.sm,
    backgroundColor: renkler.arkaPlan,
    alignItems: 'center',
  },
  iptalYazisi: {
    color: renkler.ikincilMetin,
    fontWeight: '600',
    fontSize: yaziBoyu.normal,
  },
  kaydetButonu: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: yariCap.sm,
    backgroundColor: renkler.birincil,
    alignItems: 'center',
  },
  kaydetYazisi: {
    color: renkler.beyaz,
    fontWeight: '700',
    fontSize: yaziBoyu.normal,
  },
});
