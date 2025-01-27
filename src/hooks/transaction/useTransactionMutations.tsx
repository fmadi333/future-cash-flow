import { Transaction } from '@/types/transaction';
import { useAddTransaction } from './mutations/useAddTransaction';
import { useUpdateTransaction } from './mutations/useUpdateTransaction';
import { useDeleteTransaction } from './mutations/useDeleteTransaction';

export const useTransactionMutations = (
  user: { id: string } | null,
  fetchTransactions: () => Promise<void>,
  setHasInitialBalance: (value: boolean) => void
) => {
  const { handleAddTransaction, handleInitialBalance } = useAddTransaction(
    user,
    fetchTransactions,
    setHasInitialBalance
  );

  const { handleUpdateTransaction } = useUpdateTransaction(
    user,
    fetchTransactions
  );

  const { handleDeleteTransaction } = useDeleteTransaction(
    user,
    fetchTransactions
  );

  return {
    handleAddTransaction,
    handleInitialBalance,
    handleUpdateTransaction,
    handleDeleteTransaction,
  };
};