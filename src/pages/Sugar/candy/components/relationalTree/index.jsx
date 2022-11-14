/*
 * @Autor: zhangzhihao
 * @Date: 2022-10-20 13:25:07
 * @LastEditors: zhangzhihao
 * @LastEditTime: 2022-10-22 19:41:56
 * @FilePath: /src/pages/Sugar/candy/components/relationalTree/index.tsx
 * @Description: 设备关系图
 */
import { useEffect, useRef } from 'react';
import TRNotification from '#/utils/notification';
import { useStaticState } from '#/utils/trHooks';
import styles from './index.less';
import { Modal } from 'antd';

const Index = ({ onPress, pens }) => {
  const chartRef = useRef(null);
  const staticState = useStaticState({
    graph: null,
    omList: ['接地', '连接线', '带电显示器'],
    numberObj: {},
    rowNumberObj: {},
  });
  useEffect(() => {
    const { Graph } = X6;
    const node = document.getElementById('relTree');
    staticState.graph = new Graph({
      container: node,
      autoResize: true,
      scaling: {
        min: 0.5,
        max: 1.5,
      },
      scroller: {
        enabled: true,
        pannable: true,
      },
      mousewheel: {
        enabled: true,
      },
      minimap: {
        enabled: true,
        container: document.getElementById('minimap'),
      },
    });
    setTimeout(() => {
      onHandlePens();
    }, 100);
    return () => {
      staticState.graph?.dispose();
    };
  }, [chartRef.current]);
  const onHandlePens = () => {
    const arr = [];
    const root = [];
    const ids = [];
    pens.forEach((j) => {
      if (!ids.includes(j.data?.sid)) {
        ids.push(j.data?.sid);
        if (!staticState.omList.includes(j.data?.deviceName ?? '') && !_.isEmpty(j.data ?? {})) {
          const oList = [];
          if ((j.data?.pid ?? 'undefined').includes('undefined')) {
            oList.push(`pid`);
          }
          const nI = { ...j, data: _.omit(j.data ?? {}, oList) };
          if (
            nI?.data?.pid === undefined ||
            pens.filter((j) => j.data.sid === nI?.data.pid).length === 0
          ) {
            root.push({ ...nI, data: _.omit(nI.data ?? {}, ['pid']) });
          } else {
            arr.push(nI);
          }
        }
      }
    });

    let q = root
      .map((n) => {
        const plist = [];
        let tmp = {};
        plist.push(n.data.sid);
        const al = onDeepArray(n.data.sid, _.cloneDeep(arr), 1, plist);
        if (al.length > 0) {
          tmp.child = al;
        }
        return { ...n, ...tmp, deep: 0 };
      })
      .sort((a, b) => (b?.child?.length ?? 0) - (a.child?.length ?? 0));

    onAddNode(q);
    onAddNode(q, true);
  };
  const onAddNode = (arr, isEdge, rowIndex = 0) => {
    arr.forEach((j, index) => {
      if (isEdge && j.data.pid) {
        staticState.graph.addEdge({
          shape: 'edge', // 指定使用何种图形，默认值为 'edge'
          source: j.data.sid,
          target: j.data.pid,
          attrs: {
            line: {
              stroke: '#A2B1C3',
              strokeWidth: 1,
              targetMarker: null,
            },
          },
        });
      } else {
        if (index > 0 && j.deep == 0) {
          staticState.numberObj[j.deep] = (staticState.rowNumberObj[index - 1] ?? 0) + 50;
        }
        if (index === 0 && j.deep > 0) {
          const r = staticState.rowNumberObj[rowIndex - 1] ?? 0;
          staticState.numberObj[j.deep] = r + 50;
        }
        let top = staticState.numberObj[j.deep] ?? 0;
        const str = j.data.deviceName ?? '';
        staticState.graph.addNode({
          id: j.data.sid,
          shape: 'rect', // 指定使用何种图形，默认值为 'rect'
          x: 250 * (j.deep + 1),
          y: Math.max(50, top),
          width: 180,
          height: 40,
          attrs: {
            body: {
              refWidth: '100%',
              refHeight: '100%',
              strokeWidth: 1,
              fill: '#EFF4FF',
              stroke: '#5F95FF',
            },
            label: {
              text: `${str}`,
              textWrap: {
                ellipsis: true,
                width: -10,
              },
              textAnchor: 'middle',
              textVerticalAnchor: 'middle',
              refX: '50%',
              refY: '50%',
            },
          },
        });
        top = top + 60;
        staticState.numberObj[j.deep] = top;
        staticState.rowNumberObj[j.deep === 0 ? index : rowIndex] = Math.max(
          staticState.rowNumberObj[j.deep === 0 ? index : rowIndex] ?? 0,
          top,
        );
      }
      if (j.child) {
        onAddNode(j.child, isEdge, j.deep === 0 ? index : rowIndex);
      }
    });
  };
  // 关闭弹窗
  const onCancel = () => {
    onPress({ index: 0 });
  };

  return (
    <Modal
      title={'设备关系图'}
      destroyOnClose={true}
      visible={true}
      width={'100vw'}
      centered={true}
      footer={null}
      onCancel={onCancel}
    >
      <div className={styles.container}>
        <div id={'relTree'} className={styles.container_tree} />
        <div id={'minimap'} className={styles.container_map} />
      </div>
    </Modal>
  );
};

class Chart {
  __key__ = '';
  show = (params) => {
    return new Promise((resolve) => {
      this.__key__ = String(Date.now());
      TRNotification.add({
        key: this.__key__,
        content: (
          <Index
            {...params}
            __key__={this.__key__}
            onPress={(reslt) => {
              TRNotification.remove(this.__key__);
              this.__key__ = '';
              resolve(reslt);
            }}
          />
        ),
        dismiss: this.dismiss,
        duration: null,
      });
    });
  };

  dismiss = () => {
    TRNotification.remove(this.__key__);
    this.__key__ = '';
  };
}
const chartModal = new Chart();
export default chartModal;

const onDeepArray = (nId, list = [], deep = 1, plist) => {
  const array = [];
  list.forEach((n) => {
    if (n.data.pid === nId && !plist.includes(n.data.sid)) {
      let tmp = {};
      plist.push(n.data.sid);
      const bList = onDeepArray(n.data.sid, _.cloneDeep(list), deep + 1, plist);
      if (bList.length > 0) {
        tmp.child = _.cloneDeep(bList);
      }
      array.push({ ..._.cloneDeep(n), ...tmp, deep: deep });
    }
  });
  return _.cloneDeep(array).sort((a, b) => (b?.child?.length ?? 0) - (a.child?.length ?? 0));
};
