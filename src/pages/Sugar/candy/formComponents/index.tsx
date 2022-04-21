import React, { useState } from 'react';
import { Col, Form, Row } from 'antd';
import styles from './index.less';
import { Assembly_FILIATION } from './helper';

export type FormContextProps = 'edit' | 'preview';

/**
 * @description
 * @export
 * @param column : 渲染组件数组
 * @param formData: 所有modal表单域值及自定义组件值
 * @interface FormComponentsProps
 */
export interface FormComponentsProps {
  formContext: FormContextProps;
  formData: object;
  staticParams: object;
  column: any[];
}
/**
 * @description
 * @param type 组件类型
 * @param label 组件label
 * @param id 组件form id 独一无二
 * @interface nParams
 */
export interface nParams {
  type: string;
  label: string | React.ReactNode;
  id: string;
}

const FormComponents = React.forwardRef(
  (props: React.PropsWithChildren<FormComponentsProps>, ref) => {
    const [form] = Form.useForm();
    const formRef = React.useRef<object>();
    React.useEffect(() => {
      formRef.current = {};
    }, []);
    const [_, setCount] = useState(0);
    React.useEffect(() => {
      form.setFieldsValue(props.formData);
      setCount((v) => v + 1);
    }, [props.formData]);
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
          getOtherFormData: () => {
            return formRef.current ?? {};
          },
        };
      },
      [],
    );
    const onChangeOtherData = (k: Record<string, any>) => {
      formRef.current = { ...formRef.current, ...k };
    };
    // 根据类型渲染组件
    const _onRenderSchema = (n: nParams) => {
      const ItemComponent = Assembly_FILIATION[n.type];
      // 传入属性参数等
      if (ItemComponent) {
        return (
          <ItemComponent
            {...n}
            formContext={props.formContext}
            {...props.staticParams}
            // @ts-ignore
            otherData={formRef.current ? formRef.current[n.id] : {}}
            onChangeOtherData={onChangeOtherData}
            form={form}
          />
        );
      }
      return '';
    };
    return (
      <React.Fragment>
        <Form name={'base'} form={form} layout={'vertical'}>
          <Row>
            {props.column.map((n) => {
              return (
                <Col
                  key={n.id}
                  className={styles.form_cell}
                  span={
                    n.span
                      ? n.span
                      : props.formContext === 'preview' || ['table'].includes(n.type)
                      ? 24
                      : 12
                  }
                  style={{ paddingRight: '10px', paddingLeft: '10px' }}
                >
                  {_onRenderSchema(n)}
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
