import React from 'react';
import { Col, Form, Input, Row } from 'antd';
import styles from './index.less';

export type FormContextProps = 'edit' | 'preview';

export interface FormComponentsProps {
  formContext: FormContextProps;
  column: any[];
}

export default function FormComponents(props: React.PropsWithChildren<FormComponentsProps>) {
  const [form] = Form.useForm();
  return (
    <React.Fragment>
      <Form name={'base'} form={form} layout={'vertical'}>
        <Row>
          {props.column.map((n) => {
            const obj: Record<string, any> = {};
            if (props.formContext === 'preview') {
              obj.required = false;
            }
            return (
              <Col
                key={n.id}
                className={styles.form_cell}
                span={['table'].includes(n.type) ? 24 : 12}
                style={{ paddingRight: '20px' }}
              >
                <Form.Item label={n.label} name={n.id} {...obj}>
                  <Input />
                </Form.Item>
              </Col>
            );
          })}
        </Row>
      </Form>
    </React.Fragment>
  );
}
