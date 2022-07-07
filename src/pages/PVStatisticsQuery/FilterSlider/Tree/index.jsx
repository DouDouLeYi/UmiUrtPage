import React, { useEffect } from 'react';
import { getDevices } from '@/services/pVStatisticsQuery';
import { useTRState } from '#/utils/trHooks';
import { HttpCode } from '#/utils/contacts';
import TreeFilter from './TreeFilter';
import cls from 'classnames';
import { CaretDownOutlined, CaretRightOutlined } from '#/utils/antdIcons';
import { deepClone } from '@topology/core';
import { Spin } from 'antd';
import { memo } from 'react';
import styles from './index.less';

export default memo((props) => {
  const { menuCode } = props;
  const [state, setState] = useTRState({
    loading: false,
    loaded: false,
    devices: [],
    errorMessage: '',
    expandedKeys: [],
    isTreeFilterOk: false,
  });

  const onFetch = async (params = {}) => {
    setState({
      loading: true,
    });
    const ret = await getDevices({ menuCode, ...params });
    if (ret?.statusCode === HttpCode.SUCCESS) {
      setState({
        loading: false,
        devices: ret.dataList,
        errorMessage: '',
      });
    } else {
      setState({
        loading: false,
        errorMessage: ret?.message || '获取数据失败',
      });
    }
  };

  useEffect(() => {
    onFetch();
  }, []);

  const onClick = (target) => {
    const devicesClone = deepClone(state.devices);
    devicesClone.forEach((item) => {
      if (item.code === target.code) {
        item.collspan = !item.collspan;
      } else {
        item.collspan = false;
      }
    });
    setState({
      devices: devicesClone,
      isTreeFilterOk: false,
    });
  };

  const renderTree = () => {
    if (state.loading) return <Spin className={styles.loading} />;
    return state.devices.map((item) => {
      return (
        <div className={styles.treeItem} key={item.code}>
          <div className={styles.title} onClick={() => onClick(item)}>
            <div className={styles.icon}>
              {item.collspan ? <CaretDownOutlined /> : <CaretRightOutlined />}
            </div>
            <span className={styles.text}>{item.title}</span>
          </div>
          {item.collspan && (
            <div className={styles.collspan}>
              <div className={styles.itemTreeContainer}>
                <TreeFilter
                  {...props}
                  deviceName={item.title}
                  treeItemKey={item.code}
                  isTreeFilterOk={state.isTreeFilterOk}
                  // tabs={[
                  // 	{ label: '馈线', value: 'curve' },
                  // 	{ label: '型号', value: 'list1' },
                  // 	{ label: '标杆', value: 'list2' },
                  // ]}
                  className={cls({
                    [styles.left]: true,
                    [styles.isTreeFilterOk]: state.isTreeFilterOk,
                  })}
                  treeData={state.treeData}
                  showOkBtn
                  onTreeFilterOk={onTreeFilterOk}
                />
                <TreeFilter
                  {...props}
                  deviceName={item.title}
                  treeItemKey={item.code}
                  isTreeFilterOk={state.isTreeFilterOk}
                  className={cls({
                    [styles.right]: true,
                    [styles.hide]: !state.isTreeFilterOk,
                    [styles.isTreeFilterOk]: state.isTreeFilterOk,
                  })}
                  treeData={state.treeData}
                />
              </div>
            </div>
          )}
        </div>
      );
    });
  };

  const onTreeFilterOk = () => {
    setState({
      isTreeFilterOk: !state.isTreeFilterOk,
    });
  };

  return <div className={styles.treeContainer}>{renderTree()}</div>;
});
