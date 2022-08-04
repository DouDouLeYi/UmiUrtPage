import { useEffect, useState } from 'react';
import { Form, Col } from 'antd';
import type { Iprops } from '../helper';
import styles from '../index.less';
import emitter from '#/utils/events';
import _ from 'lodash';
import { fileTempData } from '@/pages/Sugar/helper';
import { config, OPERATION_TYPE } from '@/pages/Sugar/helper';

const BaseComponent = (props: Iprops) => {
  const [isHidden, setIsHidden] = useState<boolean>(false);
  const [checkNick, setCheckNick] = useState<boolean>(false);
  const { label, id, otherAttribute = {}, span, type = '', formContext } = props;
  useEffect(() => {
    const checkNick = _.cloneDeep(otherAttribute?.rules ?? []);
    if (!_.isEmpty(checkNick)) {
      setCheckNick(checkNick?.find((n) => Object.keys(n).includes('required'))?.required ?? false);
    }
    emitter.addListener('isHidden', hiddenCallback);
    emitter.addListener('isRequired', linkageCallback);
    return () => {
      emitter.removeListener('isHidden', hiddenCallback);
      emitter.removeListener('isRequired', linkageCallback);
    };
  }, []);
  const hiddenCallback = (emitId: string) => {
    if (otherAttribute?.emitId === emitId && otherAttribute.hiddeName) {
      const hiddeName = props.form.getFieldValue(otherAttribute.hiddeName);
      setIsHidden(!!(hiddeName === otherAttribute.hiddenValue));
    }
  };
  const linkageCallback = (emitId, value) => {
    if (otherAttribute?.emitId === emitId && otherAttribute?.linkageChecked) {
      if (!value && otherAttribute?.linkageValidateFields) {
        props?.form?.validateFields(otherAttribute?.linkageValidateFields ?? []);
      }
      setCheckNick(value ?? false);
    }
  };
  if (otherAttribute?.hidden) return <Form.Item key={id} name={id} hidden noStyle />;
  if (isHidden) return <Form.Item key={id} name={id} hidden noStyle />;
  let rules = [];
  if (formContext === 'edit') {
    // @ts-ignore
    rules = _.map(_.cloneDeep(otherAttribute?.rules ?? []), (m) => {
      if (Object.keys(m).includes('required')) {
        return {
          ...m,
          required: checkNick,
        };
      }
      return m;
    });
    if (otherAttribute?.otherRules?.isFileTempData) {
      const deviceNamePens = _.map(
        config?.getTopology()?.data()?.pens ?? [],
        // @ts-ignore
        (o) => o?.data?.deviceName ?? '',
      );
      const activeDeviceNamePens = _.map(
        config?.topology?.store?.active ?? [],
        // @ts-ignore
        (o) => o?.data?.deviceName ?? '',
      );
      rules = [
        // @ts-ignore
        ...rules,
        {
          // @ts-ignore
          validator: (__, value, callback) => {
            if (_.includes(OPERATION_TYPE.UNIT, config.operationType)) {
              if (_.includes(_.difference(deviceNamePens, activeDeviceNamePens), value)) {
                callback(`该设备名称已存在`);
              }
              callback();
            }
            if (_.includes(OPERATION_TYPE.PRIMITIVES, config.operationType)) {
              if (
                _.includes(
                  _.difference(
                    _.concat(
                      _.map(
                        fileTempData?.devicesInFolder?.[fileTempData?.parentId ?? ''] ?? [],
                        (m) => m.id !== (fileTempData?.memberObj?.id ?? '') && m.deviceName,
                      ),
                      deviceNamePens,
                    ),
                    activeDeviceNamePens,
                  ),
                  value,
                )
              ) {
                callback(`该设备名称已存在`);
              }
              callback();
            }
            callback();
          },
        },
      ];
      props?.form?.validateFields(['deviceName']);
    }
  }

  return (
    <Col
      key={id}
      className={styles.form_cell}
      span={
        otherAttribute.reviseSpan
          ? span ?? 24
          : formContext === 'preview' || ['table', 'tabs'].includes(type)
          ? 24
          : span ?? 12
      }
      style={{
        paddingRight: '10px',
        paddingLeft: '10px',
      }}
    >
      {['table', 'tabs'].includes(type) ? (
        props?.children
      ) : (
        <Form.Item
          label={label ? `${label} ${otherAttribute?.noColon ? '' : ':'}` : ''}
          name={id}
          {..._.omit(_.cloneDeep(otherAttribute), ['rules'])}
          rules={rules}
        >
          {props?.children}
        </Form.Item>
      )}
    </Col>
  );
};

export default BaseComponent;
