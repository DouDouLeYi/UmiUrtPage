import React, { forwardRef, useImperativeHandle } from 'react';
import { Col, Form, Row, Input } from 'antd';
import styles from './index.less';
import { Assembly_FILIATION } from './helper';

export type FormContextProps = 'edit' | 'preview';

export interface FormComponentsProps {
  formContext: FormContextProps;
  column: any[];
  onChangeFormData: () => void;
  formData: any;
}

interface nParams {
  type: string;
  label: string | React.ReactNode;
  id: string;
}

const FormComponents = (props: React.PropsWithChildren<FormComponentsProps>, ref) => {
  const { onChangeFormData } = props;
  const [form] = Form.useForm();

  const getFormData = async () => {
    const values = await form.validateFields();
    return values;
  };

  useImperativeHandle(ref, () => {
    return {
      getFormData,
    };
  });

  // 根据类型渲染组件
  const _onRenderSchema = (n: nParams) => {
    const ItemComponent = Assembly_FILIATION[n.type];
    // 传入属性参数等
    return <ItemComponent {...n} onChangeFormData={onChangeFormData} />;
  };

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
                  {_onRenderSchema(n)}
                </Form.Item>
              </Col>
            );
          })}
        </Row>
      </Form>
    </React.Fragment>
  );
};
export default forwardRef(FormComponents);
