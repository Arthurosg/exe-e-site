'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

function ChangePasswordContent() {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');
    setError('');

    if (!token) {
      setError('Token não encontrado.');
      setIsLoading(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('As senhas não coincidem.');
      setIsLoading(false);
      return;
    }

    if (newPassword.length < 8) {
      setError('A senha deve ter no mínimo 8 caracteres.');
      setIsLoading(false);
      return;
    }

    const hasUpperCase = /[A-Z]/.test(newPassword);
    const hasLowerCase = /[a-z]/.test(newPassword);
    const hasNumber = /[0-9]/.test(newPassword);
    
    if (!hasUpperCase || !hasLowerCase || !hasNumber) {
      setError('A senha deve conter letras maiúsculas, minúsculas e números.');
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/change-password/change', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(data.message || 'Senha atualizada com sucesso!');
        setTimeout(() => router.push('/signIn'), 3000);
      } else {
        setError(data.error || 'Erro ao atualizar senha.');
      }
    } catch (err) {
      setError('Erro ao processar solicitação.');
    } finally {
      setIsLoading(false);
    }
  };

  const getPasswordStrength = () => {
    if (newPassword.length === 0) return { strength: 0, label: '', color: '' };
    
    let strength = 0;
    if (newPassword.length >= 8) strength++;
    if (newPassword.length >= 12) strength++;
    if (/[a-z]/.test(newPassword) && /[A-Z]/.test(newPassword)) strength++;
    if (/[0-9]/.test(newPassword)) strength++;
    if (/[^A-Za-z0-9]/.test(newPassword)) strength++;

    if (strength <= 2) return { strength: 33, label: 'Fraca', color: 'from-rose-500 to-red-600' };
    if (strength <= 3) return { strength: 66, label: 'Média', color: 'from-amber-500 to-orange-600' };
    return { strength: 100, label: 'Forte', color: 'from-emerald-500 to-green-600' };
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 px-4">
        <div className="max-w-md w-full text-center relative">
          <div className="absolute inset-0 bg-gradient-to-r from-rose-500/10 to-red-500/10 blur-3xl"></div>
          <div className="relative bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 border border-slate-700/50 rounded-3xl p-10 shadow-2xl backdrop-blur-xl">
            <div className="relative w-24 h-24 mx-auto mb-6">
              <div className="absolute inset-0 bg-gradient-to-br from-rose-500 to-red-600 rounded-full blur-2xl opacity-30 animate-pulse"></div>
              <div className="relative w-24 h-24 bg-gradient-to-br from-rose-500/10 to-red-600/10 rounded-full flex items-center justify-center border border-rose-500/20">
                <svg className="w-12 h-12 text-rose-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-100 to-slate-300 bg-clip-text text-transparent mb-3">Token Não Encontrado</h1>
            <p className="text-slate-400 mb-8 text-sm leading-relaxed">O link de redefinição de senha é inválido.</p>
            <button
              onClick={() => router.push('/changePassword')}
              className="w-full py-4 px-6 bg-gradient-to-r from-rose-600 via-rose-500 to-red-600 text-white font-semibold rounded-2xl hover:shadow-lg hover:shadow-rose-500/50 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] hover:from-rose-500 hover:via-rose-400 hover:to-red-500"
            >
              Solicitar novo link
            </button>
          </div>
        </div>
      </div>
    );
  }

  const passwordStrength = getPasswordStrength();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 px-4 py-8 relative overflow-hidden">
      {/* Efeitos de fundo animados */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-48 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 -right-48 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl animate-pulse delay-700"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-r from-cyan-500/5 to-purple-500/5 rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-md w-full relative z-10">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="relative inline-block mb-6">
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full blur-2xl opacity-40 animate-pulse"></div>
            <div className="relative w-20 h-20 bg-gradient-to-br from-cyan-500 via-blue-600 to-purple-600 rounded-full flex items-center justify-center shadow-2xl shadow-cyan-500/50">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
              </svg>
            </div>
          </div>
          <h1 className="text-5xl font-black bg-gradient-to-r from-slate-100 via-slate-200 to-slate-300 bg-clip-text text-transparent mb-3 tracking-tight">
            Nova Senha
          </h1>
          <p className="text-slate-400 text-sm">Digite sua nova senha abaixo</p>
        </div>

        {/* Card */}
        <div className="relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600 rounded-3xl blur opacity-20 group-hover:opacity-30 transition duration-1000"></div>
          <div className="relative bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 border border-slate-700/50 rounded-3xl p-8 shadow-2xl backdrop-blur-xl">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Nova Senha */}
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-3">
                  Nova Senha
                </label>
                <div className="relative group/input">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={8}
                    placeholder="Digite sua nova senha"
                    className="w-full px-5 py-4 pr-14 bg-slate-950/50 border border-slate-700/50 text-slate-100 rounded-2xl focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all outline-none placeholder:text-slate-600 backdrop-blur-sm hover:border-slate-600/50"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-cyan-400 transition-colors duration-200"
                  >
                    {showPassword ? (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>
                
                {/* Password Strength */}
                {newPassword && (
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-400">Força da senha</span>
                      <span className={`text-xs font-bold ${
                        passwordStrength.strength === 100 ? 'text-emerald-400' :
                        passwordStrength.strength === 66 ? 'text-amber-400' : 'text-rose-400'
                      }`}>
                        {passwordStrength.label}
                      </span>
                    </div>
                    <div className="h-2.5 bg-slate-950/50 rounded-full overflow-hidden backdrop-blur-sm border border-slate-800/50">
                      <div 
                        className={`h-full transition-all duration-500 ease-out bg-gradient-to-r ${passwordStrength.color} shadow-lg`}
                        style={{ width: `${passwordStrength.strength}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Confirmar Senha */}
              <div>
                <label className="block text-sm font-semibold text-slate-300 mb-3">
                  Confirmar Senha
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={8}
                    placeholder="Digite a senha novamente"
                    className="w-full px-5 py-4 pr-14 bg-slate-950/50 border border-slate-700/50 text-slate-100 rounded-2xl focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all outline-none placeholder:text-slate-600 backdrop-blur-sm hover:border-slate-600/50"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-cyan-400 transition-colors duration-200"
                  >
                    {showConfirmPassword ? (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Requirements */}
              <div className="p-5 bg-gradient-to-br from-slate-950/50 to-slate-900/50 rounded-2xl border border-slate-800/50 backdrop-blur-sm">
                <p className="text-xs font-semibold text-slate-400 mb-3">Requisitos da senha:</p>
                <ul className="space-y-2">
                  <li className={`text-xs flex items-center gap-3 transition-colors duration-200 ${newPassword.length >= 8 ? 'text-emerald-400' : 'text-slate-600'}`}>
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-slate-900 border border-slate-700">
                      {newPassword.length >= 8 ? '✓' : '○'}
                    </span>
                    Mínimo 8 caracteres
                  </li>
                  <li className={`text-xs flex items-center gap-3 transition-colors duration-200 ${/[A-Z]/.test(newPassword) ? 'text-emerald-400' : 'text-slate-600'}`}>
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-slate-900 border border-slate-700">
                      {/[A-Z]/.test(newPassword) ? '✓' : '○'}
                    </span>
                    Uma letra maiúscula
                  </li>
                  <li className={`text-xs flex items-center gap-3 transition-colors duration-200 ${/[a-z]/.test(newPassword) ? 'text-emerald-400' : 'text-slate-600'}`}>
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-slate-900 border border-slate-700">
                      {/[a-z]/.test(newPassword) ? '✓' : '○'}
                    </span>
                    Uma letra minúscula
                  </li>
                  <li className={`text-xs flex items-center gap-3 transition-colors duration-200 ${/[0-9]/.test(newPassword) ? 'text-emerald-400' : 'text-slate-600'}`}>
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-slate-900 border border-slate-700">
                      {/[0-9]/.test(newPassword) ? '✓' : '○'}
                    </span>
                    Um número
                  </li>
                </ul>
              </div>

              {/* Success Message */}
              {message && (
                <div className="relative p-5 bg-gradient-to-br from-emerald-500/10 to-green-500/10 border border-emerald-500/30 rounded-2xl backdrop-blur-sm animate-in fade-in slide-in-from-top-2 shadow-lg shadow-emerald-500/10">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-emerald-500 to-green-600 rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/50">
                      <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-emerald-300 font-semibold">{message}</p>
                      <p className="text-xs text-emerald-400/70 mt-1">Redirecionando para login...</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Error Message */}
              {error && (
                <div className="relative p-5 bg-gradient-to-br from-rose-500/10 to-red-500/10 border border-rose-500/30 rounded-2xl backdrop-blur-sm animate-in fade-in slide-in-from-top-2 shadow-lg shadow-rose-500/10">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-rose-500 to-red-600 rounded-full flex items-center justify-center shadow-lg shadow-rose-500/50">
                      <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <p className="text-sm text-rose-300 font-medium flex-1">{error}</p>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading || !newPassword || !confirmPassword}
                className="relative w-full py-4 px-6 bg-gradient-to-r from-cyan-600 via-blue-600 to-purple-600 text-white font-bold rounded-2xl hover:shadow-2xl hover:shadow-cyan-500/50 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] overflow-hidden group"
              >
                <span className="absolute inset-0 bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                <span className="relative flex items-center justify-center">
                  {isLoading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Atualizando senha...
                    </>
                  ) : (
                    <>
                      Atualizar Senha
                      <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </>
                  )}
                </span>
              </button>
            </form>
          </div>
        </div>

        {/* Back to Login */}
        <div className="mt-8 text-center">
          <button
            onClick={() => router.push('/login')}
            className="text-sm text-slate-400 hover:text-cyan-400 font-medium transition-all duration-200 inline-flex items-center gap-2 group"
          >
            <svg className="w-4 h-4 transition-transform group-hover:-translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Voltar para login
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ChangePasswordPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        <div className="text-center">
          <div className="relative">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-slate-800 border-t-cyan-500 mb-4"></div>
            <div className="absolute inset-0 blur-xl bg-cyan-500/20 rounded-full animate-pulse"></div>
          </div>
          <p className="text-slate-300 text-lg font-medium">Carregando...</p>
        </div>
      </div>
    }>
      <ChangePasswordContent />
    </Suspense>
  );
}