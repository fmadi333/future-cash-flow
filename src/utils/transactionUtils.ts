import { Transaction, RecurrenceType } from '@/types/transaction';
import { addDays, addMonths, addYears, isBefore } from 'date-fns';
import { v4 as uuidv4 } from 'uuid';

export const generateRecurringTransactions = (
  transaction: Transaction,
  months: number
): Transaction[] => {
  const transactions: Transaction[] = [transaction];
  const endDate = addMonths(new Date(), months);
  let currentDate = new Date(transaction.date);

  while (isBefore(currentDate, endDate)) {
    let nextDate: Date;
    const currentDay = currentDate.getDate();
    
    switch (transaction.recurrence) {
      case 'weekly':
        nextDate = addDays(currentDate, 7);
        break;
      case 'biweekly':
        nextDate = addDays(currentDate, 14);
        break;
      case 'monthly':
        nextDate = addMonths(currentDate, 1);
        if (nextDate.getDate() !== currentDay) {
          nextDate.setDate(currentDay);
        }
        break;
      case 'yearly':
        nextDate = addYears(currentDate, 1);
        break;
      default:
        return transactions;
    }

    if (isBefore(nextDate, endDate)) {
      currentDate = nextDate;
      transactions.push({
        ...transaction,
        id: uuidv4(),
        date: nextDate.toISOString().split('T')[0],
        balance: 0,
      });
    } else {
      break;
    }
  }

  return transactions;
};