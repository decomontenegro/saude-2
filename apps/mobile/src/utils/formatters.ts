import { format, parse, isToday, isYesterday, isTomorrow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function formatMedicationTime(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  if (minutes === 0) {
    return `${hours}h`;
  }
  return `${hours}h${minutes.toString().padStart(2, '0')}`;
}

export function formatDate(date: Date): string {
  if (isToday(date)) return 'Hoje';
  if (isYesterday(date)) return 'Ontem';
  if (isTomorrow(date)) return 'Amanhã';
  return format(date, "d 'de' MMMM", { locale: ptBR });
}

export function formatDateTime(date: Date): string {
  return format(date, "d 'de' MMMM 'às' HH:mm", { locale: ptBR });
}

export function formatTime(date: Date): string {
  return format(date, 'HH:mm');
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 12) return 'Bom dia';
  if (hour >= 12 && hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

export function getMoodEmoji(mood?: number): string {
  if (!mood) return '';
  const emojis = ['', '😊', '😐', '😕', '😣'];
  return emojis[mood] || '';
}

export function getStatusColor(status: string): string {
  const colors = {
    taken: '#A8D5BA',
    pending: '#E8EEF2',
    delayed: '#FFC857',
    skipped: '#FFE5E5',
  };
  return colors[status as keyof typeof colors] || colors.pending;
}

export function getStatusLabel(status: string): string {
  const labels = {
    taken: 'Tomado',
    pending: 'Pendente',
    delayed: 'Atrasado',
    skipped: 'Pulado',
  };
  return labels[status as keyof typeof labels] || 'Pendente';
}

