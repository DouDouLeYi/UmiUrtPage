import type { PropsWithChildren } from 'react';
import React, { useState, useEffect, useRef } from 'react';
// @ts-ignore
import { AntdBaseTable } from '@/base/TBaseTable';
import { useStaticState } from '#/utils/trHooks';
import { MinusCircleOutlined, PlusCircleOutlined } from '#/utils/antdIcons';
import type { Iprops } from '../../helper';
import { Form, Input, Select, Pagination } from 'antd';
import type { FormListFieldData, FormListOperation } from 'antd/lib/form/FormList';
import { s8 } from '@topology/core';
import _ from 'lodash';
import styles from './index.less';
import emitter from '#/utils/events.js';
import { SelectComp as TRSelect } from '../TRSelect';
import { ColorComp as TRColor } from '../TRColor';
import TRText from '../TRText';
import { ImgComp as TRImg } from '../TRImg';
import { TreeSelectComp as TRTreeSelect } from '../TRTreeSelect';
import TRButton from '../TRButton';
import BaseComponent from '../BaseComponent';
import { config, OPERATION_TYPE } from '@/pages/Sugar/helper';
import { deepClone } from '@topology/core';
import type { AssemblyItemProps } from '@/pages/Sugar/candy/core/assembly';
import { InputNumberComp as TRInputNumber } from '../TRInputNumber';
import { queryListAssetPercentageByDeptNum } from '@/services/sugar';
import { HttpCode } from '#/utils/contacts.js';
import TRInput from './components/TRInput';
import TButton from './components/TRButton';
import classnames from 'classnames';
import { useThrottleFn } from 'ahooks';

interface ITRTableProps {
  pens: any[] | string;
  hideAction?: boolean; //是否隐藏操作，默认显示
  hideOperationCol?: boolean; //是否隐藏操作，默认显示
  copyProperties: string[]; //复制的属性
  isPagination?: boolean; //是否分页，默认不显示
}
interface PropsType extends Iprops {
  rowKey: string;
  haSearch?: boolean;
  otherData: Record<string, any>;
  otherTableAttribute: ITRTableProps;
  onChangeOtherData: (param: Record<string, any>) => void;
  response: Record<string, any>;
  columns: any[];
}
interface RecordType {
  row: any;
  column: {
    type: string;
    code: string;
    otherAttribute: any;
    name: string;
    options: any[];
  };
  rowIndex: number;
  tdProps?: object;
}

const { Option } = Select;
const TRTable = (props: PropsType) => {
  const {
    form,
    operation,
    otherTableAttribute,
    formContext,
    haSearch = false,
    response = {
      dicTopology: false,
      dicMethod: 'GET',
      otherParams: {},
      disKey: {},
      staticParams: {},
    },
  } = props;
  const {
    hideAction = false,
    hideOperationCol = false,
    copyProperties = [],
    isPagination = false,
  } = otherTableAttribute || {};
  const staticData = useStaticState({
    origList: undefined,
  });

  const [count, setCount] = useState(1);
  const [visibility, setVisibility] = useState(true);
  const [pageProps, setPageProps] = useState<PropsType>(props);
  const [dataList, setDataList] = useState<any[]>([]);
  const [spanProps] = useState<number>(props?.span || 24);
  const [tebleState, setTebleState] = useState({});
  const [customRules, setCustomRules] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [pagination, setPagination] = useState<any>({
    currentPage: 1,
    size: 10,
    keyWord: '',
    total: 0,
  });
  const isView = formContext === 'preview';
  useEffect(() => {
    getSelectData();
  }, []);
  const getSelectData = () => {
    switch (response?.dicTopology) {
      case 'selectParent':
        _onSelectParent();
        break;
      case 'getPrimitives':
        onGetPens();
        break;
      case 'drapUnit':
        _onDrapUnit();
        break;
      case true:
        onGetPens();
        break;
      case 'parts_information':
        onPartsinformation({});
        break;
      default:
        break;
    }
  };
  /**
   * @description: 部件信息
   * @return {*}
   */
  const onPartsinformation = async (params: any) => {
    setIsLoading(true);
    const res = await queryListAssetPercentageByDeptNum({
      ...(response?.otherParams ?? {}),
      ...pagination,
      currentPage: params?.page ?? pagination?.currentPage ?? 1,
      size: params?.size ?? pagination?.size ?? 10,
      keyWord: params?.keyWord ?? pagination?.keyWord ?? '',
      locationCodes: _.isEmpty(params.locations)
        ? response?.otherParams?.locationCodes
        : params.locations,
    });
    setIsLoading(false);
    if (res?.statusCode === HttpCode.SUCCESS) {
      const data = (res?.data ?? []).map((v) => {
        return {
          ...v,
          location_desc: v.location_desc,
          location: v.location,
          percentage: `${v.percentage}%`,
        };
      });
      setDataList(data);
      setPagination({
        ...pagination,
        total: res?.total ?? 0,
        currentPage: res?.current ?? 1,
        size: res?.size ?? 10,
        keyWord: params?.keyWord ?? pagination.keyWord,
      });
      const obj = {
        [props.id]: data,
      };
      setTebleState(obj);
    }
  };

  const onPaginationChange = (page, pageSize) => {
    onPartsinformation({ page, size: pageSize });
  };
  const onSerachParts = (emitId, value, isSearch = true, locations = []) => {
    if (props?.otherAttribute?.emitId === emitId) {
      if (isSearch) return onPartsinformation({ page: 1, size: 10, keyWord: value, locations });
      onPartsinformation({ locations });
    }
  };

  // 拖拽单元
  const _onDrapUnit = () => {
    let pens: any = [];
    if (props?.otherTableAttribute?.pens === 'actionPen') {
      pens = config.getTopology()?.store?.active ?? [];
    } else {
      pens = props?.otherTableAttribute?.pens ?? [];
    }
    setDataList(pens);
    _handleFunction(response.staticParams.handleFunction, pens);
  };
  // 选择父级组件
  const _onSelectParent = () => {
    const pens: any = config.getTopology()?.data()?.pens || [];
    const activePen: any = config.getTopology()?.store?.active || [];
    const activePenIds = activePen.map((pen) => pen.id);
    const filterPens = pens.filter((pen) => {
      return !activePenIds.includes(pen.id);
    });
    // const pids = filterPens?.reduce((pre, pen) => {
    //   if (pen?.data?.pid) {
    //     pre.push(pen.data.pid);
    //   }
    //   return pre;
    // }, []);
    // const clonePens: any = filterPens?.filter((pen) => !pids.includes(pen?.data?.sid));

    //&& pen?.data?.pid !== activePen?.data?.sid;
    let deepPens: AssemblyItemProps[] = [];
    if ([OPERATION_TYPE.UNIT].includes(config.operationType)) {
      //@ts-ignore
      deepPens = deepClone(filterPens)?.filter(
        //@ts-ignore
        (item) => !(item?.isTekstkesto ?? false) ?? false,
      );
    } else {
      //@ts-ignore
      deepPens = deepClone(filterPens)?.filter((item) => {
        return (
          //@ts-ignore
          (!(item?.isTekstkesto ?? false) ?? false) &&
          //@ts-ignore
          item?.data?.deviceName &&
          item?.name !== 'processCircle'
        );
      });
    }
    setDataList(deepPens);
    _handleFunction(response.staticParams.handleFunction, deepPens);
  };
  const onGetPens = () => {
    const pens = config.getTopology()?.data()?.pens || [];
    let deepPens: AssemblyItemProps[] = [];
    if ([OPERATION_TYPE.PRIMITIVES, OPERATION_TYPE.UNIT].includes(config.operationType)) {
      //@ts-ignore
      deepPens = deepClone(pens)?.filter(
        //@ts-ignore
        (item) => (!(item?.isTekstkesto ?? false) && item?.data?.isLedger) ?? false,
      );
    } else {
      const activePen = config.getTopology()?.store?.active ?? [];
      //@ts-ignore
      deepPens = deepClone(pens)?.filter((item) => {
        return (
          //@ts-ignore
          ((!(item?.isTekstkesto ?? false) && item?.data?.isLedger) ?? false) &&
          //@ts-ignore
          (activePen?.[0] ?? {})?.data?.relId === item?.data?.rid
        );
      });
    }
    setDataList(deepPens);
    _handleFunction(response.staticParams.handleFunction, deepPens);
  };
  const _handleFunction = (type, pens) => {
    switch (type) {
      case 'description':
        description(pens || []);
        break;
      case 'drapUnitList':
        _onDrapUnitList(pens || []);
        break;
    }
  };
  const _onDrapUnitList = (pens) => {
    const compileList = props?.response?.staticParams?.compileList ?? [];
    const pensList = pens.reduce((pre, pen) => {
      return [
        ...pre,
        compileList.reduce((s, v) => {
          switch (v.type) {
            case 'onAssetList':
              return {
                ...s,
                ...{
                  [v.label]:
                    onAssetList(config?.tianrunObj?.assetList ?? [], pen?.data?.[v?.value] ?? '')
                      ?.title ?? undefined,
                },
              };
            case 'otherDefault':
              return {
                ...s,
                ...{
                  [v.label]:
                    pen?.data?.[v.value] ?? pen?.data?.[v.cValue] ?? v?.defaultValue ?? undefined,
                },
              };
            case 'initState':
              return {
                ...s,
                ...{
                  [v.label]: props?.otherAttribute?.initState ? '1' : pen?.data?.[v.value],
                },
              };
            case 'subDevice':
              return {
                ...s,
                ...{
                  [v.label]: pen?.data?.[v.value]?.reduce((pre, acc) => {
                    const num = Number(acc.number);
                    if (!isNaN(num) && num) {
                      const numberArr = {
                        ..._.omit(acc, 'number'),
                        deviceType_desc:
                          onAssetList(config?.tianrunObj?.assetList ?? [], acc?.deviceType ?? '')
                            ?.title ?? '',
                        locationName: acc?.locationName ?? acc?.deviceName ?? undefined,
                        isUpdate: props?.otherAttribute?.initState ? '1' : acc?.isUpdate,
                      };
                      for (let i = 0; i < num; i++) {
                        pre.push(numberArr);
                      }
                      return pre;
                    }
                    return [...pre, acc];
                  }, []),
                },
              };
            default:
              return {
                ...s,
                ...{ [v.label]: pen?.data?.[v.value] ?? v?.defaultValue ?? undefined },
              };
          }
        }, {}),
      ];
    }, []);
    const obj = {
      [props.id]: pensList,
    };
    setTebleState(obj);
  };
  const description = (list) => {
    const pensList = list.reduce((pre, pen) => {
      pre.push({
        locationCode: pen?.data?.locationCode ?? '',
        isLedger: pen?.data?.isLedger ?? false,
        deviceName: pen?.data?.deviceName ?? '',
        deviceType: pen?.data?.deviceType ?? '',
        relId: pen?.data?.rid ?? '',
        deviceType_desc:
          onAssetList(config?.tianrunObj?.assetList ?? [], pen?.data?.deviceType ?? '')?.title ??
          '',
        active: '选中关联',
        id: pen.id,
      });
      return pre;
    }, []);
    const obj = {
      [props.id]: pensList,
    };
    setTebleState(obj);
  };

  const onAssetList = (list, value) => {
    for (const o of list || []) {
      if (o.value == value) return o;
      const o_ = onAssetList(o.children, value);
      if (o_) return o_;
    }
  };

  useEffect(() => {
    form.setFieldsValue(tebleState);
  }, [tebleState]);

  React.useEffect(() => {
    emitter.addListener('globalHide', callback);
    emitter.addListener('isTableRequired', linkageCallback);
    emitter.addListener('serachParts', onSerachParts);
    return () => {
      emitter.removeListener('globalHide', callback);
      emitter.addListener('isTableRequired', linkageCallback);
      emitter.addListener('serachParts', onSerachParts);
    };
  }, []);

  React.useEffect(() => {
    if (formContext === 'edit' && ['iot'].includes(props?.otherAttribute?.customRules)) {
      onCustomRules();
    }
  }, [props]);
  const callback = (flag: boolean, emitId: string) => {
    if (props?.otherAttribute?.emitId === emitId) {
      setPageProps({ ...props, span: flag ? spanProps : 0 });
      setVisibility(flag);
    }
  };
  const linkageCallback = (modalId) => {
    if (pageProps.id === modalId) {
      onCustomRules();
    }
  };

  const _renderComp = (column: RecordType['column'], key, field) => {
    const { type, name = '' } = column;
    switch (type) {
      case 'color':
        return (
          // @ts-ignore
          <TRColor
            size="small"
            placeholder={`请选择${name}`}
            {...column}
            formContext={formContext}
          />
        );
      case 'select':
        return (
          // @ts-ignore
          <TRSelect
            size="small"
            placeholder={`请选择${name}`}
            {...column}
            form={props.form}
            field={field}
            modalId={props.id}
          />
        );
      case 'text':
        // @ts-ignore
        return (
          <TRText size="small" {...column} form={props.form} field={field} modalId={props.id} />
        );
      case 'inputNumber':
        // @ts-ignore
        return <TRInputNumber size="small" {...column} />;
      case 'img':
        // @ts-ignore
        return <TRImg size="small" {...column} />;
      case 'treeSelect':
        return (
          // @ts-ignore
          <TRTreeSelect size="small" {...column} formContext={formContext} />
        );
      case 'button':
        const obj = Object.assign({}, column, {
          penData: dataList[key],
          emitId: props?.otherAttribute?.emitId || '',
        });
        if (response.dicTopology === 'selectParent') {
          // @ts-ignore
          obj.onParentClick = () => {
            const dList = props.form?.getFieldValue(props.id) ?? [];
            // @ts-ignore
            const fList = dataList.filter((n) => n.id === dList[key]?.id);
            if (fList.length > 0) {
              emitter.emit('callBackOk', fList[0], props?.otherAttribute?.emitId || '');
            }
          };
        }
        // @ts-ignore
        return <TRButton {...obj} form={props.form} field={field} modalId={props.id} />;
      case 'trInput':
        return (
          <TRInput size="small" {...column} form={props.form} field={field} modalId={props.id} />
        );
      case 'buttons':
        return (
          <div className={styles.buttons} style={{ display: 'flex' }}>
            {column?.otherAttribute?.buttons.map((v, i) => {
              return (
                <TButton
                  {...v}
                  key={v.key}
                  form={props.form}
                  field={field}
                  modalId={props.id}
                  isFirst={i === 0}
                  isLast={column?.otherAttribute?.buttons?.length === i + 1}
                />
              );
            })}
          </div>
        );
      default:
        return <Input size={'small'} placeholder={`请输入${name}`} />;
    }
  };
  const onCustomRules = () => {
    if (formContext === 'edit' && ['iot'].includes(props?.otherAttribute?.customRules)) {
      const values = props.form.getFieldValue(props.id);
      const tableRules = values?.reduce((pre, acc) => {
        let obj = {};
        Object.keys(acc).map((key) => {
          let itemRules = props.columns.find((v) => v.code === key)?.otherAttribute?.rules ?? [];
          itemRules = _.cloneDeep(itemRules).map((m) => {
            if (Object.keys(m).includes('required')) {
              m.required = !!acc.deviceId;
            }
            return m;
          });
          obj = { ...obj, [key]: itemRules };
        });
        return [...pre, obj];
      }, []);
      setCustomRules(tableRules);
    }
  };

  const onRenderComponent = (
    record: RecordType,
    allData: FormListFieldData[],
    opts: FormListOperation,
  ) => {
    const { column, rowIndex = 0 } = record;
    let isFistItem = false;
    const field = allData[rowIndex];
    if (operation === 'partition') {
      if (rowIndex === 0 && (form?.getFieldValue('isOverall') ?? false) === true) {
        isFistItem = true;
      }
    }
    if (column.code === 'operationDel') {
      if (isFistItem) return null;
      return (
        <MinusCircleOutlined
          className={styles.deleteBtn}
          onClick={() => {
            const other = props.otherData ?? {};
            other.removeIds = [
              ...(other.removeIds ?? []),
              form.getFieldValue([props.id, rowIndex, props?.rowKey ?? 'value']),
            ];
            props.onChangeOtherData({ [props.id]: other });
            opts.remove(rowIndex);
          }}
        />
      );
    }
    if (!isFistItem && column.type && !isView) {
      const rules = column?.otherAttribute?.rules ?? [];
      if (column?.otherAttribute?.otherRules?.turnOn) {
        if (rules?.length < 2) {
          rules.push({
            validator: (__, value, callback) => {
              if (_.includes(column?.otherAttribute?.otherRules?.repeatList ?? [], value)) {
                callback(column?.otherAttribute?.otherRules?.errorMessage ?? `位置编码重复`);
              }
              callback();
            },
          });
        }
      }
      return (
        <div className={styles.table_input}>
          {['iot'].includes(props?.otherAttribute?.customRules) ? (
            <Form.Item
              name={[field.name, column.code]}
              {..._.omit(_.cloneDeep(column.otherAttribute), ['rules'])}
              rules={customRules?.[field.name]?.[column.code] ?? []}
            >
              {_renderComp(column, record.row.key, field)}
            </Form.Item>
          ) : (
            <Form.Item
              name={[field.name, column.code]}
              {..._.omit(_.cloneDeep(column.otherAttribute), ['rules'])}
              rules={rules}
            >
              {_renderComp(column, record.row.key, field)}
            </Form.Item>
          )}
        </div>
      );
    }
    switch (column.type) {
      case 'treeSelect':
      case 'buttons':
        return (
          <Form.Item name={[field.name, column.code]} {...column.otherAttribute}>
            {_renderComp(column, record.row.key, field)}
          </Form.Item>
        );
      default:
        return (
          <Form.Item shouldUpdate>
            {({ getFieldValue }) => {
              return <div>{getFieldValue([props.id, rowIndex, column.code]) ?? '-'}</div>;
            }}
          </Form.Item>
        );
    }
  };

  const addItem = () => {
    const arr = form?.getFieldsValue()[props.id] || [];
    let newItem: object[] = [];
    if (operation === 'partition') {
      newItem = _.map(Array(count), () => {
        return { value: s8() };
      });
    } else {
      const fillItem: object = {};
      if (copyProperties?.length && arr.length) {
        const lastEle: object = _.last(arr) || {};
        _(copyProperties).forEach(function (value) {
          fillItem[value] = lastEle?.[value];
        });
      }
      newItem = _.fill(Array(count), fillItem);
    }
    const resultData = [...arr, ...newItem];
    form.setFieldsValue({ [props.id]: resultData });
  };

  function _getOptions() {
    const optionList: React.ReactNode[] = [];
    for (let index = 0; index < 10; index++) {
      optionList.push(
        <Option value={Number(index + 1)} key={Number(index + 1)}>
          {Number(index + 1)}
        </Option>,
      );
    }
    return optionList;
  }
  const baseRef = useRef(null);

  useEffect(() => {
    // @ts-ignore
    const artTableWrapper = baseRef?.current?.domHelper?.artTableWrapper ?? null;
    if (artTableWrapper) {
      artTableWrapper.addEventListener('scroll', run);
    }
    return () => {
      artTableWrapper.removeEventListener('scroll', run);
    };
  }, []);
  const { run } = useThrottleFn(
    () => {
      props?.form?.validateFields();
    },
    { wait: 500 },
  );
  return (
    <>
      {visibility ? (
        <BaseComponent {...pageProps}>
          <Form.List name={props.id}>
            {(fields: FormListFieldData[], opts: FormListOperation) => {
              let columns = _.filter(props.columns ?? [], (o) => !o?.otherAttribute?.hidden);
              if (props.formContext === 'edit' && columns.length > 0) {
                if (!hideOperationCol) {
                  columns = [
                    ...columns,
                    { lock: true, width: 40, code: 'operationDel', align: 'center' },
                  ];
                }
              }
              return (
                <section>
                  {haSearch ? (
                    <div className={styles.table_search}>
                      <Input.Search
                        size={'small'}
                        allowClear={true}
                        placeholder={'请输入内容'}
                        onChange={(e) => {
                          if (staticData.origList === undefined) {
                            staticData.origList = props.form?.getFieldValue(props.id) ?? [];
                          }
                          if (e.target.value.length === 0) {
                            props.form?.setFieldsValue({ [props.id]: staticData.origList });
                          } else {
                            const aL = e.target.value.split(' ').map((q) => {
                              return { 是: 'true', 否: 'false' }[q] ?? q;
                            });
                            const fL = staticData.origList.filter((m) => {
                              const str = Object.values(m).join('');
                              return aL.filter((j) => str.includes(j)).length === aL.length;
                            });
                            props.form?.setFieldsValue({ [props.id]: fL });
                          }
                        }}
                      />
                      <div className={styles.table_search_tips}>
                        *支持分词（用空格分开筛选条件递增）
                      </div>
                    </div>
                  ) : null}
                  <AntdBaseTable
                    ref={baseRef}
                    className={classnames(
                      styles.table_list,
                      styles[props?.otherAttribute?.tableHeaderStyls ?? null],
                    )}
                    columns={columns}
                    dataSource={fields ?? []}
                    defaultColumnWidth={200}
                    pagination={false}
                    useVirtual={true}
                    style={props?.otherAttribute?.styles ?? { height: 200, overflow: 'auto' }}
                    isLoading={isLoading}
                    components={{
                      // @ts-ignore
                      Cell: (record: PropsWithChildren<RecordType>) => {
                        return (
                          <td {...(record?.tdProps || {})}>
                            {onRenderComponent(record, fields, opts)}
                          </td>
                        );
                      },
                      Row: ({ rowIndex, trProps }) => {
                        const dList = props.form?.getFieldValue(props.id) ?? [];
                        return (
                          <tr
                            // @ts-ignore
                            {...trProps}
                            onMouseEnter={() => {
                              if (props?.otherAttribute?.TRCanvas_highlight) {
                                emitter.emit(
                                  'TRCanvas_highlight',
                                  dList?.[rowIndex] || [],
                                  props?.otherAttribute?.emitId || '',
                                );
                              }
                              if (props?.otherAttribute?.changePens) {
                                emitter.emit(
                                  'changePens',
                                  dList?.[rowIndex] || [],
                                  props?.otherAttribute?.emitId || '',
                                );
                              }
                            }}
                            onMouseLeave={() => {
                              if (props?.otherAttribute?.TRCanvas_highlight) {
                                emitter.emit(
                                  'TRCanvas_highlight',
                                  -1,
                                  props?.otherAttribute?.emitId || '',
                                );
                              }
                            }}
                          />
                        );
                      },
                    }}
                  />
                  {!hideAction && !isView && (
                    <section className={styles.footerwrap}>
                      <div className={styles.footerwrap_left}>
                        <Select
                          value={count}
                          style={{ width: '60px' }}
                          onChange={(value) => setCount(value)}
                          size="small"
                        >
                          {_getOptions()}
                        </Select>
                        <span className={styles.addButton} onClick={addItem}>
                          <PlusCircleOutlined className={styles.addIcon} />
                          继续添加
                        </span>
                      </div>
                      <div>
                        总共
                        <strong style={{ color: 'red' }}>
                          {form.getFieldValue(props.id)?.length || 0}
                        </strong>
                        条
                      </div>
                    </section>
                  )}
                  {isPagination ? (
                    <Pagination
                      current={pagination.currentPage}
                      defaultPageSize={pagination.size}
                      total={pagination.total}
                      showSizeChanger
                      showQuickJumper
                      size={'small'}
                      onChange={onPaginationChange}
                      style={{
                        textAlign: 'right',
                        marginTop: '10px',
                      }}
                    />
                  ) : null}
                </section>
              );
            }}
          </Form.List>
        </BaseComponent>
      ) : null}
    </>
  );
};

export default TRTable;
