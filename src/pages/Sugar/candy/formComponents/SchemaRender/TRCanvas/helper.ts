// import { config } from '@/layouts/BasicLayout';
// import type UserConfig from '@/pages/Sugar/config';

/*
 * @Author leecmm
 * @Date 2022-02-21 15:34:17
 * @FilePath /Users/yangli/topology-react/src/config/index.tsx
 */
import type { Options, TopologyData, LockState, Pen } from '@topology/core';
import { Topology, deepClone } from '@topology/core';
import { flowPens } from '@topology/flow-diagram';
import { activityDiagram } from '@topology/activity-diagram';
import { classPens } from '@topology/class-diagram';
import { sequencePens, sequencePensbyCtx } from '@topology/sequence-diagram';
import _ from 'lodash';
import type { AssemblyItemProps } from '@/pages/Sugar/candy/core/assembly';

export class UserConfig {
  public topology: Topology | null = null;
  public current: HTMLElement | null = null;
  public translate: { x: number; y: number; locked?: number } = { x: 0, y: 0 };
  public canvasOptions: Options = {
    background: '#fff',
  };
  public topologyData: Record<string | number, any> = { locked: 1 };
  public pens: AssemblyItemProps[] = [];
  public scaleTimer: any = null;
  getTopology() {
    return this.topology;
  }
  getContainer() {
    return this.current;
  }
  updateValue(pen: AssemblyItemProps, obj: object) {
    this.topology?.updateValue(pen as Pen, obj);
    this.topology?.render(Infinity);
  }
  onInitTopology(ref: HTMLElement, options: Options, pens: AssemblyItemProps[]) {
    if (!this.topology) {
      this.topology = new Topology(ref, { ...this.canvasOptions, ...options });
      this.current = ref;
      this.onRegisterTopology();
      this.onInitTopologyData(pens);
    }
  }
  onDestroyTopology() {
    this.translate = { x: 0, y: 0 };
    this.topology = null;
    this.current = null;
  }
  onClearTopology() {
    this.topology?.clear();
  }
  onAddTopologyPens(pens: AssemblyItemProps[], locked: LockState = 1) {
    let deepPens = deepClone(pens);
    if (!_.isArray(pens)) deepPens = [pens];
    this.topology?.addPens(deepPens as Pen[]);
    this.topology?.lock(locked);
    this.onCenterView();
  }
  // 注册
  onRegisterTopology = () => {
    this.topology?.register(flowPens());
    this.topology?.register(activityDiagram());
    this.topology?.register(classPens());
    this.topology?.register(sequencePens());
    this.topology?.registerCanvasDraw(sequencePensbyCtx());
  };

  setOptions(obj: any = {}) {
    this.topology?.setOptions(obj);
    this.topology?.resize();
  }
  onInitTopologyData(pens: AssemblyItemProps[]) {
    // @ts-ignore
    this.topology?.open({ ...this.topologyData, pens: deepClone(pens) } as TopologyData);
    this.topology?.fitView(true, 10);
    this.topology?.render(Infinity);
  }
  // 居中
  onCenterView() {
    this.topology?.centerView();
  }
  // 自适应
  onFitView() {
    this.topology?.fitView(true, 10);
  }
  // 缩小
  onReduce() {
    const scale = this.topology?.store.data.scale ?? 1;
    this.topology?.scale(scale - 0.1);
  }
  // 放大
  onPlus() {
    const scale = this.topology?.store.data.scale ?? 1;
    this.topology?.scale(scale + 0.1);
  }
}

export const highlightPen = (pen: AssemblyItemProps | undefined) => {
  const tx = pen?.x || 0 - 20;
  const ty = pen?.y || 0 - 20;
  const tw = pen?.width || 0 + 40;
  const th = pen?.height || 0 + 40;
  return {
    color: '#1890ff',
    text: '',
    rect: {
      width: tw,
      height: th,
    },
    anchors: [
      {
        id: '0',
        penId: 'trCanvasId',
        x: 0.5,
        y: 0,
      },
      {
        id: '1',
        penId: 'trCanvasId',
        x: 1,
        y: 0.5,
      },
      {
        id: '2',
        penId: 'trCanvasId',
        x: 0.5,
        y: 1,
      },
      {
        id: '3',
        penId: 'trCanvasId',
        x: 0,
        y: 0.5,
      },
    ],
    id: 'trCanvasId',
    // background: '#1890ff3b',
    // lineDash: [5, 5],
    paddingLeft: 10,
    paddingRight: 10,
    paddingTop: 10,
    paddingBottom: 10,
    name: 'square',
    width: tw,
    height: th,
    x: tx,
    y: ty,
    data: {},
    lineWidth: 1,
    fontSize: 12,
    lineHeight: 1.5,
    rotate: 0,
  };
};
