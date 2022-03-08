export const CONTENT_ENUM = {
  ENUM_PROJECT: 'project',
  ENUM_SEARCHLIST: 'searchList',
};

export const CLASSIFICATION_ENUM = {
  kehu: {
    sort: 2,
    name: '客户',
    isShowOpen: false,
    code: 'kehu',
  },
  shengfen: {
    sort: 3,
    name: '省份',
    isShowOpen: false,
    code: 'shengfen',
  },
  xiangmu: {
    sort: 4,
    name: '项目',
    isShowOpen: false,
    code: 'xiangmu',
  },
};

const handleNodes1 = (s = {}) => {
  const { item, mes = [], nodes = [], obj = {}, showDataSets = {}, child = [] } = s;
  let level = [];
  return item.map((m) => {
    let array = [];
    let node = [...nodes];
    let q = [];
    if (m?.code) {
      mes.push(m.code);
      node.push(m.code);
      child.push(m.code);
      level.push(m.code);
    }
    if (m?.dataList?.length > 0) {
      array = handleNodes1({ item: m.dataList, mes, nodes: node, obj, showDataSets, child: q });
      q = q.concat(_.flattenDeep(array.map((p) => p.child)));
    }
    const defaultObj = { ...m, menus: mes, nodes: node, child: q, level };
    if (!showDataSets[m?.code]) {
      showDataSets[m?.code] = { ...(defaultObj || {}) };
    }
    if (!obj[m?.role]) {
      obj[m?.role] = {
        ...(CLASSIFICATION_ENUM[m?.role] || {}),
        dataList: [{ ...(defaultObj || {}) }],
      };
    } else {
      if (!obj[m?.role].dataList.filter((_d) => _d?.code === defaultObj?.code)?.length)
        obj[m?.role].dataList.push({ ...(defaultObj || {}) });
    }
    return { ...m, dataList: array, menus: mes, level: level, nodes: node, child: q };
  });
};

export const handleNodes = (item) => {
  let obj = {},
    showDataSets = {};
  let level = [];
  let list = item.map((m) => {
    let array = [];
    let menus = [];
    let nodes = [];
    let tmp = [];
    if (m?.code) {
      nodes.push(m.code);
      tmp.push(m.code);
      level.push(m.code);
    }
    if (m?.dataList?.length > 0) {
      array = handleNodes1({ item: m.dataList, mes: menus, nodes, obj, showDataSets });
    }
    const defaultObj = { ...m, menus: [...tmp, ...menus], level: level, child: [...menus] };
    if (!showDataSets[m?.code]) {
      showDataSets[m?.code] = { ...(defaultObj || {}) };
    }
    if (!obj[m?.role]) {
      obj[m?.role] = {
        ...(CLASSIFICATION_ENUM[m?.role] || {}),
        dataList: [{ ...(defaultObj || {}) }],
      };
    } else {
      obj[m?.role].dataList.push({ ...(defaultObj || {}) });
    }
    return { ...(defaultObj || {}), dataList: array };
  });
  return {
    dataObj: obj,
    showDataSets,
    list,
  };
};

const handleCheck1 = (dataList, o) => {
  dataList.forEach((_l) => {
    if (_l.code) {
      o?.list.push(_l);
    }
    o.role = _l?.role || '';
  });
};

export const handleCheck = (obj = {}) => {
  let { list = [], tmp = {}, showCheckList } = obj;
  let _obj = { list: [], role: '' };

  list.forEach((_l) => {
    if (_l?.dataList?.length) {
      handleCheck1(_l?.dataList || [], _obj);
    }
  });

  if (_obj?.list?.length === 0) return;
  let rC = _obj?.list;
  let rcs = rC.map((m) => m.code);
  tmp[_obj.role] = rcs;
  Object.values(showCheckList[_obj.role] || {})?.filter((_r) => {
    if (rcs?.includes(_r?.code)) {
      showCheckList[_obj.role][_r?.code] = { ...(_r || {}) };
    } else {
      delete showCheckList[_obj.role][_r?.code];
    }
  });
  handleCheck({
    list: !Object.keys(showCheckList[_obj.role] || {})?.length
      ? rC
      : rC.filter((_rc) => showCheckList[_obj.role][_rc?.code]),
    tmp: tmp,
    showCheckList,
  });
};
