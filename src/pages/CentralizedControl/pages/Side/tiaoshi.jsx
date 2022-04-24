import React, { useEffect } from 'react';
import { useSetState } from 'ahooks';
import styles from './tiaoshi.less';
import { tiaoShiList, tiaoShiEdit } from '@/services/centralizedControl';
import { HttpCode } from '#/utils/contacts';
import { Button, Form, Input, InputNumber, Switch } from 'antd';

// TODO
const Tiaoshi = (props = {}) => {
  const [state, setState] = useSetState({
    spinLoading: true,
    list: [],
    activeData: {},
    fromData: {},
    formLoading: false,
  });

  const onInit = async () => {
    const params = {
      deptNum: Object.keys(props?.selectDeptObj || {})[0],
      menuCode: props?.menuCode || '',
    };
    let res = await tiaoShiList(params);
    if (res?.statusCode === HttpCode.SUCCESS) {
      setState({
        spinLoading: false,
        list: res?.data || [],
        fromData: res?.data[0],
      });
    } else {
      setState({
        spinLoading: false,
      });
    }
  };

  const onEdit = (obj = {}) => {
    setState({
      formLoading: true,
    });
    setTimeout(() => {
      setState({
        activeData: { ...obj },
        formLoading: false,
      });
    }, 100);
  };

  const onFinish = async (obj = {}) => {
    await tiaoShiEdit(obj);
  };

  useEffect(() => {
    onInit();
  }, []);

  return (
    <div className={styles.tiaoshi}>
      <div className={styles.tiaoshi_list}>
        {state?.list?.map((l) => {
          return (
            <div
              key={l?.id}
              onClick={() => onEdit(l)}
              className={`${state.activeData?.id === l?.id ? styles.activeSlide : ''}`}
            >
              {l?.id || ''}-{l?.label || ''}-{l?.name || ''}
            </div>
          );
        })}
      </div>
      <div className={styles.tiaoshi_form}>
        {state.activeData?.id && !state.formLoading ? (
          <div className={styles.tiaoshi_form_v}>
            <Form
              name="basic"
              labelCol={{ span: 8 }}
              wrapperCol={{ span: 8 }}
              onFinish={onFinish}
              autoComplete="off"
            >
              {Object.keys(state.activeData || {})?.map((a) => {
                return (
                  <Form.Item label={a} name={a} key={a} initialValue={state.activeData[a] || ''}>
                    <Input placeholder={state.activeData[a] || ''} />
                  </Form.Item>
                );
              })}
              <Form.Item wrapperCol={{ offset: 10 }}>
                <Button type="primary" htmlType="submit">
                  提交
                </Button>
              </Form.Item>
            </Form>
          </div>
        ) : null}
      </div>
    </div>
  );
};
export default Tiaoshi;
