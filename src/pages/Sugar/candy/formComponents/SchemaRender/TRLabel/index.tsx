import React from 'react';
import BaseComponent from '../BaseComponent';

const TRLabel = (props) => {
  const { form, id = '' } = props;
  return (
    <BaseComponent {...props}>
      <div>{form?.getFieldValue(id) ?? '-'}</div>
    </BaseComponent>
  );
};

export default TRLabel;
