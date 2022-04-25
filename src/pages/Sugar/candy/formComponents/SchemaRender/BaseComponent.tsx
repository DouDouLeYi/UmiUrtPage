import { Form, Col } from 'antd';
import type { Iprops } from '../helper';
import styles from '../index.less';

const BaseComponent = (props: Iprops) => {
  const { label, id, otherAttribute = {}, span, type = '', formContext } = props;
  return (
    <Col
      key={id}
      className={styles.form_cell}
      span={span ? span : formContext === 'preview' || ['table'].includes(type) ? 24 : 12}
      style={{ paddingRight: '10px', paddingLeft: '10px' }}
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
