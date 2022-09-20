import type { PropsWithChildren } from 'react';
import React from 'react';
import type { PanelProps } from '@/pages/Sugar/candy/components/filePanel';
import styles from '@/pages/Sugar/candy/components/filePanel/index.less';
import { Input, Tag, Button } from 'antd';
import type { Pen } from '@topology/core';
import { deepClone } from '@topology/core';
import _ from 'lodash';
import { useClickAway } from 'ahooks';
import FormComponents from '@/pages/Sugar/candy/formComponents';
import modalRender from '@/pages/Sugar/candy/components/modalRender';
import { OPERATION_TYPE } from '@/pages/Sugar/helper';
import { _updateCircleData } from '@/pages/Sugar/candy/core/crossDrag/helper';
import { HttpCode } from '#/utils/contacts';
import pLoading from '#/components/PLoading';
import emitter from '#/utils/events';
import message from '#/components/Message';
import { saveAssetNumsData, onAssociatedLedger } from '@/pages/Sugar/config/helper';
import {
  tagUnitConfig,
  _onDragUnit,
  tekstkestoLayout,
  primitivesLayout,
} from '@/pages/Sugar/candy/core/config/index';

interface TrPen extends Pen {
  initialValue?: {};
  isUnit?: boolean;
  isTekstkesto?: boolean;
  activeTab?: boolean;
  disabled?: boolean;
  data?: any;
  cType?: string;
  attributeList?: any[];
  staticParams?: Record<any, any>;
}

export default function (props: PropsWithChildren<PanelProps>) {
  const activePen: TrPen = props.config.getTopology()?.store?.active?.[0] ?? {};
  const [dataStr, setDataStr] = React.useState<string>('');
  const [tags, setTags] = React.useState<string[]>(activePen?.tags || []);
  const [tagsValue, setTagValue] = React.useState<any>('');
  const [__, setReFresh] = React.useState(1);

  React.useEffect(() => {
    props.config.getTopology()?.setValue({ id: activePen.id, tags: tags });
  }, [tags]);
  React.useEffect(() => {
    setDataStr(
      _.isObject(activePen.data)
        ? JSON.stringify(activePen.data, null, 2)
        : String(activePen?.data || ''),
    );
    setTags(activePen.tags || []);
    setTagValue('');
  }, [activePen.data]);
  useClickAway(
    () => {
      try {
        props.config.getTopology()?.setValue({ id: activePen.id, data: JSON.parse(dataStr) });
      } catch {
        props.config.getTopology()?.setValue({ id: activePen.id, data: dataStr });
      }
    },
    () => document.getElementById('use-click-away-button'),
  );
  const onDataClick = async () => {
    if ([OPERATION_TYPE.PRIMITIVES].includes(props.config?.operationType ?? '')) {
      // @ts-ignore
      const res: any = await modalRender.show({
        ...primitivesLayout(),
        initialValue: activePen.data ?? {},
      });
      if (res.index === 0) return;
      props.config.getTopology()?.setValue({
        id: activePen.id,
        data: {
          ...activePen.data,
          ...res.data,
        },
      });
      props.config.onForceUpdate();
      setReFresh((v) => v + 1);
    } else if ([OPERATION_TYPE.UNIT].includes(props.config?.operationType ?? '')) {
      if (activePen?.isTekstkesto) {
        const pens = props.config.getTopology()?.data()?.pens || [];
        const deepPens = deepClone(pens)?.filter(
          //@ts-ignore
          (item) => (!(item?.isTekstkesto ?? false) && item?.data?.isLedger) ?? false,
        );
        // @ts-ignore
        return modalRender.show({
          column: tekstkestoLayout(deepPens),
          initialValue: activePen.data ?? {},
          otherParams: {
            title: '文本框',
            isTitleNode: true,
          },
          callBackFn: tekstCallBack,
        });
      } else {
        // @ts-ignore
        const res: any = await modalRender.show({
          ...primitivesLayout(),
          initialValue: activePen.data ?? {},
        });
        if (res.index === 0) return;
        props.config.getTopology()?.setValue({
          id: activePen.id,
          data: {
            ...activePen.data,
            ...res.data,
          },
        });
        props.config.onForceUpdate();
        setReFresh((v) => v + 1);
      }
    } else {
      switch (activePen?.name) {
        case 'tagUnit':
          modalRender.show({
            // @ts-ignore
            ...tagUnitConfig(activePen),
            // @ts-ignore
            pen: activePen,
            callBackFn: penCallBack,
          });
          return;
        default:
          break;
      }
      if (activePen?.isUnit) {
        // @ts-ignore
        modalRender.show({
          // @ts-ignore
          ..._onDragUnit(deepClone([activePen]), activePen?.data?.initState ?? false),
          // @ts-ignore
          pens: [activePen],
          callBackFn: unitCallBack,
        });
        return;
      }
      let res: any = {};
      let title = activePen?.name;
      if ([OPERATION_TYPE.PRIMITIVES].includes(props.config.operationType)) {
        title = '组件';
      } else if (
        [OPERATION_TYPE.UNIT].includes(props.config.operationType) &&
        activePen?.name !== '文本框'
      ) {
        title = '组件';
      }
      if (activePen?.isTekstkesto) {
        const pens = props.config.getTopology()?.data()?.pens || [];
        let deepPens = [];
        if ([OPERATION_TYPE.PRIMITIVES, OPERATION_TYPE.UNIT].includes(props.config.operationType)) {
          //@ts-ignore
          deepPens = deepClone(pens)?.filter(
            //@ts-ignore
            (item) => (!(item?.isTekstkesto ?? false) && item?.data?.isLedger) ?? false,
          );
        } else {
          //@ts-ignore
          deepPens = deepClone(pens)?.filter((item) => {
            return (
              //@ts-ignore
              ((!(item?.isTekstkesto ?? false) && item?.data?.isLedger) ?? false) &&
              //@ts-ignore
              activePen?.data?.relId === item?.data?.rid
            );
          });
        }
        // @ts-ignore
        modalRender.show({
          column: tekstkestoLayout(deepPens),
          initialValue: activePen.data ?? {},
          otherParams: {
            title: '文本框',
            isTitleNode: true,
          },
          callBackFn: tekstCallBack,
        });
        return;
      } else {
        res = await modalRender.show({
          column: activePen?.attributeList ?? [],
          initialValue: activePen.data ?? {},
          staticParams: activePen?.staticParams ?? {},
          otherParams: {
            title: title,
            isTitleNode: [OPERATION_TYPE.PRIMITIVES, OPERATION_TYPE.UNIT].includes(
              props.config?.operationType ?? '',
            ),
          },
        });
      }
      // @ts-ignore
      if (res.index === 1) {
        if (activePen.id === 'main-select') {
          // @ts-ignore
          props.config.onCreatGlobalItem({ ...activePen, data: res.data, other: res.other ?? {} });
        }
        const text = activePen?.text ?? '';
        if (activePen?.isTekstkesto) {
          const findPen = (props.config.getTopology()?.store?.data?.pens ?? []).find(
            // @ts-ignore
            (item) => item?.data?.rid === activePen?.data?.relId,
          );
          // @ts-ignore
          const findCircle = props.config.getTopology()?.findOne(findPen?.data?.did ?? '');
          res = await onLedgerText([activePen, findPen ?? {}, findCircle ?? {}]);
        }
        props.config.getTopology()?.setValue({
          id: activePen.id,
          // @ts-ignore
          data: { ...activePen.data, ...res.data },
          //  @ts-ignore
          text: text,
        });
        props.config.onForceUpdate();
        setReFresh((v) => v + 1);
      }
    }
  };
  const tekstCallBack = async (modelProps) => {
    const textPen = _.omit(activePen, ['attributeList']);
    if ([OPERATION_TYPE.PRIMITIVES, OPERATION_TYPE.UNIT].includes(props.config.operationType)) {
      let text = activePen.text;
      const _rightText = activePen?.[modelProps?.data?.ledgerField] ?? null;
      if (modelProps?.data?.device === 1) {
        text = modelProps?.data?.deviceName;
      } else {
        const leftText = modelProps?.data?.linkedDevice;
        const rightText = _rightText ?? modelProps?.data?.ledgerField_desc ?? '';
        text = rightText ? `${leftText} - ${rightText}` : leftText;
      }
      props.config.getTopology()?.setValue({
        id: textPen.id,
        data: {
          ...textPen.data,
          ...(modelProps.data ?? {}),
        },
        text: text,
        activeTab: true,
        attributeList: undefined,
      });
      emitter.emit('onCancelModalRender');
      props.config.onForceUpdate();
      setReFresh((v) => v + 1);
    } else {
      textPen.data = { ...textPen.data, ...(modelProps.data ?? {}) };
      const findPen = (props.config.getTopology()?.store?.data?.pens ?? []).find(
        // @ts-ignore
        (item) => item?.data?.rid === textPen?.data?.relId,
      );
      // @ts-ignore
      const findCircle = props.config.getTopology()?.findOne(findPen?.data?.did ?? '');
      pLoading.show('请求中...');
      const res: any = await onLedgerText([textPen, findPen ?? {}, findCircle ?? {}], false);
      pLoading.dismiss();
      if (res?.statusCode === HttpCode.SUCCESS) {
        emitter.emit('onCancelModalRender');
        //@ts-ignore
        for (const pen of res?.pens ?? []) {
          props.config.getTopology()?.setValue({
            id: pen.id,
            data: {
              ...pen.data,
            },
            text: pen.text,
          });
        }
        props.config.onForceUpdate();
        setReFresh((v) => v + 1);
      } else {
        message.error(res.message ?? '请求错误');
      }
    }
  };
  const penCallBack = async (modelProps) => {
    emitter.emit('onCancelModalRender');
    props.config.getTopology()?.setValue({
      id: modelProps.model.pen.id,
      activeTab: true,
      data: {
        ...(modelProps?.model?.pen?.data ?? {}),
        ...(modelProps?.data ?? {}),
      },
      attributeList: undefined,
    });
    props.config.onForceUpdate();
    setReFresh((v) => v + 1);
  };
  const unitCallBack = async (modelProps) => {
    const dragUnitPens = _.cloneDeep(modelProps?.model?.pens ?? [])?.reduce((pre, pen, index) => {
      const _pen = _.omit(pen, ['attributeList']);
      return [
        ...pre,
        {
          ..._pen,
          isUnit: true,
          data: {
            ..._pen.data,
            ...(modelProps.data?.device_information?.[index] ?? {}),
            ...(modelProps.data?.IOT_asocio?.[index] ?? {}),
          },
        },
      ];
    }, []);
    let isRepeat = false;
    let isEmpty = false;
    dragUnitPens.forEach((v) => {
      if (v?.isUnit && v?.activeTab) {
        if (!v?.data?.locationCode && v?.data?.isLedger) {
          isEmpty = true;
        }
        v?.data?.subDevice?.forEach((o) => {
          if (!o?.locationCode) {
            isEmpty = true;
          }
        });
        if (!isRepeat && v?.data?.locationCode && v?.data?.isLedger) {
          isRepeat = isArrRepeat(v?.data?.subDevice ?? [], v?.data?.locationCode);
        }
      }
      return true;
    });
    if (isEmpty) return message.error('请输入位置编码！');
    if (isRepeat) return message.error('父级组件位置编码不能和子设备位置编码重复！');
    const movePen = deepClone(dragUnitPens?.[0] ?? {});
    const findPen = (props.config.getTopology()?.store?.data?.pens ?? []).find(
      // @ts-ignore
      (item) => item?.data?.relId === movePen?.data?.rid,
    );
    //@ts-ignore
    const findCircle = props.config.getTopology()?.findOne(movePen?.data?.did ?? '');
    pLoading.show('请求中...');
    const res: any = await onLedgerText([movePen, findPen ?? {}, findCircle ?? {}]);
    pLoading.dismiss();
    if (res?.statusCode === HttpCode.SUCCESS) {
      emitter.emit('onCancelModalRender');
      //@ts-ignore
      for (const pen of res?.pens ?? []) {
        props.config.getTopology()?.setValue({
          id: pen.id,
          data: {
            ...pen.data,
          },
          //  @ts-ignore
          text: pen.text,
        });
      }
      props.config.getTopology()?.render();
      props.config.onForceUpdate();
      setReFresh((v) => v + 1);
    } else {
      message.error(res.message ?? '请求错误');
    }
  };
  /**
   * @description: 判断数组对象是否有相同值
   * @param {*} arr
   * @return {*}
   */
  function isArrRepeat(arr, locationCode) {
    const _arr = arr.map((v) => v.locationCode);
    let is_repeat = false;
    _arr.forEach((_v) => {
      if (_v === locationCode) {
        is_repeat = true;
      }
    });
    return is_repeat;
  }
  /**
   * 台账相关的查详情、新增操作、绑定数据
   * @param 需要处理的接线图数组
   * @returns
   */
  const onLedgerText = async (deepPens, isUpdata = true) => {
    const pens = _.filter(deepPens, (v) => !_.isEmpty(v));
    // return { statusCode: HttpCode.SUCCESS, pens: pens };
    return new Promise(async (resolve) => {
      let res: any = {};
      res = await saveAssetNumsData(pens);
      if (res?.statusCode !== HttpCode.SUCCESS) {
        return resolve(res);
      }
      // 赋值前把 更新进度条（进度条data数据才完整）
      if (isUpdata) {
        res = await onAssociatedLedger(_updateCircleData(pens));
      } else {
        res = await onAssociatedLedger(pens);
      }
      // config.setTianrunObj({ assetByThirdclass: {} }); // 清空设备
      if (res?.statusCode !== HttpCode.SUCCESS) {
        return resolve(res);
      }
      return resolve({ statusCode: HttpCode.SUCCESS, pens: res.pens });
    });
  };
  const dateRender = () => {
    // @ts-ignore
    const attributeList = activePen?.attributeList ?? [];
    if (attributeList.length > 0 || (activePen.activeTab ?? false)) {
      return (
        <div style={{ marginRight: '18px', marginLeft: '5px' }}>
          <div className={styles.data_button}>
            <Button size={'small'} onClick={onDataClick}>
              编辑
            </Button>
          </div>
          <FormComponents
            column={attributeList}
            staticParams={activePen?.staticParams ?? {}}
            formData={activePen.data}
            formContext={'preview'}
          />
          {activePen?.activeTab ? (
            <Input.TextArea
              id={'use-click-away-button'}
              disabled={activePen.activeTab ?? false}
              className={styles.textarea}
              value={dataStr}
              onChange={(event) => {
                setDataStr(event.target.value);
              }}
            />
          ) : null}
        </div>
      );
    }
    return (
      <Input.TextArea
        id={'use-click-away-button'}
        className={styles.textarea}
        value={dataStr}
        disabled={activePen.disabled ?? false}
        onChange={(event) => {
          setDataStr(event.target.value);
        }}
      />
    );
  };
  const onPressEnter = (e) => {
    const array = [...tags];
    array.push(e.target.value);
    setTags(array);
  };
  const onClose = (index) => {
    setTags(tags.filter((n, j) => j !== index));
  };
  return (
    <React.Fragment>
      <div className={styles.cell}>
        <label>{`ID：`}</label>
        <Input value={activePen.id} size={'small'} />
      </div>
      <div className={styles.cell}>
        <label>{`Tag标签：`}</label>
        <Input
          onChange={(e) => {
            setTagValue(e.target.value);
          }}
          onPressEnter={onPressEnter}
          value={tagsValue}
          placeholder={'按回车键添加'}
          size={'small'}
        />
      </div>
      <div className={styles.dataTabTags}>
        {tags?.map((item, index) => {
          return (
            <Tag key={index} closable onClose={() => onClose(index)}>
              {item}
            </Tag>
          );
        })}
      </div>
      <div className={`${styles.title} ${styles.data_title}`}>数据</div>
      {dateRender()}
    </React.Fragment>
  );
}
