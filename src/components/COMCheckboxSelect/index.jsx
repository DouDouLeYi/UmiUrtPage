import React, { forwardRef, useImperativeHandle } from 'react';
import _ from 'lodash';
import styles from './index.less';
import { Button, Checkbox } from 'antd';
import { useMount, useSetState } from 'ahooks';
const CheckboxGroup = Checkbox.Group;

const COMCheckSelect = forwardRef((_props = {}, ref) => {
  const [state, setState] = useSetState({
    ..._props,
  });

  useImperativeHandle(ref, () => {
    return {};
  });

  const _onInit = () => {
    let _list = [];
    _.map(_props?.list || [], (_l) => {
      if (_l?.deptId !== 0) {
        _list.push({ ..._l });
      }
    });
    setState({
      list: _list || [],
    });
  };

  useMount(() => {
    _onInit();
  });

  const butClick = (type = '') => {
    if (type === 'success') {
      _props?.setDeptSelectData({
        checkedList: state.checkedList,
        indeterminate: state.indeterminate,
        checkAll: state.checkAll,
      });
    }
    _props?.handelSwitchDeptSelect();
  };

  const onCheckAllChange = (e) => {
    setState({
      checkedList: e.target.checked ? state.plainOptions : [],
      indeterminate: false,
      checkAll: e.target.checked,
    });
  };

  const onChange = (checkedList) => {
    setState({
      checkedList,
      indeterminate: !!checkedList.length && checkedList.length < state.list?.length,
      checkAll: checkedList.length === state.list?.length,
    });
  };

  return (
    <div className={styles.selectcontainer}>
      <div className={styles.selectcontainer_list}>
        <Checkbox
          indeterminate={state.indeterminate}
          onChange={onCheckAllChange}
          checked={state.checkAll}
        >
          {state.allDept?.label || ''}
          <span className={styles.selectcontainer_list_num}>
            (已选择{state.checkedList?.length || 0}项)
          </span>
        </Checkbox>
        <div className={styles.selectcontainer_list_auto}>
          <CheckboxGroup options={state.list} value={state.checkedList} onChange={onChange} />
        </div>
      </div>
      <div
        className={`${styles.selectcontainer_btn} ${
          !state.checkedList?.length ? styles.selectcontainer_nobtn : ''
        }`}
      >
        <Button
          ghost
          className={styles.btn}
          onClick={() => butClick('cancel')}
          disabled={!state.checkedList?.length}
        >
          取消
        </Button>
        <Button
          type="primary"
          className={`${styles.btn} ${styles.successBtn}`}
          onClick={() => butClick('success')}
          disabled={!state.checkedList?.length}
        >
          确认
        </Button>
      </div>
      <div className={styles.mask} />
    </div>
  );
});

export default COMCheckSelect;
