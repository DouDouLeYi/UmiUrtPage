import { useEffect, useState } from 'react';
import { Form, Col } from 'antd';
import type { Iprops } from '../helper';
import styles from '../index.less';
import emitter from '#/utils/events.js';

const BaseComponent = (props: Iprops) => {
  const [isHidden, setIsHidden] = useState<boolean>(false);
  const { label, id, otherAttribute = {}, span, type = '', formContext } = props;
  useEffect(() => {
    emitter.addListener('isHidden', hiddenCallback);
    return () => {
      emitter.removeListener('isHidden', hiddenCallback);
    };
  }, []);
  const hiddenCallback = (value: any, emitId: string) => {
    if (props?.otherAttribute?.emitId === emitId && props.otherAttribute.HiddenValue) {
      if (value !== props.otherAttribute.HiddenValue) return setIsHidden(true);
      setIsHidden(false);
    }
  };
  if (otherAttribute?.hidden) return <Form.Item key={id} name={id} hidden noStyle />;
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
        display: isHidden ? 'none' : 'block',
      }}
    >
      {['table'].includes(type) ? (
        props?.children
      ) : (
        <Form.Item label={label ? label + ' :' : ''} name={id} {...otherAttribute}>
          {props?.children}
        </Form.Item>
      )}
    </Col>
  );
};

export default BaseComponent;
