import _ from 'lodash';

export function getFont({
  fontStyle = 'normal',
  textDecoration = 'normal',
  fontWeight = 'normal',
  fontSize = 15,
  fontFamily = 'Microsoft',
  lineHeight = 1, // TODO: lineHeight 默认值待测试
}: {
  fontStyle?: string;
  textDecoration?: string;
  fontWeight?: string;
  fontSize?: number;
  fontFamily?: string;
  lineHeight?: number;
} = {}) {
  return `${fontStyle} ${textDecoration} ${fontWeight} ${fontSize}px/${lineHeight} ${fontFamily}`;
}

/**
 * @description: 倍率
 * @param {any} a1
 * @param {any} a2
 * @return {*}
 */
export function numberMultiplication(a1: any, a2: any) {
  const v1: number = Number(a1);
  const v2: number = Number(a2);
  if (isNaN(v1) || isNaN(v2)) {
    return null;
  }
  try {
    let isNegative = false;
    if ((v1 < 0 && v2 >= 0) || (v1 >= 0 && v2 < 0)) {
      isNegative = true;
    }
    const f1 = '' + Math.abs(v1),
      f2 = '' + Math.abs(v2);
    const arr1 = f1.split('.'),
      arr2 = f2.split('.');
    const f11 = arr1[0],
      f21 = arr2[0];
    let len2 = 0;
    let f12: string = '';
    let len1 = 0;
    let f22: string = '';
    if (arr1.length >= 2) {
      f12 = arr1[1];
      len1 = f12.length;
    }
    if (arr2.length >= 2) {
      f22 = arr2[1];
      len2 = f22.length;
    }
    let x1: string = '',
      x2: string = '';
    if (((f11 as unknown) as number) > 0) {
      x1 = f1.replace('.', '');
    } else {
      x1 = f12;
    }
    if (((f21 as unknown) as number) > 0) {
      x2 = f2.replace('.', '');
    } else {
      x2 = f22;
    }
    // @ts-ignore
    const ret = (x1 * x2) / Math.pow(10, len1 + len2);
    if (isNegative) {
      return -ret;
    } else {
      return ret;
    }
  } catch (error) {
    return _.multiply(v1, v2);
  }
}

/**
 * @description: 保留小数点
 * @param {*} value
 * @param {*} precision
 * @return {*}
 */
export const handlePrecision = (value, precision) => {
  const val = Number(value);
  if (isNaN(val) || isNaN(precision)) {
    return value;
  }
  return _.round(val, precision);
};
