import React, { useState, useEffect } from 'react';
import { Select } from 'antd';
import { getSelectOptionsApi } from '@/services/sugar';
import { HttpCode } from '#/utils/contacts';
const { Option } = Select;

interface TRSelectType {
  options?: optionsType[];
  isAskServece: boolean;
  request?: requestType;
  optionsField?: { cValue: string; cLabel: string };
}
interface optionsType {
  value: string;
  label: string;
}
interface requestType {
  url: string;
  method: 'POST' | 'GET';
  params: Object;
}
const TRSelect: React.FC<TRSelectType> = ({
  options = [],
  isAskServece = false,
  request = {},
  optionsField = { cValue: 'value', cLabel: 'label' },
}) => {
  const [selectData, setSelectData] = useState<optionsType[]>([]);
  useEffect(() => {
    getSelectData();
  }, []);
  const getSelectData = () => {
    if (isAskServece) {
      onFetchStation();
    } else {
      setSelectData(options);
    }
  };
  const onFetchStation = async () => {
    const data = await getSelectOptionsApi({ ...request });
    if (data?.statusCode === HttpCode.SUCCESS) {
      setSelectData(data?.list);
    } else {
      setSelectData([]);
    }
  };
  return (
    <Select>
      {selectData.map((item) => (
        <Option value={item[optionsField.cValue]} key={item[optionsField.cValue]}>
          {item[optionsField.cLabel]}
        </Option>
      ))}
    </Select>
  );
};

export default TRSelect;
