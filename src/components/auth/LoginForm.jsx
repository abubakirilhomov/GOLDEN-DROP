import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import { useAuthStore } from '../../store/useAuthStore';
import Button from '../ui/Button';

export default function LoginForm({ onSuccess }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isLoading } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data) => {
    const result = await login(data);
    if (result.success) {
      toast.success('Вы вошли в аккаунт');
      if (onSuccess) {
        onSuccess(result.user);
      } else {
        const redirectPath = location.state?.from?.pathname || '/';
        navigate(redirectPath, { replace: true });
      }
    } else {
      toast.error(result.error || 'Неверный email или пароль');
    }
  };

  const inputClass = (hasError) =>
    `w-full px-3 py-2.5 rounded-[4px] bg-[#13151A] border text-sm text-[#E8EAEE] placeholder-[#8C93A1] outline-none transition-colors focus:border-[#E8A33D] font-normal ${
      hasError ? 'border-[#E5534B]' : 'border-[#2D323D]'
    }`;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 w-full" noValidate>
      {/* Поле Email */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium text-[#E8EAEE] uppercase tracking-wider" htmlFor="login-email">
          Email
        </label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          placeholder="player@example.com"
          className={inputClass(!!errors.email)}
          {...register('email', {
            required: 'Введите email',
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: 'Некорректный формат email',
            },
          })}
        />
        {errors.email && (
          <p className="text-xs text-[#E5534B] mt-0.5">{errors.email.message}</p>
        )}
      </div>

      {/* Поле Пароль */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-[#E8EAEE] uppercase tracking-wider" htmlFor="login-password">
            Пароль
          </label>
        </div>
        <div className="relative">
          <input
            id="login-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="••••••••"
            className={`${inputClass(!!errors.password)} pr-10`}
            {...register('password', {
              required: 'Введите пароль',
              minLength: {
                value: 6,
                message: 'Минимум 6 символов',
              },
            })}
          />
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C93A1] hover:text-[#E8EAEE] transition-colors"
            aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
          >
            {showPassword ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
          </button>
        </div>
        {errors.password && (
          <p className="text-xs text-[#E5534B] mt-0.5">{errors.password.message}</p>
        )}
      </div>

      {/* Кнопка отправки */}
      <Button
        type="submit"
        variant="primary"
        size="md"
        loading={isLoading}
        className="w-full mt-2"
      >
        Войти
      </Button>
    </form>
  );
}
