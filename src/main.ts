import {
  init_ti_std_columns,
  init_ti_std_fields,
  installTiComponents,
  updateInstalledComponentsLangs,
} from '@site0/tijs';
import { createApp } from 'vue';
import { createRouter, createWebHashHistory } from 'vue-router';
import { initDemoI18n, useDemoI18n } from './app/use-demo-i18n';
import TiDemoApp from './app/TiDemoApp.vue';
import { install_demo_components } from './components';
import PageDetail from './components/detail/PageDetail.vue';
import NavCom from './components/nav/NavCom.vue';
import './style.scss';
import '@site0/tijs/style.css';
import { installDemoDicts } from './support/demo-dicts';

// 1. 准备自定义控件、多语言（含 localStorage 语言恢复）与内置字段/列
install_demo_components();
initDemoI18n();
const langKey = useDemoI18n().langKey.value;
init_ti_std_fields();
init_ti_std_columns();
installDemoDicts();

// 2. 准备路由
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/:comType?/:example?',
      components: {
        chute: NavCom,
        arena: PageDetail,
      },
      props: {
        chute: (route) => ({
          current: route.params.comType || 'TiUnknown',
        }),
        arena: (route) => ({
          comType: route.params.comType || 'TiUnknown',
          example: route.params.example,
        }),
      },
    },
  ],
});

// 3. 创建应用并挂载
const app = createApp(TiDemoApp);
installTiComponents(app);
updateInstalledComponentsLangs(langKey);
app.use(router);
app.mount('#app');
