import { STATIC_PARAMS, EVENT_ENUM } from '@/pages/Centralized/helper';

export const handelParentType = (data = [], type, root, parentName, tagName, ancestorsName) => {
  const arr = JSON.parse(JSON.stringify(data));
  return arr.map((item) => {
    if (type) {
      item.parentType = type;
    }
    if (parentName) {
      item.parentName = parentName;
    }
    if (ancestorsName) {
      item.ancestorsName = ancestorsName;
    }
    if (tagName) {
      item.parentTagName = tagName;
    }
    item.root = !root;

    if (item.children && item.children.length) {
      let parentType = item.disableOp ? '' : item.tagName;
      item.children = handelParentType(
        item.children,
        parentType,
        true,
        item.name,
        item.tagName,
        tagName || item.tagName,
      );
      item.childrenType = item.children.map((n) => n.tagName) || [];

      item.childrenCheckOp = item.children[0].checkOp;
    }
    return item;
  });
};

export const handelChoiceData = (data, select) => {
  let _data = JSON.parse(JSON.stringify(data));
  _data.forEach((item) => {
    if (select.includes(item.tagName) || item.root) {
      if (item.children) {
        item.children = handelChoiceData(item.children, select);
      }
      item.clickStatus = true;
    }
  });
  return _data;
};

export const handelDefaultClick = (data) => {
  let choiceData = [],
    showData = [];
  data.forEach((item) => {
    if (item.defaultClick) {
      choiceData.push(item.tagName);
    }

    if (item.defaultOpen) {
      showData.push(item.tagName);
    }

    if (item.children) {
      let obj = handelDefaultClick(item.children);
      choiceData = choiceData.concat(obj.choiceData);
      showData = showData.concat(obj.showData);
    }
  });
  return {
    choiceData,
    showData,
  };
};
// single:单选 multiple:多选
export const CHECK_TYPE = {
  SINGLE: 'single',
  MULTIPLE: 'multiple',
};

//控制台数量计算使用
export const MARKER_LABEL_ENUM_FAN = {
  [`${STATIC_PARAMS.STATIC_G}${EVENT_ENUM.ENUM_FAULTEN}`]: `${STATIC_PARAMS.STATIC_GENERATE}${EVENT_ENUM.ENUM_FAULT}`,
  [`${STATIC_PARAMS.STATIC_E}${EVENT_ENUM.ENUM_FAULTEN}`]: `${STATIC_PARAMS.STATIC_SUBSTATION}${EVENT_ENUM.ENUM_FAULT}`,
  [`${STATIC_PARAMS.STATIC_G}${EVENT_ENUM.ENUM_WARNEN}`]: `${STATIC_PARAMS.STATIC_GENERATE}${EVENT_ENUM.ENUM_ALERT}`,
  [`${STATIC_PARAMS.STATIC_E}${EVENT_ENUM.ENUM_WARNEN}`]: `${STATIC_PARAMS.STATIC_SUBSTATION}${EVENT_ENUM.ENUM_ALERT}`,
  [`${STATIC_PARAMS.STATIC_G}${EVENT_ENUM.ENUM_DEFECTEN}`]: `${STATIC_PARAMS.STATIC_GENERATE}${EVENT_ENUM.ENUM_DEFECT}`,
  [`${STATIC_PARAMS.STATIC_E}${EVENT_ENUM.ENUM_DEFECTEN}`]: `${STATIC_PARAMS.STATIC_SUBSTATION}${EVENT_ENUM.ENUM_DEFECT}`,
  [`${STATIC_PARAMS.STATIC_FAN}${EVENT_ENUM.ENUM_WORKTICKETEN}`]: `${STATIC_PARAMS.STATIC_GENERATE}${EVENT_ENUM.ENUM_WORKTICKET}`,
  [`${STATIC_PARAMS.STATIC_ELECTRIC}${EVENT_ENUM.ENUM_WORKTICKETEN}`]: `${STATIC_PARAMS.STATIC_SUBSTATION}${EVENT_ENUM.ENUM_WORKTICKET}`,
  [EVENT_ENUM.ENUM_XDYX]: EVENT_ENUM.ENUM_XDYX,
};

export const EVENT_SECONDARY_HEAD_DEVICE_TYPE = {
  [`${STATIC_PARAMS.STATIC_G}${EVENT_ENUM.ENUM_FAULTEN}`]: STATIC_PARAMS.STATIC_GENERATE,
  [`${STATIC_PARAMS.STATIC_G}${EVENT_ENUM.ENUM_WARNEN}`]: STATIC_PARAMS.STATIC_GENERATE,
  [`${STATIC_PARAMS.STATIC_G}${EVENT_ENUM.ENUM_DEFECTEN}`]: STATIC_PARAMS.STATIC_GENERATE,
  [`${STATIC_PARAMS.STATIC_FAN}${EVENT_ENUM.ENUM_WORKTICKETEN}`]: STATIC_PARAMS.STATIC_GENERATE,
  [`${STATIC_PARAMS.STATIC_E}${EVENT_ENUM.ENUM_FAULTEN}`]: STATIC_PARAMS.STATIC_SUBSTATION,
  [`${STATIC_PARAMS.STATIC_E}${EVENT_ENUM.ENUM_WARNEN}`]: STATIC_PARAMS.STATIC_SUBSTATION,
  [`${STATIC_PARAMS.STATIC_E}${EVENT_ENUM.ENUM_DEFECTEN}`]: STATIC_PARAMS.STATIC_SUBSTATION,
  [`${STATIC_PARAMS.STATIC_ELECTRIC}${EVENT_ENUM.ENUM_WORKTICKETEN}`]: STATIC_PARAMS.STATIC_SUBSTATION,
  [EVENT_ENUM.ENUM_XDYX]: EVENT_ENUM.ENUM_XDYX,
};

import EventFlow from '@/pages/Centralized/AirForce/components/EventFlow';
import ListModal from '@/pages/Centralized/AirForce/components/ListModal';
export const TAG_NAME = {
  G: {
    equipmentType: STATIC_PARAMS.STATIC_G,
    value: '风机',
    Comps: ListModal,
  },
  limitRun: {
    equipmentType: STATIC_PARAMS.STATIC_LIMITRUN,
    value: '限功率运行',
    Comps: ListModal,
  },
  EventEn: {
    equipmentType: 'EventEn',
    value: '事件',
    Comps: EventFlow,
    SheBei: STATIC_PARAMS.STATIC_ALL,
    eventState: STATIC_PARAMS.STATIC_NOTELIMINATED,
    dicUrl: '/new-control/secondary/console',
  },
};
