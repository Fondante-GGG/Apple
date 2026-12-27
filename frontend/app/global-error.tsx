'use client';
import './globals.css';
export default function GlobalError({ reset }: { reset: () => void }) {
  return <html lang="ru"><body><div className="wrap page"><div className="empty"><h1>Сайт временно недоступен</h1><p>Не удалось загрузить каталог. Попробуйте ещё раз через минуту.</p><button className="button" onClick={reset}>Повторить</button></div></div></body></html>;
}
