import type { PropsWithChildren } from 'react';
import React, { useState, useEffect } from 'react';
import styles from './index.less';
import { Form, Input, InputNumber, DatePicker, Select, Space, Button, Spin, message } from 'antd';
// @ts-ignore
import { AntdBaseTable } from '@/base/TBaseTable.tsx';
// @ts-ignore
import { PlusCircleOutlined, MinusCircleOutlined } from '#/utils/antdIcons';
import type { FormListFieldData, FormListOperation } from 'antd/lib/form/FormList';
// @ts-ignore
import { HttpCode } from '#/utils/contacts';
import moment from 'moment';
import _ from 'lodash';
import { deleteDataMaintainById, getListDataApi, insertOrUpdateDataMaintain } from '../../service';
import tAlert from '#/components/Alert';
import type IStationObj from '../../type';
interface RecordType {
  column: {
    type: string;
    code: string;
    otherAttribute: Record<string, unknown>;
    name: string;
    optionsProps: Record<string, unknown>;
    options: any[];
  };
  rowIndex: number;
  tdProps?: Record<string, unknown>;
}

interface SettingProps {
  onClose: (value?: any) => void;
  handleBack: () => void;
}

export default function Setting(props: PropsWithChildren<SettingProps>) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [selectList, setSelectList] = useState([]);
  let timer: NodeJS.Timeout | null = null;
  const onSubmit = async () => {
    if (loading || timer) {
      return;
    }
    const data = await form.validateFields();
    if (data.errorFields) return;
    setLoading(true);
    timer = setTimeout(async () => {
      const res = await insertOrUpdateDataMaintain({
        ...data,
        dataList: data.list.map((m) => {
          const obj = {};
          if (!m.deptNum) {
            obj.deptNum = '';
          }
          return { ...m, ...obj };
        }),
      });
      if (res?.statusCode === HttpCode.SUCCESS) {
        props.onClose && props.onClose('back');
      } else {
        setLoading(false);
        message.error(res?.message || '请求失败');
      }
      timer && clearTimeout(timer);
      timer = null;
    }, 600);
  };

  const getList = async () => {
    setLoading(true);
    const res = await getListDataApi();
    if (res?.statusCode === HttpCode.SUCCESS) {
      const { safeOperationDay, dataList = [], selectList } = res;
      dataList.forEach((item: IStationObj) => {
        item.reversePowerTime = moment(item.reversePowerTime);
        item.contractCapacity = Number(item.contractCapacity);
        item.latitude = Number(item.latitude);
        item.longitude = Number(item.longitude);
      });
      setLoading(false);
      setSelectList(
        selectList.map((item) => ({ ...item, value: item?.deptNum, title: item?.deptName })),
      );
      form.setFieldsValue({ list: dataList, safeOperationDay });
    } else {
      setLoading(false);
      message.error(res?.message || '请求失败');
    }
  };

  useEffect(() => {
    getList();
  }, []);

  const columns = [
    {
      name: '项目名称',
      code: 'deptName',
      width: 100,
      align: 'center',
      otherAttribute: {
        rules: [
          {
            required: true,
            message: `请输入项目名称`,
          },
        ],
      },
      editing: true,
      inputType: 'input',
    },
    {
      name: '装机容量(MW)',
      code: 'contractCapacity',
      align: 'center',
      width: 40,
      editing: true,
      otherAttribute: {
        rules: [
          {
            required: true,
            message: `请输入装机容量(MW)`,
          },
          {
            message: `请输入正数`,
            type: 'number',
            min: 0,
          },
        ],
      },
      type: 'number',
    },
    {
      name: '设备台数',
      code: 'equipmentCount',
      width: 30,
      otherAttribute: {
        rules: [
          {
            required: true,
            message: `请输入设备台数`,
          },
          {
            message: `请输入正整数`,
            type: 'integer',
            min: 0,
          },
        ],
      },
      type: 'number',
    },
    {
      name: '项目类型',
      code: 'deptType',
      width: 30,
      otherAttribute: {
        rules: [
          {
            required: true,
            message: `请选择项目类型`,
          },
        ],
      },
      options: [
        { title: '风电', value: '风电' },
        { title: '光伏', value: '光伏' },
        { title: '储能', value: '储能' },
      ],
      type: 'select',
    },
    {
      name: '项目状态',
      code: 'state',
      width: 30,
      otherAttribute: {
        rules: [
          {
            required: true,
            message: `请选择项目状态`,
          },
        ],
      },
      options: [
        { title: '建设中', value: '0' },
        { title: '已并网', value: '1' },
      ],
      type: 'select',
    },
    {
      name: '倒送电时间',
      code: 'reversePowerTime',
      width: 60,
      otherAttribute: {
        rules: [
          {
            required: true,
            message: `请选择倒送电时间`,
          },
        ],
      },
      type: 'date',
    },
    {
      name: '经度',
      code: 'longitude',
      width: 40,
      type: 'input',
      otherAttribute: {
        rules: [
          {
            required: true,
            message: `请输入经度`,
          },
          {
            validator: async (rule, value, callback) => {
              if (!_.isNaN(Number(value)) && _.isNumber(Number(value))) {
                return await callback();
              }
              throw new Error('请输入正确的类型');
            },
          },
        ],
      },
    },
    {
      name: '纬度',
      code: 'latitude',
      width: 40,
      type: 'input',
      otherAttribute: {
        rules: [
          {
            required: true,
            message: `请输入纬度`,
          },
          {
            validator: async (rule, value, callback) => {
              if (!_.isNaN(Number(value)) && _.isNumber(Number(value))) {
                return await callback();
              }
              throw new Error('请输入正确的类型');
            },
          },
        ],
      },
    },
    {
      name: '跳转地址',
      code: 'deptNum',
      width: 40,
      type: 'select',
    },
    { lock: true, width: 40, code: 'operationDel', align: 'center' },
  ];
  const _renderComp = (column: RecordType['column']) => {
    const { type, otherAttribute = {}, name = '', options } = column;
    switch (type) {
      case 'select':
        const selectOption = options ? options : selectList;
        return (
          <Select size="small" placeholder={`请选择${name}`} allowClear={column.code === 'deptNum'}>
            {selectOption.map((n) => {
              return (
                <Select.Option size="small" key={n.value} value={n.value}>
                  {n.title}
                </Select.Option>
              );
            })}
          </Select>
        );
      case 'number':
        return <InputNumber size="small" placeholder={`${name}`} />;
      case 'date':
        return <DatePicker size="small" placeholder={`请选择${name}`} />;
      default:
        return <Input size={'small'} placeholder={`请输入${name}`} {...otherAttribute} />;
    }
  };

  const _handleDelete = async (rIds: number, opts: FormListOperation, rowIndex: number) => {
    const res = await tAlert.show('确认删除当前数据?');
    if (res.index === 1) {
      setLoading(true);
      const delRes = await deleteDataMaintainById({ id: rIds });
      if (delRes?.statusCode === HttpCode.SUCCESS) {
        setLoading(false);
        opts.remove(rowIndex);
      } else {
        setLoading(false);
        message.error(res?.message || '请求失败');
      }
    }
  };

  const onRenderComponent = (
    record: RecordType,
    allData: FormListFieldData[],
    opts: FormListOperation,
  ) => {
    const { column, rowIndex = 0 } = record;
    const field = allData[rowIndex];
    if (column.code === 'operationDel') {
      return (
        <MinusCircleOutlined
          className={styles.deleteBtn}
          onClick={() => {
            const rIds = form.getFieldValue(['list', rowIndex, 'id']);
            if (rIds) {
              // @ts-ignore
              _handleDelete(rIds, opts, rowIndex);
            } else {
              // @ts-ignore
              opts.remove(rowIndex);
            }
          }}
        />
      );
    }
    return (
      <div className={styles.table_input}>
        <Form.Item name={[field.name, column.code]} {...(column.otherAttribute || {})}>
          {_renderComp(column)}
        </Form.Item>
      </div>
    );
  };
  return (
    <Spin spinning={loading}>
      <div className={styles.container}>
        <Form form={form} component={false}>
          <div className={styles.btn_box}>
            <div className={styles.row}>
              <Form.Item
                label={'安全运行天数'}
                name={'safeOperationDay'}
                rules={[
                  {
                    required: true,
                    message: `请输入安全天数`,
                  },
                  {
                    message: `请输入正确格式内容`,
                    type: 'integer',
                    min: 0,
                  },
                ]}
              >
                <InputNumber size={'small'} placeholder={'安全天数'} />
              </Form.Item>
              <div className={styles.row_last}>天</div>
            </div>
          </div>

          <Form.List name={'list'}>
            {(fields: FormListFieldData[], opts: FormListOperation) => {
              return (
                <React.Fragment>
                  <AntdBaseTable
                    columns={columns}
                    className={`${styles.table_list} dark`}
                    dataSource={fields ?? []}
                    pagination={false}
                    useVirtual={true}
                    style={{ overflow: 'auto' }}
                    components={{
                      Cell: (record: PropsWithChildren<RecordType>) => {
                        return (
                          <td {...(record?.tdProps || {})}>
                            {' '}
                            {onRenderComponent(record, fields, opts)}
                          </td>
                        );
                      },
                    }}
                  />
                  <div
                    className={styles.add}
                    onClick={() => {
                      const list = form.getFieldValue('list') ?? [];

                      form.setFieldsValue({
                        list: [...list, { state: '0' }],
                      });
                    }}
                  >
                    <PlusCircleOutlined />
                    <div style={{ marginLeft: '10px' }}>继续添加</div>
                  </div>
                </React.Fragment>
              );
            }}
          </Form.List>
        </Form>
        <div className={styles.footer}>
          <div className={styles.btns}>
            <Space>
              <Button size={'small'} type="primary" onClick={() => onSubmit()}>
                提交
              </Button>
            </Space>
          </div>
        </div>
      </div>
    </Spin>
  );
}
