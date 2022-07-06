import React, { useEffect } from 'react';
import { getDevices } from '@/services/pVStatisticsQuery';
import { useTRState } from '#/utils/trHooks';
import { HttpCode } from '#/utils/contacts';
import { useSize } from 'ahooks';
import { useRef } from 'react';
import TreeFilter from './TreeFilter';
import cls from 'classnames';
import { CaretDownOutlined, CaretRightOutlined } from '#/utils/antdIcons';
import { deepClone } from '@topology/core';
import { Spin } from 'antd';
import styles from './index.less';

export default function (props) {
  const { menuCode } = props;
  const [state, setState] = useTRState({
    loading: false,
    loaded: false,
    devices: [],
    errorMessage: '',
    expandedKeys: [],
    isTreeFilterOk: true,
  });
  const treeContainer = useRef(null);
  const size = useSize(treeContainer.current);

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

  const onExpand = (expandedKeys) => {
    setState({
      expandedKeys: [expandedKeys[expandedKeys.length - 1]],
    });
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
    });
  };

  const renderTree = () => {
    if (state.loading) return <Spin className={styles.loading} />;
    return state.devices.map((item) => {
      return (
        <div className={styles.treeItem} key={item.code}>
          <div className={styles.title} onClick={() => onClick(item)}>
            {item.collspan ? <CaretDownOutlined /> : <CaretRightOutlined />}
            <span className={styles.text}>{item.title}</span>
          </div>
          {item.collspan && (
            <div className={styles.collspan}>
              <div className={styles.itemTreeContainer}>
                <TreeFilter
                  {...props}
                  tabs={[
                    { label: '馈线', value: 'curve' },
                    { label: '型号', value: 'list1' },
                    { label: '标杆', value: 'list2' },
                  ]}
                  className={styles.left}
                  treeData={state.treeData}
                  showOkBtn
                  onTreeFilterOk={onTreeFilterOk}
                />
                <TreeFilter
                  {...props}
                  className={cls({
                    [styles.right]: true,
                    [styles.hide]: state.isTreeFilterOk,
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

  return (
    <div className={styles.treeContainer} ref={treeContainer}>
      {renderTree()}
    </div>
  );
}
