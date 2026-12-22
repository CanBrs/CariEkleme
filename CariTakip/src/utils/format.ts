export function paraFormat(deger: number): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
  }).format(deger);
}

export function tarihFormat(isoTarih: string): string {
  return new Date(isoTarih).toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function tarihSaatFormat(isoTarih: string): string {
  return new Date(isoTarih).toLocaleString('tr-TR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
