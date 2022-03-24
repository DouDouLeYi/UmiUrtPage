import { REVEAL_DATA, assetCodeModal, MARKER_LABEL_ICON } from '@/pages/CentralizedControl/helper';
import styles from './amap.less';
import { ImageRes } from '@/assets/img/control';
import { currency } from '@/pages/CentralizedControl/js/currency';

/**
 * 标记点样式
 * @param curData 当前数据
 * @returns {string}
 */
export function _renderMarkerContent(curData = {}, activeAsset) {
  let dom = `<div
        class="${`
          ${styles.marker_content}
          ${
            activeAsset
              ? activeAsset[curData?.assetNum]
                ? styles.marker_content_max
                : styles.marker_content_o
              : ''
          }
        `}">
        <img
          src=${REVEAL_DATA[curData?.status]?.url || REVEAL_DATA.run.url}
          class=${styles.marker_content_img}
        />
        <img
          src=${assetCodeModal[curData?.thirdClass]?.icon || assetCodeModal?.G0001?.icon}
          class="${`${styles.marker_content_icon}
          ${styles[curData?.type] || styles.G}`}"
        />
        ${_renderMarkerLabel(curData)}
        ${_renderMarkerText(curData)}
      </div>`;
  return dom;
}

export function _renderMarkerText(curData = {}) {
  const asset = currency?.assetObj[curData?.assetNum] || {};
  let dom = `<div class=${styles.marker_content_text} style="color: ${REVEAL_DATA[asset?.status]
    ?.color || '#ffffff'}">1</div>`;
  return dom;
}

export function _renderMarkerLabel(curData = {}) {
  const asset = currency?.assetObj[curData?.assetNum] || {};
  let dom = `<div class=${styles.marker_content_label}>
${Object.keys(asset?.eventObj || {})
  .map(e => {
    // const eventSlide = asset?.eventObj[e] || {};
    return `<div key={e} style='background: ${MARKER_LABEL_ICON[e]?.bg}' class=${
      styles.mcl_slide
    }><i style='background-image: url(${MARKER_LABEL_ICON[e]?.icon || ''})' /></div>`;
  })
  .join('')}
</div>`;
  return dom;
}

// 信息窗体
export function _renderMarkerInfo(curData = {}) {
  const asset = currency?.assetObj[curData?.assetNum] || {};
  let scheduleInfo = asset?.eventObj?.fault
    ? currency?.eventObj[asset?.eventObj?.fault[asset?.eventObj?.fault?.length - 1] || 0]
    : {}; //处理人
  let dom = `<div class=${styles.marker_content_info}>
<div class=${styles.mci_top}>
<div class=${styles.mci_top_name}>
<span style='color: ${REVEAL_DATA[asset?.status]?.color || REVEAL_DATA.run.color}'>
${curData?.name || ''}
${
  asset?.eventObj?.limitRun?.length
    ? `<img class="${styles.mtn_xdyx}" src=${MARKER_LABEL_ICON?.limitRun?.icon || ''} />`
    : ''
}
</span>
<span>(${asset?.realState || ''})</span>
</div>
<div class=${styles.mci_top_event}>
${Object.keys(asset?.eventObj || {})
  .map(e => {
    return `<div class=${styles.mte_slide} key=${e}>
<div class=${styles.mte_slide_type}><span class=${
      styles.mst_event
    } style="background: ${MARKER_LABEL_ICON[e]?.bg || ''}">${MARKER_LABEL_ICON[e]?.name ||
      ''}</span>${asset?.eventObj[e]?.length || 0}</div>
<span class=${styles.mte_slide_content}>${currency?.eventObj[
      asset?.eventObj[e][asset?.eventObj[e]?.length - 1]
    ]?.content || ''}</span>
</div>`;
  })
  .join('')}
               ${
                 scheduleInfo?.name
                   ? `<div class="${styles.mte_schedule}">
                  <span></span>
                  <span>
                    <img class="${styles.mte_schedule_img}" src=${scheduleInfo?.avatar ||
                       ''} onerror="${event => (event.target.src = ImageRes.default_head)}" />
                    <span class="${styles.mte_schedule_name}">处理人：${scheduleInfo?.name ||
                       ''}</span>
                  </span>
                </div>`
                   : ''
               }
</div>
</div>
${
  curData?.modelInfo?.length
    ? curData?.modelInfo
        ?.map(m => {
          return `<div class=${styles.mci_modal} key=${m?.unitName}>
<span>${m?.name || ''}</span>
<span>${asset[m?.businessKey]}${m?.unitName || ''}</span>
</div>`.split(',');
        })
        .join('')
    : ''
}</div>`;
  return dom;
}
