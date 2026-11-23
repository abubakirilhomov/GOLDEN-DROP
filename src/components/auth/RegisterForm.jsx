import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { FiEye, FiEyeOff } from 'react-icons/fi';
import { useAuthStore } from '../../store/useAuthStore';
import Button from '../ui/Button';

export default function RegisterForm({ onSuccess }) {
  const navigate = useNavigate();
  const { register: registerAuth, isLoading } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const password = watch('password');

  const onSubmit = async (data) => {
    const result = await registerAuth({
      username: data.username,
      email: data.email,
      password: data.password,
    });

    if (result.success) {
      toast.success('Аккаунт создан! Добро пожаловать');
      if (onSuccess) {
        onSuccess(result.user);
      } else {
        navigate('/', { replace: true });
      }
    } else {
      toast.error(result.error || 'Ошибка при регистрации');
    }
  };

  const inputClass = (hasError) =>
    `w-full px-3 py-2.5 rounded-[4px] bg-[#13151A] border text-sm text-[#E8EAEE] placeholder-[#8C93A1] outline-none transition-colors focus:border-[#E8A33D] font-normal ${
      hasError ? 'border-[#E5534B]' : 'border-[#2D323D]'
    }`;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 w-full" noValidate>
      {/* Имя пользователя */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium text-[#E8EAEE] uppercase tracking-wider" htmlFor="reg-username">
          Имя пользователя
        </label>
        <input
          id="reg-username"
          type="text"
          autoComplete="username"
          placeholder="CS2Player"
          className={inputClass(!!errors.username)}
          {...register('username', {
            required: 'Введите имя пользователя',
            minLength: {
              value: 3,
              message: 'Минимум 3 символа',
            },
            maxLength: {
              value: 20,
              message: 'Максимум 20 символов',
            },
            pattern: {
              value: /^[a-zA-Z0-9_]+$/,
              message: 'Только буквы, цифры и символ подчеркивания',
            },
          })}
        />
        {errors.username && (
          <p className="text-xs text-[#E5534B] mt-0.5">{errors.username.message}</p>
        )}
      </div>

      {/* Email */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium text-[#E8EAEE] uppercase tracking-wider" htmlFor="reg-email">
          Email
        </label>
        <input
          id="reg-email"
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

      {/* Пароль */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium text-[#E8EAEE] uppercase tracking-wider" htmlFor="reg-password">
          Пароль
        </label>
        <div className="relative">
          <input
            id="reg-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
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

      {/* Повтор пароля */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium text-[#E8EAEE] uppercase tracking-wider" htmlFor="reg-confirm">
          Повтор пароля
        </label>
        <input
          id="reg-confirm"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder="••••••••"
          className={inputClass(!!errors.confirmPassword)}
          {...register('confirmPassword', {
            required: 'Повторите пароль',
            validate: (value) => value === password || 'Пароли не совпадают',
          })}
        />
        {errors.confirmPassword && (
          <p className="text-xs text-[#E5534B] mt-0.5">{errors.confirmPassword.message}</p>
        )}
      </div>

      {/* Кнопка регистрации */}
      <Button
        type="submit"
        variant="primary"
        size="md"
        loading={isLoading}
        className="w-full mt-2"
      >
        Создать аккаунт
      </Button>
    </form>
  );
}
