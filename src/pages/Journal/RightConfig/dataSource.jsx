import { Checkbox, Input, Radio, Table } from 'antd';
import React, { useEffect, useState } from 'react';
import { handleColumns } from './helper';
import styles from './index.less';
export default function DataSource(props) {
  const { method, url, changeConfig, params, otherParams, updateTime } = props;
  const [updateCheckbox, setUpdateCheckbox] = useState(updateTime || updateTime === 0);
  useEffect(() => {
    setUpdateCheckbox(updateTime || updateTime === 0);
  }, [updateTime]);
  const confirmDelete = (index, key) => {
    const result = props[key].filter((n, ind) => ind !== index);
    changeConfig(result, key);
  };
  const addPrams = (key) => {
    const result = props[key] || [];
    changeConfig([...result, {}], key);
  };
  const changeValue = (e, key) => {
    changeConfig(e.target.value, key);
  };
  const changeTableInput = (value, sourceKey, key, curIndex) => {
    let sourceArr = props[sourceKey].slice();
    sourceArr[curIndex][key] = value;
    // console.log(sourceArr,sourceKey)
    changeConfig(sourceArr, sourceKey);
  };
  const paramsColumns = handleColumns({ changeTableInput, addPrams, confirmDelete, key: 'params' });
  const otherColumns = handleColumns({
    changeTableInput,
    addPrams,
    confirmDelete,
    key: 'otherParams',
  });
  const checkboxChange = (e) => {
    setUpdateCheckbox(e.target.checked);
    if (!e.target.checked) {
      changeConfig('', 'updateTime');
    }
  };

  return (
    <div>
      <div className={styles.rightConfig_line}>
        <span>请求地址:</span>
        <Input value={url} onChange={(e) => changeValue(e, 'url')} />
      </div>
      <div className={styles.rightConfig_line}>
        <span>请求方法:</span>
        <Radio.Group buttonStyle="solid" value={method} onChange={(e) => changeValue(e, 'method')}>
          <Radio.Button value="get">GET</Radio.Button>
          <Radio.Button value="post">POST</Radio.Button>
        </Radio.Group>
      </div>
      <div className={styles.rightConfig_line}>
        <Checkbox checked={updateCheckbox} onChange={checkboxChange}>
          自动更新
          <Input
            disabled={!updateCheckbox}
            onChange={(e) => changeValue(e, 'updateTime')}
            style={{ width: 60, margin: '0 10px' }}
            value={updateTime}
          />
          秒
        </Checkbox>
      </div>
      <div className={styles.rightConfig_line}>请求参数:</div>
      <Table
        style={{ marginTop: 10 }}
        dataSource={params || []}
        pagination={false}
        columns={paramsColumns}
      />
      <div className={styles.rightConfig_line}>其他参数:</div>
      <Table
        style={{ marginTop: 10 }}
        dataSource={otherParams || []}
        pagination={false}
        columns={otherColumns}
      />
    </div>
  );
}
