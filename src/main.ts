import { PiniaColada } from '@pinia/colada';
import { createPinia } from 'pinia';
import { createApp } from 'vue';
import App from './app.vue';
import router from './router';
import '@/styles/tailwind.css';
import '@/styles/global.scss';

const pinia = createPinia();
const app = createApp(App);

app.use(pinia);
app.use(PiniaColada, {
  // Optionally provide global options here for queries
  queryOptions: {
    gcTime: 300_000, // 5 minutes, the default
    refetchOnWindowFocus: false, // 关闭页面从hidden到focus自动刷新数据
  },
});
app.use(router);
app.mount('#app');
