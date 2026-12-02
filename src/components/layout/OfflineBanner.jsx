import { useEffect, useRef } from 'react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { useToast } from '../../context/ToastContext';

export function OfflineBanner() {
  const online = useOnlineStatus();
  const toast = useToast();
  const wasOffline = useRef(false);

  useEffect(() => {
    if (!online) wasOffline.current = true;
    else if (wasOffline.current) {
      wasOffline.current = false;
      toast.success('Связь восстановлена');
    }
  }, [online, toast]);

  if (online) return null;
  return (
    <div className="offline-banner" role="alert">
      Вы офлайн — показываем сохранённые данные. Изменения синхронизируются при подключении.
    </div>
  );
}
