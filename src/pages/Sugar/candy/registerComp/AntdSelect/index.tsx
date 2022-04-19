import React, { useEffect, useState } from 'react';
import { Select } from 'antd';
import { config } from '@/layouts/SugarLayout';
import styles from './index.less';
const { Option } = Select;
interface antdSelectType {
  dataSource: { label: string; value: string }[];
  style: any;
  openDrop: boolean;
  operation: string;
}

const AntdSelect: React.FC<antdSelectType> = (props) => {
  const { dataSource = [], operation = 'partition' } = props;
  const [selectValue, setSelectValue] = useState(() => {
    if (operation === 'partition') {
      return config.currentId;
    }
    return dataSource[0]?.value ?? '';
  });
  const onSelect = (value: string) => {
    if (operation === 'partition') {
      config.onChangeTopologyData(value);
    } else {
      if (selectValue !== value) {
        setSelectValue(value);
      }
    }
  };
  const getSelectValue = () => {
    if (operation === 'partition') {
      return config.currentId;
    }
    return selectValue;
  };

  return (
    <div className={styles.selectContainer}>
      <Select
        onSelect={onSelect}
        className={styles.select}
        value={getSelectValue()}
        dropdownClassName={styles.drop_down}
        dropdownStyle={{ backgroundColor: '#383b3e', color: '#fff' }}
      >
        {dataSource.map((item) => (
          <Option value={item.value} key={item.value}>
            {item.label}
          </Option>
        ))}
      </Select>
    </div>
  );
};

export default AntdSelect;
