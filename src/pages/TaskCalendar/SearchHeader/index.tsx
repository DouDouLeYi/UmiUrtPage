import { Form, message } from 'antd';
import React, { useEffect, useState } from 'react';
import {
  BUTTON_LIST,
  getHeaderSearchObj,
  getNewListByKey,
  SELECT_TYPE_LIST,
  uniqUser,
} from './helper';
import _ from 'lodash';
import styles from './index.less';
import MulSelect from './MulSelect';
import { useDebounceFn } from 'ahooks';

interface IAppProps {
  filterObj: object;
  onChangeFilter: (value: any) => void;
  initData: {
    regionList: any[];
    farmList: any[];
    userList: any[];
    taskTypeList: any[];
    taskStatusList: any[];
  };
}

let initObj = {};

const SearchHeader: React.FunctionComponent<IAppProps> = (props) => {
  const { filterObj, onChangeFilter, initData } = props;
  const [form] = Form.useForm();
  const [state, setState] = useState({});

  useEffect(() => {
    if (!_.isEmpty(initData)) {
      setState(initData);
      initObj = getHeaderSearchObj(initData);
      form.setFieldsValue({ ...initObj });
    }
  }, []);

  const distinctUser = (userList: any[]) => {
    const userIdList = userList?.map((item) => item.userId) || [];
    // 去重多个人员同一场站
    return _.unionWith(userIdList, _.isEqual);
  };

  const _handleSelectChange = (values: any[], selectKey: string, options: []) => {
    // 切换区域 或 场站 或 人员 变化时，清空其他下拉框的值  设置下拉内容 options
    if (selectKey === 'regionList') {
      if (values.length === initData.regionList.length) {
        // 全选 场站 人员默认全部选中
        setState({ ...initData });
        form.setFieldsValue({
          farmList: initData?.farmList?.map((item) => item.deptId) || [],
          userList: distinctUser(initData?.userList),
        });
      } else {
        // 区域下人员 场站  默认全部选中
        const newStationList = getNewListByKey(values, initData.farmList, 'regionId');
        let newPersonList: any[] = [];
        if (newStationList.length) {
          newPersonList = getNewListByKey(
            newStationList.map((item) => item.deptId),
            initData.userList,
            'farmId',
          );
        }
        setState({
          ...initData,
          farmList: newStationList,
          userList: newPersonList,
        });
        form.setFieldsValue({
          farmList: newStationList?.map((item) => item.deptId) || [],
          userList: distinctUser(newPersonList),
        });
      }
    } else if (selectKey === 'farmList') {
      form.setFieldsValue({ userList: [] });
      if (values.length === initData.farmList.length) {
        // 全选
        setState({ ...initData });
        form.setFieldsValue({
          userList: initData?.userList?.map((item) => item.userId) || [],
        });
      } else {
        const newPersonList: any[] = getNewListByKey(values, initData.userList, 'farmId');
        // 场站下人员
        setState({
          ...initData,
          farmList: options,
          userList: newPersonList,
        });
        form.setFieldsValue({
          userList: distinctUser(newPersonList),
        });
      }
    }
  };
  function _renderFormItem() {
    if (!_.isEmpty(state)) {
      const formItemList = SELECT_TYPE_LIST.map((a) => {
        const dataList =
          a.selectKey === 'userList' ? uniqUser(state[a.selectKey]) : state[a.selectKey];
        const options = dataList.map((item) => ({
          ...item,
          label: item[a.labelKey],
          value: item[a.valueKey],
        }));
        return (
          <Form.Item name={a.selectKey} initialValue={[]} key={a.selectKey}>
            <MulSelect
              options={options}
              style={{ height: '40px', minWidth: '108px' }}
              onChange={(values) => _handleSelectChange(values, a.selectKey, options)}
              size="large"
              data-select-key={a.selectKey}
              {...a}
            />
          </Form.Item>
        );
      });
      return formItemList;
    }
  }

  const _handleButtonClick = (buttonKey: string) => {
    if (buttonKey === 'reset') {
      _handleReset.run();
    } else {
      _handleSearch.run();
    }
  };

  const _handleReset = useDebounceFn(
    () => {
      form.setFieldsValue(initObj);
      setState({ ...initData });
      onChangeFilter && onChangeFilter({ ...initObj });
    },
    { wait: 500 },
  );

  const _handleSearch = useDebounceFn(
    () => {
      const values = form.getFieldsValue();
      if (values) {
        let checkIsEmpty = false;
        for (const type of SELECT_TYPE_LIST) {
          if (_.isEmpty(values[type.selectKey])) {
            checkIsEmpty = true;
            break;
          }
        }
        if (checkIsEmpty) {
          message.warning({
            content: '筛选条件不能为空',
            style: {
              marginTop: '38vh',
            },
          });
          return;
        }
      }
      onChangeFilter && onChangeFilter({ ...values });
    },
    { wait: 500 },
  );

  const _renderForm = () => {
    return (
      <Form name="basic" autoComplete="off" form={form}>
        {_renderFormItem()}
      </Form>
    );
  };
  return (
    <header className={styles.headerCalendarWrap}>
      <div className={styles.header_left}>{_renderForm()}</div>
      <div className={styles.header_right}>
        {BUTTON_LIST.map((item) => {
          return (
            <div
              key={item.key}
              className={styles.header_buttons}
              data-button-key={item.key}
              onClick={() => _handleButtonClick(item.key)}
            >
              {item.title}
            </div>
          );
        })}
      </div>
    </header>
  );
};

export default SearchHeader;
