/*
 * @Author leecmm
 * @Date 2022-02-21 15:34:17
 * @FilePath /Users/yangli/topology-react/src/config/index.tsx
 */
import { Topology, Options, Pen, deepClone, TopologyData } from '@topology/core';
import { EventType, Handler } from 'mitt';
import { flowPens } from '@topology/flow-diagram';
import { activityDiagram } from '@topology/activity-diagram';
import { classPens } from '@topology/class-diagram';
import { sequencePens, sequencePensbyCtx } from '@topology/sequence-diagram';
// import { register as registerEcharts } from '@topology/chart-diagram';
import { formPens } from '@topology/form-diagram';
import { EMIT_TYPE } from '@/pages/Sugar/helper';
import OpenModal from '../candy/components/openModal';
import _ from 'lodash';
import registerNode from '../candy/plugs/registerNode';
import { Table } from 'antd';
import CustomTable from '@/pages/Sugar/candy/registerComp/customTable';
import AntdSelect from '@/pages/Sugar/candy/registerComp/AntdSelect';
import ListItem from '../candy/registerComp/ListItem';
import SingleItem from '../candy/registerComp/SingleItem';
import ReturnButton from '../candy/registerComp/ReturnButton';

// 设置部分
export interface InitConfig {
  leftRenderList: [];
}

type ContextProps = 'edit' | 'preview';

/**
 * @export  用户配置项
 * @class UserConfig
 */
export class UserConfig {
  public topology: Topology | null = null;
  public context: ContextProps = 'edit';
  public current: HTMLElement | null = null;
  public translate: { x: number; y: number } = { x: 0, y: 0 };
  public topologyData: object = {};
  public pensData: { [key: string]: Pen[] } = {};
  public currentId: string = 'main';
  public canvasOptions: Options = {
    color: '#808080',
    hoverColor: '#e3e3e3',
    textColor: '#e3e3e3',
    activeColor: '#e3e3e3',
    rotateCursor: `${(window as any).publicPath ?? '/'}rotate.cur`,
    rule: true,
    background: '#222629',
    ruleColor: '#fff',
    drawingLineName: 'line',
    autoAnchor: true,
    fromArrow: '',
    toArrow: 'triangleSolid',
  };
  public previewCanvasOptions: Options = {
    color: '#808080',
    hoverColor: '#808080',
    textColor: '#808080',
    activeColor: '#808080',
    background: '#222629',
  };
  public pens: Pen[] = [];
  public cache: any = {};
  public bounding: any = {};
  public rightForceUpdate = () => {};
  public onForceUpdate = () => {};
  public onContextmenu = () => {};
  public onClick = () => {};
  public scaleTimer: any = null;
  public folderData: any = null;
  setContext(c: ContextProps) {
    this.context = c;
  }
  getTopology() {
    return this.topology;
  }
  getContainer() {
    return this.current;
  }
  getTopologyData() {
    return this.topologyData;
  }
  updateValue(pen: Pen, obj: object) {
    this.topology?.updateValue(pen, obj);
    this.topology?.render(Infinity);
  }
  onInitTopology(ref: HTMLElement) {
    if (!this.topology) {
      this.topology = new Topology(
        ref,
        this.context === 'edit' ? this.canvasOptions : this.previewCanvasOptions,
      );
      if (this.context === 'edit') {
        this.topology.on('*', (this.onHandlerTopology as unknown) as Handler);
      } else {
        Object.keys(EMIT_TYPE).forEach((key) => {
          this.topology?.on(EMIT_TYPE[key], (data) => {
            this.onCustomizeHandler(EMIT_TYPE[key], data);
          });
        });
      }
      this.current = ref;
      this.onRegisterTopology();
      this.onForceUpdate();
    }
  }
  onDestroyTopology() {
    this.topology?.destroy();
    if (this.context === 'edit') {
      this.topology?.off('*', (this.onHandlerTopology as unknown) as Handler);
    }
    this.cache = {};
    this.translate = { x: 0, y: 0 };
    this.topology = null;
    this.current = null;
    Object.keys(EMIT_TYPE).forEach((key) => {
      this.topology?.off(EMIT_TYPE[key], (data) => {
        this.onCustomizeHandler(EMIT_TYPE[key], data);
      });
    });
  }
  onRegisterTopology = () => {
    this.topology?.register(flowPens());
    this.topology?.register(activityDiagram());
    this.topology?.register(classPens());
    this.topology?.register(sequencePens());
    this.topology?.registerCanvasDraw(sequencePensbyCtx());
    // this.topology?.registerCanvasDraw(formPens()); 表单组件 禁用
    this.topology?.register({
      antdTable: registerNode(Table),
      customTable: registerNode(CustomTable),
      antdSelect: registerNode(AntdSelect),
      returnButton: registerNode(ReturnButton),
      listitem: registerNode(ListItem),
      singleitem: registerNode(SingleItem),
    });
  };
  onCustomizeHandler = async (event: string, data: any) => {
    switch (event) {
      case EMIT_TYPE.OPEN_MODAL:
        if (data?.pen?.id) {
          this.onChangeTopologyData(data?.pen?.id);
        }
        break;
      case EMIT_TYPE.CALL_BACK:
        this.onChangeTopologyData();
        break;
      default:
        break;
    }
  };
  onHandlerTopology = async (event: EventType, data: any) => {
    switch (event) {
      case EMIT_TYPE.OPEN_MODAL:
        let key = new Date().getTime() + '';
        await OpenModal.show(data, key);
        break;
      case 'scale':
        clearTimeout(this.scaleTimer);
        this.scaleTimer = setTimeout(() => {
          if (this.scaleTimer) {
            this.topology?.emit('scaleFn', { a: 1 });
          }
          this.scaleTimer = null;
        }, 300);
        break;
      case 'active':
        setTimeout(() => {
          this.rightForceUpdate();
        }, 300);
        break;
      case 'inactive':
        this.bounding = {};
        setTimeout(() => {
          this.rightForceUpdate();
        }, 300);
        break;
      case 'add':
        break;
      case 'contextmenu':
        this.bounding = data;
        this.onContextmenu();
        break;
      case 'click':
        this.onClick();
        break;
      case 'translate':
        this.translate = data;
        break;
      case 'translatePens':
      case 'resizePens':
      case 'rotatePens':
        this.rightForceUpdate();
        break;
      default:
        break;
    }
  };
  updateCache(obj: any = {}) {
    this.cache = { ...this.cache, ...obj };
  }
  onGetDataFormCache(keyVal: string = '') {
    return this.cache[keyVal];
  }
  setOptions(obj: any = {}) {
    this.topology?.setOptions(obj);
    this.topology?.render(Infinity);
    this.rightForceUpdate();
  }
  onInitTopologyData(obj: any = {}) {
    let data: { [key: string]: [] } = {};
    if (obj.topologyData) {
      data = obj.topologyData;
    } else if (obj.pens) {
      data.main = obj.pens;
    }
    this.topologyData = deepClone(_.omit(obj, ['topologyData', 'pens']));
    this.pensData = deepClone(data);
    this.onPenTopologyData();
  }
  onChangeTopologyData(id: string = 'main', isSelectChange?: boolean, currentSelectId?: string) {
    const topologyData = this.topology?.data();
    if (topologyData) {
      this.pensData[this.currentId] = deepClone(topologyData.pens);
      this.topologyData = deepClone(_.omit(topologyData, ['topologyData', 'pens']));
      //自定义select组件下拉选择时触发
      if (isSelectChange) {
        //当前分图数据
        const _pensData = deepClone(this.pensData[this.currentId]);
        // @ts-ignore
        const selectCmpPens = _pensData.filter(
          (item) => item.data.operation === 'partition' && item.data.id === currentSelectId,
        );
        if (this.pensData[id] === undefined) {
          //第一次切换页面时
          this.pensData[id] = [...selectCmpPens];
        } else {
          //select选择框位置改变时，其他页面当前组件也要更新
          const upadeSelectPensData = _.concat(
            // @ts-ignore
            this.pensData[id].filter((item) => item.data.operation !== 'partition'),
            selectCmpPens,
          );
          //切换下次分图的数据
          this.pensData[id] = upadeSelectPensData;
        }
      }
      this.onPenTopologyData(id);
      this.rightForceUpdate();
    }
  }
  onPenTopologyData(id: string = 'main') {
    this.currentId = id;
    try {
      // @ts-ignore
      this.topology?.open({ ...this.topologyData, pens: this.pensData[id] ?? [] });
      this.rightForceUpdate();
    } catch (e) {}
  }
  onCacheData() {
    let obj = { ...this.pensData };
    const topologyData = this.topology?.data() || {};
    // @ts-ignore
    obj[this.currentId] = topologyData.pens || [];
    return deepClone({ ..._.omit(topologyData, ['pens']), topologyData: obj });
  }
  setFolder(name: string | undefined = '', id: string = '', cutomName: string = '') {
    this.folderData = {
      name,
      id,
      cutomName,
    };
  }
  getFolder() {
    return this.folderData;
  }
}

export default UserConfig;
