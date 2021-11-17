export const CONTENT_ENUM = {
  ENUM_PROJECT: 'project',
  ENUM_SEARCHLIST: 'searchList',
};

export const CLASSIFICATION_ENUM = {
  kehu: {
    sort: 3,
    val: '客户',
    isShowOpen: true,
    label: 'kehu',
    type: 'add',
  },
  shengfen: {
    sort: 4,
    val: '省份',
    isShowOpen: true,
    label: 'shengfen',
    type: 'add',
  },
  xiangmu: {
    sort: 5,
    val: '项目',
    isShowOpen: true,
    label: 'xiangmu',
    type: 'add',
  },
};

const handleNodes1 = (s = {}) => {
  const { item, mes = [], nodes = [], obj = {}, showDataSets = {}, child = [] } = s;
  let level = [];
  return item.map(m => {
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
      q = q.concat(_.flattenDeep(array.map(p => p.child)));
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
      if (!obj[m?.role].dataList.filter(_d => _d?.code === defaultObj?.code)?.length)
        obj[m?.role].dataList.push({ ...(defaultObj || {}) });
    }
    return { ...m, dataList: array, menus: mes, level: level, nodes: node, child: q };
  });
};

export const handleNodes = item => {
  let obj = {},
    showDataSets = {};
  let level = [];
  let list = item.map(m => {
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
  dataList.forEach(_l => {
    if (_l.code) {
      o?.list.push(_l);
    }
    o.role = _l?.role || '';
  });
};

export const handleCheck = (obj = {}) => {
  let { list = [], tmp = {}, showCehckList } = obj;
  let _obj = { list: [], role: '' };

  list.forEach(_l => {
    if (_l?.dataList?.length) {
      handleCheck1(_l?.dataList || [], _obj);
    }
  });

  if (_obj?.list?.length === 0) return;
  let rC = _obj?.list;
  let rcs = rC.map(m => m.code);
  tmp[_obj.role] = rcs;
  [...(showCehckList[_obj.role]?.values() || [])]?.filter(_r => {
    if (rcs?.includes(_r?.code)) {
      showCehckList[_r.role].set(_r?.code, _r);
    } else {
      showCehckList[_r.role].delete(_r?.code);
    }
  });
  handleCheck({
    list: !showCehckList[_obj.role]?.size
      ? rC
      : rC.filter(_rc => showCehckList[_obj.role].has(_rc.code)),
    tmp: tmp,
    showCehckList,
  });
};
