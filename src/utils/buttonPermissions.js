//判断组件是否有按钮权限
export const hasbuttonPermissions = (buttonPermission, menuCode = '') => {
  if (menuCode.length === 0) return true;
  if (
    buttonPermission &&
    buttonPermission.filter((item) => item.menuCode === menuCode).length > 0
  ) {
    return true;
  } else {
    return false;
  }
};
