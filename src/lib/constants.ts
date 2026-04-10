/**
 * Global Constants for MCW Management System 
 */

export const PAYMENT_MODES = [
  { value: 'UPI', label: 'UPI / Digital' },
  { value: 'CASH', label: 'Cash in Hand' },
  { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
];

export const WORKER_STATUS = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
};

export const PROJECT_STATUS = {
  ACTIVE: 'ACTIVE',
  COMPLETED: 'COMPLETED',
};

export const ATTENDANCE_STATUS = {
  PRESENT: 'PRESENT',
  ABSENT: 'ABSENT',
  HALF_DAY: 'HALF_DAY',
};

export const USER_ROLES = {
  ADMIN: 'ADMIN',
  SUPERVISOR: 'SUPERVISOR',
};
