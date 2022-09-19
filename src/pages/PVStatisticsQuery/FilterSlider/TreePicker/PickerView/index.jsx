import React, { forwardRef, useImperativeHandle } from 'react';
import styles from './index.less';
import { Spin, Tree, Input, Button, Checkbox } from 'antd';
import { useTRState } from '#/utils/trHooks';
import TRDefault from '#/components/TRTheme/TRDefault';
import { onHandleData } from '@/services/pVStatisticsQuery';
import { checkCountMessage } from '@/pages/PVStatisticsQuery/helper';
import { useUpdateEffect } from 'ahooks';
import _ from 'lodash';
import { cacheData } from '@/pages/PVStatisticsQuery/FilterSlider/TreePicker/helper';

const PickerView = forwardRef((props, ref) => {
  const {
    loading,
    errMsg = '',
    isTemporary = false,
    isList = false,
    dataList = [],
    dataObj = {},
    classTag,
    canObj = {},
    filterObj,
    sourceTag,
    selectTag,
    selectTreeTag,
    setFilterObj,
    onChangePoint,
  } = props;
  const [state, setState] = useTRState({
    deviceNumber: Object.values(dataObj).filter((n) => n.assetnum).length ?? 0,
    filterList: [],
    search_text: '',
    search_show_text: '',
    autoExpandParent: true,
    expandedKeys: [],
  });

  const setSearchText = (text = '') => {
    setState({
      search_text: text,
      autoExpandParent: true,
    });
  };
  const setShowSearchText = (text = '') => {
    setState({
      search_show_text: text,
    });
  };

  const onExpand = (newExpandedKeys = []) => {
    setState({
      autoExpandParent: false,
      expandedKeys: newExpandedKeys,
    });
  };

  const childClick = (obj = {}, isFetch = false) => {
    const { nData, checkFlag, treeSelect, origObj, cIds } = obj;
    if (
      isFetch &&
      Object.values(filterObj?.deviceFilter || {})[0]?.selectedKeys[0] === nData?.deptNum
    ) {
      return;
    }
    let hList = [...(nData.links ?? []), nData.key, ...cIds];
    let checked = isFetch
      ? _.uniq(hList.concat([nData?.deptNum || '']))
      : checkFlag
      ? _.filter(treeSelect, (m) => !hList.includes(m))
      : _.uniq(treeSelect.concat(hList));
    let assetNameObj = {},
      deptNumList = [],
      selectTagCheck = checked.filter((m) => canObj[m]);
    selectTagCheck?.forEach((c) => {
      const SELECT_POINT_KEYS = {
        selectedPointKeys: props?.dataObj[c]?.label || '',
        selectedKeys: c,
      };
      if (!deptNumList?.includes(dataObj[c]?.stationDeptNum)) {
        deptNumList.push(dataObj[c]?.stationDeptNum);
      }
      assetNameObj[SELECT_POINT_KEYS[selectTag]] = props?.dataObj[c]?.title || '';
    });
    const classTagObj = {
      [classTag]: {
        [sourceTag]: {
          ...origObj,
          [selectTreeTag]: checked,
          [selectTag]: selectTagCheck,
          [`${selectTag}PointObj`]: assetNameObj,
          [`${selectTag}DeptNumList`]: deptNumList,
        },
      },
    };
    Object.keys(cacheData?.equipment || {})?.forEach((k) => {
      cacheData.equipment[k].list = [];
    });
    if (!props?.isLimitCheckCount) checkCountMessage(classTagObj, filterObj, sourceTag);
    setFilterObj && setFilterObj(classTagObj, isFetch);
  };

  useImperativeHandle(ref, () => {
    return {
      setSearchText,
      setShowSearchText,
    };
  });
  useUpdateEffect(() => {
    let num = Object.values(dataObj).filter((n) => n.assetnum).length ?? 0;
    setState({
      deviceNumber: num,
    });
  }, [dataObj]);
  useUpdateEffect(() => {
    if (state.search_text.length > 0) {
      let origObj = filterObj?.[classTag]?.[sourceTag] ?? {};
      if (isList) {
        let sId = [];
        setState({
          filterList: Object.values(dataObj).filter((m) => {
            const isFlag = m.title.includes(state.search_text);
            if (isFlag) {
              sId.push(m.key);
            }
            return isFlag;
          }),
        });
      } else {
        let sId = [],
          expandedKeys = [];
        Object.values(dataObj).forEach((m) => {
          if (m.title.includes(state.search_text)) {
            sId = [...sId, ...(m.links ?? []), ...(m.child ?? [])];
            expandedKeys = m?.links?.slice(0, m?.links?.length - 1);
          }
        });
        sId = _.uniq(sId);
        let array = Object.values(dataObj).filter((n) => sId.includes(n.cId));
        const roots = array.filter((m) => array.filter((n) => n.cId === m.pId).length == 0);
        setState({
          filterList: onHandleData(convertArrayToTree(roots, array)),
          expandedKeys,
        });
      }

      const classTagObj = {
        [classTag]: {
          [sourceTag]: {
            ...origObj,
          },
        },
      };
      if (!props?.isLimitCheckCount) checkCountMessage(classTagObj, filterObj, sourceTag);
      setFilterObj && setFilterObj(classTagObj);
    }
  }, [state.search_text]);
  if (loading) {
    return (
      <div className={styles.container_warp} style={{ paddingTop: '35px' }}>
        <Spin spinning size={'small'} />
      </div>
    );
  }
  if (errMsg.length > 0 || dataList.length === 0) {
    return (
      <div className={styles.container_warp}>
        <TRDefault type={'emptysm'} size={70} message={errMsg.length > 0 ? errMsg : '暂无数据'} />
      </div>
    );
  }
  const filterList = state.search_text.length > 0 ? state.filterList : dataList;
  return (
    <div className={styles.container}>
      <div className={styles.container_search}>
        <Input.Search
          allowClear={true}
          placeholder={'请输入关键字'}
          value={state.search_show_text}
          onChange={(e) => setShowSearchText(e.target.value)}
          onSearch={(e) => setSearchText(e)}
        />
      </div>
      <div className={styles.container_content}>
        {filterList.length > 0 ? (
          <Tree
            checkable={false}
            blockNode={true}
            height={!props?.isTreeHeightAuto ? 205 : ''}
            size={'small'}
            selectable={false}
            expandedKeys={state.expandedKeys}
            onExpand={onExpand}
            autoExpandParent={state.autoExpandParent}
            titleRender={(nData) => {
              let origObj = filterObj?.[classTag]?.[sourceTag] ?? {};
              let treeSelect = origObj?.[selectTreeTag] ?? [];
              let cIds = nData?.child ?? []; //所有子项
              let nIds = _.difference(cIds, treeSelect);
              const checkFlag =
                cIds.length === 0 ? treeSelect.includes(nData.key) : nIds.length === 0;
              const obj = { nData, checkFlag, treeSelect, origObj, cIds };
              return (
                <span>
                  {(!nData?.children?.length && !props?.isLastCheck) || props?.isCheck ? (
                    <Checkbox
                      checked={checkFlag}
                      indeterminate={!checkFlag ? nIds.length !== cIds.length : false}
                      style={{ marginRight: '10px' }}
                      onClick={() => childClick(obj)}
                    />
                  ) : !nData?.children?.length ? (
                    <span
                      style={{
                        position: 'absolute',
                        top: '0',
                        bottom: '4px',
                        left: '0',
                        right: '0',
                        zIndex: 9,
                        background:
                          nData?.deptNum ===
                          Object.values(filterObj?.deviceFilter || {})[0]?.selectedKeys[0]
                            ? '#18a0fb'
                            : '',
                      }}
                      onClick={() => childClick(obj, true)}
                    />
                  ) : null}
                  <span
                    style={{ zIndex: 99 }} // TODO 解决储能数据查询树形不占位问题  和本地部署项目不一样
                    onClick={() => childClick(obj, !props?.isCheck)}
                  >{`${nData.title}${nData?.unitName ? `(${nData?.unitName})` : ''}`}</span>
                </span>
              );
            }}
            checkedKeys={filterObj?.[classTag]?.[sourceTag]?.[selectTreeTag] ?? []}
            treeData={filterList}
          />
        ) : (
          <TRDefault message={'暂无数据'} size={70} type={'emptysm'} />
        )}
      </div>
      {!props?.isTreeFooter ? (
        <div className={styles.container_footer}>
          <div>{`已选${(filterObj?.[classTag]?.[sourceTag]?.[selectTag] ?? []).length}/共${
            state.deviceNumber
          }`}</div>
          {isTemporary ? (
            <Button
              ghost
              size={'small'}
              type={'primary'}
              onClick={() => {
                onChangePoint();
              }}
            >
              确定
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
});

const convertArrayToTree = (array, dataList) => {
  return array.map((m) => {
    let li = dataList.filter((n) => n.pId === m.cId);
    if (li.length > 0) {
      li = convertArrayToTree(li, dataList);
    }
    return { ...m, children: li };
  });
};

export default PickerView;
