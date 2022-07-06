import {
  REVEAL_DATA,
  assetCodeModal,
  MARKER_LABEL_ICON,
  MARKER_INFO_EVENT_LIST,
} from '@/pages/CentralizedControl/helper';
import styles from './amap.less';
import { ImageRes } from '@/assets/img/control';
import { currency } from '@/pages/CentralizedControl/js/currency';
import _ from 'lodash';

/**
 * 标记点样式
 * @param curData 当前数据
 * @returns {string}
 */
export function _renderMarkerContent(obj = {}, option = {}) {
  let curData = currency?.assetObj[obj?.assetNum] || {};
  let dom = `<div
        class="${`
          ${styles.marker_content}
          ${
            curData?.isActive === 2
              ? styles.marker_content_max
              : curData?.isActive === 0
              ? styles.marker_content_o
              : ''
          }
          ${!curData?.isShow ? styles.marker_content_none : ''}
        `}">
<img
          src=${REVEAL_DATA[curData?.manageStatus]?.url || REVEAL_DATA.run.url}
          class=${styles.marker_content_img}
        />
<img
      src=${assetCodeModal[curData?.thirdClass]?.icon || assetCodeModal?.G0001?.icon}
      class="${`${styles.marker_content_icon}
          ${styles[curData?.thirdClass] || styles.G}`}"
    />
    ${_renderMarkerLabel(curData, null, option)}
    ${_renderMarkerText(curData, option)})
      </div>`;
  return dom;
}

export function _renderMarkerText(curData = {}, option = {}) {
  const asset = currency?.assetObj[curData?.assetNum] || {},
    isG = asset?.thirdClass === 'G0001';
  let dom = `<div class=${styles.marker_content_text} style="color: ${
    REVEAL_DATA[asset?.manageStatus]?.color || '#ffffff'
  }">${
    isG
      ? option?.showCode?.value
        ? asset[option?.showCode?.value] || '- -'
        : ''
      : asset?.assetName || ''
  }${isG ? option?.showCode?.unitName || '' : ''}</div>`;
  return dom;
}

// 事件
export function _renderMarkerLabel(curData = {}, eObj = {}, option = {}) {
  const asset = curData ? currency?.assetObj[curData?.assetNum] || {} : eObj,
    eventSort = Object.keys(MARKER_LABEL_ICON);
  let dom = `<div class=${styles.marker_content_label}>
${eventSort
  .map((e) => {
    const eventSlide = (asset?.eventObj && asset?.eventObj[e]) || null,
      activeEvent = !curData
        ? true
        : (option?.showEvent && option?.showEvent[`${e}${curData?.thirdClass || ''}`]) || null;
    if (!eventSlide?.length || !activeEvent) return '';
    return `<div key=${e} style='background: ${MARKER_LABEL_ICON[e]?.bg}' class=${
      styles.mcl_slide
    }><i style='background-image: url(${
      MARKER_LABEL_ICON[e]?.fIcon || MARKER_LABEL_ICON[e]?.icon || ''
    })' /></div>`;
  })
  .join('')}
</div>`;
  return dom;
}

// 信息窗体
export function _renderMarkerInfo(curData = {}, option = {}) {
  const asset = currency?.assetObj[curData?.assetNum] || {};
  if (!asset?.isActive) return '';
  let scheduleInfo = asset?.eventObj?.fault
    ? currency?.eventObj[asset?.eventObj?.fault[asset?.eventObj?.fault?.length - 1] || 0]
    : {}; //处理人
  let dom = `<div class=${styles.marker_content_info}>
<div class=${styles.mci_top}>
<div class=${styles.mci_top_name}>
<span style='color: ${REVEAL_DATA[asset?.manageStatus]?.color || REVEAL_DATA.run.color}'>
${asset?.assetName || ''}
${
  asset?.eventObj?.limitRun?.length
    ? `<img class="${styles.mtn_xdyx}" src=${MARKER_LABEL_ICON?.limitRun?.icon || ''} />`
    : ''
}
</span>
<span>(${asset?.statusDesc || ''})</span>
</div>
<div class=${styles.mci_top_event}>
${Object.keys(MARKER_INFO_EVENT_LIST || {})
  .map((e) => {
    const activeEvent =
      (option?.showEvent && option?.showEvent[`${e}${asset?.thirdClass || ''}`]) || null;
    if (!asset?.eventObj[e]?.length || !activeEvent) return '';
    return `<div class=${styles.mte_slide} key=${e}>
<div class=${styles.mte_slide_type}><span class=${styles.mst_event} style="background: ${
      MARKER_LABEL_ICON[e]?.bg || ''
    }">${MARKER_LABEL_ICON[e]?.name || ''}</span>${asset?.eventObj[e]?.length || 0}</div>
<span class=${styles.mte_slide_content}>${
      currency?.eventObj[asset?.eventObj[e][asset?.eventObj[e]?.length - 1]]?.description || ''
    }</span>
</div>`;
  })
  .join('')}
               ${
                 scheduleInfo?.name
                   ? `<div class="${styles.mte_schedule}">
                  <span></span>
                  <span>
                    <img class="${styles.mte_schedule_img}" src=${
                       scheduleInfo?.avatar || ''
                     } onerror="${(event) => (event.target.src = ImageRes.default_head)}" />
                    <span class="${styles.mte_schedule_name}">处理人：${
                       scheduleInfo?.name || ''
                     }</span>
                  </span>
                </div>`
                   : ''
               }
</div>
</div>
${
  asset?.modelInfo?.length
    ? asset?.modelInfo
        ?.map((m) => {
          return `<div class=${styles.mci_modal} key=${m?.unitName}>
<span>${m?.name || ''}</span>
<span>${asset[m?.label] || '--'}${m?.unitName || ''}</span>
</div>`.split(',');
        })
        .join('')
    : ''
}</div>`;
  return dom;
}

// 聚合点
export function _renderPolymerizationContent(context, option = {}) {
  let revelCount = 0, // 每个聚合点的数量
    eventCount = {},
    isOpacityCount = 0; // 每个聚合点未选中的数量
  context?.markers?.forEach((item) => {
    const { id = '' } = item?.getExtData() || {};
    let curData = currency?.assetObj[id] || {},
      eventKeys = Object.keys(curData?.eventObj || {});
    if (curData?.isShow) revelCount += 1;
    if (!curData?.isActive) isOpacityCount += 1;

    _.map(eventKeys, (e) => {
      if (!option?.showEvent?.[`${e}${curData?.thirdClass}`]) return;
      if (eventCount[e]) {
        eventCount[e] = [].concat(eventCount[e], curData?.eventObj[e] || []);
      } else {
        eventCount[e] = curData?.eventObj[e] || [];
      }
    });
  });
  if (!revelCount) return '<div />';
  return `
      <div class="${styles.cluster_marker} ${
    isOpacityCount === context?.markers?.length ? styles.cluster_marker_o : ''
  }">${revelCount}${
    Object.keys(eventCount)?.length
      ? _renderMarkerLabel(null, { eventObj: eventCount }, option)
      : ''
  }</div>
    `;
}
