import React, { useEffect } from 'react';
import { Select } from 'antd';
import { config } from '@/layouts/SugarLayout';
import styles from './index.less';
const { Option } = Select;
interface antdSelectType {
  dataSource: { label: string; value: string }[];
  style: any;
}

const AntdSelect: React.FC<antdSelectType> = ({ dataSource = [], style }) => {
  console.log('slllllllll', config);
  const handleChange = (value: string): void => {
    console.log('kkkkkkkkkkk', value);

    // config.onChangeTopologyData(value);
  };
  useEffect(() => {}, [dataSource]);

  return (
    <div className={styles.selectContainer}>
      <Select onChange={handleChange} defaultValue={dataSource[0].label} className={styles.select}>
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
