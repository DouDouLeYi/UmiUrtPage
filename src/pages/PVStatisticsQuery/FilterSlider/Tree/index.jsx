import React, { useEffect, useRef } from 'react';
import { getConfigInfo, getDevices, getTreeData } from '@/services/pVStatisticsQuery';
import { useTRState } from '#/utils/trHooks';
import { HttpCode } from '#/utils/contacts';
import TreeFilter from './TreeFilter';
import cls from 'classnames';
import { CaretDownOutlined, CaretRightOutlined } from '#/utils/antdIcons';
import { deepClone } from '@topology/core';
import { Spin } from 'antd';
import { memo } from 'react';
import styles from './index.less';
import { cacheData } from '@/pages/PVStatisticsQuery/FilterSlider/TreePicker/helper';

export default memo((props) => {
  const TreeFilterRef = useRef();
  const [state, setState] = useTRState({
    loading: false,
    assetLoading: false,
    loaded: false,
    devices: [],
    errorMessage: '',
    posErrorMsg: '',
    assetErrorMsg: '',
    expandedKeys: [],
    activeTreeItem: {},
    isTreeFilterOk: false,
    treeDataObj: {},
    treeData: [],
    posTreeDataObj: {},
    posTreeData: [],
    stationDeptNum: [],
  });

  const onFetch = async () => {
    setState({
      loading: true,
    });
    const ret = await getDevices();
    if (ret?.statusCode === HttpCode.SUCCESS) {
      setState({
        loading: false,
        devices: ret?.dictionaryValueBodies || [],
        errorMessage: '',
      });
    } else {
      setState({
        loading: false,
        errorMessage: ret?.message || '获取数据失败',
      });
    }
  };

  const setParentId = (slide = {}, obj = {}, parentSlide = {}) => {
    if (obj[parentSlide?.parentId]) setParentId(slide, obj, obj[parentSlide?.parentId]);
    else obj[slide?.key].parentMaxId = parentSlide?.key;
  };

  const TileData = (list = [], obj = {}) => {
    return list?.map((l) => {
      if (l?.assetlist?.length) {
        l.assetlist = l?.assetlist?.map((a) => {
          return {
            ...a,
            parentId: l?.deptId,
          };
        });
      }
      let id = l?.deptId || l?.id || null,
        name = l?.deptName || l?.assetname || null,
        children = l?.children || l?.assetlist || [];
      const slide = {
        ...l,
        parentId: id === 1 ? -1 : l?.parentId,
        key: id,
        title: name,
      };
      obj[id] = { ...slide };
      if (obj[slide?.parentId]) {
        setParentId(slide, obj, slide);
      }
      if (children?.length) {
        const newChild = TileData(children || [], obj);
        slide.children = _.cloneDeep(newChild);
      }
      return slide;
    });
  };

  const onTreeFetch = async (params = {}) => {
    if (cacheData.equipment[params?.value]) {
      setState({
        treeData: cacheData?.equipment[params?.value]?.treeData ?? [],
        treeDataObj: cacheData?.equipment[params?.value]?.treeDataObj ?? {},
        assetLoading: false,
        assetErrorMsg: '',
      });
    } else {
      setState({
        assetLoading: true,
      });
      const ret = await getTreeData(params?.value);
      if (ret?.statusCode === HttpCode.SUCCESS) {
        let dataObj = {},
          newTreeData = [];
        newTreeData = TileData(ret?.manageList || [], dataObj);
        cacheData.equipment[params?.value] = {
          treeData: newTreeData || [],
          treeDataObj: dataObj || {},
        };
        setState({
          treeData: newTreeData || [],
          treeDataObj: dataObj || {},
          assetLoading: false,
          assetErrorMsg: '',
        });
      } else {
        setState({
          assetLoading: false,
          assetErrorMsg: ret?.message || '获取数据失败',
        });
      }
    }
  };

  const onTreeFilterOk = async (list = []) => {
    TreeFilterRef?.current?.setLoading(true);
    let deptNum = [],
      model = [];
    list?.forEach((l) => {
      if (!deptNum?.includes(state.treeDataObj[l]?.stationDeptNum))
        deptNum.push(state.treeDataObj[l]?.stationDeptNum);
      model.push(state.treeDataObj[l]?.model);
    });
    const ret = await getConfigInfo({
      deptNum,
      model,
    });
    if (ret?.statusCode === HttpCode.SUCCESS) {
      let dataObj = {},
        treeData = [];
      treeData = ret?.data?.map((d) => {
        const slide = {
          ...d,
          key: d?.id,
          title: d?.name,
        };
        dataObj[d?.id] = { ...slide };
        return slide;
      });
      setState({
        posTreeData: treeData || [],
        posTreeDataObj: dataObj || {},
        posErrorMsg: '',
      });
      TreeFilterRef?.current?.setLoading(false);
    } else {
      setState({
        posErrorMsg: ret?.message || '获取数据失败',
      });
      TreeFilterRef?.current?.setLoading(false);
    }
  };

  const onTreeOk = (list = []) => {
    setState({
      isTreeFilterOk: !state.isTreeFilterOk,
      stationDeptNum: list,
    });
  };

  useEffect(() => {
    if (state.isTreeFilterOk) onTreeFilterOk(state.stationDeptNum);
  }, [state.isTreeFilterOk]);

  useEffect(() => {
    onFetch();
  }, []);

  const onClick = (target) => {
    const devicesClone = deepClone(state.devices);
    devicesClone.forEach((item) => {
      if (item.value === target.value) {
        item.collspan = !item.collspan;
      } else {
        item.collspan = false;
      }
    });
    // console.log(cacheData)
    onTreeFetch(target);
    setState({
      activeTreeItem: target,
      devices: devicesClone,
      isTreeFilterOk: false,
    });
  };

  const renderTree = () => {
    if (state.loading) return <Spin className={styles.loading} />;
    return state.devices.map((item) => {
      return (
        <div className={styles.treeItem} key={item.value}>
          <div className={styles.title} onClick={() => onClick(item)}>
            <div className={styles.icon}>
              {item.collspan ? <CaretDownOutlined /> : <CaretRightOutlined />}
            </div>
            <span className={styles.text}>{item.description || ''}</span>
          </div>
          {item.collspan && (
            <div className={styles.collspan}>
              <div className={styles.itemTreeContainer}>
                {state.assetLoading ? (
                  <Spin className={styles.loading} />
                ) : (
                  <TreeFilter
                    {...props}
                    deviceName={item.description || ''}
                    treeItemKey={item.value}
                    isTreeFilterOk={state.isTreeFilterOk}
                    className={cls({
                      [styles.left]: true,
                      [styles.isTreeFilterOk]: state.isTreeFilterOk,
                    })}
                    treeData={state.treeData}
                    treeDataObj={state.treeDataObj}
                    errorMessage={state.assetErrorMsg}
                    showOkBtn
                    onTreeFilterOk={onTreeOk}
                  />
                )}
                {state.isTreeFilterOk ? (
                  <TreeFilter
                    ref={TreeFilterRef}
                    {...props}
                    deviceName={item.description}
                    treeItemKey={item.value}
                    isTreeFilterOk={state.isTreeFilterOk}
                    className={cls({
                      [styles.right]: true,
                      [styles.hide]: !state.isTreeFilterOk,
                      [styles.isTreeFilterOk]: state.isTreeFilterOk,
                    })}
                    treeData={state.posTreeData}
                    treeDataObj={state.posTreeDataObj}
                    errorMessage={state.posErrorMsg}
                  />
                ) : null}
              </div>
            </div>
          )}
        </div>
      );
    });
  };

  return <div className={styles.treeContainer}>{renderTree()}</div>;
});
