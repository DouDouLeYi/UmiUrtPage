import React, { useState, useEffect } from 'react';
import TRNotification from '#/utils/notification.js';
import { Input, Modal, Table, Popconfirm, Select, Spin, Empty } from 'antd';
import { describe } from '../helper';
import { listTagType, getDeviceInfoByStationDeptNums } from '@/services/sugar.js';
import { HttpCode } from '#/utils/contacts.js';
import type { IState } from '../index';

const Option = Select.Option;
interface IDataSource {
  likely?: string;
  lvalue?: string;
}

interface ITableModalClassProps {
  dataSource: IDataSource[];
}
interface ITableModal extends ITableModalClassProps {
  onPress: Function;
  state: IState | undefined | null;
}

interface IListTag {
  model: string;
  tag: string;
  tagDesc: string | null;
}

interface IDeptNums {
  agreement: string;
  alterInfo: null;
  assetname: string;
  assetnum: string;
  data: string | null;
  deptNum: string;
  id: number;
  latitude: null;
  location: string;
  longitude: string;
  model: string;
  parentNum: string | null;
  stationDeptNum: string;
  thirdClass: string;
  type: string;
  windModel: string;
}
function TableModal(props: ITableModal) {
  const [visible, setVisible] = useState(true);
  const [dataSource, setDataSource] = useState<IDataSource[]>([]);
  const [listTag, setListTag] = useState<IListTag[]>([]);
  const [deptNums, setDeptNums] = useState<IDeptNums[]>([]);
  const [fetching, setFetching] = useState(false);
  let count = 1;
  useEffect(() => {
    setDataSource(props.dataSource);
  }, [props.dataSource]);
  const handleOk = () => {
    setVisible(false);
    props.onPress(dataSource);
  };
  const handleCancel = () => {
    setVisible(false);
    props.onPress(null);
  };
  const handleInput = (value: string, index: number, key: 'lvalue' | 'likely') => {
    const arr: IDataSource[] = dataSource.slice();
    arr[index][key] = value;
    setDataSource(arr);
  };
  const add = () => {
    setDataSource([...dataSource, {}]);
  };
  const onDelete = (index) => {
    const result = dataSource.filter((n, ind) => ind !== index);
    setDataSource([...result]);
  };
  useEffect(() => {
    feachData();
  }, []);
  const feachData = async () => {
    // const params1 = {};
    const params2 = {
      deptNums: [props?.state?.deptNum || ''],
    };
    setFetching(true);
    const [res1, res2] = await Promise.all([
      listTagType(),
      getDeviceInfoByStationDeptNums(params2),
    ]);
    setFetching(false);
    if (res1?.statusCode === HttpCode.SUCCESS) {
      setListTag(res1.data || []);
    }
    if (res2?.statusCode === HttpCode.SUCCESS) {
      const arr: IDeptNums[] | any = Object.values(res2.data).reduce(
        (acc: any, val: any) => [...acc, ...val],
        [],
      );
      setDeptNums(arr);
    }
  };
  return (
    <Modal title={''} visible={visible} onOk={handleOk} onCancel={handleCancel} width={670}>
      <Table
        rowKey={() => {
          count++;
          return count;
        }}
        dataSource={dataSource}
        size={'small'}
        pagination={false}
        scroll={{ y: 300 }}
        columns={[
          {
            title: '属性名',
            dataIndex: 'likely',
            render: (val, record, ind) => {
              if (describe[record.likely || '']) {
                return <div>{describe[record.likely || ''] || val}</div>;
              }
              return (
                <Input
                  key={'likelyInput' + ind}
                  onChange={(e) => handleInput(e.target.value, ind, 'likely')}
                  defaultValue={val}
                  size={'small'}
                />
              );
            },
          },
          {
            title: '属性值',
            dataIndex: 'lvalue',
            render: (val, record, ind) => {
              switch (record.likely) {
                case 'tagName':
                  return (
                    <Select
                      size={'small'}
                      value={record.lvalue}
                      style={{ width: '100%' }}
                      showSearch
                      optionFilterProp="label"
                      filterOption={(input: string, option: any) =>
                        option.label.toLowerCase().indexOf(input.toLowerCase()) >= 0
                      }
                      onChange={(e) => handleInput(e, ind, 'lvalue')}
                      loading={fetching}
                      notFoundContent={
                        fetching ? <Spin size="small" /> : <Empty description="暂无数据" />
                      }
                    >
                      {listTag.map((tag, index) => (
                        <Option key={`tag-${tag.tag}-${index}`} value={tag.tag} label={tag.tag}>
                          {tag.tag}
                        </Option>
                      ))}
                    </Select>
                  );
                case 'deviceId':
                  return (
                    <Select
                      size={'small'}
                      value={record.lvalue}
                      style={{ width: '100%' }}
                      showSearch
                      optionFilterProp="label"
                      filterOption={(input: string, option: any) =>
                        option.label.toLowerCase().indexOf(input.toLowerCase()) >= 0
                      }
                      onChange={(e) => handleInput(e, ind, 'lvalue')}
                      loading={fetching}
                      notFoundContent={
                        fetching ? <Spin size="small" /> : <Empty description="暂无数据" />
                      }
                    >
                      {deptNums.map((dept, index) => (
                        <Option
                          key={`dept-${dept.id}-${index}`}
                          value={dept.assetnum}
                          label={dept.assetname}
                        >
                          {dept.assetname}
                        </Option>
                      ))}
                    </Select>
                  );
                default:
                  return (
                    <Input
                      key={'lvalueInput' + ind}
                      onChange={(e) => handleInput(e.target.value, ind, 'lvalue')}
                      defaultValue={val}
                      size={'small'}
                    />
                  );
              }
            },
          },
          {
            title: () => {
              return (
                <div style={{ color: '#1890ff', cursor: 'pointer' }} onClick={add}>
                  添加
                </div>
              );
            },
            width: 70,
            dataIndex: 'operation',
            key: 'operation',
            render: (text, record, index) => {
              if (describe[record.likely || '']) {
                return null;
              }
              return (
                <Popconfirm
                  title="确定删除吗?"
                  onConfirm={() => onDelete(index)}
                  okText="确定"
                  cancelText="取消"
                >
                  <div style={{ cursor: 'pointer' }}>删除</div>
                </Popconfirm>
              );
            },
          },
        ]}
      />
    </Modal>
  );
}

class TableModalClass {
  show = (params: ITableModalClassProps, key: string, state: IState | undefined | null) => {
    return new Promise((resolve) => {
      if (!key) {
        return;
      }
      TRNotification.add({
        key: key,
        content: (
          <TableModal
            {...params}
            state={state}
            onPress={(data: []) => {
              // this.dismiss(key);
              resolve(data);
            }}
          />
        ),
        duration: null,
      });
    });
  };

  dismiss = (key: string) => {
    TRNotification.remove(key);
  };
}

const drawer = new TableModalClass();
export default drawer;
