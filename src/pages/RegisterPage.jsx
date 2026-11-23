import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import RegisterForm from '../components/auth/RegisterForm';

export default function RegisterPage() {
  const { isAuthenticated } = useAuthStore();

  // Если пользователь уже авторизован, редиректим на главную
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-[#1B1E25] border border-[#2D323D] rounded-[8px] p-6 sm:p-8 flex flex-col gap-6 shadow-lg">
        {/* Заголовок */}
        <div>
          <h1 className="font-heading text-3xl font-semibold text-[#E8EAEE] tracking-wide">
            Регистрация
          </h1>
          <p className="text-sm text-[#8C93A1] mt-1.5">
            Создайте аккаунт, чтобы открывать кейсы и торговать скинами
          </p>
        </div>

        {/* Форма регистрации */}
        <RegisterForm />

        {/* Ссылка на вход */}
        <div className="pt-4 border-t border-[#2D323D] text-center">
          <p className="text-sm text-[#8C93A1]">
            Уже зарегистрированы?{' '}
            <Link to="/login" className="text-[#E8A33D] font-medium hover:underline">
              Войти
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
