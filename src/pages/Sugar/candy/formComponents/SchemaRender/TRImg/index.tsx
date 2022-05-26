import React from 'react';
import BaseComponent from '../BaseComponent';
import styles from './index.less';
import type { Iprops } from '../../helper';

export const ImgComp = (props) => {
  const { form, id = '', value } = props;
  const valueStr = form?.getFieldValue(id) ?? '';
  return <img src={valueStr || value} className={styles.img} />;
};

// form 表单包裹组件
const TRImg = (props: Iprops) => {
  return (
    <BaseComponent {...props}>
      <ImgComp {...props} />
    </BaseComponent>
  );
};

export default TRImg;
