import React, { useEffect, useState, useCallback } from 'react';
import { FiBell, FiCheck } from 'react-icons/fi';
import { userApi } from '../../api/user.api';

export default function NotificationsBell() {
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);

  const loadNotifications = useCallback(async () => {
    try {
      const data = await userApi.getNotifications();
      const list = Array.isArray(data) ? data : data?.items || [];
      setItems(list);
      const unread =
        typeof data?.unreadCount === 'number'
          ? data.unreadCount
          : list.filter((n) => !n.isRead && !n.read).length;
      setUnreadCount(unread);
    } catch {
      // silent
    }
  }, []);

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 30000);
    return () => clearInterval(interval);
  }, [loadNotifications]);

  const handleMarkAllRead = async () => {
    try {
      await userApi.markNotificationsRead();
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true, read: true })));
      setUnreadCount(0);
    } catch {
      // silent
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          if (!open) loadNotifications();
        }}
        aria-label="Уведомления"
        className="relative w-10 h-10 rounded-[4px] bg-[#13151A] border border-[#2D323D] text-[#8C93A1] hover:text-[#E8EAEE] hover:border-[#8C93A1] flex items-center justify-center transition-colors cursor-pointer"
      >
        <FiBell className="text-base" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E8A33D] text-[#13151A] text-[10px] font-bold flex items-center justify-center tabular-nums">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-80 max-w-[90vw] z-50 bg-[#232731] border border-[#2D323D] rounded-[8px] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-[#2D323D]">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#E8EAEE]">
                Уведомления
              </span>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="inline-flex items-center gap-1 text-[11px] text-[#E8A33D] hover:underline cursor-pointer"
                >
                  <FiCheck /> Прочитать все
                </button>
              )}
            </div>

            <div className="max-h-72 overflow-y-auto divide-y divide-[#2D323D]">
              {items.length === 0 ? (
                <p className="p-4 text-center text-xs text-[#8C93A1]">
                  Уведомлений пока нет
                </p>
              ) : (
                items.map((n) => {
                  const isRead = n.isRead || n.read;
                  return (
                    <div
                      key={n.id}
                      className={`p-3 text-xs ${isRead ? 'opacity-65' : 'bg-[#1B1E25]'}`}
                    >
                      <p className="font-medium text-[#E8EAEE]">{n.title || 'Событие'}</p>
                      <p className="text-[#8C93A1] mt-0.5">{n.message || n.body}</p>
                      {n.createdAt && (
                        <p className="text-[10px] text-[#8C93A1]/70 mt-1">
                          {new Date(n.createdAt).toLocaleString('ru-RU')}
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
