'use client';

import { useState } from 'react';
import { depositUserWallet } from './action/deposit';

export default function DepositPage() {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [transactionCode, setTransactionCode] = useState<string | null>(null);

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!amount || parseFloat(amount) < 10) {
      setError('Valor mínimo é R$ 10,00');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);
    setTransactionCode(null);

    try {
      await depositUserWallet(amount);
      setSuccess(true);
      setAmount('');
    } catch (err) {
      console.error('Erro ao depositar:', err);
      setError(
        err instanceof Error 
          ? err.message 
          : 'Erro ao processar depósito. Tente novamente.'
      );
    } finally {
      setLoading(false);
    }
  };

  const quickAmounts = [50, 100, 200, 500];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden flex items-center justify-center p-4">
      
      {/* Animated Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:14px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
      
      {/* Animated Orbs */}
      <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob" />
      <div className="absolute top-0 -right-4 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000" />
      <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000" />

      {/* Main Card */}
      <div className="relative max-w-md w-full">
        
        {/* Glow Effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 rounded-3xl blur-xl opacity-30 animate-pulse" />
        
        {/* Card Content */}
        <div className="relative bg-slate-900/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-purple-500/20 overflow-hidden">
          
          {/* Neon Border Animation */}
          <div className="absolute inset-0 rounded-3xl">
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 opacity-0 group-hover:opacity-100 blur transition-opacity duration-500" />
          </div>

          <div className="relative p-8">
            
            {/* Header with Cyber Style */}
            <div className="text-center mb-8">
              <div className="relative inline-block">
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full blur-lg opacity-50" />
                <div className="relative inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-slate-800 to-slate-900 rounded-full border-2 border-purple-500/50 mb-4">
                  <svg className="w-10 h-10 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              
              <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 mb-2 tracking-tight">
                DEPOSIT CREDITS
              </h1>
              <div className="flex items-center justify-center gap-2">
                <div className="h-px w-8 bg-gradient-to-r from-transparent via-purple-500 to-transparent" />
                <p className="text-slate-400 text-sm font-mono uppercase tracking-widest">Power Up Your Wallet</p>
                <div className="h-px w-8 bg-gradient-to-r from-transparent via-purple-500 to-transparent" />
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleDeposit} className="space-y-6">
              
              {/* Amount Input - Cyber Style */}
              <div>
                <label htmlFor="amount" className="block text-sm font-bold text-cyan-400 mb-3 uppercase tracking-wider flex items-center gap-2">
                  <span className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse" />
                  Valor do Depósito
                </label>
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-xl blur opacity-0 group-hover:opacity-30 transition-opacity" />
                  <div className="relative flex items-center">
                    <span className="absolute left-5 text-2xl font-bold text-purple-400">
                      R$
                    </span>
                    <input
                      id="amount"
                      type="number"
                      step="0.01"
                      min="10"
                      max="10000"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      className="w-full pl-16 pr-6 py-5 bg-slate-800/50 backdrop-blur-sm border-2 border-purple-500/30 rounded-xl focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 text-2xl font-bold text-white placeholder-slate-600 transition-all"
                      disabled={loading}
                      required
                    />
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-2 text-xs text-slate-500 font-mono">
                  <span className="px-2 py-1 bg-slate-800/50 rounded border border-slate-700">MIN: R$ 10.00</span>
                  <span className="px-2 py-1 bg-slate-800/50 rounded border border-slate-700">MAX: R$ 10,000.00</span>
                </div>
              </div>

              {/* Quick Amount Buttons - Gaming Style */}
              <div>
                <p className="text-xs font-bold text-purple-400 mb-3 uppercase tracking-widest flex items-center gap-2">
                  <span>⚡</span> Quick Select
                </p>
                <div className="grid grid-cols-4 gap-3">
                  {quickAmounts.map((value, index) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setAmount(value.toString())}
                      disabled={loading}
                      className="relative group"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-lg blur opacity-0 group-hover:opacity-50 transition-opacity" />
                      <div className="relative py-3 px-2 bg-gradient-to-br from-slate-800 to-slate-900 hover:from-slate-700 hover:to-slate-800 border-2 border-purple-500/30 hover:border-cyan-400 rounded-lg text-sm font-bold text-white transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed">
                        <div className="text-xs text-cyan-400 mb-1">R$</div>
                        <div>{value}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Error Message - Cyberpunk Alert */}
              {error && (
                <div className="relative">
                  <div className="absolute inset-0 bg-red-500/20 rounded-xl blur" />
                  <div className="relative p-4 bg-red-950/50 backdrop-blur-sm border-2 border-red-500/50 rounded-xl">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center animate-pulse">
                        <span className="text-white text-xs font-bold">!</span>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-red-400 uppercase tracking-wide">System Error</p>
                        <p className="text-sm text-red-300 mt-1 font-mono">{error}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Success Message - Victory Style */}
              {success && (
                <div className="relative">
                  <div className="absolute inset-0 bg-green-500/20 rounded-xl blur animate-pulse" />
                  <div className="relative p-4 bg-green-950/50 backdrop-blur-sm border-2 border-green-500/50 rounded-xl">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-green-400 uppercase tracking-wide">Mission Complete!</p>
                        <p className="text-sm text-green-300 mt-1">Seu saldo foi atualizado com sucesso</p>
                        {transactionCode && (
                          <p className="text-xs text-green-500 mt-2 font-mono bg-green-950/50 px-2 py-1 rounded inline-block">
                            TX: {transactionCode}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Submit Button - Epic Gaming Button */}
              <button
                type="submit"
                disabled={loading || !amount || parseFloat(amount) < 10}
                className="relative w-full group"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 rounded-xl blur-lg opacity-50 group-hover:opacity-100 transition-opacity animate-pulse" />
                <div className="relative py-5 px-6 bg-gradient-to-r from-cyan-600 via-purple-600 to-pink-600 hover:from-cyan-500 hover:via-purple-500 hover:to-pink-500 rounded-xl font-black text-white uppercase tracking-widest transition-all transform group-hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-2xl">
                  {loading ? (
                    <div className="flex items-center justify-center gap-3">
                      <svg className="animate-spin h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span className="text-lg">Processing...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-3">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      <span className="text-lg">Execute Deposit</span>
                    </div>
                  )}
                </div>
              </button>
            </form>

            {/* Security Badge - Minimal Cyber */}
            <div className="mt-6 relative">
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-purple-500/10 rounded-xl blur" />
              <div className="relative p-4 bg-slate-800/30 backdrop-blur-sm border border-purple-500/20 rounded-xl">
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <div>
                    <p className="text-xs font-bold text-cyan-400 uppercase tracking-wider">Secure Transaction</p>
                    <p className="text-xs text-slate-400 mt-1 font-mono">
                      256-bit encrypted • Instant processing
                    </p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* CSS Animations */}
      <style jsx>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
}