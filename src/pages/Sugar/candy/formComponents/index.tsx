import React from 'react';
import { Col, Form, Input, Row } from 'antd';
import styles from './index.less';

export type FormContextProps = 'edit' | 'preview';

export interface FormComponentsProps {
  formContext: FormContextProps;
  formData: object;
  column: any[];
}

const FormComponents = React.forwardRef(
  (props: React.PropsWithChildren<FormComponentsProps>, ref) => {
    const [form] = Form.useForm();
    React.useEffect(() => {
      form.setFieldsValue(props.formData);
    }, []);
    React.useImperativeHandle(
      ref,
      () => {
        return {
          validate: async () => {
            return form.validateFields();
          },
          getFormData: () => {
            return form.getFieldsValue();
          },
        };
      },
      [],
    );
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
                  style={{ paddingRight: '10px', paddingLeft: '10px' }}
                >
                  <Form.Item label={n.label} rules={n.rules || []} name={n.id} {...obj}>
                    <Input />
                  </Form.Item>
                </Col>
              );
            })}
          </Row>
        </Form>
      </React.Fragment>
    );
  },
);
export default FormComponents;
