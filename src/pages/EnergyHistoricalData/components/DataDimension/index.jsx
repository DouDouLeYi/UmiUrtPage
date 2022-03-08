import React from 'react';
import { Radio } from 'antd';
import PropTypes from 'prop-types';
import styles from './index.less';

const RadioButton = Radio.Button; // outline | solid

function DataDimension(props) {
  const { onChange, data } = props;
  const handleChange = (e) => {
    onChange && onChange(e.target.value, data.type);
  };
  return (
    <Radio.Group
      defaultValue={data.default}
      buttonStyle={data.type === 'listType' ? 'solid' : ''}
      className={styles[data.style]}
    >
      {data.renderList?.length &&
        data.renderList.map((item, index) => (
          <div className={styles.antdRadioButton} key={index}>
            <RadioButton key={index} value={item.value} size="large" onChange={handleChange}>
              {item.name}
            </RadioButton>
          </div>
        ))}
    </Radio.Group>
  );
}

DataDimension.propTypes = {
  onChange: PropTypes.func,
  data: PropTypes.object,
};

export default DataDimension;
