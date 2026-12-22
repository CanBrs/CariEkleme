import { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { renkler, bosluklar, yariCap, yaziBoyu } from '../theme';
import {
  cariGetir,
  cariSil,
  cariGuncelle,
  cariHareketleriniGetir,
  hareketEkle,
  hareketSil,
} from '../database/db';
import HareketSatir from '../components/HareketSatir';
import HareketFormModal from '../components/HareketFormModal';
import CariFormModal from '../components/CariFormModal';
import { paraFormat } from '../utils/format';
import type {
  Cari,
  CariFormVerisi,
  Hareket,
  HareketFormVerisi,
  CarilerStackParamList,
} from '../types';

type CariDetayScreenProps = NativeStackScreenProps<CarilerStackParamList, 'CariDetay'>;

export default function CariDetayScreen({ route, navigation }: CariDetayScreenProps) {
  const { cariId } = route.params;
  const [cari, setCari] = useState<Cari | null>(null);
  const [hareketler, setHareketler] = useState<Hareket[]>([]);
  const [hareketModal, setHareketModal] = useState(false);
  const [cariModal, setCariModal] = useState(false);
  const [hareketModalAnahtar, setHareketModalAnahtar] = useState(0);
  const [cariModalAnahtar, setCariModalAnahtar] = useState(0);

  const verileriYenile = useCallback(async () => {
    const [cariVerisi, hareketVerileri] = await Promise.all([
      cariGetir(cariId),
      cariHareketleriniGetir(cariId),
    ]);
    if (!cariVerisi) {
      navigation.goBack();
      return;
    }
    setCari(cariVerisi);
    setHareketler(hareketVerileri);
  }, [cariId, navigation]);

  useFocusEffect(
    useCallback(() => {
      verileriYenile();
    }, [verileriYenile])
  );

  if (!cari) return null;

  const toplamBorc = hareketler
    .filter((h) => h.tur === 'borc')
    .reduce((toplam, h) => toplam + h.tutar, 0);
  const toplamAlacak = hareketler
    .filter((h) => h.tur === 'alacak')
    .reduce((toplam, h) => toplam + h.tutar, 0);
  const bakiye = toplamBorc - toplamAlacak;

  const hareketKaydet = async (veri: HareketFormVerisi) => {
    await hareketEkle({ ...veri, cari_id: cariId });
    setHareketModal(false);
    verileriYenile();
  };

  const hareketiSil = async (hareketId: number) => {
    await hareketSil(hareketId);
    verileriYenile();
  };

  const cariGuncelleVeYenile = async (form: CariFormVerisi) => {
    await cariGuncelle(cariId, form);
    setCariModal(false);
    verileriYenile();
  };

  const cariyiSil = () => {
    Alert.alert(
      'Cariyi Sil',
      `"${cari.ad}" ve ona ait tüm hareketler silinecek. Emin misiniz?`,
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            await cariSil(cariId);
            navigation.goBack();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={stil.kapsayici} edges={['top']}>
      <View style={stil.bilgiKarti}>
        <View style={stil.bilgiUst}>
          <View style={stil.avatar}>
            <Ionicons
              name={cari.tur === 'musteri' ? 'person' : 'business'}
              size={24}
              color={renkler.beyaz}
            />
          </View>
          <View style={stil.bilgiMetinleri}>
            <Text style={stil.cariAdi}>{cari.ad}</Text>
            <Text style={stil.cariAlt}>
              {cari.tur === 'musteri' ? 'Müşteri' : 'Tedarikçi'}
              {cari.telefon ? ` · ${cari.telefon}` : ''}
            </Text>
          </View>
          <TouchableOpacity
            style={stil.duzenleButonu}
            onPress={() => {
              setCariModalAnahtar((onceki) => onceki + 1);
              setCariModal(true);
            }}
          >
            <Ionicons name="create-outline" size={22} color={renkler.birincil} />
          </TouchableOpacity>
          <TouchableOpacity style={stil.duzenleButonu} onPress={cariyiSil}>
            <Ionicons name="trash-outline" size={22} color={renkler.kirmizi} />
          </TouchableOpacity>
        </View>

        <View style={stil.ozetSatiri}>
          <View style={stil.ozetKutu}>
            <Text style={[stil.ozetDeger, { color: renkler.kirmizi }]}>
              {paraFormat(toplamBorc)}
            </Text>
            <Text style={stil.ozetEtiket}>Borç</Text>
          </View>
          <View style={stil.ozetKutu}>
            <Text style={[stil.ozetDeger, { color: renkler.yesil }]}>
              {paraFormat(toplamAlacak)}
            </Text>
            <Text style={stil.ozetEtiket}>Alacak</Text>
          </View>
          <View style={[stil.ozetKutu, stil.ozetKutuBakiye]}>
            <Text
              style={[
                stil.ozetDeger,
                {
                  color:
                    bakiye > 0
                      ? renkler.kirmizi
                      : bakiye < 0
                        ? renkler.yesil
                        : renkler.ikincilMetin,
                },
              ]}
            >
              {paraFormat(Math.abs(bakiye))}
            </Text>
            <Text style={stil.ozetEtiket}>Bakiye</Text>
          </View>
        </View>
      </View>

      <Text style={stil.bolumBasligi}>Hareketler ({hareketler.length})</Text>

      <FlatList
        data={hareketler}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <HareketSatir hareket={item} sil={hareketiSil} />}
        contentContainerStyle={stil.listeIcerik}
        ListEmptyComponent={
          <View style={stil.bosDurum}>
            <Ionicons name="receipt-outline" size={44} color={renkler.ikincilMetin} />
            <Text style={stil.bosMetin}>Bu cariye henüz hareket girilmemiş.</Text>
          </View>
        }
      />

      <TouchableOpacity
        style={stil.fab}
        onPress={() => {
          setHareketModalAnahtar((onceki) => onceki + 1);
          setHareketModal(true);
        }}
      >
        <Ionicons name="add" size={28} color={renkler.beyaz} />
      </TouchableOpacity>

      <HareketFormModal
        key={`hareket-${hareketModalAnahtar}`}
        gorunur={hareketModal}
        kapat={() => setHareketModal(false)}
        kaydet={hareketKaydet}
      />
      <CariFormModal
        key={`cari-${cariModalAnahtar}`}
        gorunur={cariModal}
        duzenlenecekCari={cari}
        kapat={() => setCariModal(false)}
        kaydet={cariGuncelleVeYenile}
      />
    </SafeAreaView>
  );
}

const stil = StyleSheet.create({
  kapsayici: {
    flex: 1,
    backgroundColor: renkler.arkaPlan,
  },
  bilgiKarti: {
    backgroundColor: renkler.beyaz,
    margin: bosluklar.md,
    marginBottom: bosluklar.sm,
    borderRadius: yariCap.md,
    padding: bosluklar.md,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  bilgiUst: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: renkler.birincil,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bilgiMetinleri: {
    flex: 1,
    marginLeft: bosluklar.sm,
  },
  cariAdi: {
    fontSize: yaziBoyu.orta,
    fontWeight: '700',
    color: renkler.metin,
  },
  cariAlt: {
    fontSize: yaziBoyu.kucuk,
    color: renkler.ikincilMetin,
    marginTop: 2,
  },
  duzenleButonu: {
    padding: bosluklar.xs,
  },
  ozetSatiri: {
    flexDirection: 'row',
    marginTop: bosluklar.md,
    gap: bosluklar.sm,
  },
  ozetKutu: {
    flex: 1,
    backgroundColor: renkler.arkaPlan,
    borderRadius: yariCap.sm,
    paddingVertical: bosluklar.sm,
    alignItems: 'center',
  },
  ozetKutuBakiye: {
    backgroundColor: renkler.birincil,
  },
  ozetDeger: {
    fontSize: yaziBoyu.kucuk,
    fontWeight: '700',
  },
  ozetEtiket: {
    fontSize: yaziBoyu.kucuk,
    color: renkler.ikincilMetin,
    marginTop: 2,
  },
  bolumBasligi: {
    fontSize: yaziBoyu.kucuk,
    fontWeight: '700',
    color: renkler.ikincilMetin,
    marginHorizontal: bosluklar.md,
    marginBottom: bosluklar.sm,
  },
  listeIcerik: {
    paddingHorizontal: bosluklar.md,
    paddingBottom: 80,
  },
  bosDurum: {
    alignItems: 'center',
    marginTop: 60,
  },
  bosMetin: {
    marginTop: bosluklar.md,
    color: renkler.ikincilMetin,
    fontSize: yaziBoyu.normal,
  },
  fab: {
    position: 'absolute',
    right: bosluklar.lg,
    bottom: bosluklar.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: renkler.birincil,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
});
