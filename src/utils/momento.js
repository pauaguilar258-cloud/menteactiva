// Cielo de las ventanas según la hora, igual en la portada y en la sala.
export const CIELOS = {
  manana: { cielo: '#cfe0df', luz: '#f6dc9c', monte: '#a9c1a0', monte2: '#8fae8b' },
  tarde: { cielo: '#f0cfa6', luz: '#f8e3b4', monte: '#c39a78', monte2: '#a67e62' },
  noche: { cielo: '#2f3a4c', luz: '#f1e3c0', monte: '#232c3a', monte2: '#1b222d' }
};

export function momentoDelDia(hora = new Date().getHours()) {
  if (hora >= 7 && hora < 16) return 'manana';
  if (hora >= 16 && hora < 20) return 'tarde';
  return 'noche';
}
