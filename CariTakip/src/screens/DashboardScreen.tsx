import { useCallback, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { renkler, bosluklar, yariCap, yaziBoyu } from '../theme';
import { ozetGetir, sonHareketleriGetir, son6AyOzetiGetir } from '../database/db';
import { paraFormat, tarihSaatFormat } from '../utils/format';
import type { Ozet, AylikOzet, HareketCariAdiIle, RootTabParamList } from '../types';

type DashboardScreenProps = BottomTabScreenProps<RootTabParamList, 'Ozet'>;

export default function DashboardScreen({ navigation }: DashboardScreenProps) {
  const [ozet, setOzet] = useState<Ozet | null>(null);
  const [sonHareketler, setSonHareketler] = useState<HareketCariAdiIle[]>([]);
  const [aylikOzet, setAylikOzet] = useState<AylikOzet[]>([]);

  useFocusEffect(
    useCallback(() => {
      ozetGetir().then(setOzet);
      sonHareketleriGetir(5).then(setSonHareketler);
      son6AyOzetiGetir().then(setAylikOzet);
    }, [])
  );

  if (!ozet) return null;

  const netBakiye = ozet.toplam_borc - ozet.toplam_alacak;
  const grafikEnBuyugu = Math.max(
    1,
    ...aylikOzet.map((a) => Math.max(a.borc, a.alacak))
  );

  const ayEtiketi = (ay: string): string => {
    const [yil, ayNo] = ay.split('-');
    return new Date(Number(yil), Number(ayNo) - 1, 1).toLocaleDateString('tr-TR', {
      month: 'short',
    });
  };

  return (
    <SafeAreaView style={stil.kapsayici} edges={['top']}>
      <ScrollView contentContainerStyle={stil.icerik}>
        <Text style={stil.selam}>Genel Durum</Text>

        <View style={stil.kartSatiri}>
          <View style={stil.kart}>
            <Ionicons name="people" size={20} color={renkler.birincil} />
            <Text style={stil.kartDeger}>{ozet.cari_sayisi}</Text>
            <Text style={stil.kartEtiket}>Cari</Text>
          </View>
          <View style={stil.kart}>
            <Ionicons name="arrow-up-circle" size={20} color={renkler.kirmizi} />
            <Text style={[stil.kartDeger, { color: renkler.kirmizi }]}>
              {paraFormat(ozet.toplam_borc)}
            </Text>
            <Text style={stil.kartEtiket}>Toplam Borç</Text>
          </View>
          <View style={stil.kart}>
            <Ionicons name="arrow-down-circle" size={20} color={renkler.yesil} />
            <Text style={[stil.kartDeger, { color: renkler.yesil }]}>
              {paraFormat(ozet.toplam_alacak)}
            </Text>
            <Text style={stil.kartEtiket}>Toplam Alacak</Text>
          </View>
          <View style={[stil.kart, { backgroundColor: renkler.birincil }]}>
            <Ionicons name="wallet" size={20} color={renkler.beyaz} />
            <Text style={[stil.kartDeger, { color: renkler.beyaz }]}>
              {paraFormat(Math.abs(netBakiye))}
            </Text>
            <Text style={[stil.kartEtiket, { color: renkler.beyaz }]}>
              {netBakiye >= 0 ? 'Alacağımız Net' : 'Borcumuz Net'}
            </Text>
          </View>
        </View>

        <Text style={stil.bolumBasligi}>Son 6 Ay</Text>
        <View style={stil.grafikKarti}>
          {aylikOzet.length === 0 ? (
            <Text style={stil.grafikBos}>Grafik için henüz veri yok.</Text>
          ) : (
            aylikOzet.map((ay) => {
              const borcGenislik = (ay.borc / grafikEnBuyugu) * 100;
              const alacakGenislik = (ay.alacak / grafikEnBuyugu) * 100;
              return (
                <View key={ay.ay} style={stil.grafikSatiri}>
                  <Text style={stil.grafikAy}>{ayEtiketi(ay.ay)}</Text>
                  <View style={stil.grafikBarlar}>
                    <View
                      style={[
                        stil.bar,
                        { width: `${borcGenislik}%`, backgroundColor: renkler.kirmizi },
                      ]}
                    />
                    <View
                      style={[
                        stil.bar,
                        { width: `${alacakGenislik}%`, backgroundColor: renkler.yesil, marginTop: 3 },
                      ]}
                    />
                  </View>
                </View>
              );
            })
          )}
          <View style={stil.lejant}>
            <View style={[stil.lejantNokta, { backgroundColor: renkler.kirmizi }]} />
            <Text style={stil.lejantYazisi}>Borç</Text>
            <View
              style={[
                stil.lejantNokta,
                { backgroundColor: renkler.yesil, marginLeft: bosluklar.md },
              ]}
            />
            <Text style={stil.lejantYazisi}>Alacak</Text>
          </View>
        </View>

        <View style={stil.bolumBaslikSatiri}>
          <Text style={stil.bolumBasligi}>Son Hareketler</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Hareketler')}>
            <Text style={stil.tumuLink}>Tümü →</Text>
          </TouchableOpacity>
        </View>

        {sonHareketler.length === 0 ? (
          <View style={stil.bosDurum}>
            <Ionicons name="document-text-outline" size={40} color={renkler.ikincilMetin} />
            <Text style={stil.bosMetin}>Henüz hareket yok.</Text>
          </View>
        ) : (
          sonHareketler.map((h) => {
            const borcMu = h.tur === 'borc';
            return (
              <View key={h.id} style={stil.hareketSatiri}>
                <View
                  style={[
                    stil.rozet,
                    { backgroundColor: borcMu ? renkler.kirmiziAcik : renkler.yesilAcik },
                  ]}
                >
                  <Ionicons
                    name={borcMu ? 'arrow-up' : 'arrow-down'}
                    size={14}
                    color={borcMu ? renkler.kirmizi : renkler.yesil}
                  />
                </View>
                <View style={stil.hareketOrta}>
                  <Text style={stil.hareketCari}>{h.cari_adi}</Text>
                  <Text style={stil.hareketTarih}>{tarihSaatFormat(h.tarih)}</Text>
                </View>
                <Text
                  style={[
                    stil.hareketTutar,
                    { color: borcMu ? renkler.kirmizi : renkler.yesil },
                  ]}
                >
                  {borcMu ? '+' : '−'} {paraFormat(h.tutar)}
                </Text>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const stil = StyleSheet.create({
  kapsayici: {
    flex: 1,
    backgroundColor: renkler.arkaPlan,
  },
  icerik: {
    padding: bosluklar.md,
    paddingBottom: bosluklar.xl,
  },
  selam: {
    fontSize: yaziBoyu.dev,
    fontWeight: '800',
    color: renkler.metin,
    marginBottom: bosluklar.md,
  },
  kartSatiri: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: bosluklar.sm,
  },
  kart: {
    width: '48.5%',
    backgroundColor: renkler.beyaz,
    borderRadius: yariCap.md,
    padding: bosluklar.md,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  kartDeger: {
    fontSize: yaziBoyu.orta,
    fontWeight: '800',
    color: renkler.metin,
    marginTop: bosluklar.sm,
  },
  kartEtiket: {
    fontSize: yaziBoyu.kucuk,
    color: renkler.ikincilMetin,
    marginTop: 2,
  },
  bolumBasligi: {
    fontSize: yaziBoyu.kucuk,
    fontWeight: '700',
    color: renkler.ikincilMetin,
    marginTop: bosluklar.lg,
    marginBottom: bosluklar.sm,
  },
  bolumBaslikSatiri: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: bosluklar.lg,
    marginBottom: bosluklar.sm,
  },
  tumuLink: {
    color: renkler.birincil,
    fontWeight: '600',
    fontSize: yaziBoyu.kucuk,
  },
  grafikKarti: {
    backgroundColor: renkler.beyaz,
    borderRadius: yariCap.md,
    padding: bosluklar.md,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  grafikBos: {
    color: renkler.ikincilMetin,
    textAlign: 'center',
    paddingVertical: bosluklar.lg,
  },
  grafikSatiri: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: bosluklar.sm,
  },
  grafikAy: {
    width: 34,
    fontSize: yaziBoyu.kucuk,
    color: renkler.ikincilMetin,
    fontWeight: '600',
  },
  grafikBarlar: {
    flex: 1,
  },
  bar: {
    height: 8,
    borderRadius: 4,
    minWidth: 2,
  },
  lejant: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: bosluklar.sm,
  },
  lejantNokta: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  lejantYazisi: {
    fontSize: yaziBoyu.kucuk,
    color: renkler.ikincilMetin,
    marginLeft: bosluklar.xs,
  },
  hareketSatiri: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: renkler.beyaz,
    borderRadius: yariCap.sm,
    padding: bosluklar.sm,
    marginBottom: bosluklar.xs,
  },
  rozet: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hareketOrta: {
    flex: 1,
    marginHorizontal: bosluklar.sm,
  },
  hareketCari: {
    fontSize: yaziBoyu.normal,
    fontWeight: '600',
    color: renkler.metin,
  },
  hareketTarih: {
    fontSize: yaziBoyu.kucuk,
    color: renkler.ikincilMetin,
  },
  hareketTutar: {
    fontSize: yaziBoyu.normal,
    fontWeight: '700',
  },
  bosDurum: {
    alignItems: 'center',
    paddingVertical: bosluklar.xl,
    backgroundColor: renkler.beyaz,
    borderRadius: yariCap.md,
  },
  bosMetin: {
    marginTop: bosluklar.sm,
    color: renkler.ikincilMetin,
  },
});
