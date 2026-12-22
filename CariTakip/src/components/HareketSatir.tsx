import { View, Text, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { renkler, bosluklar, yariCap, yaziBoyu } from '../theme';
import { paraFormat, tarihSaatFormat } from '../utils/format';
import type { Hareket } from '../types';

type HareketSatirProps = {
  hareket: Hareket;
  sil: (id: number) => void;
};

export default function HareketSatir({ hareket, sil }: HareketSatirProps) {
  const borcMu = hareket.tur === 'borc';
  const renk = borcMu ? renkler.kirmizi : renkler.yesil;

  const silmeIstegi = () => {
    Alert.alert(
      'Hareketi Sil',
      `${paraFormat(hareket.tutar)} tutarlı bu hareket silinecek. Emin misiniz?`,
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => sil(hareket.id),
        },
      ]
    );
  };

  return (
    <TouchableOpacity
      style={stil.satir}
      onLongPress={silmeIstegi}
      activeOpacity={0.7}
    >
      <View
        style={[
          stil.rozet,
          { backgroundColor: borcMu ? renkler.kirmiziAcik : renkler.yesilAcik },
        ]}
      >
        <Ionicons
          name={borcMu ? 'arrow-up' : 'arrow-down'}
          size={16}
          color={renk}
        />
      </View>

      <View style={stil.orta}>
        <Text style={stil.aciklama} numberOfLines={1}>
          {hareket.aciklama || (borcMu ? 'Borç kaydı' : 'Tahsilat/Ödeme')}
        </Text>
        <Text style={stil.tarih}>{tarihSaatFormat(hareket.tarih)}</Text>
      </View>

      <Text style={[stil.tutar, { color: renk }]}>
        {borcMu ? '+' : '−'} {paraFormat(hareket.tutar)}
      </Text>
    </TouchableOpacity>
  );
}

const stil = StyleSheet.create({
  satir: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: renkler.beyaz,
    borderRadius: yariCap.sm,
    padding: bosluklar.md,
    marginBottom: bosluklar.xs,
  },
  rozet: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  orta: {
    flex: 1,
    marginHorizontal: bosluklar.sm,
  },
  aciklama: {
    fontSize: yaziBoyu.normal,
    fontWeight: '600',
    color: renkler.metin,
  },
  tarih: {
    fontSize: yaziBoyu.kucuk,
    color: renkler.ikincilMetin,
    marginTop: 2,
  },
  tutar: {
    fontSize: yaziBoyu.normal,
    fontWeight: '700',
  },
});
