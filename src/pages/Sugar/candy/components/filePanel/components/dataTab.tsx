import type { PropsWithChildren } from 'react';
import React from 'react';
import type { PanelProps } from '@/pages/Sugar/candy/components/filePanel';
import styles from '@/pages/Sugar/candy/components/filePanel/index.less';
import { Input, Tag } from 'antd';
import type { Pen } from '@topology/core';
import _ from 'lodash';
import { useClickAway } from 'ahooks';
interface TrPen extends Pen {
  data?: any;
  cType?: string;
}

export default function (props: PropsWithChildren<PanelProps>) {
  const activePen: TrPen = props.config.getTopology()?.store?.active?.[0] ?? {};
  const [dataStr, setDataStr] = React.useState<string>('');
  const [tags, setTags] = React.useState<string[]>(activePen?.tags || []);
  const [tagsValue, setTagValue] = React.useState<any>('');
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
  const dateRender = () => {
    return (
      <Input.TextArea
        id={'use-click-away-button'}
        className={styles.textarea}
        value={dataStr}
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
