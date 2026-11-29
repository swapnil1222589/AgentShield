import React from 'react';
import { LucideIcon } from 'lucide-react';
import { DecisionType, SeverityLevel } from '../../types';

export const GlassCard: React.FC<{
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hover?: boolean;
}> = ({ children, className = '', onClick, hover = false }) => {
  return (
    <div
      onClick={onClick}
      className={`ash-card p-4 transition-all ${
        hover ? 'hover:border-[#3B82F6] cursor-pointer shadow-card-hover' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
};

export const MetricCard: React.FC<{
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: string;
  status?: 'normal' | 'warning' | 'danger' | 'success';
  accentColor?: string;
}> = ({ title, value, subtitle, icon: Icon, trend, status = 'normal', accentColor }) => {
  const getIconStyles = () => {
    if (accentColor) {
      return {
        style: {
          backgroundColor: `${accentColor}15`,
          color: accentColor,
          borderColor: `${accentColor}30`
        }
      };
    }
    switch (status) {
      case 'danger':
        return { className: 'text-[#DC2626] bg-[#FEE2E2] border-[#FECACA]' };
      case 'warning':
        return { className: 'text-[#D97706] bg-[#FEF3C7] border-[#FDE68A]' };
      case 'success':
        return { className: 'text-[#16A34A] bg-[#DCFCE7] border-[#BBF7D0]' };
      default:
        return { className: 'text-[#2563EB] bg-[#EFF6FF] border-[#DBEAFE]' };
    }
  };

  const iconProps = getIconStyles();

  return (
    <div className="ash-card p-3.5 relative overflow-hidden group">
      <div className="flex items-start justify-between">
        <div className="space-y-0.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
            {title}
          </p>
          <div className="text-xl font-extrabold tracking-tight text-[#172B4D] dark:text-white">
            {value}
          </div>
          {subtitle && (
            <p className="text-[11px] text-[#64748B] flex items-center gap-1 pt-0.5">
              {trend && <span className="font-bold text-[#2563EB]">{trend}</span>}
              {subtitle}
            </p>
          )}
        </div>
        <div
          className={`p-2 rounded-xl border transition-transform duration-200 group-hover:scale-105 ${iconProps.className || ''}`}
          style={iconProps.style}
        >
          <Icon className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
};

export const DecisionBadge: React.FC<{ decision: DecisionType | string }> = ({ decision }) => {
  const normalized = (decision || '').toUpperCase();
  switch (normalized) {
    case 'ALLOW':
    case 'ALLOWED':
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#DCFCE7] text-[#16A34A] border border-[#BBF7D0]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] mr-1.5 animate-pulse" />
          ALLOW
        </span>
      );
    case 'BLOCK':
    case 'BLOCKED':
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FEE2E2] text-[#DC2626] border border-[#FECACA]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626] mr-1.5" />
          BLOCK
        </span>
      );
    case 'MODIFY':
    case 'REDACT':
    case 'REDACTED':
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#CFFAFE] text-[#0891B2] border border-[#A5F3FC]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#0891B2] mr-1.5" />
          REDACT
        </span>
      );
    case 'APPROVE_REQUIRED':
    case 'PENDING':
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FEF3C7] text-[#D97706] border border-[#FDE68A]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] mr-1.5" />
          APPROVAL REQ
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]">
          {normalized}
        </span>
      );
  }
};

export const SeverityBadge: React.FC<{ severity: SeverityLevel | string }> = ({ severity }) => {
  const normalized = (severity || '').toUpperCase();
  switch (normalized) {
    case 'CRITICAL':
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-[#FEE2E2] text-[#DC2626] border border-[#FECACA]">
          CRITICAL
        </span>
      );
    case 'HIGH':
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-[#FEF3C7] text-[#D97706] border border-[#FDE68A]">
          HIGH
        </span>
      );
    case 'MEDIUM':
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-[#DBEAFE] text-[#1D4ED8] border border-[#BFDBFE]">
          MEDIUM
        </span>
      );
    case 'LOW':
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-[#CFFAFE] text-[#0891B2] border border-[#A5F3FC]">
          LOW
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-[#F1F5F9] text-[#64748B] border border-[#E2E8F0]">
          INFO
        </span>
      );
  }
};

export const RiskScoreBadge: React.FC<{ score: number; max?: number }> = ({ score, max = 100 }) => {
  const percentage = (score / max) * 100;
  let colorClass = 'text-[#16A34A] bg-[#DCFCE7] border-[#BBF7D0]';
  if (percentage >= 70) {
    colorClass = 'text-[#DC2626] bg-[#FEE2E2] border-[#FECACA]';
  } else if (percentage >= 40) {
    colorClass = 'text-[#D97706] bg-[#FEF3C7] border-[#FDE68A]';
  } else if (percentage >= 20) {
    colorClass = 'text-[#2563EB] bg-[#DBEAFE] border-[#BFDBFE]';
  }

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${colorClass}`}>
      {score}/{max}
    </span>
  );
};

export const OWASPBadge: React.FC<{ category: string }> = ({ category }) => {
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]">
      {category}
    </span>
  );
};
