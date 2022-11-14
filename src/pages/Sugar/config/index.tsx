/*
 * @Author leecmm
 * @Date 2022-02-21 15:34:17
 * @FilePath: /src/pages/Sugar/config/index.tsx
 */
import { deepClone, Options, Pen, Topology, globalStore } from '@topology/core';
import { EventType, Handler } from 'mitt';
import { flowPens } from '@topology/flow-diagram';
import { activityDiagram } from '@topology/activity-diagram';
import { classPens } from '@topology/class-diagram';
import { sequencePens, sequencePensbyCtx } from '@topology/sequence-diagram';
import { EMIT_TYPE, OPERATION_TYPE } from '@/pages/Sugar/helper';
import OpenModal from '../candy/components/openModal';
import tAlert from '#/components/Alert';
import _ from 'lodash';
import registerNode, { clearNodes } from '../candy/plugs/registerNode';
import {
  AntdSelect,
  ControlHandle,
  DeviceCommunistatus,
  ProcessCircle,
  ReturnButton,
  SingleItem,
  DeviceInformation,
  UnitValue,
  Beeline,
  TagUnit,
  DynamicRighk,
  Battery,
  Terminal,
  WindTurbine,
  Load,
  SwitchGrid,
  GridConnectionPoint,
  PhotovoltaicIcon,
  ConditionerIcon,
} from '../candy/registerComp';
import emitter from '#/utils/events';
import LedgerDrawer from '@/pages/Sugar/candy/components/ledgerDrawer';
import { clearCacheData } from './helper';
import { onLedgerText, onSavePens, onProcessDeleteData } from '@/pages/Sugar/config/helper';
import pLoading from '#/components/PLoading';
import { onPasteHandle } from './extend';

// 设置部分
export interface InitConfig {
  leftRenderList: [];
}

type ContextProps = 'edit' | 'preview';

interface TrPen extends Pen {
  height?: number;
  width?: number;
  data?: { [key: string]: any };
  isLedger?: boolean;
}

interface CacheProps {
  [key: string]: TrPen[];
}

interface PartitionItemProps {
  id: string;
  label: string;
  value: string;
  formType: string;
}

/**
 * @export  用户配置项
 * @class UserConfig
 */
export class UserConfig {
  public topology: Topology | null = null;
  public context: ContextProps = 'edit';
  public isCopyFlag: boolean = false;
  public isControlCopyFlag: boolean = false;
  public isMqtt: boolean = false;
  public isControl: boolean = false;
  public operationType: OPERATION_TYPE = OPERATION_TYPE.DIAGRAM;
  public isImport: boolean = false;
  public mainReact: { width: number; height: number; x: number; y: number } = {
    width: 0,
    height: 0,
    x: 0,
    y: 0,
  };
  public mainSelectReact: { offsetX: number; offsetY: number; width: number; height: number } = {
    offsetX: 0,
    offsetY: 0,
    width: 0,
    height: 0,
  };
  public current: HTMLElement | null = null;
  public translate: { x: number; y: number } = { x: 0, y: 0 };
  public topologyData: Record<string | number, any> = {};
  public currentScale: number = 1;
  public isFistFlag: boolean = true;
  public pensData: CacheProps = {}; //分图的数据
  public isKeyControl: boolean = false;
  public globalStaticData: any = {}; //静态全局数据
  public globalData: CacheProps = {}; // data 属性为 isOverall 为 true 全局对象
  public partitionData: Record<string, PartitionItemProps> = {}; // 编辑时候的分图列表属性对象
  public currentId: string = 'main';
  public otherAttribute: Record<string, any> = {};
  public canvasOptions: Options = {
    color: '#808080',
    hoverColor: '#e3e3e3',
    textColor: '#e3e3e3',
    activeColor: '#e3e3e3',
    // disableScale: true, //	禁止画布缩放
    rotateCursor: `${(window as any).publicPath ?? '/'}rotate.cur`, //旋转控制点的鼠标样式
    rule: true,
    background: '#222629',
    ruleColor: '#fff',
    drawingLineName: 'line',
    autoAnchor: true,
    fromArrow: '',
    toArrow: '',
  };
  public previewCanvasOptions: Options = {
    color: '#808080',
    disableScale: true, //	禁止画布缩放
    disableTranslate: true, // 禁止画布移动
    hoverColor: '',
    textColor: '#808080',
    activeColor: '',
    activeBackground: '',
    background: '#222629',
  };
  public pens: Pen[] = [];
  public cache: any = {};
  public bounding: any = {};
  public boundData: any = {};
  public isSave: boolean = false;
  public isOtherSave: boolean = false;
  public rightForceUpdate = () => {};
  public onForceUpdate = () => {};
  public onControlChange = (event) => {};
  public onChangePart = () => {};
  public onHeaderForceUpdate = () => {};
  public onContextmenu = () => {};
  public onPreviewContextmenu = () => {}; // 预览右键
  public onClick = () => {};
  public onPeClick = () => {};
  public scaleTimer: any = null;
  private addTimer: any = null;
  private reviseTimer: any = null;
  public tianrunObj: any = {
    deviceId: [], // 设备信息
    tagName: [], // 点位列表
    assetList: [], // 设备分类
    isDraw: false, // 是否绘制
    assetByThirdclass: {}, // 关联设备信息
    listDataInfoLine: [], // 设备点位信息
  };
  private ledgerPen: TrPen = {};
  private isFater: boolean = true;
  setTianrunObj(obj: any = {}) {
    this.tianrunObj = { ...this.tianrunObj, ...deepClone(obj) };
  }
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
    const deepPen = deepClone({ ...pen, ...obj });
    const rect = this.topology?.getPenRect(deepPen);
    const coordinateObj = {}; // 关于坐标的对象
    Object.keys(deepPen).forEach((key) => {
      if (['width', 'height', 'x', 'y'].includes(key)) {
        coordinateObj[key] = deepPen[key] / this.currentScale || 0;
      }
    });
    this.topology?.setValue({ id: deepPen.id, ...coordinateObj, ...rect });
  }
  onInitTopology(
    ref: HTMLElement,
    operationType = OPERATION_TYPE.DIAGRAM,
    initTopologyOpts: Options,
  ) {
    this.operationType = operationType;
    if (!this.topology) {
      this.topology = new Topology(ref, {
        ...(this.context === 'edit' ? this.canvasOptions : this.previewCanvasOptions),
        ...(initTopologyOpts ?? {}),
      });
      if (this.context === 'edit') {
        document.addEventListener('paste', this.onPaste.bind(this));
        document.addEventListener('keydown', this.onKeyDown.bind(this));
        document.addEventListener('keyup', this.onKeyUp.bind(this));
        this.topology.on('*', (this.onHandlerTopology as unknown) as Handler);
        this.topology.beforeRemovePens = async (pens: TrPen[]) => {
          if (this.isImport) {
            return true;
          }
          const cIds: string[] = pens.map((n) => n?.id ?? '').filter((v) => v);
          let res = { index: 1 };
          let unitRes = { index: 1 };
          if (cIds.includes('main-select')) {
            res = await tAlert.show('删除组件会把相关分图内容删除,是否继续?');
          }
          if (res.index === 1) {
            let p: string[] = Object.keys(this.pensData);
            let to = _.union([...p, ...cIds]);
            if (to.length !== p.length + cIds.length) {
              res = await tAlert.show('删除组件会把相关分图内容删除,是否继续?');
            }
          }
          if ([OPERATION_TYPE.UNIT].includes(this.operationType)) {
            if (!this.isOtherSave && !this.isSave) {
              this.isSave = true;
              const pPens = this.topology?.data()?.pens.reduce((pre: any, acc: any) => {
                if (acc?.data?.pid) {
                  pre.push(acc.data.pid);
                }
                return pre;
              }, []);
              const isFater = _.find(pens, (v) => _.includes(pPens, v?.data?.sid));
              if (isFater) {
                this.isFater = false;
                res = await tAlert.show(
                  '该图元是其他图元的父级组件，请先将对应图元的父级组件进行调整',
                );
                if (res.index === 0) {
                  this.isSave = false;
                  return false;
                }
              }
              let islocationCode = false;
              this.topology?.data()?.pens?.forEach((v: any) => {
                if (v?.data?.locationCode) {
                  islocationCode = true;
                }
                v?.data?.subDevice?.forEach((o) => {
                  if (o?.locationCode) {
                    islocationCode = true;
                  }
                });
              });
              if (islocationCode) {
                res = await tAlert.show('将删除设备台账及设备位置');
                if (res.index === 0) {
                  this.isSave = false;
                  return false;
                }
              } else {
                res = await tAlert.show('是否确认删除？');
                if (res.index === 0) {
                  this.isSave = false;
                  return false;
                }
              }
              unitRes = { index: 0 };
            }
          }
          if ([OPERATION_TYPE.DIAGRAM].includes(this.operationType)) {
            if (this.isSave) return true;
            let isFater: any = false;
            const ledgerPen = _.find(pens, (e) => e?.isLedger);
            if (ledgerPen && !_.find(pens, (v) => v.id === this.ledgerPen.id)) {
              //@ts-ignore
              this.ledgerPen = ledgerPen;
              res = await tAlert.show('删除组件会把台账组件删除,是否继续?');
            }
            if (this.isFater) {
              this.isFater = false;
              const pPens = this.topology?.data().pens.reduce((pre: any, acc: any) => {
                if (acc?.data?.pid) {
                  pre.push(acc.data.pid);
                }
                return pre;
              }, []);
              isFater = _.find(pens, (v) => _.includes(pPens, v?.data?.sid)) ?? false;
              if (isFater) {
                this.isOtherSave = true;
                res = await tAlert.show(
                  '该图元是其他图元的父级组件，请先将对应图元的父级组件进行调整',
                );
              }
            }
            if (_.isEmpty(this.ledgerPen) && !this.isFater && !this.isOtherSave && !isFater) {
              this.isOtherSave = true;
              let islocationCode = false;
              pens?.forEach((v: any) => {
                if (v?.isLedger) {
                  if (v?.data?.locationCode) {
                    islocationCode = true;
                  }
                  v?.data?.subDevice?.forEach((o) => {
                    if (o?.locationCode) {
                      islocationCode = true;
                    }
                  });
                }
              });
              if (islocationCode) {
                res = await tAlert.show('将删除设备台账及设备位置');
              } else {
                res = await tAlert.show('是否确认删除？');
              }
            }
            if (res.index === 1 && (!_.isEmpty(this.ledgerPen) || !this.isFater)) {
              const ledgetPens = pens.filter((v) => v?.isLedger);
              onProcessDeleteData(ledgetPens);
            }
          }
          if (res.index === 0) {
            this.ledgerPen = {};
            this.isFater = true;
            this.isOtherSave = false;
            return false;
          }
          if (unitRes.index === 1) {
            this.isSave = false;
          }
          return true;
        };
        this.topology.beforeAddPens = async (pens: TrPen[]) => {
          if (this.isCopyFlag || this.isControlCopyFlag) {
            let flag = this.isControlCopyFlag;
            this.isCopyFlag = false;
            this.isControlCopyFlag = false;
            return onPasteHandle(pens, flag);
          }
          this.isCopyFlag = false;
          return true;
        };
      } else {
        this.topology.on('*', (this.onPreviewHandlerTopology as unknown) as Handler);
        Object.keys(EMIT_TYPE).forEach((key) => {
          this.topology?.on(EMIT_TYPE[key], (data) => {
            this.onCustomizeHandler(EMIT_TYPE[key], data);
          });
        });
      }
      // if (this.topologyCandy) this.topology.lock(1);
      this.topology.scale(this.currentScale ?? 1);
      this.current = ref;
      this.topologyData = deepClone({ ...this.topology.data() });
      this.onRegisterTopology();
      this.onForceUpdate();
      setTimeout(() => {
        this.topology?.resize();
      }, 300);
    }
  }
  onPaste() {
    this.isCopyFlag = true;
  }
  onKeyDown(e) {
    if ([17, 91].includes(e.keyCode)) {
      this.isKeyControl = true;
    }
  }
  onKeyUp(e) {
    if ([17, 91].includes(e.keyCode)) {
      this.isKeyControl = false;
    }
  }
  onDestroyTopology() {
    this.topology?.clear();
    this.topology?.destroy(true);
    if (this.context === 'edit') {
      this.topology?.off('*', (this.onHandlerTopology as unknown) as Handler);
      document.removeEventListener('paste', this.onPaste.bind(this));
      document.removeEventListener('keydown', this.onKeyDown.bind(this));
      document.removeEventListener('keyup', this.onKeyUp.bind(this));
    } else {
      this.topology?.off('*', (this.onPreviewHandlerTopology as unknown) as Handler);
    }
    this.onClearTopology();
    globalStore.canvasDraws = {};
    this.topology = null;
    this.isKeyControl = false;
    this.isControlCopyFlag = false;
    this.current = null;
    this.tianrunObj = {};
    this.operationType = OPERATION_TYPE.DIAGRAM;
    clearNodes();
    clearCacheData();
    Object.keys(EMIT_TYPE).forEach((key) => {
      this.topology?.off(EMIT_TYPE[key], (data) => {
        this.onCustomizeHandler(EMIT_TYPE[key], data);
      });
    });
  }
  onClearTopology(partEmpty: boolean = true) {
    this.translate = { x: 0, y: 0 };
    this.mainReact = { x: 0, y: 0, width: 0, height: 0 };
    this.pensData = {};
    this.pens = [];
    this.isControl = false;
    this.isMqtt = false;
    this.isFistFlag = true;
    this.cache = {};
    this.bounding = {};
    this.globalData = {};
    // 部分清空、默认全部
    if (partEmpty) {
      this.globalStaticData = {};
    }
    this.partitionData = {};
    this.currentScale = 1;
    this.isImport = false;
    this.isSave = false;
    this.isOtherSave = false;
    this.topologyData = {};
  }
  onRegisterTopology = () => {
    this.topology?.register(flowPens());
    this.topology?.register(activityDiagram());
    this.topology?.register(classPens());
    this.topology?.register(sequencePens());
    this.topology?.registerCanvasDraw(sequencePensbyCtx());
    // this.topology?.registerCanvasDraw(formPens()); 表单组件 禁用
    this.topology?.registerCanvasDraw({ processCircle: ProcessCircle }); // canvas组件
    this.topology?.registerCanvasDraw({ deviceInformation: DeviceInformation }); // canvas组件
    this.topology?.registerCanvasDraw({ unitValue: UnitValue }); // 单位数值 canvas组件
    this.topology?.registerCanvasDraw({ beeline: Beeline }); // 直线
    this.topology?.registerCanvasDraw({ tagUnit: TagUnit }); // 直线
    this.topology?.registerCanvasDraw({ dynamicRighk: DynamicRighk }); // 右键可控icon组件
    this.topology?.register({
      // @ts-ignore
      antdSelect: registerNode(AntdSelect),
      // @ts-ignore
      returnButton: registerNode(ReturnButton),
      // @ts-ignore
      singleitem: registerNode(SingleItem),
      // @ts-ignore
      deviceStatus: registerNode(DeviceCommunistatus),
      // @ts-ignore
      controlHandle: registerNode(ControlHandle),
      // @ts-ignore
      battery: registerNode(Battery), // 电池
      // @ts-ignore
      terminal: registerNode(Terminal), // 终端
      // @ts-ignore
      windTurbine: registerNode(WindTurbine), // 风机
      // @ts-ignore
      load: registerNode(Load), // 负荷
      // @ts-ignore
      switchGrid: registerNode(SwitchGrid), // 开关/并网
      // @ts-ignore
      photovoltaicIcon: registerNode(PhotovoltaicIcon), // 光伏图标
      // @ts-ignore
      gridConnectionPoint: registerNode(GridConnectionPoint), // 并网点
      // @ts-ignore
      conditioner: registerNode(ConditionerIcon), // 空调图标
    });
  };
  onCustomizeHandler = async (event: string, data: any) => {
    switch (event) {
      case EMIT_TYPE.OPEN_MODAL:
        if (data?.pen?.id) {
          if (this.context === 'edit') {
            setTimeout(() => {
              this.onChangeTopologyData(data?.pen?.id);
            }, 800);
            return;
          }
          // @ts-ignore
          const isDivision = this.topology?.data()?.division ?? true;
          if (!isDivision) return;
          this.onChangeTopologyData(data?.pen?.id);
        }
        break;
      case EMIT_TYPE.CALL_BACK:
        if (this.context === 'edit') {
          setTimeout(() => {
            this.onChangeTopologyData();
          }, 800);
          return;
        }
        this.onChangeTopologyData();
        break;
      default:
        break;
    }
  };
  onPreviewHandlerTopology = async (event: EventType, data: any) => {
    switch (event) {
      case 'enter':
        this.boundData = data;
        break;
      case 'leave':
        this.boundData = {};
        break;
      case 'contextmenu':
        if (!this.isControl) return;
        this.bounding = data;
        this.onPreviewContextmenu();
        break;
      case 'click':
        this.boundData = data.pen;
        this.onPeClick();
        this.onLedger(data);
        break;
      default:
        break;
    }
  };
  onLedger = async (data) => {
    const pen = data.pen;
    //@ts-ignore
    if (pen?.isLedger && (pen?.data?.assetnum || pen?.data?.subDevice?.length)) {
      let res: any = await LedgerDrawer.show({ ...pen.data, formContext: 'preview' });
      if (res.index === 0) return;
      const oldData = { ...pen.data };
      oldData?.subDevice?.forEach((p, i) => {
        p.locationCode = res?.data?.parts_information?.[i].location ?? p.locationCode;
        p.locationName = res?.data?.parts_information?.[i].location_desc ?? p.locationName;
      });
      this.topology?.setValue({
        id: pen.id,
        data: {
          ...oldData,
        },
      });
      clearCacheData();
      const findAssetPen = this.topology?.findOne(pen.data.did) ?? {}; // 关联的台账组件的进度条组件
      const findTekstkesto = (this.topology?.store?.data?.pens ?? []).find(
        // @ts-ignore
        (item) => item?.data?.relId === (pen?.data?.rid ?? findAssetPen?.data?.rid),
      );
      res = await onLedgerText(
        _.filter([pen, findAssetPen ?? {}, findTekstkesto ?? {}], (o) => !_.isEmpty(o)),
      );
      pLoading.show('请求中...');
      for (const pen of res?.pens ?? []) {
        this.topology?.setValue({
          id: pen.id,
          data: {
            ...pen.data,
          },
          text: pen.text,
        });
      }
      this.topology?.scale(1);
      setTimeout(async () => {
        res = await onSavePens();
        this?.topology?.fitView(true, 10);
        pLoading.dismiss();
      }, 500);
    }
  };
  onHandlerTopology = async (event: EventType, data: any) => {
    console.log(event, data);
    switch (event) {
      case EMIT_TYPE.OPEN_MODAL:
        let key = new Date().getTime() + '';
        await OpenModal.show(data, key);
        break;
      case 'scale':
        this.currentScale = data;
        clearTimeout(this.scaleTimer);
        this.scaleTimer = setTimeout(() => {
          if (this.scaleTimer) {
            this.topology?.emit('scaleFn', { a: 1 }, 'scaleFn');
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
        this.onHasPens();
        this.isRevise();
        if (this.operationType === OPERATION_TYPE.CONTROL) {
          this.onLineAnimation(data);
        }
        break;
      case 'contextmenu':
        this.bounding = data;
        this.onContextmenu();
        break;
      case 'click':
        this.onHasPens();
        this.onClick();
        break;
      case 'translate':
        this.translate = data;
        break;
      case 'translatePens':
        if (this.isKeyControl) {
          this.isControlCopyFlag = true;
        }
        this.rightForceUpdate();
        this.isRevise();
        break;
      case 'resizePens':
      case 'rotatePens':
        this.rightForceUpdate();
        this.isRevise();
        break;
      case 'delete':
        this.onHasPens();
        this.isRevise();
        const deepData = data.reduce((pre, acc) => {
          if (acc?.isLedger) {
            //是否有进度条
            const currurPen = this.topology?.findOne(acc?.data?.did);
            return [...pre, acc, currurPen ?? {}];
          }
          return [...pre, acc];
        }, []);
        // 将锁定的转为未锁定状态
        // .filter((n) => (n.locked ?? 0) !== 0)
        let array = deepClone(deepData).map((m) => {
          return { ...m, locked: 0 };
        });
        const dIds = _.compact(deepData.map((m) => m?.id)) ?? []; // 要删除的组件的ids
        //@ts-ignore
        this.partitionData = _.omit(this.partitionData, dIds);
        this.onDeleteGlobalItem(deepData.map((m) => m.id));
        //@ts-ignore
        this.pensData = _.omit(this.pensData, dIds);
        if (array.length > 0 && !_.isEqual(array, data)) {
          this.topology?.delete(array, true);
        }
        break;
      default:
        break;
    }
  };
  onLineAnimation(pens: Pen[]) {
    const lineItem = pens[0];
    const anchors =
      lineItem?.anchors?.filter((j) => {
        return j.connectTo !== undefined;
      }) ?? [];
    if (anchors.length === 2) {
      const fistPen = this.topology?.find(anchors[0]?.connectTo ?? '')?.[0],
        secondPen = this.topology?.find(anchors[1]?.connectTo ?? '')?.[0];
      if (fistPen && secondPen && fistPen.name !== secondPen.name) {
        const fList = [fistPen, secondPen].filter((n) =>
          ['terminal', 'battery'].includes(n?.name ?? ''),
        );
        if (fList.length === 2) {
          this.topology?.setValue({
            id: lineItem.id,
            animateCycle: Infinity,
            animateColor: '#30d485',
            animateLineDash: [5, 5],
            animateReverse: fistPen.name === 'terminal',
            animateSpan: 1,
            autoPlay: true,
            keepAnimateState: false,
            lineAnimateType: 1,
            lineWidth: 2,
            color: 'transparent',
          });
          this.topology?.startAnimate(lineItem.id);
        }
      }
    }
  }
  onHasPens = () => {
    clearTimeout(this.addTimer);
    this.addTimer = setTimeout(() => {
      if (this.addTimer) {
        this.topology?.emit('hasPens', 1, 'hasPens');
        emitter.emit('TRQuitStuitState');
      }
      this.addTimer = null;
    }, 300);
  };
  // 是否修改画布
  isRevise = () => {
    clearTimeout(this.reviseTimer);
    this.reviseTimer = setTimeout(() => {
      if (this.reviseTimer) {
        this.topology?.emit('isRevise', true, 'isRevise');
      }
      this.reviseTimer = null;
    }, 300);
  };
  updateCache(obj: any = {}) {
    this.cache = deepClone({ ...this.cache, ...obj });
  }
  onGetDataFormCache(keyVal: string = '') {
    return this.cache[keyVal];
  }
  setOptions(obj: any = {}) {
    this.topology?.setOptions(obj);
    this.topology?.resize();
    this.rightForceUpdate();
  }

  /**
   * 初始化数据
   * @param obj 数据对象
   */
  onInitTopologyData(obj: any = {}) {
    let data: { [key: string]: [] } = {};
    if (obj.topologyData) {
      data = obj.topologyData;
    } else if (obj.pens) {
      data.main = obj.pens;
    }
    this.topologyData = deepClone(
      _.omit({ ...obj, locked: this.context === 'edit' ? 0 : 1 }, ['topologyData', 'pens']),
    );
    this.pensData = deepClone(data);
    this.currentScale = obj?.scale ?? 1;
    this.globalData = deepClone(obj.globalData ?? {});
    this.partitionData = deepClone(obj.partitionData ?? {});
    this.onPenTopologyData();
  }

  /**
   * 根据分图id 切换分图数据
   * @param id 组件的唯一表示 id
   */
  onChangeTopologyData(id: string = 'main', initialState: boolean = false) {
    this.topology?.scale(1);
    const topologyData = this.topology?.data();
    if (topologyData) {
      if (this.context === 'edit') {
        this.pensData[this.currentId] = deepClone(
          topologyData.pens.filter((n) => n.id !== 'teabag'),
        );
        Object.keys(this.pensData).forEach((ckey) => {
          this.pensData[ckey] = deepClone(
            this.pensData[ckey].filter((n) => !(n?.data?.isOverall ?? false)),
          );
        });
      }
      if (this.context === 'edit' && this.currentId === 'main') {
        //@ts-ignore
        const { width, height, x, y } = this.topology?.getRect();
        this.mainReact = { width, height, x, y };
        this.handleSelectReact();
        // @ts-ignore
      }
      if (!this.isFistFlag && this.currentId !== 'main' && this.context === 'edit') {
        const mainSelect = this.topology?.findOne('main-select');
        const teabagPen = this.topology?.findOne('teabag');
        if (mainSelect && teabagPen) {
          this.mainSelectReact = {
            // @ts-ignore
            offsetX: teabagPen.x - mainSelect.x,
            // @ts-ignore
            offsetY: teabagPen.y - mainSelect.y,
            width: mainSelect?.width || 0,
            height: mainSelect?.height || 0,
          };
        }
      }
      this.onPenTopologyData(id, initialState);
      this.onHeaderForceUpdate();
    }
  }
  handleSelectReact() {
    // @ts-ignore
    const mainSelect: TrPen = this.topology?.findOne('main-select');
    this.mainSelectReact = {
      // @ts-ignore
      offsetX: this.mainReact.x - mainSelect?.x || 0,
      // @ts-ignore
      offsetY: this.mainReact.y - mainSelect?.y || 0,
      width: mainSelect?.width || 0,
      height: mainSelect?.height || 0,
    };
  }
  onInitGlobalData(
    obj: CacheProps | { [s: string]: readonly never[] } | ArrayLike<readonly never[]>,
  ) {
    let array = _.flatten(Object.values(obj));
    array.forEach((n) => {
      if (n?.id && n?.data?.isOverall === true) {
        this.globalData[n?.id] = deepClone(n);
      }
    });
    return Object.values(this.globalData);
  }
  onCreatPartition(item: PartitionItemProps) {
    this.partitionData[item.id] = deepClone(item);
  }
  onDeletePartition(ids: string[] = []) {
    if (!ids.includes('main-select')) {
      this.pensData = _.omit(this.pensData, ids ?? []);
      this.partitionData = _.omit(this.partitionData, ids ?? []);
    }
    this.onHeaderForceUpdate();
  }
  onCreatGlobalItem(data: { [key: string]: any }) {
    if (data?.id === 'main-select') {
      //特殊处理切换框
      this.partitionData = _.omit(
        this.partitionData,
        Object.values(this.partitionData)
          .filter((n) => n.formType === 'main-select')
          .map((n) => n.id),
      );
      (data?.data?.dataSource ?? []).forEach((m: PartitionItemProps) => {
        this.partitionData[m.value] = {
          ...m,
          id: m.value,
          formType: 'main-select',
        };
      });
      this.pensData = _.omit(this.pensData, data?.other?.dataSource?.removeIds ?? []);
    }
    // @ts-ignore
    this.globalData[data?.id] = data;
    if (this.currentId !== 'main' && this.pensData[this.currentId] === undefined) {
      this.onPenTopologyData();
    }
    this.onHeaderForceUpdate();
  }
  onDeleteGlobalItem(ids: string[] = []) {
    if (ids.includes('main-select')) {
      //特殊处理切换框
      const pIds = Object.values(this.partitionData)
        .filter((n) => n.formType === 'main-select')
        .map((n) => n.id);
      this.partitionData = _.omit(this.partitionData, pIds);
      this.pensData = _.omit(
        this.pensData,
        pIds.filter((k) => k !== 'main'),
      );
      if (this.currentId !== 'main' && this.pensData[this.currentId] === undefined) {
        this.onPenTopologyData();
      }
    }
    this.globalData = deepClone(_.omit(this.globalData, ids));
    this.onHeaderForceUpdate();
  }
  onTeabagPen(context = 'edit', x: number = this.mainReact.x, y: number = this.mainReact.y) {
    return {
      name: 'rectangle',
      id: 'teabag',
      visible: true,
      background: 'transparent',
      x: x,
      y: y,
      width: this.mainReact.width,
      height: this.mainReact.height,
      locked: 10,
      lineDash: [5, 5],
      color: context === 'edit' ? '#f8e71c' : 'transparent', //transparent
    };
  }
  onPenTopologyData(id: string = 'main', initialState: boolean = false) {
    this.currentId = id;
    try {
      const mainSelect =
        (this.partitionData[id]?.formType === 'main-select'
          ? this.onInitGlobalData(this.pensData)
          : [])?.[0] || {};
      let array = [];
      if (this.currentId !== 'main') {
        // @ts-ignore
        array.push(...this.onTeabagRect(this.pensData[id], mainSelect));
      } else {
        // @ts-ignore
        this.isFistFlag ? array.push(mainSelect) : array.push(this.handelSelect(mainSelect));
      }
      array = array.filter((v) => !_.isEmpty(v));
      if (this.context === 'preview') {
        array = array.filter((v: any) => v.id !== 'teabag');
      }
      let lPens = _.unionBy(_.concat(array, this.pensData[id] ?? []), 'id');
      if (this.context === 'preview') {
        lPens = lPens.map((j) => {
          let obj: Record<string, any> = {};
          if (j.name === 'line') {
            obj.locked = 10;
          }
          return { ...j, ...obj };
        });
      }
      // @ts-ignore
      this.topology?.open({
        ...deepClone(
          this.context === 'preview' || this.isFistFlag ? this.topologyData : this.topology?.data(),
        ),
        ...(this.isFistFlag ? this.otherAttribute : {}),
        pens: deepClone(lPens),
      });
      if (this.currentId === 'main' && this.mainReact.width === 0) {
        // @ts-ignore
        const { width, height, x, y } = this.topology?.getRect();
        this.mainReact = { width, height, x, y };
        this.handleSelectReact();
      }
      if (this.context === 'edit') {
        this?.topology?.centerView();
        this.rightForceUpdate();
      }
      this.isFistFlag = false;
      !initialState && this?.topology?.fitView(true, 10);
      this.onChangePart && this.onChangePart();
    } catch (e) {}
  }
  onCacheData() {
    let obj = { ...this.pensData };
    let topologyData = this.topology?.data() ?? {};
    // @ts-ignore
    obj[this.currentId] = deepClone((topologyData?.pens || []).filter((n) => n.id !== 'teabag'));
    this.onInitGlobalData(obj);
    Object.keys(obj).forEach((ckey) => {
      obj[ckey] = obj[ckey]
        .filter((n) => {
          // @ts-ignore
          // if (isNaN(n.x) || _.isUndefined(n.x)) return false;
          return !(n?.data?.isOverall ?? false);
        })
        .map((n) => {
          // @ts-ignore
          if (_.isNil(n.x) || !n.x) {
            return { name: n.name || '', data: n.data ?? {}, id: n.id };
          }
          return { ...n, data: _.omit(n.data ?? {}, [n?.statusKey ?? 'status']) };
        });
    });
    Object.keys(topologyData).forEach((key) => {
      if (['x', 'y'].includes(key)) {
        topologyData[key] = isNaN(topologyData[key]) ? 0 : topologyData[key];
      }
    });
    // @ts-ignore
    return deepClone({
      ..._.omit(topologyData, ['pens']),
      topologyData: obj,
      scale: this.currentScale,
      globalData: deepClone(this.globalData),
      partitionData: deepClone(this.partitionData),
    });
  }
  onTeabagRect(pens: TrPen[], mainSelect: TrPen) {
    const deepPens = _.filter(
      deepClone(pens),
      (n: { id: string }) => !['teabag', 'main-select'].includes(n.id),
    );
    if (!_.isEmpty(deepPens)) {
      // @ts-ignore
      const minX: number = _.min(deepPens.map((o) => o.x));
      // @ts-ignore
      const minY: number = _.min(deepPens.map((o) => o.y));
      // @ts-ignore
      const maxX: number = _.max(deepPens.map((o) => _.add(o.x, o.width)));
      // @ts-ignore
      const maxY: number = _.max(deepPens.map((o) => _.add(o.y, o.hieght)));
      // @ts-ignore
      const center = { x: _.divide(_.add(minX + maxX), 2), y: _.divide(_.add(minY + maxY), 2) };
      const x = _.subtract(center.x, _.divide(this.mainReact.width, 2));
      const y = _.subtract(center.y, _.divide(this.mainReact.height, 2));
      if (_.isEmpty(mainSelect)) {
        return [this.onTeabagPen(this.context, x, y)];
      }
      return [this.onTeabagPen(this.context, x, y), this.handelSelect(mainSelect, x, y)];
    }
    if (_.isEmpty(mainSelect)) {
      return [this.onTeabagPen(this.context)];
    }
    return [this.onTeabagPen(this.context), this.handelSelect(mainSelect)];
  }
  // 处理下拉框位置，x，y轴位置
  handelSelect(pen: TrPen, offsetX: number = this.mainReact.x, offsetY: number = this.mainReact.y) {
    return {
      ...pen,
      x: offsetX - this.mainSelectReact.offsetX,
      y: offsetY - this.mainSelectReact.offsetY,
      width: this.mainSelectReact.width,
      height: this.mainSelectReact.height,
    };
  }
}

export default UserConfig;
