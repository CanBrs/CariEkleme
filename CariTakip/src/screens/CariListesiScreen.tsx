import { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Keyboard,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { renkler, bosluklar, yaziBoyu, yariCap } from '../theme';
import {
  carileriBakiyeIleGetir,
  cariEkle,
  cariGuncelle,
  cariSil,
} from '../database/db';
import CariKart from '../components/CariKart';
import CariFormModal from '../components/CariFormModal';
import type { CariBakiyeIle, CariFormVerisi, CarilerStackParamList } from '../types';

type CariListesiScreenProps = NativeStackScreenProps<CarilerStackParamList, 'CariListesi'>;

export default function CariListesiScreen({ navigation }: CariListesiScreenProps) {
  const [cariler, setCariler] = useState<CariBakiyeIle[]>([]);
  const [arama, setArama] = useState('');
  const [modalGorunur, setModalGorunur] = useState(false);
  const [duzenlenecekCari, setDuzenlenecekCari] = useState<CariBakiyeIle | null>(null);
  const [modalAnahtar, setModalAnahtar] = useState(0);

  const modalAc = (cari: CariBakiyeIle | null) => {
    setDuzenlenecekCari(cari ?? null);
    setModalAnahtar((onceki) => onceki + 1);
    setModalGorunur(true);
  };

  const listeyiYenile = useCallback(async () => {
    const veriler = await carileriBakiyeIleGetir();
    setCariler(veriler);
  }, []);

  useFocusEffect(
    useCallback(() => {
      listeyiYenile();
    }, [listeyiYenile])
  );

  const filtreliCariler = useMemo(() => {
    const kucukArama = arama.trim().toLocaleLowerCase('tr-TR');
    if (!kucukArama) return cariler;
    return cariler.filter((c) =>
      c.ad.toLocaleLowerCase('tr-TR').includes(kucukArama)
    );
  }, [cariler, arama]);

  const formKaydet = async (form: CariFormVerisi) => {
    if (duzenlenecekCari) {
      await cariGuncelle(duzenlenecekCari.id, form);
    } else {
      await cariEkle(form);
    }
    setModalGorunur(false);
    setDuzenlenecekCari(null);
    listeyiYenile();
  };

  const silmeIstegi = (cari: CariBakiyeIle) => {
    Alert.alert(
      'Cariyi Sil',
      `"${cari.ad}" ve ona ait tüm hareketler silinecek. Emin misiniz?`,
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            await cariSil(cari.id);
            listeyiYenile();
          },
        },
      ]
    );
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <SafeAreaView style={stil.kapsayici} edges={['top']}>
        <View style={stil.aramaSatiri}>
          <Ionicons name="search" size={18} color={renkler.ikincilMetin} />
          <TextInput
            style={stil.aramaInput}
            value={arama}
            onChangeText={setArama}
            placeholder="Cari ara..."
            placeholderTextColor={renkler.ikincilMetin}
          />
        </View>

        <FlatList
          data={filtreliCariler}
          keyExtractor={(item) => String(item.id)}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          renderItem={({ item }) => (
            <CariKart
              cari={item}
              onPress={() => navigation.navigate('CariDetay', { cariId: item.id })}
              onLongPress={() => silmeIstegi(item)}
            />
          )}
          contentContainerStyle={stil.listeIcerik}
          ListEmptyComponent={
            <View style={stil.bosDurum}>
              <Ionicons name="people-outline" size={48} color={renkler.ikincilMetin} />
              <Text style={stil.bosMetin}>
                {arama
                  ? 'Aramanıza uygun cari bulunamadı.'
                  : 'Henüz cari eklenmemiş. Sağ alttaki + ile ekleyin.'}
              </Text>
            </View>
          }
        />

        <TouchableOpacity style={stil.fab} onPress={() => modalAc(null)}>
          <Ionicons name="add" size={28} color={renkler.beyaz} />
        </TouchableOpacity>

        <CariFormModal
          key={modalAnahtar}
          gorunur={modalGorunur}
          duzenlenecekCari={duzenlenecekCari}
          kapat={() => setModalGorunur(false)}
          kaydet={formKaydet}
        />
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
}

const stil = StyleSheet.create({
  kapsayici: {
    flex: 1,
    backgroundColor: renkler.arkaPlan,
  },
  aramaSatiri: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: renkler.beyaz,
    borderRadius: yariCap.md,
    marginHorizontal: bosluklar.md,
    marginVertical: bosluklar.sm,
    paddingHorizontal: bosluklar.md,
    height: 42,
  },
  aramaInput: {
    flex: 1,
    marginLeft: bosluklar.sm,
    fontSize: yaziBoyu.normal,
    color: renkler.metin,
  },
  listeIcerik: {
    padding: bosluklar.md,
    paddingTop: bosluklar.xs,
  },
  bosDurum: {
    alignItems: 'center',
    marginTop: 80,
    paddingHorizontal: bosluklar.lg,
  },
  bosMetin: {
    marginTop: bosluklar.md,
    color: renkler.ikincilMetin,
    textAlign: 'center',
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
