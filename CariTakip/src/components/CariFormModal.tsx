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
  ScrollView,
} from 'react-native';
import { renkler, bosluklar, yariCap, yaziBoyu } from '../theme';
import type { Cari, CariFormVerisi, CariTuru } from '../types';

type CariFormModalProps = {
  gorunur: boolean;
  duzenlenecekCari: Cari | null;
  kapat: () => void;
  kaydet: (form: CariFormVerisi) => void | Promise<void>;
};

type FormDurumu = {
  ad: string;
  tur: CariTuru;
  telefon: string;
  adres: string;
};

const bosForm: FormDurumu = { ad: '', tur: 'musteri', telefon: '', adres: '' };

function ilkFormuHazirla(cari: Cari | null): FormDurumu {
  if (!cari) return bosForm;
  return {
    ad: cari.ad,
    tur: cari.tur,
    telefon: cari.telefon ?? '',
    adres: cari.adres ?? '',
  };
}

export default function CariFormModal({ gorunur, duzenlenecekCari, kapat, kaydet }: CariFormModalProps) {
  const [form, setForm] = useState<FormDurumu>(() => ilkFormuHazirla(duzenlenecekCari));
  const [hata, setHata] = useState('');

  const alanDegistir = (alan: keyof FormDurumu, deger: string) => {
    setForm((onceki) => ({ ...onceki, [alan]: deger }));
    if (hata) setHata('');
  };

  const kaydetVeKapat = () => {
    if (!form.ad.trim()) {
      setHata('Cari adı boş olamaz.');
      return;
    }
    const veri: CariFormVerisi = {
      ad: form.ad.trim(),
      tur: form.tur,
      telefon: form.telefon.trim() || null,
      adres: form.adres.trim() || null,
    };
    kaydet(veri);
  };

  const turSecenekleri: { deger: CariTuru; etiket: string }[] = [
    { deger: 'musteri', etiket: 'Müşteri' },
    { deger: 'tedarikci', etiket: 'Tedarikçi' },
  ];

  return (
    <Modal visible={gorunur} animationType="slide" transparent>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View style={stil.arka}>
          <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
            <View style={stil.icerik}>
              <Text style={stil.baslik}>
                {duzenlenecekCari ? 'Cariyi Düzenle' : 'Yeni Cari'}
              </Text>

              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
              >
                <Text style={stil.etiket}>Tür *</Text>
                <View style={stil.turSatiri}>
                  {turSecenekleri.map((secenek) => (
                    <TouchableOpacity
                      key={secenek.deger}
                      style={[
                        stil.turButonu,
                        form.tur === secenek.deger && stil.turButonuSecili,
                      ]}
                      onPress={() => alanDegistir('tur', secenek.deger)}
                    >
                      <Text
                        style={[
                          stil.turYazisi,
                          form.tur === secenek.deger && stil.turYazisiSecili,
                        ]}
                      >
                        {secenek.etiket}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={stil.etiket}>Cari Adı *</Text>
                <TextInput
                  style={stil.input}
                  value={form.ad}
                  onChangeText={(d) => alanDegistir('ad', d)}
                  placeholder="Örn: ABC İnşaat Ltd. Şti."
                  placeholderTextColor={renkler.ikincilMetin}
                />
                {hata ? <Text style={stil.hata}>{hata}</Text> : null}

                <Text style={stil.etiket}>Telefon</Text>
                <TextInput
                  style={stil.input}
                  value={form.telefon}
                  onChangeText={(d) => alanDegistir('telefon', d)}
                  placeholder="Örn: 0532 123 45 67"
                  placeholderTextColor={renkler.ikincilMetin}
                  keyboardType="phone-pad"
                />

                <Text style={stil.etiket}>Adres</Text>
                <TextInput
                  style={[stil.input, stil.cokSatirli]}
                  value={form.adres}
                  onChangeText={(d) => alanDegistir('adres', d)}
                  placeholder="Örn: İvedik OSB, Ankara"
                  placeholderTextColor={renkler.ikincilMetin}
                  multiline
                />
              </ScrollView>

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
    maxHeight: '90%',
  },
  baslik: {
    fontSize: yaziBoyu.buyuk,
    fontWeight: '700',
    color: renkler.metin,
    marginBottom: bosluklar.md,
  },
  etiket: {
    fontSize: yaziBoyu.kucuk,
    fontWeight: '600',
    color: renkler.ikincilMetin,
    marginBottom: bosluklar.xs,
    marginTop: bosluklar.md,
  },
  turSatiri: {
    flexDirection: 'row',
    gap: bosluklar.sm,
  },
  turButonu: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: yariCap.sm,
    borderWidth: 1.5,
    borderColor: renkler.cizgi,
    alignItems: 'center',
  },
  turButonuSecili: {
    backgroundColor: renkler.birincil,
    borderColor: renkler.birincil,
  },
  turYazisi: {
    color: renkler.ikincilMetin,
    fontWeight: '600',
  },
  turYazisiSecili: {
    color: renkler.beyaz,
  },
  input: {
    borderWidth: 1.5,
    borderColor: renkler.cizgi,
    borderRadius: yariCap.sm,
    paddingHorizontal: bosluklar.md,
    paddingVertical: 10,
    fontSize: yaziBoyu.normal,
    color: renkler.metin,
    backgroundColor: renkler.beyaz,
  },
  cokSatirli: {
    height: 80,
    textAlignVertical: 'top',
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
