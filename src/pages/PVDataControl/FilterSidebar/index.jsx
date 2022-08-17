import React, { useMemo } from 'react';
import { Button, message } from 'antd';
import { useTRState } from '#/utils/trHooks';
import { debounce, cloneDeep } from 'lodash';
import { menuCodeConfigModal } from '@/pages/PVDataControl/helper';
import TreePicker from '@/pages/PVStatisticsQuery/FilterSlider/TreePicker';
import styles from './index.less';

export default function FilterSlider(props) {
  const {
    configData = {},
    reinforce = {},
    filterObj,
    onChangeFilter,
    initFilterData,
    isFooter = false,
    isChoice,
    menuCode = '',
  } = props;
  const TreePickerRef = React.useRef(null);
  const [state, setState] = useTRState({
    selectPriceDate: '',
    filterObj: { ...filterObj },
    selectId: configData?.classifyList?.[0]?.deviceId ?? '',
  });

  const setFilterObj = async (filterObj, isFetch = false) => {
    const newFilterObj = {
      ...state.filterObj,
      ...filterObj,
      isFetch,
    };
    if (!isChoice) return;
    setState({
      filterObj: newFilterObj,
    });
    if (isFetch) onChangeFilter(newFilterObj);
  };

  const onOk = useMemo(
    () =>
      debounce(() => {
        if (!Object.values(state.filterObj?.deviceFilter || {})[0]?.selectedKeys?.length)
          return message.warning('选择要控制的设备');
        if (
          Object.values(state.filterObj?.deviceFilter || {})[0]?.selectedKeysDeptNumList?.length > 1
        )
          return message.warning('不允许同时对多个场站设备进行操作');

        onChangeFilter(state.filterObj);
      }),
    [state.filterObj],
  );

  const onReset = () => {
    TreePickerRef?.current?.setSearchText?.();
    TreePickerRef?.current?.onChange?.(configData?.classifyList?.[0]?.deviceId ?? '');
    setState({ filterObj: cloneDeep(initFilterData) });
  };

  const renderContent = () => {
    return (
      <div className={styles.slider_content}>
        <div className={styles.slider_content_header}>
          <div className={styles.sch_title}>{reinforce?.title ?? ''}</div>
        </div>
        {reinforce?.array?.map((m) => {
          if (m.type === 'tree') {
            return (
              <TreePicker
                {...props}
                {...m}
                filterObj={state.filterObj}
                setFilterObj={setFilterObj}
                key={m.sourceTag}
                ref={TreePickerRef}
              />
            );
          }
          return null;
        })}
      </div>
    );
  };

  const renderFooter = () => {
    return (
      <div className={styles.slider_footer}>
        <div className={styles.slider_footer_select}>
          已选{Object.values(state.filterObj?.deviceFilter || {})[0]?.selectedKeys?.length || 0}/共
          {props.deviceNumber}
        </div>
        <div className={styles.slider_footer_btn}>
          <Button onClick={onReset}>重置</Button>
          <Button type={'primary'} onClick={onOk}>
            确定
          </Button>
        </div>
      </div>
    );
  };
  return (
    <div
      className={styles.slider}
      style={{ width: menuCodeConfigModal[menuCode]?.leftWidth || '487px' }}
    >
      {renderContent()}
      {!isFooter ? renderFooter() : null}
    </div>
  );
}
