import React from 'react';
import {
  ShieldCheck,
  HeartHandshake,
  SearchCheck,
  Zap,
  Flame,
  Award,
  Gamepad2,
  Trophy,
  Medal,
  Sparkles,
  Shield,
  User,
  ArrowRight,
  LogOut,
  LogIn,
  UserPlus,
  Lock,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Clock,
  Compass,
  ArrowLeft,
  MessageSquareHeart,
  Smile,
  Users,
  Eye,
  EyeOff,
  Menu,
  X,
  Sparkle
} from 'lucide-react';

interface DynamicIconProps {
  name: string;
  className?: string;
}

export const DynamicIcon: React.FC<DynamicIconProps> = ({ name, className = 'w-5 h-5' }) => {
  switch (name) {
    case 'ShieldCheck':
      return <ShieldCheck className={className} />;
    case 'HeartHandshake':
      return <HeartHandshake className={className} />;
    case 'SearchCheck':
      return <SearchCheck className={className} />;
    case 'Zap':
      return <Zap className={className} />;
    case 'Flame':
      return <Flame className={className} />;
    case 'Award':
      return <Award className={className} />;
    case 'Gamepad2':
      return <Gamepad2 className={className} />;
    case 'Trophy':
      return <Trophy className={className} />;
    case 'Medal':
      return <Medal className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    case 'Shield':
      return <Shield className={className} />;
    case 'User':
      return <User className={className} />;
    case 'ArrowRight':
      return <ArrowRight className={className} />;
    case 'LogOut':
      return <LogOut className={className} />;
    case 'LogIn':
      return <LogIn className={className} />;
    case 'UserPlus':
      return <UserPlus className={className} />;
    case 'Lock':
      return <Lock className={className} />;
    case 'ChevronRight':
      return <ChevronRight className={className} />;
    case 'CheckCircle2':
      return <CheckCircle2 className={className} />;
    case 'AlertCircle':
      return <AlertCircle className={className} />;
    case 'HelpCircle':
      return <HelpCircle className={className} />;
    case 'Clock':
      return <Clock className={className} />;
    case 'Compass':
      return <Compass className={className} />;
    case 'ArrowLeft':
      return <ArrowLeft className={className} />;
    case 'MessageSquareHeart':
      return <MessageSquareHeart className={className} />;
    case 'Smile':
      return <Smile className={className} />;
    case 'Users':
      return <Users className={className} />;
    case 'Eye':
      return <Eye className={className} />;
    case 'EyeOff':
      return <EyeOff className={className} />;
    case 'Menu':
      return <Menu className={className} />;
    case 'X':
      return <X className={className} />;
    case 'Sparkle':
      return <Sparkle className={className} />;
    default:
      return <Shield className={className} />;
  }
};
