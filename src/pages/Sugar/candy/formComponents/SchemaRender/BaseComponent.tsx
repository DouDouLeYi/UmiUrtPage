import { useEffect, useState } from 'react';
import { Form, Col } from 'antd';
import type { Iprops } from '../helper';
import styles from '../index.less';
import emitter from '#/utils/events.js';
import _ from 'lodash';

const BaseComponent = (props: Iprops) => {
  const [isHidden, setIsHidden] = useState<boolean>(false);
  const [checkNick, setCheckNick] = useState<boolean>(false);
  const { label, id, otherAttribute = {}, span, type = '', formContext } = props;
  useEffect(() => {
    setCheckNick(
      _.cloneDeep(otherAttribute?.rules ?? []).find((n) => Object.keys(n).includes('required'))
        ?.required ?? false,
    );
    emitter.addListener('isHidden', hiddenCallback);
    emitter.addListener('isRequired', linkageCallback);
    return () => {
      emitter.removeListener('isHidden', hiddenCallback);
      emitter.removeListener('isRequired', linkageCallback);
    };
  }, []);
  const hiddenCallback = (emitId: string) => {
    if (props?.otherAttribute?.emitId === emitId && props.otherAttribute.hiddeName) {
      const hiddeName = props.form.getFieldValue(props.otherAttribute.hiddeName);
      setIsHidden(!!(hiddeName == props.otherAttribute.hiddenValue));
    }
  };
  if (otherAttribute?.hidden) return <Form.Item key={id} name={id} hidden noStyle />;
  if (isHidden) return <Form.Item key={id} name={id} hidden noStyle />;
  const linkageCallback = (emitId, value) => {
    if (otherAttribute?.emitId === emitId && otherAttribute?.linkageChecked) {
      setCheckNick(value ?? false);
    }
  };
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
  }
  return (
    <Col
      key={id}
      className={styles.form_cell}
      span={
        otherAttribute.reviseSpan
          ? span ?? 24
          : formContext === 'preview' || ['table'].includes(type)
          ? 24
          : span ?? 12
      }
      style={{
        paddingRight: '10px',
        paddingLeft: '10px',
      }}
    >
      {['table'].includes(type) ? (
        props?.children
      ) : (
        <Form.Item
          label={label ? label + ' :' : ''}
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
