import {
  CONTROL_TYPE,
  ICON_LIST,
  ISSHOW_MARKERINFO,
  MARKER_LABEL_ENUM,
  MARKER_LABEL_ICON,
  REVEAL_DATA,
} from './helper';
import { EVENT_CONTROL_ENUM, EVENT_ENUM } from '@/pages/Centralized/helper';
import styles from './AMaps.less';
import _ from 'lodash';
import { ImageRes } from '@/assets/img/control/index';

/**
 * 标签
 * @param enType  // 选中事件类型
 * @param isTest  // 是否展示文字
 * @param eventNum  // 事件数量
 * @param isPol   // 聚合点设备
 * @param isShowError  // 信息窗体标签
 * @param newEventInfo  // 信息窗体事件
 * @returns {string}
 */
export function _renderLabelWrap(params) {
  let {
    enType = [],
    isTest = ISSHOW_MARKERINFO.false,
    eventNum = {},
    isPol = false,
    isShowError = false,
    newEventInfo = {},
    isMask = false,
  } = params;

  let domStr = `${
    enType?.length
      ? _.map(enType || [], (_t, _i) => {
          let _item = '';
          if (isShowError) {
            _item = newEventInfo[MARKER_LABEL_ICON[_t]?.key] || '';
          }
          return (
            isMask ? _item?.length && _item[0]?.eventType !== EVENT_ENUM.ENUM_XDYX : eventNum[_t]
          )
            ? `<div key=${_i} class="${styles.label_wrap_slide} ${
                enType?.length === 1 && isTest !== ISSHOW_MARKERINFO.true ? styles.lws_noBk : ''
              }">
          <span class="${styles.lws_icon_wrap}" style="background: ${
                MARKER_LABEL_ICON[_t]?.color || ''
              }">
            <img src=${MARKER_LABEL_ICON[_t]?.url || ''} class="${styles.lws_icon}" />
          </span>
          ${
            (isTest !== ISSHOW_MARKERINFO.false && enType?.length !== 1) || !isPol
              ? `<span class=${styles.lws_num}>
                <span class=${styles.lws_num_left}>
                  <span class=${styles.lws_num_text} style="background: ${
                  MARKER_LABEL_ICON[_t]?.color || ''
                }; color: ${_t === EVENT_CONTROL_ENUM.ENUM_ALERT ? '#000000' : ''}">
                    ${isTest === ISSHOW_MARKERINFO.true ? MARKER_LABEL_ICON[_t]?.name : ''}
                  </span>
                  <b class=${styles.lws_num_n}>${
                  isTest !== ISSHOW_MARKERINFO.false ? eventNum[_t] : ''
                }</b>
                </span>
                ${
                  isShowError
                    ? `<span class=${styles.lws_num_right}>${(_item && _item?.value) || ''}${
                        (_item?.length && _item[0]?.content) || ''
                      }</span>`
                    : ''
                }
               </span>`
              : ''
          }
        </div>`
            : '';
        }).join('')
      : ''
  }`;
  return domStr;
}

/**
 * 把出现的事件类型提出来一个数组
 * @param CurData
 * @returns {{enType: Array}}
 */
export const enTypeCurData = ({ curData = {}, enTypeEnum = {} }) => {
  let eventInfo = curData?.deviceData?.eventInfo || [],
    arr = [];
  if (eventInfo?.length) {
    _.map(Object.keys(EVENT_CONTROL_ENUM) || [], (_eventType) => {
      let eventSlide = eventInfo.find((_s) => _s?.eventType === _eventType);
      let eventTypeEuit =
        _eventType === EVENT_ENUM.ENUM_XDYX
          ? MARKER_LABEL_ENUM[eventSlide?.eventType]
          : MARKER_LABEL_ENUM[`${eventSlide?.deviceType}${eventSlide?.eventType}`] || '';
      let evType = enTypeEnum && enTypeEnum[eventTypeEuit];
      if (evType && !arr.includes(evType)) {
        arr.push(evType);
      }
    });
  }
  return {
    ...curData,
    enType: arr,
  };
};

/**
 * 计算当前设备事件数量
 * @param curData 当前设备
 * @param selectIsClick 控制台选中的事件
 */
export const setEventNum = ({ curData = {}, selectIsClick = {}, enTypeEnum = {} }) => {
  let eventNum = {},
    newData = enTypeCurData({ curData, enTypeEnum });
  const { deviceData = {}, enType = [] } = newData;
  _.map(deviceData?.eventInfo || [], (_t) => {
    const limit = _t?.eventType === EVENT_ENUM.ENUM_XDYX;
    let eventTypeEuit = limit
      ? MARKER_LABEL_ENUM[_t?.eventType]
      : MARKER_LABEL_ENUM[`${_t?.deviceType || ''}${_t?.eventType || ''}`];
    let evt = enTypeEnum && enTypeEnum[eventTypeEuit];
    if (evt) {
      eventNum[evt] = eventNum[evt] || 0;
    }
    if (enType.indexOf(evt) >= 0 && selectIsClick[evt]?.clickStatus) {
      _.map(selectIsClick[evt]?.children || [], (_v) => {
        if (_v.clickStatus && _v.key === eventTypeEuit) {
          eventNum[evt] += 1;
        }
      });
    }
    if (limit && selectIsClick[EVENT_ENUM.ENUM_XDYX]?.clickStatus) {
      eventNum[evt] += 1;
    }
  });
  return eventNum;
};

/**
 * 标记点标签
 * @param curData 当前数据
 * @param isTest 是否展示文字
 * @param eventNum
 * @param isPol 聚合点设备
 * @returns {string}
 */
export function _renderMarkerLabel(params) {
  let {
    curData = {},
    isTest = ISSHOW_MARKERINFO.false,
    eventNum = {},
    isPol = false,
    enTypeEnum = {},
    equipmentInner = '',
    equipmentUnit = '',
    selectIsClick = {},
    enType = [],
  } = params;
  let isCurData = JSON.stringify(curData) !== '{}';
  eventNum = isCurData ? setEventNum({ curData, selectIsClick, enTypeEnum }) : eventNum;
  let checkEvent = Object.keys(eventNum).filter((v) => eventNum[v] > 0);
  let domStr = _renderLabelWrap({ enType, isTest, eventNum, isPol, enTypeEnum });
  let isShowEquipmentInner = (curData?.deviceData && curData?.deviceData[equipmentInner]) || '';
  return `<div class="${`${styles.label_wrap} ${
    checkEvent.length <= 1 ? styles.label_wrap_nb : ''
  }`}">
    ${
      domStr.trim()
        ? `<div class="${styles.label_wrap_img} ${
            enType?.length || isPol ? '' : styles.label_wrap_no
          }">${domStr || ''}</div>`
        : ''
    }
    <div
      class="${styles.label_wrap_inner} ${
    domStr.trim() && enType?.length <= 1 ? styles.label_wrap_inner_m : ''
  }"
      style="color: ${
        (curData?.deviceData?.state && REVEAL_DATA[curData?.deviceData?.state]?.tColor) ||
        REVEAL_DATA.run.tColor
      }"
    >
      ${
        curData?.type !== CONTROL_TYPE.G.key
          ? curData?.deviceData?.name || ''
          : isTest === ISSHOW_MARKERINFO.default
          ? ''
          : (isShowEquipmentInner && isShowEquipmentInner + (equipmentUnit || '')) || ''
      }
    </div>
  </div>`;
}

/**
 * 标记点样式
 * @param curData 当前数据
 * @param className
 * @param isShow 选中状态
 * @returns {string}
 */
export function _renderMarkerContent(params) {
  let {
    curData = {},
    markerIsShow = ISSHOW_MARKERINFO.default,
    className = '',
    selectIsClick = {},
    equipmentInner = '',
    equipmentUnit = '',
    enTypeEnum = {},
  } = params;
  let defaultStatus = ISSHOW_MARKERINFO.default,
    trueStatus = ISSHOW_MARKERINFO.true;
  let newCurData = enTypeCurData({ curData, enTypeEnum });
  let dom = `<div
        class="${`
          ${styles.marker_content}
          ${
            className
              ? markerIsShow !== defaultStatus
                ? markerIsShow === trueStatus
                  ? styles[className]
                  : styles.marker_content_o
                : ''
              : styles.marker_content_none
          }`}">
        <img src=${REVEAL_DATA[curData?.deviceData?.state]?.url || REVEAL_DATA.run.url} class=${
    styles.marker_content_img
  } />
        <img src=${ICON_LIST[curData?.type] || ICON_LIST.G} class="${`${
    styles.marker_content_icon
  } ${styles[curData?.type]}`}" />
        ${_renderMarkerLabel({
          curData,
          selectIsClick,
          equipmentInner,
          equipmentUnit,
          enTypeEnum,
          enType: newCurData?.enType || [],
        })}
      </div>`;
  return dom;
}

// 信息窗体
export function _renderInfo({ name = '', curData = {}, enTypeEnum = {}, selectIsClick = {} }) {
  let newCurData = enTypeCurData({ curData, enTypeEnum }),
    eventNum = setEventNum({ curData, selectIsClick, enTypeEnum }),
    newEventInfo = {};
  let infoData = curData?.modelInfo || [],
    enType = (newCurData?.enType?.length && newCurData?.enType) || [];
  let isTopLabel = Object.keys(eventNum).some((v) => eventNum[v]);
  const eventInfo = newCurData?.deviceData?.eventInfo || [];
  _.map(eventInfo || [], (_s) => {
    if (newEventInfo[_s?.eventType]) {
      newEventInfo[_s?.eventType].push({ ..._s });
    } else {
      newEventInfo[_s?.eventType] = [{ ..._s }];
    }
  });
  let xdyx = enType.includes(EVENT_ENUM.ENUM_XDYX);
  let scheduleInfo = newEventInfo?.fault?.length && newEventInfo?.fault[0];
  let dom = `<div class="${styles[name]}">
        <div class=${styles.custom_info_top}>
          <div class=${styles.title}>
            <div class=${styles.cit_title}>
              <div class=${styles.cit_title_status} style="
                background: ${
                  (curData?.deviceData?.state && REVEAL_DATA[curData?.deviceData?.state]?.color) ||
                  REVEAL_DATA.run.color
                }5b;
              ">
                <div class=${styles.cit_title_status_big} style="
                  background: ${
                    (curData?.deviceData?.state &&
                      REVEAL_DATA[curData?.deviceData?.state]?.color) ||
                    REVEAL_DATA.run.color
                  };
                "></div>
              </div>
              <span class="${styles.cit_title_name}" style="color: ${
    curData?.deviceData?.state && REVEAL_DATA[curData?.deviceData?.state]?.color
  }">
                ${curData?.deviceData?.name || ''}
                ${
                  xdyx
                    ? `<img class="${styles.name_xdyx}" src=${
                        MARKER_LABEL_ICON[EVENT_ENUM.ENUM_XDYX].colouURL
                      } />`
                    : ''
                }
              </span>
            </div>
            <div class=${styles.cit_close}>(<div class="${styles.cit_close_inner}">${
    curData?.deviceData?.realState || ''
  }</div>)</div>
          </div>
          ${
            enType?.length
              ? `<div class="${styles.top_label} ${isTopLabel ? '' : styles.top_label_noM} ${
                  xdyx && enType?.length === 1 ? styles.top_label_noM : ''
                }">
               ${_renderLabelWrap({
                 enType,
                 isTest: ISSHOW_MARKERINFO.true,
                 eventNum,
                 isShowError: true,
                 newEventInfo,
                 isMask: true,
               })}
               ${
                 scheduleInfo?.name
                   ? `<div class="${styles.top_label_lastChild}">
                  <span></span>
                  <span>
                    <img class="${styles.top_label_lastChild_img}" src=${
                       scheduleInfo?.avatar || ''
                     } onerror="${(event) => (event.target.src = ImageRes.default_head)}" />
                    <span class="${styles.top_label_lastChild_name}">处理人：${
                       scheduleInfo?.name || ''
                     }</span>
                  </span>
                </div>`
                   : ''
               }
            </div>`
              : ''
          }
        </div>
        <div class=${styles[`${name}_middle`]}>
          ${
            infoData?.length
              ? infoData
                  .map((item, index) => {
                    return `<div key=${index}>
              <span>${item.name || ''}：</span>
              <span>${curData?.deviceData[item.key] || ''}${item.unit || ''}</span>
            </div>`;
                  })
                  .join('')
              : ''
          }
        </div>
      </div>`;
  return dom;
}
