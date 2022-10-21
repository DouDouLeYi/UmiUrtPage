import { onChangeTheme } from '@/utils/updateTheme.js';

export function onRouteChange({ location, routes, action }) {
  onChangeTheme(location?.pathname || '/');
}
