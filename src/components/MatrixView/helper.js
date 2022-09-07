import _ from 'lodash';

// 组合光伏列表
export const setSiteData = (data = {}, parts = {}, site = {}) => {
  let listObj = new window.Map(),
    dataObj = {};
  const isGroup = parts?.typeKey === 'GROUP_STRING';
  _.forEach(Object.keys(data || {}), (_d) => {
    // 每个场
    let deptSlideList = [],
      tableData = [];
    _.forEach(data[_d]?.deptDataList || [], (_l) => {
      // 每一期
      let tableColumns = [
          { title: '父级设备名称', code: 'assetName', lock: true, isClick: false, width: 150 },
        ],
        tableCode = 'current';
      const { assetNum = '', status = 0 } = (isGroup ? _l : _l?.assetInfo) || {};
      deptSlideList.push(assetNum);
      if (isGroup) {
        // 组串
        let _groupList = new Array(data[_d].indexNum);
        _groupList = _.map(_groupList || [], (_g, _i) => {
          return {
            code: _i + 1,
            title: `组串${_i + 1}`,
            isClick: true,
          };
        });
        let _groupSlide = { key: assetNum || '', assetName: _l?.assetName || '' };
        _.forEach(_l?.assetList || [], (_t) => {
          const _tableCode = _t?.assetInfo?.indexNum;

          dataObj[_t?.assetInfo?.assetNum] = { ...(_t || {}) }; // 所有数据
          _groupSlide[_tableCode] = _t?.assetInfo[tableCode] || '';

          _groupSlide = {
            ...(_groupSlide || {}),
            ...(_t || {}),
            assetList: [...(_l?.assetList || [])],
            parentAssetInfo: { ...(_l || {}) },
          };
        });
        tableColumns = [].concat(tableColumns || [], _groupList || []);
        tableData = [].concat(tableData || [], [{ ...(_groupSlide || {}) }]);
        listObj.set(_d, { [_d]: { tableColumns, tableData, ...(data[_d] || {}), isAway: true } });
      } else {
        // 其他
        const isFilter =
          _l?.thirdClass === parts?.assetType && (site?.size ? site.has(status) : true);
        dataObj[assetNum] = { ..._l }; // 所有数据
        if (listObj.has(_d) && isFilter) {
          listObj.get(_d)[_d]?.list?.set(assetNum || '', assetNum || '');
        } else if ((!listObj.has(_d) && !isFilter) || isFilter) {
          let _listObj = new window.Map();
          listObj.set(_d, {
            [_d]: {
              list: _listObj.set(assetNum || '', assetNum || ''),
              isAway: true,
              ...data[_d],
            },
          });
        }
      }
    });
    if (deptSlideList?.length) {
      let _obj = {};
      _.forEach([...(listObj.values() || [])], (_l) => {
        const deptNumList = Object.keys(_l);
        if (deptNumList?.length) {
          _obj[deptNumList[0]] = { ...(_l[deptNumList[0]] || {}) };
        }
      });
      listObj.set('all', {
        ...(listObj.get('all') || {}),
        ...(_obj || {}),
      });

      // [].concat(listObj?.all||[], isGroup ? [{...(listObj[_d]||{})}] : listObj[_d]||[]);
    }
  });
  return { listObj, dataObj };
};
