/*
 * @Autor: zhangzhihao
 * @Date: 2022-10-26 09:42:07
 * @LastEditors: zhangzhihao
 * @LastEditTime: 2022-11-02 20:34:19
 * @FilePath: /src/pages/Diagram/components/propertyTab/index.tsx
 * @Description: 集控接线图 - 属性tab页
 */
import type { PropsWithChildren } from 'react';
import React from 'react';
import type { PanelProps } from '@/pages/Sugar/candy/components/filePanel';
import styles from '@/pages/Sugar/candy/components/filePanel/index.less';
import { Input, Tag, Button } from 'antd';
import type { Pen } from '@topology/core';
import _ from 'lodash';
import { useClickAway } from 'ahooks';
import modalRender from '@/pages/Sugar/candy/components/modalRender';
import { _updateCircleData } from '@/pages/Sugar/candy/core/crossDrag/helper';
import { overallLayout } from '@/pages/Diagram/crossDrag/layout';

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
  name?: string | undefined;
  otherParams?: Record<any, any>;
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
    let res: any = {};
    // @ts-ignore
    res = await modalRender.show({ ...overallLayout(activePen) });
    // @ts-ignore
    if (res.index === 1) {
      const text = activePen?.text ?? '';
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
    if (!_.isEmpty({ ...overallLayout(activePen) })) {
      return (
        <div style={{ marginRight: '18px', marginLeft: '5px' }}>
          <div className={styles.data_button}>
            <Button size={'small'} onClick={onDataClick}>
              编辑
            </Button>
          </div>
          <Input.TextArea
            id={'use-click-away-button'}
            // disabled={true}
            disabled={false}
            className={styles.textarea}
            value={dataStr}
            onChange={(event) => {
              setDataStr(event.target.value);
            }}
          />
        </div>
      );
    }
    return (
      <Input.TextArea
        id={'use-click-away-button'}
        className={styles.textarea}
        value={dataStr}
        disabled={false}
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
