import React from 'react';
import { View, StyleSheet } from 'react-native';
import * as RadixIcons from '@radix-ui/react-icons';

// Mapeamento de nomes amigáveis para ícones do Radix UI
export type IconName =
  | 'calendar'
  | 'chart'
  | 'user'
  | 'pill'
  | 'check'
  | 'checkCircle'
  | 'cross'
  | 'x'
  | 'search'
  | 'trendingUp'
  | 'camera'
  | 'image'
  | 'clock'
  | 'gear'
  | 'users'
  | 'chat'
  | 'alert'
  | 'warning'
  | 'flame'
  | 'target'
  | 'trophy'
  | 'question'
  | 'heart'
  | 'sparkles'
  | 'zap'
  | 'sprout'
  | 'file'
  | 'sun'
  | 'moon'
  | 'cloud'
  | 'smile'
  | 'frown'
  | 'meh'
  | 'bot'
  | 'arrowLeft'
  | 'arrowRight'
  | 'chevronLeft'
  | 'chevronRight'
  | 'plus'
  | 'pencil'
  | 'share'
  | 'info'
  | 'home'
  | 'play'
  | 'pause'
  | 'refresh'
  | 'lightbulb'
  | 'settings';

const iconMap: Record<IconName, React.ComponentType<any>> = {
  calendar: RadixIcons.CalendarIcon,
  chart: RadixIcons.BarChartIcon,
  user: RadixIcons.PersonIcon,
  pill: RadixIcons.ComponentInstanceIcon, // Custom: usar círculo como placeholder
  check: RadixIcons.CheckIcon,
  checkCircle: RadixIcons.CheckCircledIcon,
  cross: RadixIcons.CrossCircledIcon,
  x: RadixIcons.Cross2Icon,
  search: RadixIcons.MagnifyingGlassIcon,
  trendingUp: RadixIcons.ArrowUpIcon,
  camera: RadixIcons.CameraIcon,
  image: RadixIcons.ImageIcon,
  clock: RadixIcons.ClockIcon,
  gear: RadixIcons.GearIcon,
  users: RadixIcons.PersonIcon, // Pode duplicar para contexto
  chat: RadixIcons.ChatBubbleIcon,
  alert: RadixIcons.ExclamationTriangleIcon,
  warning: RadixIcons.ExclamationTriangleIcon,
  flame: RadixIcons.RocketIcon, // Custom: rocket como alternativa
  target: RadixIcons.TargetIcon,
  trophy: RadixIcons.StarFilledIcon, // Custom: estrela como placeholder
  question: RadixIcons.QuestionMarkCircledIcon,
  heart: RadixIcons.HeartIcon,
  sparkles: RadixIcons.StarIcon,
  zap: RadixIcons.LightningBoltIcon,
  sprout: RadixIcons.Component1Icon, // Custom: componente como placeholder
  file: RadixIcons.FileTextIcon,
  sun: RadixIcons.SunIcon,
  moon: RadixIcons.MoonIcon,
  cloud: RadixIcons.CloudIcon,
  smile: RadixIcons.FaceIcon,
  frown: RadixIcons.FaceIcon, // Mesmo ícone, pode customizar
  meh: RadixIcons.FaceIcon,
  bot: RadixIcons.MixerHorizontalIcon, // Custom: mixer como alternativa
  arrowLeft: RadixIcons.ArrowLeftIcon,
  arrowRight: RadixIcons.ArrowRightIcon,
  chevronLeft: RadixIcons.ChevronLeftIcon,
  chevronRight: RadixIcons.ChevronRightIcon,
  plus: RadixIcons.PlusIcon,
  pencil: RadixIcons.Pencil2Icon,
  share: RadixIcons.Share2Icon,
  info: RadixIcons.InfoCircledIcon,
  home: RadixIcons.HomeIcon,
  play: RadixIcons.PlayIcon,
  pause: RadixIcons.PauseIcon,
  refresh: RadixIcons.ReloadIcon,
  lightbulb: RadixIcons.LightningBoltIcon, // Using lightning as lightbulb alternative
  settings: RadixIcons.GearIcon, // Settings icon
};

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  style?: any;
}

/**
 * Componente Icon centralizado usando Radix UI
 *
 * Substitui emojis por ícones profissionais e consistentes
 *
 * @example
 * <Icon name="calendar" size={24} color="#000" />
 * <Icon name="pill" size={20} />
 */
export function Icon({ name, size = 24, color = '#000', style }: IconProps) {
  const IconComponent = iconMap[name];

  if (!IconComponent) {
    console.warn(`Icon "${name}" not found in iconMap`);
    return null;
  }

  return (
    <View style={[styles.container, style]}>
      <IconComponent
        width={size}
        height={size}
        color={color}
        style={styles.icon}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    // Os ícones do Radix são SVG e funcionam bem no React Native Web
  },
});

// Mapeamento de emojis para nomes de ícones (para facilitar migração)
export const emojiToIcon: Record<string, IconName> = {
  '📅': 'calendar',
  '📊': 'chart',
  '👤': 'user',
  '💊': 'pill',
  '✓': 'check',
  '✅': 'checkCircle',
  '✕': 'cross',
  '❌': 'x',
  '🔍': 'search',
  '📈': 'trendingUp',
  '📸': 'camera',
  '🖼️': 'image',
  '⏰': 'clock',
  '⚙️': 'gear',
  '👥': 'users',
  '💬': 'chat',
  '⚠️': 'alert',
  '🔥': 'flame',
  '🎯': 'target',
  '🏆': 'trophy',
  '❓': 'question',
  '💙': 'heart',
  '💚': 'heart',
  '✨': 'sparkles',
  '💪': 'zap',
  '🌱': 'sprout',
  '📝': 'file',
  '☀️': 'sun',
  '🌤️': 'cloud',
  '🌆': 'sun',
  '🌙': 'moon',
  '🌜': 'moon',
  '😊': 'smile',
  '😄': 'smile',
  '😢': 'frown',
  '😕': 'meh',
  '🤖': 'bot',
  '←': 'arrowLeft',
  '→': 'arrowRight',
  '‹': 'chevronLeft',
  '›': 'chevronRight',
  '➤': 'arrowRight',
  '⟳': 'refresh',
  '○': 'circle',
  '✏️': 'pencil',
  '📤': 'share',
  '🎉': 'sparkles',
  '🌟': 'sparkles',
  '⏭': 'play',
  '⏭️': 'play',
};
