import { onChangeTheme } from '@/utils/updateTheme.js';
import emitter from '#/utils/events';

export function onRouteChange({ location, routes, action }) {
  onChangeTheme(location?.pathname || '/');
}

export const qiankun = {
  // 应用加载之前
  async bootstrap(props) {},
  // 应用 render 之前触发
  async mount(props) {
    props.onGlobalStateChange &&
      props.onGlobalStateChange((state, prev) => {
        emitter.emit('onSignal', { ...state });
      });
  },
  // 应用卸载之后触发
  async unmount(props) {},
};
