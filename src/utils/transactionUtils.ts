import { Transaction } from "@/types/transaction";

export const generateRecurringTransactions = (
  baseTransaction: Transaction,
  monthsAhead: number
): Transaction[] => {
  const transactions: Transaction[] = [];
  const [year, month, day] = baseTransaction.date.split('-').map(Number);

  for (let i = 0; i < monthsAhead; i++) {
    let currentDate = new Date(year, month - 1, day);
    
    switch (baseTransaction.recurrence) {
      case 'weekly':
        currentDate = new Date(currentDate.setDate(currentDate.getDate() + (i * 7)));
        break;
      case 'biweekly':
        currentDate = new Date(currentDate.setDate(currentDate.getDate() + (i * 14)));
        break;
      case 'monthly':
        // Use the original day for each month, adjusting for month length
        const targetMonth = month - 1 + i;
        const targetYear = year + Math.floor(targetMonth / 12);
        const adjustedMonth = targetMonth % 12;
        
        // Create date with the target year and month, using day 1 initially
        currentDate = new Date(targetYear, adjustedMonth, 1);
        
        // Get the last day of the target month
        const lastDayOfMonth = new Date(targetYear, adjustedMonth + 1, 0).getDate();
        
        // Use the original day unless it exceeds the month's length
        const adjustedDay = Math.min(day, lastDayOfMonth);
        currentDate = new Date(targetYear, adjustedMonth, adjustedDay);
        break;
      case 'yearly':
        currentDate = new Date(year + i, month - 1, day);
        break;
      default:
        return [baseTransaction];
    }

    // Format the date as YYYY-MM-DD, ensuring single-digit months and days are padded
    const formattedDate = currentDate.toLocaleDateString('en-CA'); // This formats as YYYY-MM-DD

    transactions.push({
      ...baseTransaction,
      date: formattedDate,
      id: crypto.randomUUID(),
    });
  }

  console.log('Generated recurring transactions:', transactions.map(t => t.date));
  return transactions;
};