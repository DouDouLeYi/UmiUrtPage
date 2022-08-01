import React, { Fragment } from 'react';
import { Button, Input, Popover, Upload, message } from 'antd';
import JTopo from '../utils/jtopo.js';
import styles from './index.less';
import Electricity_legend from '../components/Electricity_legend';
import Voltage_legend from '../components/Voltage_legend';
import { getAssetsWindowMessage, getAssetWorkTracking } from '@/services/crystalball';
import { HttpCode } from '#/utils/contacts';
import { uploadBackgroudImage, saveBackgroudImage } from '@/services/crystalball';
import {
  NBQ_DL,
  NBQ_DY,
  HLX_DL,
  HLX_DY,
  VOLTAGE_COLOR,
  ELECTRICITY_COLOR,
  NBQ_ERROR,
  NBQ_PLAN,
  NBQ_WAIT,
  NBQ_BREAK,
  HLX_ERROR,
  HLX_PLAN,
  HLX_WAIT,
  HLX_BREAK,
  TIPDATA,
  ELECTRICITY_NUM,
  VOLTAGE_NUM,
  POSITIONICON,
} from '../helper.js';
import { MENUICON, SETTRING_INPUT } from './helper';
import PropTypes from 'prop-types';
import zhinanzhen from '@/assets/img/crystalBall/zhinanzhen.png';
import { GetFileBase64 } from '@/utils/utils';
import { getDvaApp } from 'umi';
import Message from '#/components/Message';

var _CANVAS = '',
  _STRAGE = '',
  _SCENE = '';

class PhotovoltaicBody extends React.Component {
  constructor() {
    super();
    this.state = {
      stage: '',
      name: 'a',
      age: '10',
      position: [],
      allSensors: [],
      zc_height: 32,
      zc_width: 50,
      nb_height: 32,
      nb_width: 50,
      view: true,
      nodeX: 0,
      nodeY: 0,
      tipVisible: false,
      nodeState: [],
      CrystalBallData: [],
      nodeDetail: {},
      isDebug: true,
      isTiaoShi: false,
      smaClass: true,
      newBgImgInfo: {},
      a: '',
    };
    this._lastNode = null;
  }
  // 判断缩放比例
  _sceneHandler() {
    _SCENE.addEventListener('mousedrag', (e) => {
      if (!e.target) {
        _CANVAS.style.cursor = 'pointer';
      }
    });
    _SCENE.addEventListener('mouseup', (e) => {
      if (!e.target) {
        _CANVAS.style.cursor = 'defaulter';
      }
    });
  }
  componentWillUnmount() {
    _SCENE && _SCENE.clear() && _STRAGE.clear();
    _CANVAS = _STRAGE = _SCENE = '';
  }

  getBase64Image(src) {
    let canvas = document.createElement('canvas');
    let img = new Image();
    img.crossOrigin = 'Anonymous';
    let ctx = canvas.getContext('2d');
    img.src = src;
    return new Promise((resolve) => {
      img.onload = () => {
        canvas.width = img.width * 6;
        canvas.height = img.height * 6;
        ctx.drawImage(img, 0, 0);
        let url = canvas.toDataURL();
        resolve(url);
      };
    });
  }

  // 画布创建函数 根据不同值 不同状态等进行不同画布的渲染
  async _creatNode_(CrystalBallData, first, other) {
    try {
      let {
        showNum,
        view,
        menuDefault,
        localtionImg,
        bgImgWidth,
        bgImgHeight,
        bgImgStartX,
        bgImgStartY,
      } = this.props.data;
      this.setState({
        CrystalBallData: CrystalBallData,
      });
      if (CrystalBallData) {
        let { zc_width, zc_height } = this.state;
        if (first || other) {
          var stage = _STRAGE;
          var scene = _SCENE;
          if (scene) {
            scene.clear();
            stage.eagleEye.visible = true;
            scene.backgroundColor = '36, 38, 41';
            scene.alpha = 1;
          }
        }
        var nodeArr = _STRAGE ? _STRAGE.find('node') : [];
        for (var i = 0; i < CrystalBallData.length; i++) {
          var firstnode = '';
          if (first || other) {
            firstnode = new JTopo.Node(' ');
            nodeArr = [];
            firstnode.canClick = true;
            firstnode.borderWidth = 1; // 边框的宽度
            firstnode.borderColor = '255,255,255'; //边框颜色
            firstnode.setSize(
              zc_width * CrystalBallData[i].width - 3,
              zc_height * CrystalBallData[i].height - 3,
            );
            firstnode.zIndex = 100;
          } else {
            firstnode = '';
          }
          var node = firstnode || nodeArr[i];

          if (
            (CrystalBallData[i].smaClass == 'E02I1' || CrystalBallData[i].smaClass == 'E02I2') &&
            view == true
          ) {
            node.text = ' ';
            node.fontColor = '0,0,0';
            let electricCurrent = CrystalBallData[i].electricCurrent;
            switch (true) {
              case electricCurrent <= ELECTRICITY_NUM[0]:
                node.setImage(NBQ_DL[2], true);
                break;
              case ELECTRICITY_NUM[0] < electricCurrent && electricCurrent <= ELECTRICITY_NUM[1]:
                node.setImage(NBQ_DL[3], true);
                break;
              case ELECTRICITY_NUM[1] < electricCurrent && electricCurrent <= ELECTRICITY_NUM[2]:
                node.setImage(NBQ_DL[4], true);
                break;
              case ELECTRICITY_NUM[2] < electricCurrent && electricCurrent <= ELECTRICITY_NUM[3]:
                node.setImage(NBQ_DL[5], true);
                break;
              case ELECTRICITY_NUM[3] < electricCurrent:
                node.setImage(NBQ_DL[6], true);
                break;
            }
          } else if (
            (CrystalBallData[i].smaClass == 'E02I1' || CrystalBallData[i].smaClass == 'E02I2') &&
            view == false
          ) {
            let voltage = CrystalBallData[i].voltage;

            switch (true) {
              case voltage <= VOLTAGE_NUM[0]:
                node.setImage(NBQ_DY[2], true);
                break;
              case VOLTAGE_NUM[0] < voltage && voltage <= VOLTAGE_NUM[1]:
                node.setImage(NBQ_DY[3], true);
                break;
              case VOLTAGE_NUM[1] < voltage && voltage <= VOLTAGE_NUM[2]:
                node.setImage(NBQ_DY[4], true);
                break;
              case VOLTAGE_NUM[2] < voltage && voltage <= VOLTAGE_NUM[3]:
                node.setImage(NBQ_DY[5], true);
                break;
              case VOLTAGE_NUM[3] < voltage:
                node.setImage(NBQ_DY[6], true);
                break;
            }
          } else if (CrystalBallData[i].smaClass == 'E02J1' && view == true) {
            let electricCurrent = CrystalBallData[i].electricCurrent;
            switch (true) {
              case electricCurrent <= ELECTRICITY_NUM[0]:
                node.setImage(HLX_DL[2], true);
                break;
              case ELECTRICITY_NUM[0] < electricCurrent && electricCurrent <= ELECTRICITY_NUM[1]:
                node.setImage(HLX_DL[3], true);
                break;
              case ELECTRICITY_NUM[1] < electricCurrent && electricCurrent <= ELECTRICITY_NUM[2]:
                node.setImage(HLX_DL[4], true);
                break;
              case ELECTRICITY_NUM[2] < electricCurrent && electricCurrent <= ELECTRICITY_NUM[3]:
                node.setImage(HLX_DL[5], true);
                break;
              case ELECTRICITY_NUM[3] < electricCurrent:
                node.setImage(HLX_DL[6], true);
                break;
            }
          } else if (CrystalBallData[i].smaClass == 'E02J1' && view == false) {
            let voltage = CrystalBallData[i].voltage;
            switch (true) {
              case voltage <= VOLTAGE_NUM[0]:
                node.setImage(HLX_DY[2], true);
                break;
              case VOLTAGE_NUM[0] < voltage && voltage <= VOLTAGE_NUM[1]:
                node.setImage(HLX_DY[3], true);
                break;
              case VOLTAGE_NUM[1] < voltage && voltage <= VOLTAGE_NUM[2]:
                node.setImage(HLX_DY[4], true);
                break;
              case VOLTAGE_NUM[2] < voltage && voltage <= VOLTAGE_NUM[3]:
                node.setImage(HLX_DY[5], true);
                break;
              case VOLTAGE_NUM[3] < voltage:
                node.setImage(HLX_DY[6], true);
                break;
            }
          }
          if (CrystalBallData[i].smaClass == 'E02I1' || CrystalBallData[i].smaClass == 'E02I2') {
            switch (CrystalBallData[i].status) {
              case 'fault':
                node.setImage(NBQ_ERROR, true);
                break;
              case 'shutDown':
                node.setImage(NBQ_PLAN, true);
                break;
              case 'standby':
                node.setImage(NBQ_WAIT, true);
                break;
              case 'comloss':
                node.setImage(NBQ_BREAK, true);
                break;
            }
          } else if (CrystalBallData[i].smaClass == 'E02J1') {
            switch (CrystalBallData[i].status) {
              case 'fault':
                node.setImage(HLX_ERROR, true);
                break;
              case 'shutDown':
                node.setImage(HLX_PLAN, true);
                break;
              case 'standby':
                node.setImage(HLX_WAIT, true);
                break;
              case 'comloss':
                node.setImage(HLX_BREAK, true);
                break;
            }
          }
          if (showNum) {
            node.fillColor = '255,255,255';
            if (CrystalBallData[i].smaClass == 'E02I1' || CrystalBallData[i].smaClass == 'E02I2') {
              node.text = ' ';
            } else if (CrystalBallData[i].smaClass == 'E02L1' && view) {
              node.text =
                CrystalBallData[i].electricCurrent != null
                  ? CrystalBallData[i].electricCurrent + 'A'
                  : '-';
            } else if (CrystalBallData[i].smaClass == 'E02L1' && !view) {
              node.text =
                CrystalBallData[i].voltage != null ? CrystalBallData[i].voltage + 'V' : '-';
            } else {
              node.text = ' ';
            }

            if (view) {
              node.fontColor = '33,150,83';
              switch (CrystalBallData[i].status) {
                case 'run':
                  node.borderColor = '33,150,83';
                  break;
                case 'fault':
                  node.borderColor = '235,87,87';
                  node.fontColor = '235,87,87';
                  break;
                case 'shutDown':
                  node.borderColor = '242,153,74';
                  node.fontColor = '242,153,74';
                  break;
                case 'standby':
                  node.borderColor = '165,124,219';
                  node.fontColor = '165,124,219';
                  break;
                case 'comloss':
                  node.borderColor = '189,189,189';
                  node.fontColor = '189,189,189';
                  break;
                default:
                  node.borderColor = '189,189,189';
                  node.fontColor = '189,189,189';
              }
              if (
                CrystalBallData[i].smaClass == 'E02I1' ||
                CrystalBallData[i].smaClass == 'E02I2'
              ) {
                node.fontColor = '0,0,0';
              }
            } else {
              node.fontColor = '95,128,183';

              switch (CrystalBallData[i].status) {
                case 'run':
                  node.borderColor = '95,128,183';
                  break;
                case 'fault':
                  node.borderColor = '235,87,87';
                  node.fontColor = '235,87,87';

                  break;
                case 'shutDown':
                  node.borderColor = '242,153,74';
                  node.fontColor = '242,153,74';
                  break;
                case 'standby':
                  node.borderColor = '165,124,219';
                  node.fontColor = '165,124,219';
                  break;
                case 'comloss':
                  node.borderColor = '189,189,189';
                  node.fontColor = '189,189,189';
                  break;
              }
              if (
                CrystalBallData[i].smaClass == 'E02I1' ||
                CrystalBallData[i].smaClass == 'E02I2'
              ) {
                node.fontColor = '0,0,0';
              }
            }
          } else {
            if (
              !(CrystalBallData[i].smaClass == 'E02I1' || CrystalBallData[i].smaClass == 'E02I2')
            ) {
              node.text = ' ';
            }

            // node.borderColor = '0,0,0';
            if (view) {
              switch (CrystalBallData[i].status) {
                case 'run':
                  // eslint-disable-next-line no-case-declarations
                  let electricCurrent = CrystalBallData[i].electricCurrent;
                  if (electricCurrent > ELECTRICITY_NUM[ELECTRICITY_NUM.length - 2]) {
                    node.fillColor = ELECTRICITY_COLOR[ELECTRICITY_COLOR.length - 1];
                  } else {
                    node.fillColor =
                      ELECTRICITY_COLOR[Math.floor(electricCurrent / 2)] ?? ELECTRICITY_COLOR[0];
                  }
                  break;
                case 'fault':
                  node.fillColor = '235,87,87';
                  break;
                case 'shutDown':
                  node.fillColor = '242,153,74';
                  break;
                case 'standby':
                  node.fillColor = '165,124,219';
                  break;
                case 'comloss':
                  node.fillColor = '189,189,189';
                  break;
                default:
                  node.fillColor = '255,255,255';
                // node.setImage(helper[5],true)
              }
              node.borderColor = '255,255,255';
            } else {
              switch (CrystalBallData[i].status) {
                case 'run':
                  // eslint-disable-next-line no-case-declarations
                  let voltage = CrystalBallData[i].voltage;
                  if (voltage > VOLTAGE_NUM[VOLTAGE_NUM.length - 2]) {
                    node.fillColor = VOLTAGE_COLOR[VOLTAGE_COLOR.length - 1];
                  } else {
                    node.fillColor = VOLTAGE_COLOR[Math.floor(voltage / 100)] ?? VOLTAGE_COLOR[0];
                  }
                  break;
                case 'fault':
                  node.fillColor = '235,87,87';
                  break;
                case 'shutDown':
                  node.fillColor = '242,153,74';
                  break;
                case 'standby':
                  node.fillColor = '165,124,219';
                  break;
                case 'comloss':
                  node.fillColor = '189,189,189';
                  break;
                default:
                  node.fillColor = '255,255,255';
                // node.setImage(helper[5],true)
              }
              node.borderColor = '255,255,255';
            }
          }

          if (first || other) {
            var y = CrystalBallData[i].x * zc_height;
            var x = CrystalBallData[i].y * zc_width;
            node.setLocation(x - 25, y + 70);
            node.shadow = false;
            node.dragable = false;
            node.font = '12px,PingFang SC';
            node.showSelected = false;
            node.textPosition = 'Middle_Center';
            this._nodeClickHandler(node, i);
            if (
              CrystalBallData[i].smaClass == 'E02I1' ||
              CrystalBallData[i].smaClass == 'E02I2' ||
              CrystalBallData[i].smaClass == 'E02J1'
            ) {
              node.borderWidth = 0; // 边框的宽度
              node.ifBorder = true;
            }

            scene.add(node);
          }
        }

        if (first || other) {
          this._lastNode = new JTopo.AnimateNode('container');
          // 东山精密光伏电站
          if (menuDefault == 309) {
            this._lastNode.setLocation(-230, -80);
            this._lastNode.setSize(6000, 2500);
          } else if (menuDefault == 4429) {
            this._lastNode.setLocation(0, 0);
            this._lastNode.setSize(2500, 1500);
          } else if (menuDefault === 4384) {
            // 徐工  706, 386
            this._lastNode.setLocation(0, 0);
            this._lastNode.setSize(3388, 1852);
          } else if (menuDefault === 4404) {
            // 聊城城南
            this._lastNode.setLocation(0, 0);
            this._lastNode.setSize(2471, 1361);
          } else if (menuDefault === 4408) {
            // 聊城高薪
            this._lastNode.setLocation(0, 0);
            this._lastNode.setSize(2612, 1428);
          } else if (menuDefault === 4498) {
            // 东方国际  1745 1012
            this._lastNode.setLocation(0, 0);
            this._lastNode.setSize(2612, 1428);
          } else if (menuDefault === 4483) {
            // 江苏超美斯
            this._lastNode.setLocation(-800, -450);
            this._lastNode.setSize(1712, 1780);
          } else if (menuDefault === 4455) {
            // 临朐荣怀
            this._lastNode.setLocation(-100, -120);
            this._lastNode.setSize(1200, 1880);
          } else if (menuDefault === 4457) {
            // 阳谷
            this._lastNode.setLocation(-100, -120);
            this._lastNode.setSize(1500, 2600);
          } else if (menuDefault === 4598) {
            // 济源钢铁
            this._lastNode.setLocation(120, -270);
            this._lastNode.setSize(1400, 2100);
          } else if (menuDefault === 4602) {
            // 徐工消防
            this._lastNode.setLocation(-200, -110);
            this._lastNode.setSize(3250, 1010);
          } else if (menuDefault === 4536) {
            // 日照天海
            this._lastNode.setLocation(-220, -110);
            this._lastNode.setSize(2650, 1800);
          } else if (menuDefault === 4639) {
            // 西峡飞龙
            this._lastNode.setLocation(-760, -130);
            this._lastNode.setSize(2407.15, 1974.7);
          } else if (menuDefault === 4703) {
            // 上海通熠百丽
            this._lastNode.setLocation(0, 50);
            this._lastNode.setSize(1700, 3600);
          } else if (menuDefault === 4916) {
            // 可口可乐
            this._lastNode.setLocation(0, 0);
            this._lastNode.setSize(2284, 3240);
          } else if (menuDefault === 291) {
            // 金风园区二期
            this._lastNode.setLocation(0, 0);
            this._lastNode.setSize(2845.7, 1447);
          } else if (menuDefault === 4659) {
            // 枣庄
            this._lastNode.setLocation(0, -50);
            this._lastNode.setSize(1801.8, 1256.2);
          } else if (menuDefault === 4981) {
            // 焦作超威
            this._lastNode.setLocation(-450, -230);
            this._lastNode.setSize(3003.75, 1645.05);
          } else if (menuDefault === 4647) {
            // 青岛寰宇
            this._lastNode.setLocation(-340, 180);
            this._lastNode.setSize(3003.75, 1645.05);
          } else {
            this._lastNode.setLocation(0, 0);
            this._lastNode.setSize(1500, 915.7);
          }
          // 存在值则显示数据库值
          if (bgImgStartX || bgImgStartY || bgImgWidth || bgImgHeight) {
            this._lastNode.setLocation(Number(bgImgStartX), Number(bgImgStartY));
            this._lastNode.setSize(Number(bgImgWidth), Number(bgImgHeight));
          }
          if (localtionImg) {
            this._lastNode.setImage(localtionImg);
          }
          this._lastNode.disable = true;
          this._lastNode.showSelected = false;
          _SCENE.scaleX = 1;
          _SCENE.scaleY = 1;
          scene.add(this._lastNode);
          stage.centerAndZoom();
          const deptIdList = [291, 4536, 4602, 4916, 4598, 4483, 4384, 4639];
          if (deptIdList?.includes(menuDefault)) {
            this.state.stage.zoomIn();
          }
        }
        this._sceneHandler();
        this._wheelZoom();
        this._equipmentChange();
        if (menuDefault === 4498 && other) {
          this._ClickHandler('-');
        }
        const scaleObj = { 4683: 1.6, 4691: 1.5, 5276: 1.3 };
        if (other !== undefined && scaleObj[menuDefault]) {
          this.state.stage.zoomIn(scaleObj[menuDefault]);
        }
      }
    } catch (err) {
      // err
    }
  }
  // 鼠标缩放事件 限定缩放范围
  _wheelZoom() {
    _CANVAS.addEventListener('mousewheel', (e) => {
      if (e.deltaY < 0) {
        _STRAGE.wheelZoom = 1.1;
        if (_SCENE.scaleX > 2) {
          _STRAGE.wheelZoom = null;
        }
      } else {
        _STRAGE.wheelZoom = 1.1;
        if (_SCENE.scaleX < 0.3) {
          _STRAGE.wheelZoom = null;
        }
      }
    });
  }
  // 切换不同组件下的高亮低亮显示 高亮方可点击查看详情模式
  _equipmentChange = () => {
    let { equipment } = this.props.data;
    let { CrystalBallData } = this.state;
    let { stage } = this.state;
    if (stage) {
      let nodeArr = stage.find('node');
      // return
      for (let i = 0; i < CrystalBallData.length; i++) {
        switch (equipment) {
          case 'all':
            nodeArr[i].alpha = 1;
            nodeArr[i].canClick = true;
            break;
          // 光伏组串
          case 'E02L1':
            CrystalBallData.map((item, index) => {
              if (CrystalBallData[index].smaClass == 'E02L1') {
                nodeArr[index].canClick = true;
                nodeArr[index].alpha = 1;
              } else {
                nodeArr[index].alpha = 0.3;
                nodeArr[index].canClick = false;
              }
            });
            break;
          // 汇流箱
          case 'E02J1':
            CrystalBallData.map((item, index) => {
              if (CrystalBallData[index].smaClass == 'E02J1') {
                nodeArr[index].canClick = true;
                nodeArr[index].alpha = 1;
              } else {
                nodeArr[index].canClick = false;
                nodeArr[index].alpha = 0.3;
              }
            });
            break;
          // 逆变器
          case 'E02I1':
            CrystalBallData.map((item, index) => {
              if (CrystalBallData[index].smaClass == 'E02I1') {
                nodeArr[index].alpha = 1;
                nodeArr[index].canClick = true;
              } else {
                nodeArr[index].alpha = 0.3;
                nodeArr[index].canClick = false;
              }
            });
            break;
          case 'E02I2':
            CrystalBallData.map((item, index) => {
              if (CrystalBallData[index].smaClass == 'E02I2') {
                nodeArr[index].alpha = 1;
                nodeArr[index].canClick = true;
              } else {
                nodeArr[index].alpha = 0.3;
                nodeArr[index].canClick = false;
              }
            });
            break;
        }
      }
    }
  };
  // 位置图标添加及删除确保唯一性
  _positionTip(positionAsseNum) {
    let { CrystalBallData, stage, zc_width, zc_height } = this.state;
    if (this.positionNode) {
      _SCENE.remove(this.positionNode);
    }
    this.positionNode = new JTopo.Node(' ');
    CrystalBallData.map((item, index) => {
      if (item.assetNum == positionAsseNum) {
        let { x, y } = stage.find('node')[index];
        this.positionNode.setSize(30, 37);
        this.positionNode.setImage(POSITIONICON);
        this.positionNode.showSelected = false;
        this.positionNode.dragable = false;
        this.positionNode.zIndex = 101;
        this.positionNode.setLocation(x + zc_width / 2 - 15, y - zc_height / 2 - 5);
      }
    });
    _SCENE.add(this.positionNode);
  }

  // 更换背景图片事件处理
  _changeBgImgHandler = async (file) => {
    this.props.nodeDetail({
      ifLoading: true,
    });
    // 将上传的图片生成为base64以供预览
    const theFile = file.file;
    let pre = await GetFileBase64(theFile);

    // 创建上传文件的FormData格式
    const formData = new FormData();
    formData.append('file', theFile);

    const uploadRes = await uploadBackgroudImage(formData);

    // 获取并设置新背景图片在保存点击时的网络请求参数
    const imgUrlData = uploadRes.data;
    const newImgInfo = {
      imageId: imgUrlData,
    };

    this.setState({
      newBgImgInfo: newImgInfo,
    });
    // 用base64编码设置预览图
    this._lastNode?.setImage(pre);
    this.props.nodeDetail({
      ifLoading: false,
    });
    if (uploadRes.statusCode === HttpCode.SUCCESS) {
      message.success({
        content: '背景图已上传,请保存！',
        style: { marginTop: '30vh' },
      });
      // 默认长宽
      this._lastNode.setSize(1500, 1000);
      this._lastNode.setLocation(0, 0);
      this.setState({ a: Math.random() });
    } else {
      message.error({
        content: uploadRes.message,
        style: { marginTop: '30vh' },
      });
    }
  };

  // 保存更换的背景图片
  _saveChangeBgImgHandler = async () => {
    this.props.nodeDetail({
      ifLoading: true,
    });
    const { newBgImgInfo } = this.state;
    const { menuDefault = '', localtionImg = '' } = this.props.data;
    const sendParams = {
      deptNum: menuDefault,
      width: this._lastNode.width,
      height: this._lastNode.height,
      x: this._lastNode.x,
      y: this._lastNode.y,
      imageId: newBgImgInfo.imageId || localtionImg,
    };
    // 调用通过FTP服务器保存图片信息的接口
    const saveBgImgRes = await saveBackgroudImage(sendParams);
    this.props.nodeDetail({
      ifLoading: false,
    });
    if (saveBgImgRes.statusCode === HttpCode.SUCCESS) {
      message.success({
        content: '保存成功！',
        style: { marginTop: '30vh' },
      });
      this.setState({ isTiaoShi: false });
    } else {
      message.error({
        content: saveBgImgRes.message,
        style: { marginTop: '30vh' },
      });
    }
  };

  componentDidMount() {
    let obj = {};
    if (
      ['18511447004', '15121133925', '18611757735', '18566622257'].includes(
        getDvaApp()?._store?.getState()?.global?.configure?.currentUser?.mobile || '',
      )
    ) {
      obj.isDebug = true;
    }
    _CANVAS = this.test;
    _STRAGE = new JTopo.Stage(_CANVAS);
    this.setState({
      ...obj,
      stage: _STRAGE,
    });
    _SCENE = new JTopo.Scene(_STRAGE);
  }
  _ifPositionTip() {
    if (this.positionNode) {
      _SCENE.remove(this.positionNode);
    }
  }
  // 光伏板点击事件
  _nodeClickHandler(node, i) {
    let { CrystalBallData, stage } = this.state;
    let justBorder = '';
    node.click(this._nodeClick.bind(this, CrystalBallData, i, node, stage, justBorder));
    node.mouseover((e) => {
      let nowNode = stage.find('node')[i];
      justBorder = nowNode.borderColor;

      nowNode.borderColor = '24,160,251';
      nowNode.borderWidth = 2;
      this.setState({
        nodeX: e.offsetX,
        nodeY: e.offsetY,
        tipVisible: true,
        nodeDetail: CrystalBallData[i],
      });
    });
    node.mouseout(() => {
      let nowNode = stage.find('node')[i];
      if (!nowNode.leaveBorder) {
        nowNode.borderColor = justBorder;
        if (nowNode.ifBorder) {
          nowNode.borderWidth = 0;
        } else {
          nowNode.borderWidth = 1;
        }
      }

      this.setState({
        tipVisible: false,
      });
    });
  }
  async _nodeClick(CrystalBallData, i, node) {
    if (node.canClick) {
      let { zc_width, zc_height } = this.state;
      if (this.positionNode) {
        _SCENE.remove(this.positionNode);
      }
      this.positionNode = new JTopo.Node(' ');

      let { x, y } = node;
      this.positionNode.setSize(30, 37);
      this.positionNode.setImage(POSITIONICON);
      this.positionNode.showSelected = false;
      this.positionNode.dragable = false;
      this.positionNode.zIndex = 101;
      this.positionNode.setLocation(x + zc_width / 2 - 15, y - zc_height / 2 - 5);

      _SCENE.add(this.positionNode);
      this.props.nodeDetail({
        ifLoading: true,
      });
      let response = await getAssetsWindowMessage({
        modularCode: 'assetRealTimeData',
        assetNumList: [CrystalBallData[i].assetNum],
        menuCode: 'PVMonitor',
      });
      let zcxxresponse = await getAssetsWindowMessage({
        modularCode: 'AssetMessage',
        assetNumList: [CrystalBallData[i].assetNum],
        menuCode: 'PVMonitor',
      });
      let gjresponse = await getAssetWorkTracking({
        modularCode: 'CommonJobTrackingTwo',
        assetNum: CrystalBallData[i].assetNum,
        current: 1,
        size: 1,
        assetType: 'E02I1',
        eventState: 'notEliminated',
        eventType: 'all',
      });
      let zcxxObj = {},
        assetObj = {};
      zcxxresponse?.dataList &&
        zcxxresponse?.dataList[0]?.deptDataList?.forEach((d) => {
          zcxxObj[d?.label] = d?.value || '';
        });
      response?.dataList &&
        response?.dataList[0]?.deptDataList?.forEach((d) => {
          assetObj[d?.label] = d?.value || '';
        });
      let dataObj = {
        assetsBody: {
          factory: zcxxObj?.manufacturer,
          model: zcxxObj?.unittype,
          ratedPower: zcxxObj?.FJ_rated_P,
          installTime: zcxxObj?.azrq,
        },
        ...{
          powerActive: assetObj?.P, // 有功功率
          lightIntensity: assetObj?.Radiation, // 光照强度
          dailyEnergy: assetObj?.Production_day, // 日发电量
          Dept_power: assetObj?.Dept_power, // 累计发电量
          Production_sum: assetObj?.Production_sum, // 累计发电量
          electricCurrent: assetObj?.DC, //电流
          voltage: assetObj?.DV, // 电压
          frequency: assetObj?.F, // 频率
          temperature: assetObj?.temp, //温度
        },
        errorMessageBody: gjresponse?.data ? gjresponse?.data[0] : {},
        pvAssetName: CrystalBallData[i].pvAssetName,
      };

      if (response && response.statusCode === HttpCode.SUCCESS) {
        // 将选中的node的具体信息返回去
        this.props.nodeDetail({
          type: CrystalBallData[i].smaClass,
          state: CrystalBallData[i].status,
          assetNum: CrystalBallData[i].assetNum,
          detailData: dataObj,
          ifLoading: false,
          showBack: false,
          showNode: true,
        });
      } else {
        this.props.nodeDetail({
          errorMessage: true,
          messageStr: response.message,
        });
      }
    }
  }
  // 放大缩小及全屏菜单栏对应事件
  _ClickHandler(type) {
    switch (type) {
      case 'all':
        this.props._fullScreen_();
        break;
      case '+':
        if (_SCENE.scaleX > 4) {
          this.state.stage.zoomOut(0);
        } else {
          this.state.stage.zoomOut();
        }

        break;
      case '-':
        if (_SCENE.scaleX < 0.3) {
          this.state.stage.zoomIn(0);
        } else {
          this.state.stage.zoomIn();
        }
        break;
      case 'setting':
        this.setState({ isTiaoShi: !this.state.isTiaoShi });
        break;
    }
  }

  tipoverHandler() {
    this.setState({
      tipVisible: false,
    });
  }
  // 鼠标滑过提示信息 暂不需要 如需要请打开并酌情修改
  tipcontent() {
    let { nodeDetail } = this.state;
    let content = (
      <div className={styles.nodeTip}>
        {TIPDATA.map((item, index) => {
          return (
            <div className={styles.nodeTip_data} key={index}>
              <p>{item.name}</p>
              <span>{nodeDetail[item.type] != null ? nodeDetail[item.type] : '-'}</span>
            </div>
          );
        })}
      </div>
    );

    return (
      <Popover
        placement="top"
        content={content}
        visible={false}
        getPopupContainer={() => document.getElementById('ball')}
        overlayStyle={{}}
      />
    );
  }

  _checkValue = (e, ele) => {
    const regPos = /(^\d+$)|(^\d+\.\d+$)/; //验证正整数+正小数+0
    const regNumber = /^(\-|\+)?\d+(\.\d+)?$/;
    const Max_Num = 10000;
    if (e.target.value !== '') {
      if (Max_Num < Number(e.target.value)) {
        Message.error('输入已超过最大值');
        return;
      }
      if (ele.value === 'width' || ele.value === 'height') {
        if (!regPos.test(Number(e.target.value)) || Number(e.target.value) === 0) {
          Message.error('输入不合法,输入的数值应为正数');
          return;
        }
        if (this._lastNode && e.target.value) {
          this._lastNode[ele.value] = Number(e.target.value);
        }
      } else {
        if (!regNumber.test(Number(e.target.value))) {
          Message.error('输入不合法,输入的数值应为数值');
          return;
        }
        if (this._lastNode) {
          this._lastNode[ele.value] = Number(e.target.value);
        }
      }
    }
  };

  render() {
    let { PhotovoltaicWidth, PhotovoltaicHeight, view } = this.props.data;
    const buttonPermissions = getDvaApp()?._store?.getState()?.global?.configure?.buttonPermissions;
    return (
      <div className={styles.PhotovoltaicBody} id="ball" ref={`all`}>
        {/* <div
          className={styles.mesTip}
          style={{ left: nodeX + 'px', top: nodeY + 'px' }}
          onMouseLeave={this.tipoverHandler.bind(this)}
        >
          {this.tipcontent()}
        </div> */}

        <div className={styles.legends}>{view ? <Electricity_legend /> : <Voltage_legend />}</div>
        <div className={styles.legendIcon}>
          <div style={{ background: 'none' }}>
            <img src={zhinanzhen} alt="" style={{ height: '26px' }} />
          </div>
          {MENUICON.map((item, index) => {
            return (
              <div
                onClick={this._ClickHandler.bind(this, item.value)}
                key={item.type + index}
                style={{
                  display:
                    item.value === 'setting'
                      ? buttonPermissions.some((item) => item.menuCode === 'BackgroundImageSetUp')
                        ? ''
                        : 'none'
                      : '',
                }}
              >
                {' '}
                <item.type />{' '}
              </div>
            );
          })}
        </div>
        <canvas
          ref={(cur) => (this.test = cur)}
          style={{ width: `${PhotovoltaicWidth}px`, height: `${PhotovoltaicHeight}px` }}
          width={PhotovoltaicWidth * 2}
          height={PhotovoltaicHeight * 2}
        />
        {this.state.isTiaoShi ? (
          <div className={styles.plane}>
            <div className={styles.plane_title}>调试面板</div>
            {SETTRING_INPUT.map((ele) => {
              return (
                <Fragment key={`${ele.value}${this.state.a}`}>
                  {/* <div className={styles.plane_row}>
                    <div>{ele.label}</div>
                    <div>{this._lastNode?.[ele.value]}</div>
                  </div> */}
                  <div className={styles.plane_row}>
                    <div>{ele.label}</div>
                    <Input
                      type={'number'}
                      style={{ flex: 1 }}
                      onBlur={(e) => {
                        this._checkValue(e, ele);
                      }}
                      onPressEnter={(e) => {
                        this._checkValue(e, ele);
                      }}
                      onChange={(e) => {
                        this._checkValue(e, ele);
                      }}
                      placeholder={'请输入'}
                      defaultValue={this._lastNode?.[ele.value]}
                      key={`${ele.value}${this.state.a}`}
                    />
                  </div>
                </Fragment>
              );
            })}
            <div className={styles.planefooter}>
              <Upload
                maxCount={1}
                fileList={[]}
                beforeUpload={async (file) => {
                  if (file.type && file.type !== 'image/svg+xml') {
                    message.error({
                      content: `${file.name}格式错误,请上传svg图片`,
                      style: { marginTop: '30vh' },
                    });
                  }
                  return file.type === 'image/svg+xml' ? true : Upload.LIST_IGNORE;
                }}
                showUploadList={false}
                customRequest={this._changeBgImgHandler}
                accept={'.svg'}
              >
                <Button
                  type={'primary'}
                  style={{
                    display: buttonPermissions.some(
                      (item) => item.menuCode === 'ChangeBackgroundImage',
                    )
                      ? ''
                      : 'none',
                  }}
                >
                  更换背景图片
                </Button>
              </Upload>
              <Button
                type="primary"
                onClick={this._saveChangeBgImgHandler}
                style={{
                  marginLeft: 12,
                  display: buttonPermissions.some(
                    (item) => item.menuCode === 'ChangeBackgroundImage',
                  )
                    ? ''
                    : 'none',
                }}
              >
                保存
              </Button>
            </div>
          </div>
        ) : null}
        {/* this.state.isDebug ? (
          <Button
            className={styles.debug_button}
            onClick={() => {
              this.setState({ isTiaoShi: !this.state.isTiaoShi });
            }}
            type={'primary'}
          >
            调试开关
          </Button>
        ) : null */}
      </div>
    );
  }
}
PhotovoltaicBody.propTypes = {
  data: PropTypes.object,
  _fullScreen_: PropTypes.func,
  nodeDetail: PropTypes.func,
};

export default PhotovoltaicBody;
