import { Transaction } from "@/types/transaction";

export const generateRecurringTransactions = (
  baseTransaction: Transaction,
  monthsAhead: number
): Transaction[] => {
  const transactions: Transaction[] = [];
  
  // Start with the base transaction to preserve the exact input date
  transactions.push({
    ...baseTransaction,
    id: crypto.randomUUID(),
  });

  // If it's not recurring, return just the base transaction
  if (baseTransaction.recurrence === 'none') {
    return transactions;
  }

  const [year, month, day] = baseTransaction.date.split('-').map(Number);

  // Generate subsequent transactions starting from the second occurrence
  for (let i = 1; i < monthsAhead; i++) {
    let currentDate = new Date(Date.UTC(year, month - 1, day));
    
    switch (baseTransaction.recurrence) {
      case 'weekly':
        currentDate = new Date(Date.UTC(
          year, 
          month - 1, 
          day + (i * 7)
        ));
        break;
      case 'biweekly':
        currentDate = new Date(Date.UTC(
          year, 
          month - 1, 
          day + (i * 14)
        ));
        break;
      case 'monthly':
        const targetMonth = month - 1 + i;
        const targetYear = year + Math.floor(targetMonth / 12);
        const adjustedMonth = targetMonth % 12;
        
        // Get the last day of the target month
        const lastDayOfMonth = new Date(Date.UTC(targetYear, adjustedMonth + 1, 0)).getDate();
        
        // Use the original day unless it exceeds the month's length
        const adjustedDay = Math.min(day, lastDayOfMonth);
        currentDate = new Date(Date.UTC(targetYear, adjustedMonth, adjustedDay));
        break;
      case 'yearly':
        currentDate = new Date(Date.UTC(year + i, month - 1, day));
        break;
    }

    // Format the date as YYYY-MM-DD using UTC to avoid timezone shifts
    const formattedDate = currentDate.toISOString().split('T')[0];

    transactions.push({
      ...baseTransaction,
      date: formattedDate,
      id: crypto.randomUUID(),
    });
  }

  console.log('Generated recurring transactions:', transactions.map(t => t.date));
  return transactions;
};