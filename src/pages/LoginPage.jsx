import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import LoginForm from '../components/auth/LoginForm';

export default function LoginPage() {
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
            Вход в аккаунт
          </h1>
          <p className="text-sm text-[#8C93A1] mt-1.5">
            Введите email и пароль для продолжения
          </p>
        </div>

        {/* Форма входа */}
        <LoginForm />

        {/* Ссылка на регистрацию */}
        <div className="pt-4 border-t border-[#2D323D] text-center">
          <p className="text-sm text-[#8C93A1]">
            Нет аккаунта?{' '}
            <Link to="/register" className="text-[#E8A33D] font-medium hover:underline">
              Зарегистрироваться
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
