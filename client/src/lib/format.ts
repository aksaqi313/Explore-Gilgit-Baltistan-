/**
 * Utility functions for formatting data
 */

// Format currency values to PKR
export const formatCurrency = (value: number) => {
  return `PKR ${value.toLocaleString()}`;
};

// Format date to a readable format
export const formatDate = (date: Date | string) => {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

// Format time to 12-hour format
export const formatTime = (date: Date | string) => {
  return new Date(date).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

// Format datetime
export const formatDateTime = (date: Date | string) => {
  return `${formatDate(date)} at ${formatTime(date)}`;
};

// Format number with commas
export const formatNumber = (value: number) => {
  return value.toLocaleString();
};

// Format percent 
export const formatPercent = (value: number) => {
  return `${value}%`;
};