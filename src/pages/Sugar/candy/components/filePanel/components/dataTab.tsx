import type { PropsWithChildren } from 'react';
import React from 'react';
import type { PanelProps } from '@/pages/Sugar/candy/components/filePanel';
import styles from '@/pages/Sugar/candy/components/filePanel/index.less';
import { Input, Table, Tag } from 'antd';
import type { Pen } from '@topology/core';
import _ from 'lodash';
import { useClickAway } from 'ahooks';
import { describe } from '../helper';
import TableModal from './tableModal';
import ReactTableConfig from './reactTableConfig';
import { getCanvas } from '../../../utils';
interface TrPen extends Pen {
  data?: any;
  cType?: string;
}

export default function (props: PropsWithChildren<PanelProps>) {
  const activePen: TrPen = props.config.getTopology()?.store?.active?.[0] ?? {};
  const [dataList, setDataList] = React.useState<any>([]);
  const [dataStr, setDataStr] = React.useState<string>('');
  const [tags, setTags] = React.useState<string[]>(activePen?.tags || []);
  const [tagsValue, setTagValue] = React.useState<any>('');
  let count = 1;
  const antdTableCount = 400;
  React.useEffect(() => {
    props.config.getTopology()?.setValue({ id: activePen.id, tags: tags });
  }, [tags]);
  React.useEffect(() => {
    if (activePen.cType === 'tianrun') {
      if (_.isObject(activePen.data)) {
        const array: { likely: string; lvalue: any }[] = [];
        Object.keys(activePen.data).forEach((value: string) => {
          array.push({ likely: value, lvalue: activePen.data[value] || '' });
        });
        setDataList(array);
      }
    } else if (activePen.name === 'antdTable') {
      setDataList(activePen.data.dataSource);
    } else if (activePen.name === 'antdSelect') {
      setDataList(activePen.data.dataSource);
    } else {
      setDataStr(
        _.isObject(activePen.data)
          ? JSON.stringify(activePen.data, null, 2)
          : String(activePen?.data || ''),
      );
    }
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

  const TableRowClick = async () => {
    const key = new Date().getTime() + '';
    const result = await TableModal.show(
      {
        dataSource: dataList,
      },
      key,
      props.state,
    );
    if (result) {
      const _data = _.cloneDeep(result);
      setDataList(_data);
      const resultObj = handleArrToObj(result);
      props.config.getTopology()?.setValue({ id: activePen.id, data: resultObj });
      props.config.onForceUpdate();
    }
    TableModal.dismiss(key);
  };
  const returnButtonChange = (value: string) => {
    props.config.getTopology()?.setValue({ id: activePen.id, data: { dataSource: value } });
    props.config.onForceUpdate();
  };
  const reactTableRowClick = async () => {
    const key = new Date().getTime() + '';
    const result = await ReactTableConfig.show(
      {
        dataSource: dataList,
        columns: activePen.data.columns,
      },
      key,
      activePen.name,
    );

    if (result) {
      // @ts-ignore
      const _data = _.cloneDeep([...result.dataSource]);
      setDataList(_data);
      props.config
        .getTopology()
        ?.setValue({ id: activePen.id, data: { ...activePen.data, ...(result as {}) } });
      props.config.onForceUpdate();
      // 测试 by Licai
      // 第一行宽高
      // 后面
      /**
       * // 一排
       * x: 30,   
          y: 355,

           x: 250, // 200 宽+ 初始化点位30 + 间距20 =>  
          y: 355,

          // 2排
          x: 30,
          y: 425, // 355+ 50* 1 高 + 20 * 1间距

           x: 250,
          y: 425,
          // 3排
          x: 30,
          y: 495, // 355+ 2*50高 + 2*20间距


          x: 250,
          y: 495,

       */

      // const canvas = getCanvas();
      // canvas.addPens([
      //   {
      //     disableInput: true,
      //     disableAnchor: true,
      //     lineWidth: 0,
      //     text: '',
      //     rect: {
      //       width: 200,
      //       height: 50,
      //     },
      //     name: 'singleitem',
      //     data: {
      //       width: 200,
      //       height: 50,
      //       propsStyle: {
      //         background: 'red',
      //       },
      //     },
      //     width: 200,
      //     height: 50,
      //     x: 30,
      //     y: 355,
      //   },
      //   {
      //     disableInput: true,
      //     disableAnchor: true,
      //     lineWidth: 0,
      //     text: '',
      //     rect: {
      //       width: 200,
      //       height: 50,
      //     },
      //     name: 'singleitem',
      //     data: {
      //       width: 200,
      //       height: 50,
      //     },
      //     width: 200,
      //     height: 50,
      //     x: 250, // 200 宽+ 初始化点位30 + 间距20
      //     y: 355, //
      //   },
      //   {
      //     disableInput: true,
      //     disableAnchor: true,
      //     lineWidth: 0,
      //     text: '',
      //     rect: {
      //       width: 200,
      //       height: 50,
      //     },
      //     name: 'singleitem',
      //     data: {
      //       width: 200,
      //       height: 50,
      //     },
      //     width: 200,
      //     height: 50,
      //     x: 30,
      //     y: 425, // 355+ 50高 + 20间距
      //   },
      //   {
      //     disableInput: true,
      //     disableAnchor: true,
      //     lineWidth: 0,
      //     text: '',
      //     rect: {
      //       width: 200,
      //       height: 50,
      //     },
      //     name: 'singleitem',
      //     data: {
      //       width: 200,
      //       height: 50,
      //     },
      //     width: 200,
      //     height: 50,
      //     x: 250,
      //     y: 425,
      //   },
      //   {
      //     disableInput: true,
      //     disableAnchor: true,
      //     lineWidth: 0,
      //     text: '',
      //     rect: {
      //       width: 200,
      //       height: 50,
      //     },
      //     name: 'singleitem',
      //     data: {
      //       width: 200,
      //       height: 50,
      //     },
      //     width: 200,
      //     height: 50,
      //     x: 30,
      //     y: 495, // 355+ 2* 50高 + 2* 20间距
      //   },
      //   {
      //     disableInput: true,
      //     disableAnchor: true,
      //     lineWidth: 0,
      //     text: '',
      //     rect: {
      //       width: 200,
      //       height: 50,
      //     },
      //     name: 'singleitem',
      //     data: {
      //       width: 200,
      //       height: 50,
      //     },
      //     width: 200,
      //     height: 50,
      //     x: 250,
      //     y: 495,
      //   },
      // ]);
    }
    TableModal.dismiss(key);
  };

  const handleArrToObj = (array) => {
    const obj = {};
    array.forEach((n) => {
      obj[n.likely] = n.lvalue;
    });
    return obj;
  };

  const dateRender = () => {
    if (activePen.cType === 'tianrun') {
      return (
        <div className={styles.table}>
          <Table
            dataSource={dataList}
            size={'small'}
            rowKey={() => {
              count++;
              return count;
            }}
            pagination={false}
            onRow={() => {
              return {
                onClick: TableRowClick,
              };
            }}
            columns={[
              {
                title: '属性名',
                dataIndex: 'likely',
                render: (val, record) => {
                  return <div>{describe[record.likely || ''] || val}</div>;
                },
              },
              { title: '属性值', dataIndex: 'lvalue' },
            ]}
          />
        </div>
      );
    }
    if (activePen.name === 'antdTable') {
      return (
        <div className={styles.table}>
          <Table
            size={'small'}
            onRow={() => {
              return {
                onClick: reactTableRowClick,
              };
            }}
            rowKey={(record, index?) => {
              return `${index}er`;
            }}
            pagination={false}
            columns={[...activePen.data.columns]}
            dataSource={dataList}
          />
        </div>
      );
    }
    if (activePen.name === 'antdSelect') {
      return (
        <div className={styles.table}>
          <Table
            size={'small'}
            onRow={() => {
              return {
                onClick: reactTableRowClick,
              };
            }}
            rowKey="value"
            pagination={false}
            columns={[...activePen.data.columns]}
            dataSource={dataList}
          />
        </div>
      );
    }
    if (activePen.name === 'returnButton') {
      return (
        <Input
          style={{ width: '200px', marginLeft: '15px' }}
          defaultValue={activePen.data.dataSource}
          onChange={(e) => returnButtonChange(e.target.value)}
        />
      );
    }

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
