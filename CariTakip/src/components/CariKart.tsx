import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { renkler, bosluklar, yariCap, yaziBoyu } from '../theme';
import { paraFormat } from '../utils/format';
import type { CariBakiyeIle } from '../types';

type CariKartProps = {
  cari: CariBakiyeIle;
  onPress: () => void;
  onLongPress?: () => void;
};

function bakiyeBilgisi(bakiye: number): { etiket: string; renk: string } {
  if (bakiye > 0) return { etiket: 'Borçlu', renk: renkler.kirmizi };
  if (bakiye < 0) return { etiket: 'Alacaklı', renk: renkler.yesil };
  return { etiket: 'Kapandı', renk: renkler.ikincilMetin };
}

export default function CariKart({ cari, onPress, onLongPress }: CariKartProps) {
  const bilgi = bakiyeBilgisi(cari.bakiye);

  return (
    <TouchableOpacity
      style={stil.kart}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.7}
    >
      <View
        style={[
          stil.avatar,
          { backgroundColor: cari.tur === 'musteri' ? renkler.birincil : renkler.sari },
        ]}
      >
        <Ionicons
          name={cari.tur === 'musteri' ? 'person' : 'business'}
          size={22}
          color={renkler.beyaz}
        />
      </View>

      <View style={stil.orta}>
        <Text style={stil.ad} numberOfLines={1}>
          {cari.ad}
        </Text>
        <Text style={stil.altBilgi}>
          {cari.tur === 'musteri' ? 'Müşteri' : 'Tedarikçi'} · {cari.hareket_sayisi} hareket
        </Text>
      </View>

      <View style={stil.sag}>
        <Text style={[stil.bakiye, { color: bilgi.renk }]}>
          {paraFormat(Math.abs(cari.bakiye))}
        </Text>
        <Text style={[stil.bakiyeEtiket, { color: bilgi.renk }]}>{bilgi.etiket}</Text>
      </View>
    </TouchableOpacity>
  );
}

const stil = StyleSheet.create({
  kart: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: renkler.beyaz,
    borderRadius: yariCap.md,
    padding: bosluklar.md,
    marginBottom: bosluklar.sm,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  orta: {
    flex: 1,
    marginHorizontal: bosluklar.md,
  },
  ad: {
    fontSize: yaziBoyu.orta,
    fontWeight: '600',
    color: renkler.metin,
  },
  altBilgi: {
    fontSize: yaziBoyu.kucuk,
    color: renkler.ikincilMetin,
    marginTop: 2,
  },
  sag: {
    alignItems: 'flex-end',
  },
  bakiye: {
    fontSize: yaziBoyu.normal,
    fontWeight: '700',
  },
  bakiyeEtiket: {
    fontSize: yaziBoyu.kucuk,
    marginTop: 2,
  },
});
