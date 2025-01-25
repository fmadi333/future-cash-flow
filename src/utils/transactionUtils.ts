import { Transaction } from "@/types/transaction";

export const generateRecurringTransactions = (
  baseTransaction: Transaction,
  monthsAhead: number
): Transaction[] => {
  console.log('Generating recurring transactions for base date:', baseTransaction.date);
  
  const transactions: Transaction[] = [];
  
  // Always add the original transaction first with its exact date
  transactions.push({
    ...baseTransaction,
    id: crypto.randomUUID(),
  });

  // If it's not recurring, return just the base transaction
  if (baseTransaction.recurrence === 'none') {
    return transactions;
  }

  const [year, month, day] = baseTransaction.date.split('-').map(Number);
  console.log('Parsed date components:', { year, month, day });

  // Generate subsequent transactions starting from the second occurrence
  for (let i = 1; i < monthsAhead; i++) {
    let nextDate: string;

    switch (baseTransaction.recurrence) {
      case 'weekly': {
        const date = new Date(Date.UTC(year, month - 1, day + (i * 7)));
        nextDate = date.toISOString().split('T')[0];
        break;
      }
      case 'biweekly': {
        const date = new Date(Date.UTC(year, month - 1, day + (i * 14)));
        nextDate = date.toISOString().split('T')[0];
        break;
      }
      case 'monthly': {
        const targetMonth = month - 1 + i;
        const targetYear = year + Math.floor(targetMonth / 12);
        const adjustedMonth = targetMonth % 12;
        
        // Calculate the last day of the target month using UTC
        const lastDay = new Date(Date.UTC(targetYear, adjustedMonth + 1, 0)).getUTCDate();
        
        // Use the original day unless it exceeds the month's length
        const adjustedDay = Math.min(day, lastDay);
        
        // Construct the date string manually to avoid any timezone issues
        const monthStr = String(adjustedMonth + 1).padStart(2, '0');
        const dayStr = String(adjustedDay).padStart(2, '0');
        nextDate = `${targetYear}-${monthStr}-${dayStr}`;
        
        console.log('Generated monthly date:', {
          targetYear,
          adjustedMonth: adjustedMonth + 1,
          adjustedDay,
          nextDate
        });
        break;
      }
      case 'yearly': {
        // Construct the date string manually for yearly recurrence
        const monthStr = String(month).padStart(2, '0');
        const dayStr = String(day).padStart(2, '0');
        nextDate = `${year + i}-${monthStr}-${dayStr}`;
        break;
      }
      default:
        continue;
    }

    transactions.push({
      ...baseTransaction,
      date: nextDate,
      id: crypto.randomUUID(),
    });
  }

  console.log('Final generated dates:', transactions.map(t => t.date));
  return transactions;
};