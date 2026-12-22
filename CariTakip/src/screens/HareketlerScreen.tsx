import { useCallback, useMemo, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { renkler, bosluklar, yariCap, yaziBoyu } from '../theme';
import { tumHareketleriGetir, hareketSil } from '../database/db';
import HareketSatir from '../components/HareketSatir';
import { paraFormat } from '../utils/format';
import type { HareketCariAdiIle, HareketTuru } from '../types';

type FiltreDegeri = 'hepsi' | HareketTuru;

const FILTRELER: { deger: FiltreDegeri; etiket: string }[] = [
  { deger: 'hepsi', etiket: 'Tümü' },
  { deger: 'borc', etiket: 'Borçlar' },
  { deger: 'alacak', etiket: 'Alacaklar' },
];

export default function HareketlerScreen() {
  const [hareketler, setHareketler] = useState<HareketCariAdiIle[]>([]);
  const [filtre, setFiltre] = useState<FiltreDegeri>('hepsi');

  useFocusEffect(
    useCallback(() => {
      tumHareketleriGetir().then(setHareketler);
    }, [])
  );

  const hareketiSil = async (id: number) => {
    await hareketSil(id);
    const yenilenmis = await tumHareketleriGetir();
    setHareketler(yenilenmis);
  };

  const filtreli = useMemo(() => {
    if (filtre === 'hepsi') return hareketler;
    return hareketler.filter((h) => h.tur === filtre);
  }, [hareketler, filtre]);

  const toplam = filtreli.reduce((t, h) => t + h.tutar, 0);

  return (
    <SafeAreaView style={stil.kapsayici} edges={['top']}>
      <View style={stil.filtreSatiri}>
        {FILTRELER.map((f) => (
          <TouchableOpacity
            key={f.deger}
            style={[stil.cip, filtre === f.deger && stil.cipSecili]}
            onPress={() => setFiltre(f.deger)}
          >
            <Text
              style={[
                stil.cipYazisi,
                filtre === f.deger && stil.cipYazisiSecili,
              ]}
            >
              {f.etiket}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtreli}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <HareketSatir hareket={item} sil={hareketiSil} />}
        contentContainerStyle={stil.listeIcerik}
        ListHeaderComponent={
          <Text style={stil.ustEtiket}>
            {filtreli.length} hareket · toplam {paraFormat(toplam)}
          </Text>
        }
        ListEmptyComponent={
          <View style={stil.bosDurum}>
            <Ionicons
              name="swap-horizontal-outline"
              size={44}
              color={renkler.ikincilMetin}
            />
            <Text style={stil.bosMetin}>
              Henüz hareket yok. Cari detayından ekleyebilirsin.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const stil = StyleSheet.create({
  kapsayici: {
    flex: 1,
    backgroundColor: renkler.arkaPlan,
  },
  filtreSatiri: {
    flexDirection: 'row',
    gap: bosluklar.sm,
    paddingHorizontal: bosluklar.md,
    paddingVertical: bosluklar.sm,
  },
  cip: {
    paddingHorizontal: bosluklar.md,
    paddingVertical: 8,
    borderRadius: yariCap.lg,
    backgroundColor: renkler.beyaz,
    borderWidth: 1.5,
    borderColor: renkler.cizgi,
  },
  cipSecili: {
    backgroundColor: renkler.birincil,
    borderColor: renkler.birincil,
  },
  cipYazisi: {
    color: renkler.ikincilMetin,
    fontWeight: '600',
    fontSize: yaziBoyu.kucuk,
  },
  cipYazisiSecili: {
    color: renkler.beyaz,
  },
  ustEtiket: {
    fontSize: yaziBoyu.kucuk,
    fontWeight: '600',
    color: renkler.ikincilMetin,
    paddingHorizontal: bosluklar.md,
    marginBottom: bosluklar.sm,
  },
  listeIcerik: {
    paddingHorizontal: bosluklar.md,
    paddingBottom: bosluklar.lg,
  },
  bosDurum: {
    alignItems: 'center',
    marginTop: 60,
    paddingHorizontal: bosluklar.lg,
  },
  bosMetin: {
    marginTop: bosluklar.md,
    color: renkler.ikincilMetin,
    textAlign: 'center',
    fontSize: yaziBoyu.normal,
  },
});
