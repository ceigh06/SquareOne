import {
  BookOpen,
  Brain,
  Code2,
  Coffee,
  Droplets,
  Dumbbell,
  Flame,
  Footprints,
  Heart,
  Moon,
  Music,
  Pencil,
} from 'lucide-react';
import type { HabitIconName } from '../types/habit';

interface HabitIconProps {
  name: HabitIconName;
  size?: number;
  className?: string;
  strokeWidth?: number;
}

export function HabitIcon({
  name,
  size = 14,
  className = '',
  strokeWidth = 2,
}: HabitIconProps) {
  switch (name) {
    case 'brain':
      return <Brain size={size} className={className} strokeWidth={strokeWidth} />;
    case 'footprints':
      return <Footprints size={size} className={className} strokeWidth={strokeWidth} />;
    case 'book-open':
      return <BookOpen size={size} className={className} strokeWidth={strokeWidth} />;
    case 'dumbbell':
      return <Dumbbell size={size} className={className} strokeWidth={strokeWidth} />;
    case 'droplets':
      return <Droplets size={size} className={className} strokeWidth={strokeWidth} />;
    case 'code':
      return <Code2 size={size} className={className} strokeWidth={strokeWidth} />;
    case 'moon':
      return <Moon size={size} className={className} strokeWidth={strokeWidth} />;
    case 'flame':
      return <Flame size={size} className={className} strokeWidth={strokeWidth} />;
    case 'music':
      return <Music size={size} className={className} strokeWidth={strokeWidth} />;
    case 'pencil':
      return <Pencil size={size} className={className} strokeWidth={strokeWidth} />;
    case 'coffee':
      return <Coffee size={size} className={className} strokeWidth={strokeWidth} />;
    case 'heart':
      return <Heart size={size} className={className} strokeWidth={strokeWidth} />;
    default:
      return <Flame size={size} className={className} strokeWidth={strokeWidth} />;
  }
}
