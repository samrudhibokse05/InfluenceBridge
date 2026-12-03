import React from 'react';
import { BadgeCheck, CheckCircle2, AlertTriangle, Clock, XCircle } from 'lucide-react';

type BadgeVariant =
  | 'Live'
  | 'Recruiting'
  | 'Draft'
  | 'Completed'
  | 'Paused'
  | 'Paid'
  | 'Barter'
  | 'Paid + Barter'
  | 'Barter + Paid'
  | 'Paid only'
  | 'Barter only'
  | 'Accepted'
  | 'Pending'
  | 'Declined'
  | 'Withdrawn'
  | 'Verified'
  | 'Pending Review'
  | 'Flagged'
  | 'Active'
  | 'Suspended'
  | 'Rejected'
  | 'Business'
  | 'Influencer'
  | 'Connected'
  | 'Submitted'
  | 'Approved'
  | 'Not Submitted';

interface StatusBadgeProps {
  label: BadgeVariant | string;
  showIcon?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ label, showIcon = false }) => {
  let classes =
    'bg-light-surface-container-high text-light-on-surface-variant border border-transparent';
  let icon: React.ReactNode = null;

  switch (label) {
    case 'Live':
    case 'Accepted':
    case 'Verified':
    case 'Active':
    case 'Connected':
    case 'Approved':
      classes = 'bg-success-container text-on-success-container border border-transparent';
      if (showIcon) {
        icon =
          label === 'Verified' ? (
            <BadgeCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          );
      }
      break;
    case 'Recruiting':
    case 'Pending':
    case 'Pending Review':
    case 'Submitted':
      classes = 'bg-warning-container text-on-warning-container border border-transparent';
      if (showIcon) {
        icon = <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
      }
      break;
    case 'Declined':
    case 'Rejected':
    case 'Suspended':
    case 'Flagged':
      classes =
        'bg-light-error-container text-light-on-error-container border border-transparent';
      if (showIcon) {
        icon =
          label === 'Flagged' ? (
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          );
      }
      break;
    case 'Barter':
    case 'Barter + Paid':
    case 'Barter only':
    case 'Influencer':
      classes =
        'bg-light-secondary-container text-light-on-secondary-container border border-transparent';
      break;
    case 'Paid':
    case 'Paid + Barter':
    case 'Paid only':
    case 'Business':
      classes =
        'bg-light-surface-container text-light-primary border border-light-outline-variant';
      break;
    case 'Draft':
    case 'Withdrawn':
    case 'Paused':
    case 'Completed':
    case 'Not Submitted':
    default:
      classes =
        'bg-light-surface-container-high text-light-on-surface-variant border border-transparent';
      break;
  }

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-sm font-label text-label-sm whitespace-nowrap shrink-0 ${classes}`}
    >
      {icon}
      <span>{label}</span>
    </span>
  );
};
