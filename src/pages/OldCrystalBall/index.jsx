import React from 'react';
import { Select, Button, Spin, message, Empty } from 'antd';
const { Option } = Select;
import styles from './index.less';
import PhotovoltaicBody from './PhotovoltaicBody/index';
import Message from './Message/';
import DiffList from './components/DiffList';
import { connect } from 'dva';
import {
  allmessage,
  nodeDetail,
  getListByCode,
  getDeviceStatusCount,
} from '@/pages/OldCrystalBall/crystalball';
import { getStationSide } from '@/services/monitoring';
import { HttpCode } from '#/utils/contacts';
import moment from 'moment';
import { SELECTSHOW, BUTTON, _diffMenuHandler } from './helper';
import controlMainBasePage from '@/base/controlMainBasePage';
import GFdetail from './components//GFdetail/';
import NBdetail from './components//NBdetail/';
import HLdetail from './components//HLdetail/';

export const DIFFNODE = [
  { name: 'E02L1', component: GFdetail },
  { name: 'E02I1', component: NBdetail },
  { name: 'E02I2', component: NBdetail },
  { name: 'E02J1', component: HLdetail },
];
let Num = 0,
  width = '';
@connect(({ global }) => ({
  menuCode: global?.configure?.menuCode || '',
  location: global?.configure?.location || {},
}))
export default class CrystalBall extends controlMainBasePage {
  constructor(props) {
    super(props);
    this.state = {
      PhotovoltaicWidth: '',
      PhotovoltaicHeight: '',
      bgImgWidth: 0,
      bgImgHeight: 0,
      bgImgStartX: 0,
      bgImgStartY: 0,
      messageHeight: '',
      messageData: {},
      btnCol: 'all',
      equipment: 'all',
      view: true,
      showNum: false,
      nodeDetailShow: false,
      nodeType: 'NB',
      nodeState: 'normal',
      CrystalBallData: [],
      normalArr: [],
      errorArr: [],
      awaitArr: [],
      planArr: [],
      breakArr: [],
      dataStatusCountBody: {},
      nodeDetailData: {},
      selectDept: {},
      assetNum: '',
      ifLoading: false,
      asideLoading: false,
      ListByCode: [],
      showBack: false,
      showNode: false,
      nowTime: '',
      menuDefault: '',
      headNumLoad: false,
      ifNodeDetail: false,
      menulist: [],
      ifmessage: false,
      localtionImg: '',
    };
    this._isSpinLoading_ = true;
  }
  componentWillUnmount() {
    super.componentWillUnmount();

    clearInterval(this.interval);
  }
  componentDidMount() {
    super.componentDidMount();
    this._onGetStation(() => {
      if (this.state.deptList.length > 0) {
        this.__onListenerMnue__();
        setTimeout(() => {
          let PhotovoltaicBody_out = this.refs.Photovoltaic;
          if (PhotovoltaicBody_out) {
            this.setState({
              PhotovoltaicWidth: PhotovoltaicBody_out.clientWidth - 280,
              PhotovoltaicHeight: PhotovoltaicBody_out.clientHeight - 128,
            });
            width =
              Num % 2 == 0
                ? PhotovoltaicBody_out.clientWidth - 280
                : PhotovoltaicBody_out.clientWidth - 160;
          }
        }, 10);
        let arr1 = [];
        let _defaultMenu = '';
        let queryUid = this.props.history?.location?.query?.qid || '';
        const hrefDeptNum = this.props?.location?.query?.deptNum || '';

        _diffMenuHandler(this.state.deptList, arr1);
        if (arr1.length > 0) {
          _defaultMenu = arr1[0].deptId;
        }
        let ifnum = arr1.some(function (item) {
          if (item.deptId === 291) {
            return true;
          }
        });
        if (
          arr1.filter(
            (n) =>
              String(n.deptId) === String(queryUid) || String(n.deptId) === String(hrefDeptNum),
          ).length > 0
        ) {
          ifnum = false;
          _defaultMenu = Number(queryUid);
          if (hrefDeptNum?.length > 0) {
            _defaultMenu = Number(hrefDeptNum);
          }
        }
        this.setState(
          {
            menulist: arr1,
            menuDefault: ifnum ? 291 : _defaultMenu,
            selectDept: this.state.deptList[0] || {},
          },
          async () => {
            await this._windowsResize();
            await this._Message(true, false);
            await this._nodeDetail(true, false);
            await this._getDeviceStatusCount(true, false);
            await this._getListByCode();
          },
        );
        this.interval = setInterval(async () => {
          await this._Message();
          await this._nodeDetail();
          await this._getDeviceStatusCount();
        }, 300000);
      }
    });
    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement) {
        let PhotovoltaicBody_out = this.refs.Photovoltaic;
        if (PhotovoltaicBody_out) {
          this.setState({
            PhotovoltaicWidth: width,
            PhotovoltaicHeight: PhotovoltaicBody_out.clientHeight - 128,
          });
        }
      }
    });
  }

  // 监听窗口变化函数 目的：随着窗口改变进行绘图区的动态改变
  _windowsResize() {
    window.addEventListener('resize', () => {
      let PhotovoltaicBody_out = this.refs.Photovoltaic;
      if (PhotovoltaicBody_out) {
        this.setState({
          PhotovoltaicWidth: PhotovoltaicBody_out.clientWidth,
          PhotovoltaicHeight: PhotovoltaicBody_out.clientHeight - 128,
        });
      }
    });
  }

  //  根据设备标识和场标号查询设备状态数量统计*
  async _getDeviceStatusCount(first, second) {
    let { menuDefault, equipment } = this.state;
    if (menuDefault) {
      if (first || second) {
        this.setState({
          headNumLoad: true,
        });
      }

      let response = await getDeviceStatusCount(menuDefault, equipment);
      if (response && response.statusCode === HttpCode.SUCCESS) {
        this.setState({
          dataStatusCountBody: response,
          headNumLoad: false,
        });
      } else {
        message.error('请求数量失败');
        this.setState({
          headNumLoad: false,
        });
      }
    }
  }

  // 获取字典值列表通过主CODE
  async _getListByCode() {
    let response = await getListByCode();
    if (response && response.statusCode === HttpCode.SUCCESS) {
      this.setState({
        ListByCode: response.dictionaryValueBodies,
      });
    }
  }
  // 菜单收缩事件
  _onMnueChange() {
    Num++;
    if (Num % 2 == 0) {
      this.setState({
        PhotovoltaicWidth: width,
      });
    } else {
      this.setState({
        PhotovoltaicWidth: document.body.clientWidth - 539,
      });
    }
  }

  // 右侧列表信息
  async _Message(first, second) {
    let { menuDefault } = this.state;
    if (menuDefault) {
      if (first || second) {
        this.setState({
          asideLoading: true,
        });
      }

      let response = await allmessage(menuDefault);
      let loadCureResponse = await getStationSide('pv-control', {
        deptNums: [this.state.selectDept?.deptNum],
      });

      if (response && response.statusCode === HttpCode.SUCCESS) {
        this.setState({
          messageData: { ...(response || {}), loadCure: loadCureResponse?.loadCure || [] },
          asideLoading: false,
          ifmessage: true,
          nowTime: moment().format('LT'),
        });
      } else {
        message.error('请求数据失败');
        this.setState({
          asideLoading: false,
          messageData: [],
          ifmessage: false,
        });
      }
    }
  }

  // 可视化部分数据信息 及 数据处理(过滤不同状态)
  async _nodeDetail(first, second) {
    let { menuDefault } = this.state;

    if (menuDefault) {
      if (first || second) {
        this.setState({
          ifLoading: true,
        });
      }

      let response = await nodeDetail(menuDefault);
      if (response && response.statusCode === HttpCode.SUCCESS && response.positionStatusBodyList) {
        let normalArr = [],
          errorArr = [],
          awaitArr = [],
          planArr = [],
          breakArr = [];
        let CrystalBallData = response.positionStatusBodyList;
        if (CrystalBallData) {
          normalArr = CrystalBallData.filter((item) => {
            return item.status == '0';
          });
          errorArr = CrystalBallData.filter((item) => {
            return item.status == '1';
          });
          planArr = CrystalBallData.filter((item) => {
            return item.status == '2';
          });
          awaitArr = CrystalBallData.filter((item) => {
            return item.status == '3';
          });
          breakArr = CrystalBallData.filter((item) => {
            return item.status == '4';
          });
        }
        this.setState({
          CrystalBallData: CrystalBallData,
          bgImgWidth: response?.pvImgInfo?.width,
          bgImgHeight: response?.pvImgInfo?.height,
          bgImgStartX: response?.pvImgInfo?.x,
          bgImgStartY: response?.pvImgInfo?.y,
          ifNodeDetail: true,
          normalArr,
          errorArr,
          awaitArr,
          planArr,
          breakArr,
          localtionImg: response?.pvImgInfo?.localtionImg,
          ifLoading: false,
        });
        this.refs.PhotovoltaicBody
          ? this.refs.PhotovoltaicBody._creatNode_(CrystalBallData, first, second)
          : '';
      } else {
        message.error('请求失败');
        this.setState({
          ifLoading: false,
          ifNodeDetail: false,
          localtionImg: response?.pvImgInfo?.localtionImg || '',
        });
      }
    }
  }

  // 顶部不同按钮点击状态及操作
  _headButtonHandler(state) {
    this.setState({
      nodeDetailShow: false,
      showNode: false,
      btnCol: this.state.btnCol == state ? 'all' : state,
    });
    if (this.refs.diffNode && this.refs.diffBtn) {
      this.refs.diffNode.style.display = 'block';
      this.refs.diffBtn.style.display = 'none';
    }
  }

  // 不同视图切换 调动PhotovoltaicBody层重绘图形
  _viewHandler(e) {
    let { CrystalBallData } = this.state;
    if (this.refs.PhotovoltaicBody) {
      let obj = {};
      if (SELECTSHOW[e] !== undefined) {
        obj = { ...SELECTSHOW[e] };
        this.setState({ ...obj }, () => {
          this.refs.PhotovoltaicBody._creatNode_(CrystalBallData, false);
        });
      }
    }
  }

  // 不同设备切换 调动PhotovoltaicBody 改变状态
  _equipmentChange(e) {
    if (this.refs.PhotovoltaicBody) {
      this.setState(
        {
          equipment: e,
        },
        () => {
          this.refs.PhotovoltaicBody._equipmentChange();
          this._getDeviceStatusCount(false, true);
        },
      );
    }
  }
  // 根据不同button值选择不同右侧组件
  _diffBtnHandler() {
    let {
      btnCol,
      normalArr,
      errorArr,
      awaitArr,
      planArr,
      breakArr,
      messageData,
      showNode,
      nowTime,
      menuDefault,
      equipment,
    } = this.state;
    let normalArr1 = [],
      errorArr1 = [],
      awaitArr1 = [],
      planArr1 = [],
      breakArr1 = [];

    normalArr1 = normalArr.filter((item) => {
      return item.smaClass == equipment;
    });
    errorArr1 = errorArr.filter((item) => {
      return item.smaClass == equipment;
    });
    awaitArr1 = awaitArr.filter((item) => {
      return item.smaClass == equipment;
    });
    planArr1 = planArr.filter((item) => {
      return item.smaClass == equipment;
    });
    breakArr1 = breakArr.filter((item) => {
      return item.smaClass == equipment;
    });
    if (!showNode) {
      if (this.refs.diffNode && this.refs.diffBtn) {
        this.refs.diffNode.style.display = 'none';
        this.refs.diffBtn.style.display = 'block';
      }
    }
    switch (btnCol) {
      case 'all':
        return <Message messageData={{ messageData, nowTime, menuDefault }} />;
      default:
        return (
          <DiffList
            Arr={{
              normalArr1: normalArr1.length > 0 ? normalArr1 : normalArr,
              errorArr1: errorArr1.length > 0 ? errorArr1 : errorArr,
              awaitArr1: awaitArr1.length > 0 ? awaitArr1 : awaitArr,
              planArr1: planArr1.length > 0 ? planArr1 : planArr,
              breakArr1: breakArr1.length > 0 ? breakArr1 : breakArr,
              btnCol,
            }}
            difflist={this._difflistHandler.bind(this)}
          />
        );
    }
  }
  _difflistHandler(val) {
    let {
      assetNum,
      nodeDetailShow,
      detailData,
      status,
      type,
      asideLoading,
      difflist,
      showBack,
      showNode,
      positionAsseNum,
    } = val;
    if (positionAsseNum) {
      this.refs.PhotovoltaicBody._positionTip(positionAsseNum);
    }
    if (difflist) {
      message.error('该设备IOT数据暂未接入');
      this.setState({
        nodeDetailShow: false,
        asideLoading,
      });
    } else {
      if (asideLoading) {
        this.setState({
          asideLoading,
        });
      } else {
        this.setState({
          assetNum,
          nodeDetailShow,
          nodeDetailData: detailData,
          nodeState: status,
          nodeType: type,
          asideLoading,
          showBack,
          showNode,
        });
      }
    }
  }
  _backHandler(val) {
    this.setState({
      showNode: val.back,
    });
    this.refs.PhotovoltaicBody._ifPositionTip();
  }
  _diffNodeHandler() {
    let { nodeType, nodeState, nodeDetailData, assetNum, showBack, showNode } = this.state;
    if (showNode) {
      if (this.refs.diffNode && this.refs.diffBtn) {
        this.refs.diffNode.style.display = 'block';
        this.refs.diffBtn.style.display = 'none';
      }
    }
    let _DETAIL = <Empty />;
    _DETAIL = DIFFNODE.map((item) => {
      if (item.name == nodeType || item.name == nodeDetailData?.smaClass) {
        let Detail = item.component;
        return (
          <Detail
            state={{ nodeState, nodeDetailData, assetNum, showBack }}
            back={this._backHandler.bind(this)}
          />
        );
      }
    });
    return _DETAIL;
  }
  // node节点点击的具体信息
  _nodeDetailHandler(val) {
    let {
      type,
      state,
      detailData,
      assetNum,
      ifLoading,
      errorMessage,
      showBack,
      showNode,
      messageStr,
    } = val;
    if (ifLoading) {
      this.setState({
        ifLoading,
      });
    } else {
      this.setState({
        nodeDetailShow: true,
        nodeState: state,
        nodeType: type,
        nodeDetailData: detailData,
        assetNum: assetNum,
        ifLoading,
        showBack,
        showNode,
      });
    }
    if (errorMessage) {
      message.error(messageStr || '该设备IOT数据暂未接入');
      this.setState({
        nodeDetailShow: false,
      });
    }
  }
  _ListByCode() {
    let { ListByCode } = this.state;
    if (ListByCode) {
      return ListByCode.map((item) => {
        return (
          <Option value={item.value} key={item.value}>
            {item.description}
          </Option>
        );
      });
    }
  }
  // 菜单切换 重新请求数据
  _onCascaderChange(option) {
    const selectDept = this.state.deptList?.filter((d) => d?.deptId === option)[0] || {};
    this.setState(
      {
        menuDefault: option,
        showNode: false,
        selectDept,
      },
      async () => {
        await this._Message(false, true);
        await this._nodeDetail(false, true);
        await this._getDeviceStatusCount();
      },
    );
  }
  _MenuByCode() {
    let { menulist } = this.state;
    if (menulist) {
      return menulist.map((item) => {
        return (
          <Option value={item.deptId} key={item.deptId}>
            {item.deptName}
          </Option>
        );
      });
    }
  }
  // 全屏函数
  _fullScreen_() {
    let fullarea = document.getElementById('fulldiv');
    if (fullarea.requestFullscreen) {
      fullarea.requestFullscreen();
    } else if (fullarea.webkitRequestFullScreen) {
      fullarea.webkitRequestFullScreen();
    } else if (fullarea.mozRequestFullScreen) {
      fullarea.mozRequestFullScreen();
    } else if (fullarea.msRequestFullscreen) {
      // IE11
      fullarea.msRequestFullscreen();
    }
  }
  render() {
    let {
      PhotovoltaicWidth,
      PhotovoltaicHeight,
      btnCol,
      ifNodeDetail,
      dataStatusCountBody,
      ifLoading,
      asideLoading,
      headNumLoad,
      view,
      showNum,
      equipment,
      ListByCode,
      spinLoding,
      errorMsg = '',
      deptList = [],
      menuDefault,
      ifmessage,
      localtionImg,
      bgImgWidth,
      bgImgHeight,
      bgImgStartX,
      bgImgStartY,
    } = this.state;
    if (this._isSpinLoading_ || spinLoding) {
      return this._onLoadingRender();
    }
    if (deptList.length === 0) {
      return this._onEmptyRender();
    }
    if (errorMsg.length > 0) {
      return this._onErrorRender();
    }
    let defaultVal = '';
    if (ListByCode && ListByCode.length > 0) {
      defaultVal = ListByCode[0].value;
    }

    return (
      <div className={styles.crystalBall} id="fulldiv">
        {ifLoading || asideLoading || headNumLoad ? (
          <div className={styles.loading}>
            <Spin />
          </div>
        ) : (
          ''
        )}
        <div className={styles.Photovoltaic} ref={`Photovoltaic`}>
          <div className={styles.main}>
            {
              <Select
                defaultValue={menuDefault}
                style={{ minWidth: '120px' }}
                optionFilterProp="children"
                showSearch
                placeholder="请输入名称"
                dropdownMatchSelectWidth={false}
                className={styles.head_select_1}
                onChange={this._onCascaderChange.bind(this)}
                filterOption={(input, option) => {
                  return option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0;
                }}
                key={menuDefault}
                getPopupContainer={(triggerNode) => triggerNode.parentNode}
              >
                {this._MenuByCode.call(this)}
              </Select>
            }
          </div>

          <div className={styles.Photovoltaic_head} id="head">
            <Select
              defaultValue={defaultVal}
              style={{ width: 120 }}
              className={styles.head_select_1}
              onChange={this._equipmentChange.bind(this)}
              key={defaultVal}
              getPopupContainer={(triggerNode) => triggerNode.parentNode}
            >
              {this._ListByCode.call(this)}
            </Select>

            {BUTTON.map((item) => {
              return (
                <Button
                  className={styles.head_button}
                  onClick={this._headButtonHandler.bind(this, item.name)}
                  style={
                    btnCol === item.name
                      ? { background: item.background, color: '#fff', border: 'none' }
                      : { background: 'none', color: '#373E48', border: '1px solid #E5E5E5' }
                  }
                  key={item.apiname}
                >
                  <div
                    style={{
                      background: item.background,
                      width: '8px',
                      height: '8px',
                      marginBottom: '1.5PX',
                      position: 'absolute',
                      left: '7px',
                      top: '12px',
                      borderRadius: '8px',
                    }}
                  />
                  {item.text}{' '}
                  {dataStatusCountBody[item.apiname] ? dataStatusCountBody[item.apiname] : 0}
                </Button>
              );
            })}
            <Select
              defaultValue="电流视图"
              className={ifmessage ? styles.head_select_2 : styles.head_select_2_null}
              onChange={this._viewHandler.bind(this)}
              getPopupContainer={(triggerNode) => triggerNode.parentNode}
            >
              <Option value="电流视图">电流视图</Option>
              <Option value="电流数值">电流数值</Option>
              <Option value="电压视图">电压视图</Option>
              <Option value="电压数值">电压数值</Option>
            </Select>
          </div>

          <div className={styles.Photovoltaic_body} id="canva" ref={`PhotovoltaicBody_out`}>
            {ifNodeDetail ? (
              <PhotovoltaicBody
                data={{
                  PhotovoltaicWidth,
                  view,
                  PhotovoltaicHeight,
                  showNum,
                  equipment,
                  localtionImg,
                  menuDefault,
                  bgImgWidth,
                  bgImgHeight,
                  bgImgStartX,
                  bgImgStartY,
                }}
                ref={`PhotovoltaicBody`}
                nodeDetail={this._nodeDetailHandler.bind(this)}
                _fullScreen_={this._fullScreen_}
              />
            ) : (
              <Empty />
            )}
          </div>
        </div>
        {ifmessage ? (
          <div
            className={styles.message}
            ref={`message`}
            style={{
              height: PhotovoltaicHeight + 80 + 'px',
              overflowY: 'hidden',
              overflowX: 'hidden',
            }}
          >
            <div style={{ display: 'none', width: '100%', height: '100%' }} ref={`diffNode`}>
              {this._diffNodeHandler.call(this)}
            </div>
            <div ref={`diffBtn`} style={{ display: 'block', width: '100%', height: '100%' }}>
              {this._diffBtnHandler.call(this)}
            </div>
          </div>
        ) : (
          ''
        )}
      </div>
    );
  }
}
