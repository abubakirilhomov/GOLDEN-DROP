import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import { FiBox, FiShoppingBag, FiBriefcase, FiUser } from 'react-icons/fi';
import { Suspense } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import Skeleton from '../ui/Skeleton';
import { Helmet } from 'react-helmet-async';

export default function Layout() {
  const location = useLocation();
  const pageTitles = {
    '/': ['GOLDEN-DROP — кейсы CS2 и маркет скинов', 'Открывайте демонстрационные кейсы CS2 и изучайте скины на маркете.'],
    '/cases': ['Кейсы CS2 — GOLDEN-DROP', 'Каталог кейсов CS2 с содержимым и ценами.'],
    '/market': ['Маркет скинов — GOLDEN-DROP', 'Просматривайте, сравнивайте и выставляйте скины CS2.'],
    '/inventory': ['Инвентарь — GOLDEN-DROP', 'Ваши скины, состояние, стоимость и фильтры.'],
    '/profile': ['Профиль — GOLDEN-DROP', 'Профиль и история операций.'],
    '/deposit': ['Пополнение — GOLDEN-DROP', 'Демо-пополнение баланса монет.'],
    '/login': ['Вход — GOLDEN-DROP', 'Вход в аккаунт GOLDEN-DROP.'],
    '/register': ['Регистрация — GOLDEN-DROP', 'Создание аккаунта GOLDEN-DROP.'],
  };
  const [title, description] = pageTitles[location.pathname] || (location.pathname.startsWith('/cases/') ? ['Открыть кейс — GOLDEN-DROP', 'Посмотрите содержимое и откройте кейс CS2.'] : ['Страница не найдена — GOLDEN-DROP', 'Запрошенная страница недоступна.']);
  const mobileNavClass = ({ isActive }) =>
    `flex flex-col items-center justify-center flex-1 h-full gap-1 text-[11px] font-medium transition-colors ${
      isActive ? 'text-[#E8A33D]' : 'text-[#8C93A1] hover:text-[#E8EAEE]'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-[#13151A] text-[#E8EAEE] selection:bg-[#E8A33D] selection:text-[#13151A]">
      <Helmet><title>{title}</title><meta name="description" content={description} /><meta property="og:title" content={title} /><meta property="og:description" content={description} /></Helmet>
      <Header />
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 pb-20 md:pb-6">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={location.pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
            <Suspense fallback={<div className="flex min-h-64 flex-col gap-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-40 w-full" /></div>}>
              <Outlet />
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />

      {/* Нижняя мобильная панель навигации (SOUL.md п. 9) */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 h-14 bg-[#1B1E25] border-t border-[#2D323D] flex items-center justify-around md:hidden">
        <NavLink to="/cases" className={mobileNavClass}>
          <FiBox className="text-lg" />
          <span>Кейсы</span>
        </NavLink>
        <NavLink to="/market" className={mobileNavClass}>
          <FiShoppingBag className="text-lg" />
          <span>Маркет</span>
        </NavLink>
        <NavLink to="/inventory" className={mobileNavClass}>
          <FiBriefcase className="text-lg" />
          <span>Инвентарь</span>
        </NavLink>
        <NavLink to="/profile" className={mobileNavClass}>
          <FiUser className="text-lg" />
          <span>Профиль</span>
        </NavLink>
      </nav>
    </div>
  );
}
