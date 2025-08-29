import { createRouter, createWebHistory } from 'vue-router/auto'
import { routes } from 'vue-router/auto-routes'


function createNavigationRouter() {
  const appRouter = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes,
  });

  appRouter.onError((error, to) => {
    if (error?.message?.includes?.('Failed to fetch dynamically imported module')) {
      try {
        const reloadAttempt = localStorage.getItem('app:reload-attempt');
        if (reloadAttempt === 'true') {
          console.error('Ошибка динамического импорта не устранена после перезагрузки.', error);
          localStorage.removeItem('app:reload-attempt'); // Очищаем, чтобы не зациклиться
        } else {
          console.warn('Обнаружена ошибка динамического импорта. Выполняется перезагрузка страницы...');
          localStorage.setItem('app:reload-attempt', 'true');
          window.location.assign(to.fullPath);
        }
      } catch (e) {
        console.error('Не удалось обработать ошибку импорта:', e);
      }
    } else {
      console.error('Общая ошибка маршрутизации:', error);
    }
  });

  appRouter.isReady().then(() => {
    localStorage.removeItem('app:reload-attempt');
  });

  return appRouter;
}

const mainRouter = createNavigationRouter();

export default mainRouter;