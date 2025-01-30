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
  
  const transactions: Transaction[] = [{
    ...baseTransaction,
    id: crypto.randomUUID(),
    date: baseTransaction.date
  }];

  if (baseTransaction.recurrence === 'none') {
    return transactions;
  }

  const [year, month, day] = baseTransaction.date.split('-').map(Number);
  console.log('Base transaction date components:', { year, month, day });

  for (let i = 1; i < monthsAhead; i++) {
    let nextDate: string;

    switch (baseTransaction.recurrence) {
      case 'weekly': {
        const targetDate = new Date(Date.UTC(year, month - 1, day + (i * 7)));
        nextDate = targetDate.toISOString().split('T')[0];
        break;
      }
      case 'biweekly': {
        const targetDate = new Date(Date.UTC(year, month - 1, day + (i * 14)));
        nextDate = targetDate.toISOString().split('T')[0];
        break;
      }
      case 'monthly': {
        const targetMonth = month - 1 + i;
        const targetYear = year + Math.floor(targetMonth / 12);
        const adjustedMonth = (targetMonth % 12) + 1;
        
        // Check if the day exists in the target month
        const lastDayOfMonth = getLastDayOfMonth(targetYear, adjustedMonth);
        const targetDay = Math.min(day, lastDayOfMonth);
        
        const monthStr = String(adjustedMonth).padStart(2, '0');
        const dayStr = String(targetDay).padStart(2, '0');
        
        nextDate = `${targetYear}-${monthStr}-${dayStr}`;
        
        console.log('Generated monthly date:', {
          originalDate: baseTransaction.date,
          targetYear,
          adjustedMonth,
          targetDay,
          nextDate
        });
        break;
      }
      case 'yearly': {
        // For yearly recurrence, we need to check if it's February 29th
        const targetYear = year + i;
        let targetDay = day;
        
        // If it's February and the day is greater than 28
        if (month === 2 && day > 28) {
          // Check if it's a leap year
          const lastDayOfFeb = getLastDayOfMonth(targetYear, 2);
          targetDay = Math.min(day, lastDayOfFeb);
        }
        
        const monthStr = String(month).padStart(2, '0');
        const dayStr = String(targetDay).padStart(2, '0');
        nextDate = `${targetYear}-${monthStr}-${dayStr}`;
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