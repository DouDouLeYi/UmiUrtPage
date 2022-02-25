export const ICON_ENUM = {
  icondianyahuganqi: '\ue801',
  iconbaoxiankaiguan: '\ue815',
  'iconjiedikaiguan-duankai': '\ue808',
  'iconjiedikaiguan-bihe': '\ue809',
  'icondaozha-duankai': '\ue810',
  'icondaozha-bihe': '\ue811',
  'iconshoucheshiduanluqi-duankai': '\ue806',
  'iconshoucheshiduanluqi-bihe': '\ue807',
  'icongudingshiduanluqi-duankai': '\ue804',
  'icongudingshiduanluqi-bihe': '\ue805',
  'icongelishouche-kaiwei': '\ue817',
  iconfangdianjiange: '\ue816',
  'icongelishouche-hewei': '\ue818',
  icondianrongqi: '\ue819',
  icondiankangqi: '\ue820',
  iconjiedibian: '\ue821',
  icondianyahuganqi2: '\ue822',
  iconSVG: '\ue823',
  iconbileiqi2: '\ue824',
  icongaojing: '\ue825',
  iconzhubian1: '\ue826',
  iconzhubian2: '\ue827',
  iconyouzaitiaoyabianyaqixia: '\ue641',
  iconyouzaitiaoyabianyaqishang: '\ue640',
  x: 123,
};

export const ICON_COLOR_ENUM = {
  true: '#FF0000',
  false: '#00FF00',
  null: '#808080',
};

/**
 * turn padding into [top, right, bottom, left]
 * @param  {Number|Array} padding input padding
 * @return {array} output
 */
export const formatPadding = (padding) => {
  let top = 0;
  let left = 0;
  let right = 0;
  let bottom = 0;

  if (typeof padding === 'number') {
    top = left = right = bottom = padding;
  } else if (typeof padding === 'string') {
    const intPadding = parseInt(padding, 10);
    top = left = right = bottom = intPadding;
  } else if (Array.isArray(padding)) {
    top = padding[0];
    right = !isNil(padding[1]) ? padding[1] : padding[0];
    bottom = !isNil(padding[2]) ? padding[2] : padding[0];
    left = !isNil(padding[3]) ? padding[3] : right;
  }
  return [top, right, bottom, left];
};

/**
 * Checks if `value` is `null` or `undefined`.
 *
 * @since 4.0.0
 * @category Lang
 * @param {*} value The value to check.
 * @returns {boolean} Returns `true` if `value` is nullish, else `false`.
 * @example
 *
 * isNil(null)
 * // => true
 *
 * isNil(void 0)
 * // => true
 *
 * isNil(NaN)
 * // => false
 */
function isNil(value) {
  return value == null;
}
