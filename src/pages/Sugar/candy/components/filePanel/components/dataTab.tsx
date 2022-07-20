import type { PropsWithChildren } from 'react';
import React from 'react';
import type { PanelProps } from '@/pages/Sugar/candy/components/filePanel';
import styles from '@/pages/Sugar/candy/components/filePanel/index.less';
import { Input, Tag, Button } from 'antd';
import type { Pen } from '@topology/core';
import _ from 'lodash';
import { useClickAway } from 'ahooks';
import FormComponents from '@/pages/Sugar/candy/formComponents';
import modalRender from '@/pages/Sugar/candy/components/modalRender';
import { OPERATION_TYPE } from '@/pages/Sugar/helper';
import { _onDragUnit } from '@/pages/Sugar/candy/core/crossDrag/helper';

interface TrPen extends Pen {
  isUnit?: boolean;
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
    if (activePen?.isUnit) {
      // @ts-ignore
      const res: any = await modalRender.show(_onDragUnit([activePen]));
      props.config.getTopology()?.setValue({
        id: activePen.id,
        // @ts-ignore
        data: { ...activePen.data, ...res.data.device_information[0], ...res.data.IOT_asocio[0] },
        //  @ts-ignore
      });
      props.config.onForceUpdate();
      setReFresh((v) => v + 1);
      return;
    }
    let title = activePen?.name;
    if ([OPERATION_TYPE.PRIMITIVES].includes(props.config.operationType)) {
      title = '组件';
    } else if (
      [OPERATION_TYPE.UNIT].includes(props.config.operationType) &&
      activePen?.name !== '文本框'
    ) {
      title = '组件';
    }
    const res: any = await modalRender.show({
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
    // @ts-ignore
    if (res.index === 1) {
      if (activePen.id === 'main-select') {
        // @ts-ignore
        props.config.onCreatGlobalItem({ ...activePen, data: res.data, other: res.other ?? {} });
      }
      let text = activePen?.text ?? '';
      if (activePen?.staticParams?.markerText) {
        const leftText =
          res.data?.[
            activePen?.staticParams?.markerText?.valueObj?.[
              res.data?.[activePen.staticParams?.markerText?.label ?? ''] ?? ''
            ].label ?? ''
          ] ?? activePen.text;
        const rightText =
          res.data?.[activePen.staticParams?.markerText?.rightLbel?.label] ??
          res.data?.[activePen.staticParams?.markerText?.rightLbel?.clabel] ??
          '';
        text = rightText ? `${leftText} - ${rightText}` : leftText;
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
  };
  const dateRender = () => {
    // @ts-ignore
    const attributeList = activePen?.attributeList ?? [];
    if (attributeList.length > 0 || (activePen.isUnit ?? false)) {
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
          {activePen?.isUnit ? (
            <Input.TextArea
              id={'use-click-away-button'}
              disabled={activePen.isUnit ?? false}
              className={styles.textarea}
              value={dataStr}
              onChange={(event) => {
                setDataStr(event.target.value);
              }}
            />
          ) : null}
          <Input.TextArea
            id={'use-click-away-button'}
            className={styles.textarea}
            value={dataStr}
            disabled={activePen.disabled ?? false}
          />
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
