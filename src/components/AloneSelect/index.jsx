import React, { forwardRef, useImperativeHandle } from 'react';
import _ from 'lodash';
import styles from './index.less';
import { Select } from 'antd';
import { useSetState } from 'ahooks';

const { Option } = Select;
const AloneSelect = forwardRef((props = {}, ref) => {
  const [state, setState] = useSetState({
    list: props?.data || [],
    selectCode: props?.data[0]?.code || '',
  });

  // 重置
  const onReset = () => {
    setState({
      selectCode: state?.list[0]?.code || '',
    });
    return state?.list[0] || {};
  };

  // 更新下拉框数据
  const upData = (list = []) => {
    setState({
      list,
      selectCode: list[0]?.code || '',
    });
  };

  useImperativeHandle(ref, () => {
    return {
      onReset,
      upData,
    };
  });

  // 触发下拉框
  const handleChange = (ele = {}) => {
    setState({
      selectCode: ele?.value || '',
    });
    props?.callBack && props?.callBack(ele);
  };

  return (
    <div className={styles.select}>
      <Select
        size={props?.size || 'default'}
        value={{ value: state?.selectCode }}
        onChange={handleChange}
        dropdownMatchSelectWidth={true}
        suffixIcon={props?.icon || <i className={`${styles.select_icon}`} />}
        dropdownClassName={styles.select_dropDown}
        showArrow={true}
        labelInValue
        disabled={props?.isClick}
        style={{ width: '100%', fontSize: '14px', color: '#FFFFFF', ...(props?.styles || {}) }}
      >
        {_.map(state?.list || [], (ele, ind) => {
          return (
            <Option
              className={`${styles.select_dropDown_option}`}
              key={`${ind}`}
              value={ele?.code}
            >{`${ele?.value || ''}`}</Option>
          );
        })}
      </Select>
    </div>
  );
});

export default AloneSelect;
