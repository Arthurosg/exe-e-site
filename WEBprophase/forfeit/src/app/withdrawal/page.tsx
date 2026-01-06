'use client';

import { useState } from 'react';
import { withdrawalUserWallet } from './actions/withdrawal';

export default function WithdrawalPage() {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [transactionCode, setTransactionCode] = useState<string | null>(null);

  const handleWithdrawal = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!amount || parseFloat(amount) < 10) {
      setError('Valor mínimo para saque é R$ 10,00');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);
    setTransactionCode(null);

    try {
      const result = await withdrawalUserWallet(amount);
      setSuccess(true);
      setAmount('');
    //   if (result?.transactionCode) setTransactionCode(result.transactionCode);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Erro ao processar saque. Tente novamente.'
      );
    } finally {
      setLoading(false);
    }
  };

  const quickAmounts = [50, 100, 200, 500];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#18181b] via-[#232136] to-[#18181b] relative p-4">
      {/* Neon Glow Background */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-purple-800 rounded-full blur-3xl opacity-30" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-cyan-700 rounded-full blur-3xl opacity-20" />
        <div className="absolute top-1/2 left-1/2 w-[600px] h-[600px] -translate-x-1/2 -translate-y-1/2 bg-gradient-radial from-purple-900 via-transparent to-transparent blur-2xl opacity-40" />
      </div>

      {/* Card */}
      <div className="relative z-10 max-w-md w-full bg-[#1a1a22] rounded-2xl shadow-2xl border border-[#28243c] overflow-hidden">
        {/* Neon border */}
        <div className="absolute inset-0 pointer-events-none rounded-2xl border-2 border-purple-700/40 blur-[2px] animate-pulse" />

        <div className="relative p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 flex items-center justify-center rounded-full bg-gradient-to-br from-[#232136] to-[#18181b] border-2 border-purple-700/60 shadow-lg">
                <svg className="w-8 h-8 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 16c1.657 0 3-.895 3-2s-1.343-2-3-2-3-.895-3-2 1.343-2 3-2m0 8c-1.11 0-2.08-.402-2.599-1M12 16v1m0-1V7m0 0V6m0 1c1.11 0 2.08.402 2.599 1M3 12a9 9 0 1018 0 9 9 0 00-18 0z" />
                </svg>
              </div>
            </div>
            <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-cyan-400 to-purple-400 mb-2 tracking-tight">
              Saque de Créditos
            </h1>
            <p className="text-[#b4b4cc] text-xs font-mono uppercase tracking-widest">
              Retire seu saldo com segurança
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleWithdrawal} className="space-y-6">
            {/* Amount Input */}
            <div>
              <label htmlFor="amount" className="block text-xs font-bold text-purple-400 mb-2 uppercase tracking-wider">
                Valor do Saque
              </label>
              <div className="relative group">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-purple-500 select-none">R$</span>
                <input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="10"
                  max="10000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full pl-12 pr-4 py-4 bg-[#232136] border border-[#28243c] rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-700/30 text-xl font-bold text-white placeholder-[#44445a] transition-all"
                  disabled={loading}
                  required
                />
              </div>
              <div className="mt-2 flex items-center gap-2 text-xs text-[#6e6e8e] font-mono">
                <span className="px-2 py-1 bg-[#232136] rounded border border-[#28243c]">Mín: R$ 10,00</span>
                <span className="px-2 py-1 bg-[#232136] rounded border border-[#28243c]">Máx: R$ 10.000,00</span>
              </div>
            </div>

            {/* Quick Amount Buttons */}
            <div>
              <p className="text-xs font-bold text-purple-400 mb-2 uppercase tracking-widest">Rápido</p>
              <div className="grid grid-cols-4 gap-2">
                {quickAmounts.map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setAmount(value.toString())}
                    disabled={loading}
                    className="py-2 bg-[#232136] border border-[#28243c] rounded-lg text-sm font-bold text-purple-300 hover:bg-[#28243c] hover:border-purple-500 transition-all disabled:opacity-50"
                  >
                    R$ {value}
                  </button>
                ))}
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3 bg-[#2a1a1a] border border-red-700 rounded-lg text-red-400 text-sm font-mono">
                {error}
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="p-3 bg-[#1a2a1a] border border-green-700 rounded-lg text-green-400 text-sm font-mono">
                Saque realizado com sucesso!
                {transactionCode && (
                  <div className="mt-1 text-xs text-green-300">TX: {transactionCode}</div>
                )}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !amount || parseFloat(amount) < 10}
              className="w-full py-4 rounded-lg font-extrabold text-lg bg-gradient-to-r from-purple-700 via-[#232136] to-cyan-700 text-white shadow-lg hover:from-purple-600 hover:to-cyan-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Processando...' : 'Executar Saque'}
            </button>
          </form>

          {/* Security Badge */}
          <div className="mt-6 flex items-center gap-2 justify-center">
            <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <span className="text-xs text-[#6e6e8e] font-mono">Transação segura • 256-bit encrypted</span>
          </div>
        </div>
      </div>
    </div>
  );
}