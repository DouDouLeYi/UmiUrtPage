import React from 'react';
import BaseComponent from '../BaseComponent';
import styles from './index.less';
import type { Iprops } from '../../helper';

export const LabelComp = (props) => {
  const { form, id = '' } = props;
  let valueStr = form?.getFieldValue(id) ?? '';
  if (props.formContext === 'preview') {
    if (props.type === 'switch' || props.typeFake === 'switch') {
      const checkState = form?.getFieldValue(id) ?? false;
      valueStr = checkState ? '是' : '否';
    }
  }
  return <div className={styles.text}>{valueStr ? valueStr : props.value ?? '-'}</div>;
};

// form 表单包裹组件
const TRLabel = (props: Iprops) => {
  return (
    <BaseComponent {...props}>
      <LabelComp {...props} />
    </BaseComponent>
  );
};

export default TRLabel;
