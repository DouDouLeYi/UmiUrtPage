import React, { useState } from 'react';
import { Col, Form, Row } from 'antd';
import _ from 'lodash';
import styles from './index.less';
import { Assembly_FILIATION } from './helper';
import emitter from '#/utils/events.js';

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
  span?: number;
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
            // ret onHandleData(form.getFieldsValue())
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
            span={props.span}
            {...n}
            {...props.staticParams}
            key={n.id}
            formContext={props.formContext}
            // @ts-ignore
            otherData={formRef.current ? formRef.current[n.id] : {}}
            onChangeOtherData={onChangeOtherData}
            form={form}
            formRef={formRef}
          />
        );
      }
      return '';
    };
    return (
      <React.Fragment>
        <Form name={'base'} form={form} layout={'vertical'}>
          <Row>
            {props?.column?.map((n) => {
              return _onRenderSchema(n);
            })}
          </Row>
        </Form>
      </React.Fragment>
    );
  },
);
export default FormComponents;

const onHandleData = (obj = {}) => {
  const result = {};
  Object.keys(obj).forEach((val) => {
    if (_.isArray(obj[val])) {
      const arr = [];
      (obj[val] ?? []).forEach((j) => {
        const res = onHandleData(j);
        if (!_.isEmpty(res)) {
          // @ts-ignore
          arr.push(res);
        }
      });
      if (arr.length > 0) {
        result[val] = arr;
      }
    } else if (_.isObject(obj[val])) {
      const res = onHandleData(obj[val]);
      if (!_.isEmpty(res)) {
        result[val] = res;
      }
    } else if (obj[val] || _.includes([0, false], obj[val])) {
      result[val] = obj[val];
    }
  });
  return result;
};
