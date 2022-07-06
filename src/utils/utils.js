import { serverUrl } from '../../config/urlConfig';
export const GetFileBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new window.FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });
};
export function imageUrlPrefix(fileId) {
  return `${serverUrl}/annex/annex/downLoadFile/${fileId}`;
}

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

export { serverUrl };
