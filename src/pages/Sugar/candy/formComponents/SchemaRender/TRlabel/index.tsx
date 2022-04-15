import React from 'react';

const TRLabel = (props) => {
  const { form, id = '' } = props;
  return <div>{form?.getFieldValue(id) ?? '-'}</div>;
};

export default TRLabel;
