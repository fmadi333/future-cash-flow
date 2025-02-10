
import { Transaction } from "@/types/transaction";

const isValidDate = (year: number, month: number, day: number): boolean => {
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && 
         date.getMonth() === month - 1 && 
         date.getDate() === day;
};

const getLastDayOfMonth = (year: number, month: number): number => {
  return new Date(year, month, 0).getDate();
};

export const generateRecurringTransactions = (
  baseTransaction: Transaction,
  monthsAhead: number
): Transaction[] => {
  console.log('Generating recurring transactions for base date:', baseTransaction.date);
  
  // Start from today's date
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // Only include base transaction if it's today or in the future
  const baseDate = new Date(baseTransaction.date);
  const transactions: Transaction[] = baseDate >= today ? [{
    ...baseTransaction,
    id: crypto.randomUUID(),
    date: baseTransaction.date
  }] : [];

  if (baseTransaction.recurrence === 'none') {
    return transactions;
  }

  const [year, month, day] = baseTransaction.date.split('-').map(Number);
  console.log('Base transaction date components:', { year, month, day });

  // Calculate end date (18 months from today)
  const endDate = new Date(today);
  endDate.setMonth(endDate.getMonth() + monthsAhead);

  // For calculating next dates, start from either the base date or today, whichever is later
  const startDate = baseDate < today ? today : baseDate;
  
  // Generate future dates until reaching 18 months from today
  let currentDate = new Date(startDate);
  while (currentDate < endDate) {
    let nextDate: string;

    switch (baseTransaction.recurrence) {
      case 'weekly': {
        currentDate.setDate(currentDate.getDate() + 7);
        nextDate = currentDate.toISOString().split('T')[0];
        break;
      }
      case 'biweekly': {
        currentDate.setDate(currentDate.getDate() + 14);
        nextDate = currentDate.toISOString().split('T')[0];
        break;
      }
      case 'monthly': {
        currentDate.setMonth(currentDate.getMonth() + 1);
        
        // Handle month-end cases
        const targetYear = currentDate.getFullYear();
        const targetMonth = currentDate.getMonth() + 1;
        const lastDayOfMonth = getLastDayOfMonth(targetYear, targetMonth);
        const targetDay = Math.min(day, lastDayOfMonth);
        
        currentDate.setDate(targetDay);
        nextDate = currentDate.toISOString().split('T')[0];
        
        console.log('Generated monthly date:', {
          originalDate: baseTransaction.date,
          targetYear,
          targetMonth,
          targetDay,
          nextDate
        });
        break;
      }
      case 'quarterly': {
        currentDate.setMonth(currentDate.getMonth() + 3);
        
        // Handle month-end cases for quarterly
        const targetYear = currentDate.getFullYear();
        const targetMonth = currentDate.getMonth() + 1;
        const lastDayOfMonth = getLastDayOfMonth(targetYear, targetMonth);
        const targetDay = Math.min(day, lastDayOfMonth);
        
        currentDate.setDate(targetDay);
        nextDate = currentDate.toISOString().split('T')[0];
        
        console.log('Generated quarterly date:', {
          originalDate: baseTransaction.date,
          targetYear,
          targetMonth,
          targetDay,
          nextDate
        });
        break;
      }
      case 'yearly': {
        currentDate.setFullYear(currentDate.getFullYear() + 1);
        
        // Handle February 29th
        if (currentDate.getMonth() + 1 === 2 && day > 28) {
          const lastDayOfFeb = getLastDayOfMonth(currentDate.getFullYear(), 2);
          currentDate.setDate(Math.min(day, lastDayOfFeb));
        }
        
        nextDate = currentDate.toISOString().split('T')[0];
        break;
      }
      default:
        continue;
    }

    // Validate the generated date before adding it
    const [genYear, genMonth, genDay] = nextDate.split('-').map(Number);
    if (isValidDate(genYear, genMonth, genDay)) {
      transactions.push({
        ...baseTransaction,
        id: crypto.randomUUID(),
        date: nextDate
      });
    } else {
      console.warn('Skipping invalid date:', nextDate);
    }
  }

  console.log('All generated dates:', transactions.map(t => t.date));
  return transactions;
};
