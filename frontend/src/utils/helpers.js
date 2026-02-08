import { format, formatDistanceToNow, isPast, isToday, isTomorrow } from 'date-fns';

// Date formatting utilities
export const formatDate = (date) => {
  if (!date) return 'No due date';
  return format(new Date(date), 'MMM dd, yyyy');
};

export const formatDateTime = (date) => {
  if (!date) return '';
  return format(new Date(date), 'MMM dd, yyyy HH:mm');
};

export const formatRelativeTime = (date) => {
  if (!date) return '';
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

export const getDateStatus = (date) => {
  if (!date) return null;
  const dateObj = new Date(date);
  
  if (isToday(dateObj)) return 'today';
  if (isTomorrow(dateObj)) return 'tomorrow';
  if (isPast(dateObj)) return 'overdue';
  return 'upcoming';
};

// Status and priority utilities
export const getStatusColor = (status) => {
  const colors = {
    'todo': 'gray',
    'in-progress': 'blue',
    'completed': 'green',
    'cancelled': 'red',
  };
  return colors[status] || 'gray';
};

export const getPriorityColor = (priority) => {
  const colors = {
    'low': 'green',
    'medium': 'yellow',
    'high': 'orange',
    'urgent': 'red',
  };
  return colors[priority] || 'gray';
};

export const getCategoryIcon = (category) => {
  const icons = {
    'work': '💼',
    'personal': '👤',
    'shopping': '🛒',
    'health': '🏥',
    'education': '📚',
    'other': '📌',
  };
  return icons[category] || '📌';
};

// Validation utilities
export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validatePassword = (password) => {
  return password.length >= 6;
};

// Task filtering utilities
export const filterTasks = (tasks, filters) => {
  return tasks.filter(task => {
    if (filters.status && task.status !== filters.status) return false;
    if (filters.priority && task.priority !== filters.priority) return false;
    if (filters.category && task.category !== filters.category) return false;
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      return (
        task.title.toLowerCase().includes(searchLower) ||
        (task.description && task.description.toLowerCase().includes(searchLower))
      );
    }
    return true;
  });
};

// Sort tasks
export const sortTasks = (tasks, sortBy) => {
  const sorted = [...tasks];
  
  switch (sortBy) {
    case 'dueDate':
      return sorted.sort((a, b) => {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      });
    case '-dueDate':
      return sorted.sort((a, b) => {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(b.dueDate) - new Date(a.dueDate);
      });
    case 'priority':
      const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
      return sorted.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
    case 'title':
      return sorted.sort((a, b) => a.title.localeCompare(b.title));
    case '-title':
      return sorted.sort((a, b) => b.title.localeCompare(a.title));
    case 'createdAt':
      return sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    case '-createdAt':
    default:
      return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }
};

// Error handling
export const getErrorMessage = (error) => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.response?.data?.errors) {
    return error.response.data.errors.map(err => err.msg).join(', ');
  }
  return error.message || 'An unexpected error occurred';
};

// Local storage utilities
export const getFromStorage = (key, defaultValue = null) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return defaultValue;
  }
};

export const setToStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Error writing to localStorage:', error);
  }
};

export const removeFromStorage = (key) => {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error('Error removing from localStorage:', error);
  }
};

// Debounce utility
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Truncate text
export const truncate = (text, length = 100) => {
  if (!text) return '';
  if (text.length <= length) return text;
  return text.substring(0, length) + '...';
};
