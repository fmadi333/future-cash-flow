import { Transaction } from '@/types/transaction';
import { useAddTransaction } from './mutations/useAddTransaction';
import { useUpdateTransaction } from './mutations/useUpdateTransaction';
import { useDeleteTransaction } from './mutations/useDeleteTransaction';

export const useTransactionMutations = (
  user: { id: string } | null,
  fetchTransactions: () => Promise<void>,
  setHasInitialBalance: (value: boolean) => void,
  creditCardId?: string
) => {
  const { handleAddTransaction, handleInitialBalance } = useAddTransaction(
    user,
    fetchTransactions,
    setHasInitialBalance,
    creditCardId
  );

  const { handleUpdateTransaction } = useUpdateTransaction(
    user,
    fetchTransactions,
    creditCardId
  );

  const { handleDeleteTransaction } = useDeleteTransaction(
    user,
    fetchTransactions,
    creditCardId
  );

  return {
    handleAddTransaction,
    handleInitialBalance,
    handleUpdateTransaction,
    handleDeleteTransaction,
  };
};