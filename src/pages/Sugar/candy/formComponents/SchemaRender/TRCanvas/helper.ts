// import { config } from '@/layouts/BasicLayout';
// import type UserConfig from '@/pages/Sugar/config';

/*
 * @Author leecmm
 * @Date 2022-02-21 15:34:17
 * @FilePath /Users/yangli/topology-react/src/config/index.tsx
 */
import type { Options, Pen, TopologyData, LockState } from '@topology/core';
import { Topology, deepClone } from '@topology/core';
import { flowPens } from '@topology/flow-diagram';
import { activityDiagram } from '@topology/activity-diagram';
import { classPens } from '@topology/class-diagram';
import { sequencePens, sequencePensbyCtx } from '@topology/sequence-diagram';
import _ from 'lodash';

export class UserConfig {
  public topology: Topology | null = null;
  public current: HTMLElement | null = null;
  public translate: { x: number; y: number; locked?: number } = { x: 0, y: 0, locked: 1 };
  public canvasOptions: Options = {
    color: '#808080',
    hoverColor: '#808080',
    textColor: '#808080',
    activeColor: '#808080',
    background: '#fff',
  };
  public pens: Pen[] = [];
  public scaleTimer: any = null;
  getTopology() {
    return this.topology;
  }
  getContainer() {
    return this.current;
  }
  updateValue(pen: Pen, obj: object) {
    this.topology?.updateValue(pen, obj);
    this.topology?.render(Infinity);
  }
  onInitTopology(ref: HTMLElement, options: Options, pens: Pen[]) {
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
  onAddTopologyPens(pens: Pen[], locked: LockState = 1) {
    let deepPens = deepClone(pens);
    if (!_.isArray(pens)) deepPens = [pens];
    this.topology?.addPens(deepPens);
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
  onInitTopologyData(pens: Pen[]) {
    const topologyData = this.topology?.store.data;
    this.topology?.open({ ...topologyData, pens: deepClone(pens) } as TopologyData);
    this.topology?.centerView();
    this.topology?.render(Infinity);
  }
  // 居中
  onCenterView() {
    this.topology?.centerView();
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

export const highlightPen = (pen: Pen | undefined) => {
  const tx = pen?.x || 0 - 20;
  const ty = pen?.y || 0 - 20;
  const tw = pen?.width || 0 + 40;
  const th = pen?.height || 0 + 40;
  return {
    text: '',
    rect: {
      width: tw,
      height: th,
    },
    id: 'trCanvasId',
    color: '#ff0000',
    background: '#fb00003b',
    lineDash: [5, 5],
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
