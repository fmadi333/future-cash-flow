import { Transaction } from "@/types/transaction";

export const generateRecurringTransactions = (
  baseTransaction: Transaction,
  monthsAhead: number
): Transaction[] => {
  console.log('Generating recurring transactions for base date:', baseTransaction.date);
  
  // Create a new array with the exact base transaction first
  const transactions: Transaction[] = [{
    ...baseTransaction,
    id: crypto.randomUUID(),
    date: baseTransaction.date // Preserve exact input date
  }];

  // If it's not recurring, return just the base transaction
  if (baseTransaction.recurrence === 'none') {
    return transactions;
  }

  const [year, month, day] = baseTransaction.date.split('-').map(Number);
  console.log('Base transaction date components:', { year, month, day });

  // Generate subsequent transactions starting from the second occurrence
  for (let i = 1; i < monthsAhead; i++) {
    let nextDate: string;

    switch (baseTransaction.recurrence) {
      case 'weekly': {
        // For weekly, simply add 7 days * i to the original components
        const targetDate = new Date(Date.UTC(year, month - 1, day + (i * 7)));
        nextDate = targetDate.toISOString().split('T')[0];
        break;
      }
      case 'biweekly': {
        // For biweekly, add 14 days * i to the original components
        const targetDate = new Date(Date.UTC(year, month - 1, day + (i * 14)));
        nextDate = targetDate.toISOString().split('T')[0];
        break;
      }
      case 'monthly': {
        // For monthly, increment the month while keeping the same day
        const targetMonth = month - 1 + i;
        const targetYear = year + Math.floor(targetMonth / 12);
        const adjustedMonth = targetMonth % 12;
        
        // Ensure month string is padded with leading zero if needed
        const monthStr = String(adjustedMonth + 1).padStart(2, '0');
        // Ensure day string is padded with leading zero if needed
        const dayStr = String(day).padStart(2, '0');
        
        // Construct date string manually to avoid any potential timezone issues
        nextDate = `${targetYear}-${monthStr}-${dayStr}`;
        
        console.log('Generated monthly date:', {
          originalDate: baseTransaction.date,
          targetYear,
          adjustedMonth: adjustedMonth + 1,
          day,
          nextDate
        });
        break;
      }
      case 'yearly': {
        // For yearly, simply increment the year while keeping month and day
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
      id: crypto.randomUUID(),
      date: nextDate
    });
  }

  console.log('All generated dates:', transactions.map(t => t.date));
  return transactions;
};
