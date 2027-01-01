import {
  AlarmClock, Armchair, Award, Brain, CalendarCheck, Clock, Compass, Crown, Flame, Footprints, Gem, Hammer, Heart,
  Hourglass, House, Lamp, LayoutGrid, Lightbulb, Medal, Mountain, PawPrint, Rocket, ShieldCheck, Sofa, Sparkles, Star,
  Sun, Swords, Target, Trophy, Users, Zap
} from 'lucide-react';

const ICONOS = {
  AlarmClock, Armchair, Award, Brain, CalendarCheck, Clock, Compass, Crown, Flame, Footprints, Gem, Hammer, Heart,
  Hourglass, House, Lamp, LayoutGrid, Lightbulb, Medal, Mountain, PawPrint, Rocket, ShieldCheck, Sofa, Sparkles, Star,
  Sun, Swords, Target, Trophy, Users, Zap
};

// El disco de un logro: el color dice la medalla y el dibujo, de qué va
export default function Medalla({ medalla, icono, apagada = false, className = 'w-12 h-12' }) {
  const Icono = ICONOS[icono];
  return (
    <span className={`medalla medalla-${medalla} ${apagada ? 'medalla-apagada' : ''} ${className}`} aria-hidden="true">
      <Icono className="w-[46%] h-[46%]" />
    </span>
  );
}
