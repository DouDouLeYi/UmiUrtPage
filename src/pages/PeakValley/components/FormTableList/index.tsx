import React, { useEffect, useState } from 'react';
import { useDebounceFn } from 'ahooks';
import {
  Select,
  DatePicker,
  InputNumber,
  Input,
  Form,
  TimePicker,
  Space,
  Button,
  message,
} from 'antd';
import { MinusCircleFilled } from '@ant-design/icons';
import MessageModal from '../MessageModal';
// @ts-ignore
import { AntdBaseTable } from '@/base/TBaseTable.tsx';
// @ts-ignore
import { PlusCircleOutlined, MinusCircleOutlined, PlusOutlined } from '#/utils/antdIcons';
// @ts-ignore
import { peakValleyTimeControlApi } from '@/services/peakValley';
// @ts-ignore
import { HttpCode } from '#/utils/contacts';
import type { FormListFieldData, FormListOperation } from 'antd/lib/form/FormList';
import { handelColumns, timeIntervalColumns, RATETYPE } from '../SettingParmars/helper';
import type { RecordType } from '../TableList/helper';
import _, { values } from 'lodash';
import styles from './index.less';
import type { Moment } from 'moment';
import moment from 'moment';

interface tableType {
  editTotalList: Record<string, any[]>;
  onCancel: () => void;
  assetNum: string;
  setRefresh?: Function;
  canCelOk?: () => void;
}
const FormTableList: React.FC<tableType> = ({
  editTotalList = {},
  onCancel,
  assetNum,
  canCelOk,
  setRefresh,
}) => {
  const [currentTotalList, setCurrentTotalList] = useState<object>(editTotalList);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [form] = Form.useForm();
  useEffect(() => {
    const obj = {};
    for (const key in editTotalList) {
      const newlist = getMomentObj(editTotalList[key]);
      obj[key] = newlist;
    }
    form.setFieldsValue(obj);
  });
  useEffect(() => {
    form.setFieldsValue(currentTotalList);
  }, [currentTotalList]);

  const getMomentObj = (list: any[]) => {
    return list.map((item) => {
      if (item.peakValleyTime) {
        item.peakValleyTime = moment(item.peakValleyTime);
      }
      if (item.intervalTime) {
        item.intervalTime = moment(item.intervalTime);
      }
      return item;
    });
  };
  const addOne = (name: string) => {
    const allList = form.getFieldsValue();
    const list = form.getFieldValue(`${name}`) ?? [];
    if (name === '时区表' && list.length === 4) {
      message.warning('时区表不能超过4条数据');
      return;
    } else if (name !== '时区表' && list.length === 14) {
      message.warning('时段表不能超过14条数据');
      return;
    }
    allList[name] = [
      ...list,
      {
        id: `${(Number(list[list.length - 1]?.id) || 0) + 1}`,
      },
    ];
    setCurrentTotalList(_.cloneDeep(allList));
  };
  const delOneInterval = (name: string) => {
    const allList = form.getFieldsValue();
    const peakList = allList['时区表'];
    const newpeakList = peakList.map((item) => {
      if (item.timeIntervalName === name) {
        delete item.timeIntervalName;
        return item;
      }
      return item;
    });
    allList['时区表'] = newpeakList;
    delete allList[name];
    const newAllList = _.cloneDeep(allList);
    const _ok = () => {
      setCurrentTotalList(newAllList);
    };
    MessageModal.show(`当前${name}信息将被删除，是否继续？`, true, _ok);
  };
  const addOneOneInterval = () => {
    const allList = form.getFieldsValue();
    const maxNumber: number[] = [];
    Object.keys(allList).forEach((item) => {
      if (item !== '时区表') {
        const m = item.split('表');
        maxNumber.push(Number(m[m.length - 1]));
      }
    });
    const res = maxNumber.sort((a, b) => a - b);
    const newData = _.cloneDeep({
      ...allList,
      [`时段表${(Number(res[res.length - 1]) || 0) + 1}`]: [
        {
          id: (Number(res[res.length - 1]) || 0) + 1,
        },
      ],
    });
    setCurrentTotalList(newData);
  };
  const { run } = useDebounceFn(
    () => {
      onSubmit();
    },
    {
      wait: 500,
    },
  );
  const onSubmit = async () => {
    try {
      const res = await form.validateFields();
      if (res) {
        const intervalTtitle = Object.keys(res).filter((item) => item !== '时区表');
        const intervalList: any[] = res['时区表'] ?? [];
        const peakValley = intervalList.map((m) => {
          return m.timeIntervalName;
        });
        if (intervalList.length === 0) {
          return message.warning(`请填写时区表`);
        }
        const noConnact = _.difference(intervalTtitle, peakValley) ?? [];
        if (noConnact.length > 0) {
          message.warning(`${noConnact.join(',')}没有和时区表关联，无法完成配置下发`);
        } else {
          const paramList = intervalList.map((item) => {
            const newres = res[item.timeIntervalName].map((m) => {
              if (m.intervalTime) {
                m.intervalTime = m.intervalTime.valueOf();
              }
              if (m.rateName) {
                RATETYPE.forEach((rate) => {
                  if (rate.title === m.rateName) {
                    m.rate = rate.value;
                  }
                });
              }
              delete m.id;
              return m;
            });
            return {
              intervalTimeControlParamList: newres,
              intervalName: item.timeIntervalName,
              peakValleyTime: item.peakValleyTime.valueOf(),
            };
          });
          const postData = {
            assetNum: assetNum && assetNum,
            paramList,
          };
          MessageModal.show('是否确认下发？', true, () => feachApi(postData));
        }
      }
    } catch (error) {
      console.log(error);
      setSubmitLoading(false);
    }
  };
  const feachApi = async (postData) => {
    setSubmitLoading(true);
    const res = await peakValleyTimeControlApi(postData);
    if (res.statusCode === HttpCode.SUCCESS) {
      message.success('下发成功');
      canCelOk && canCelOk();
      setRefresh && setRefresh({});
    } else {
      message.error(res.message || '下发失败！');
    }
    setSubmitLoading(false);
  };
  const disabledDate = (current: Moment, name: string) => {
    const list = form.getFieldValue(name) ?? [];
    const newlist = list.filter(
      (item) =>
        item &&
        item.peakValleyTime &&
        current.format('MM月DD日') === item.peakValleyTime.format('MM月DD日'),
    );
    return newlist.length > 0 ? true : false;
  };
  const disabledMinutes = (selectedHour: number, name: string) => {
    const newlist: { hours: number; mm: number }[] = [];
    const list = form.getFieldValue(name) ?? [];
    list.forEach((item) => {
      if (item.intervalTime && item.intervalTime !== '') {
        const hoursAndmm = item.intervalTime.format('HH:mm').split(':');
        newlist.push({
          hours: Number(hoursAndmm[0]),
          mm: Number(hoursAndmm[1]),
        });
      }
    });
    const disableMinuteslist: number[] = [];
    newlist.forEach((item) => {
      if (item.hours === selectedHour) {
        disableMinuteslist.push(item.mm);
      }
    });
    return disableMinuteslist;
  };
  const getColumns = () => {
    const allList = form.getFieldsValue();
    const _newOptions: { title: string; value: string }[] = [];
    Object.keys(allList).forEach((item) => {
      if (item !== '时区表') {
        _newOptions.push({
          title: item as string,
          value: item as string,
        });
      }
    });
    //@ts-ignore
    return handelColumns(_newOptions);
  };
  const _renderComp = (column: RecordType['column'], name) => {
    const { type, otherAttribute = {}, options } = column;
    switch (type) {
      case 'select':
        return (
          <Select
            size="small"
            placeholder={`请选择`}
            style={{ fontSize: '12px' }}
            showArrow={true}
            suffixIcon={<i className={`${styles.select_icon}`} />}
            dropdownClassName={styles.select}
          >
            {options &&
              options.map((n) => {
                return (
                  <Select.Option size="small" key={n.value} value={n.value}>
                    {n.title}
                  </Select.Option>
                );
              })}
          </Select>
        );
      case 'date':
        return (
          //@ts-ignore
          <DatePicker
            size="small"
            placeholder={`请选择`}
            format={'MM月DD日'}
            showToday={false}
            disabledDate={(current: Moment) => disabledDate(current, name)}
            dropdownClassName={styles.date}
          />
        );
      case 'number':
        return (
          <InputNumber
            size="small"
            placeholder={'请输入'}
            // min={0}
            // precision={3}
            parser={(value = '') => {
              let result = value.toString();
              result.replace(/[^\d^\.]+/g, '');
              result = result.replace(/[\u4e00-\u9fa5]+/g, ''); //验证非汉字
              result = result.replace(/[^\d.]/g, ''); //清除"数字"和"."以外的字符
              result = result.replace(/^\./g, ''); //验证第一个字符是数字而不是
              result = result.replace('.', '$#$').replace(/\./g, '').replace('$#$', '.'); //只保留第一个小数点, 清除多余的
              result = result.replace(/^(\-)*(\d+)\.(\d{3}).*$/, '$1$2.$3'); //只能输入6个小数
              return result;
            }}
            // max={999999999.999}
          />
        );
      case 'time':
        //@ts-ignore
        return (
          <TimePicker
            size="small"
            placeholder={`请选择`}
            format={'HH:mm'}
            showNow={false}
            disabledMinutes={(selectedHour: number) => disabledMinutes(selectedHour, name)}
          />
        );
      default:
        return <Input size={'small'} placeholder={`请输入`} {...otherAttribute} />;
    }
  };
  const onRenderComponent = (
    record: RecordType,
    allData: FormListFieldData[],
    opts: FormListOperation,
    name,
  ) => {
    const { column, rowIndex = 0 } = record;
    const field = allData[rowIndex];
    const list = form.getFieldValue(name) ?? [];

    if (column.code === 'operationDel') {
      if (list.length === 1 && rowIndex === 0) return;
      return (
        <div className={styles.deleteBtnContainer}>
          <MinusCircleOutlined
            className={styles.deleteBtn}
            onClick={() => {
              opts.remove(rowIndex);
            }}
          />
        </div>
      );
    } else if (column.code === 'id') {
      return <div>{rowIndex + 1}</div>;
    }
    if (column.editing) {
      return (
        <div className={styles.table_input}>
          <Form.Item name={[field.name, column.code]} {...(column.otherAttribute || {})}>
            {_renderComp(column, name)}
          </Form.Item>
        </div>
      );
    }
  };
  const renderEditTable = (item: string) => {
    return (
      <>
        <div className={styles.title}>{item}</div>
        <div className={styles.listContainer}>
          <Form.List name={`${item}`}>
            {(fields: FormListFieldData[], opts: FormListOperation) => {
              return (
                <React.Fragment>
                  <AntdBaseTable
                    columns={item === '时区表' ? getColumns() : timeIntervalColumns}
                    className={`${styles.edit_table_list} dark`}
                    dataSource={fields ?? []}
                    pagination={false}
                    useVirtual={true}
                    style={{ overflow: 'auto' }}
                    components={{
                      Cell: (record: any) => {
                        return (
                          <td {...(record?.tdProps || {})}>
                            {onRenderComponent(record, fields, opts, item)}
                          </td>
                        );
                      },
                    }}
                  />
                  <div className={styles.add} onClick={() => addOne(item)}>
                    <PlusCircleOutlined />
                    <div style={{ marginLeft: '10px', fontSize: '14px' }}>新建</div>
                  </div>
                </React.Fragment>
              );
            }}
          </Form.List>
        </div>
      </>
    );
  };
  return (
    <div className={styles.totalListContainer}>
      <Form form={form} component={false}>
        <div className={styles.editTableContent}>
          <div className={styles.formListContainer}>
            <div
              className={styles.formList}
              key={Object.keys(currentTotalList).filter((item) => item === '时区表')[0]}
            >
              {renderEditTable(
                Object.keys(currentTotalList).filter((item) => item === '时区表')[0],
              )}
            </div>
          </div>
          <div className={styles.divder}>
            <div
              style={{
                height: '100%',
                width: '1px',
                borderRight: '1px solid #4F4F4F',
              }}
            />
          </div>

          <div className={styles.editIntervalList}>
            {Object.keys(currentTotalList).map((item, index) => {
              if (item !== '时区表') {
                return (
                  <div className={styles.formListContainer} key={item}>
                    <div className={styles.delIconBox} onClick={() => delOneInterval(item)}>
                      <div className={styles.delIcon} />
                    </div>
                    <div className={styles.formList}>{renderEditTable(item)}</div>
                  </div>
                );
              }
            })}
            <div className={styles.addOneTime} onClick={addOneOneInterval}>
              <div className={styles.addOnIconCotainer}>
                <div className={styles.addOnIcon}>
                  <PlusOutlined className={styles.plusIcon} />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className={styles.footer}>
          <Space>
            <Button onClick={onCancel} style={{ borderRadius: '5px' }}>
              取消
            </Button>
            <Button
              type="primary"
              style={{ borderRadius: '5px', backgroundColor: '#18A0FB' }}
              loading={submitLoading}
              onClick={run}
            >
              确认下发
            </Button>
          </Space>
        </div>
      </Form>
    </div>
  );
};

export default FormTableList;
