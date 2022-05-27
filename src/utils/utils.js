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
