import React, { useEffect, useState } from 'react';
import { Select } from 'antd';
import { config } from '@/layouts/SugarLayout';
import styles from './index.less';
const { Option } = Select;
interface antdSelectType {
  dataSource: { label: string; value: string }[];
  style: any;
  openDrop: boolean;
}

const AntdSelect: React.FC<antdSelectType> = ({ dataSource = [] }) => {
  useEffect(() => {}, [dataSource]);

  const handleChange = (value: string): void => {
    //const selectCmpPen = config.pensData.main?.filter((item) => item.name === 'antdSelect');

    config.onChangeTopologyData(value);
  };
  return (
    <div className={styles.selectContainer}>
      <Select
        onChange={handleChange}
        className={styles.select}
        defaultValue={dataSource[0].label}
        dropdownClassName={styles.dropddown}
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
