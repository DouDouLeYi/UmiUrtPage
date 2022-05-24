import React, { Component } from 'react';
import styles from './index.less';
import { Empty, Popover } from 'antd';
import { NAMEARR, SORTARR, BUTTON } from '../../helper.js';
import { getAssetsWindowMessage, getAssetWorkTracking } from '@/services/crystalball';
import { HttpCode } from '#/utils/contacts';
import {
  CheckOutlined,
  FilterOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
} from '#/utils/antdIcons';
import CellMeasurer from 'react-virtualized/dist/commonjs/CellMeasurer';
import CellMeasurerCache from 'react-virtualized/dist/commonjs/CellMeasurer/CellMeasurerCache';
import List from 'react-virtualized/dist/commonjs/List';
import AutoSizer from 'react-virtualized/dist/commonjs/AutoSizer';

const cache = new CellMeasurerCache({ defaultHeight: 100, fixedWidth: true });
import PropTypes from 'prop-types';

export default class DiffList extends Component {
  constructor() {
    super();
    this._arr = [];
    this.state = {
      name_checkshow: '设备编号',
      sort_checkshgow: '升序',
    };
  }
  async _clickHandler(item) {
    this.props.difflist({
      asideLoading: true,
    });

    let response = await getAssetsWindowMessage({
      modularCode: 'assetRealTimeData',
      assetNumList: [item.assetNum],
      menuCode: 'PVMonitor',
    });
    let zcxxresponse = await getAssetsWindowMessage({
      modularCode: 'AssetMessage',
      assetNumList: [item.assetNum],
      menuCode: 'PVMonitor',
    });
    let gjresponse = await getAssetWorkTracking({
      modularCode: 'CommonJobTrackingTwo',
      assetNum: item.assetNum,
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
        lightIntensity: assetObj?.gzqd, // 光照强度
        dailyEnergy: assetObj?.Inv1_DailyEnergy, // 日发电量
        Inv1_TotalEnergy: assetObj?.Inv1_TotalEnergy, // 累计发电量
        electricCurrent: assetObj?.Ia, //电流
        voltage: assetObj?.UC, // 电压
        frequency: assetObj?.Inv1_f, // 频率
        temperature: assetObj?.Temper, //温度
      },
      errorMessageBody: gjresponse?.data ? gjresponse?.data[0] : {},
      pvAssetName: item.pvAssetName,
    };
    if (response && response.statusCode === HttpCode.SUCCESS) {
      this.props.difflist({
        assetNum: item.assetNum,
        nodeDetailShow: true,
        detailData: dataObj,
        type: item.smaClass,
        status: item.status,
        asideLoading: false,
        showBack: true,
        showNode: true,
      });
    } else {
      this.props.difflist({
        errorMessage: true,
        difflist: true,
        asideLoading: false,
      });
    }
  }
  _mouseEnterHandler(item) {
    this.props.difflist({
      positionAsseNum: item.assetNum,
      asideLoading: false,
    });
  }
  _difError() {
    let { btnCol } = this.props.Arr;
    return BUTTON.map((item) => {
      if (btnCol == item.name) {
        return (
          <h3
            style={{
              background: item.background,
              width: '35px',
            }}
          >
            {item.text}
          </h3>
        );
      }
    });
  }
  _sortTipClick(item) {
    if (item == '升序' || item == '降序') {
      this.setState({
        sort_checkshgow: item,
      });
    } else {
      this.setState({
        name_checkshow: item,
      });
    }
  }
  _contenthandler() {
    let { name_checkshow, sort_checkshgow } = this.state;
    return (
      <div className={styles.sortTip}>
        <div className={styles.sortTip_name}>
          {NAMEARR.map((item) => {
            return (
              <div onClick={this._sortTipClick.bind(this, item)} key={item}>
                {item} {name_checkshow == item ? <CheckOutlined /> : ''}
              </div>
            );
          })}
        </div>
        <div className={styles.sortTip_sort}>
          {SORTARR.map((item) => {
            return (
              <div onClick={this._sortTipClick.bind(this, item)} key={item}>
                {item} {sort_checkshgow == item ? <CheckOutlined /> : ''}
              </div>
            );
          })}
        </div>
      </div>
    );
  }
  _compare(property) {
    return function (a, b) {
      var value1 = a[property];
      var value2 = b[property];
      return value1 - value2;
    };
  }
  // 编号字母数字混合排序
  _mySorter() {
    // if(/^bai\d/.test(a)^/^\D/.test(b))returna>b?1:(a==b?0:-1);
    // returna>b?-1:(a==b?0:1);
  }
  cellRenderer_({ index, key, parent, style }) {
    let { btnCol } = this.props.Arr;
    let styleName = styles.hover_normal;
    switch (btnCol) {
      case 'normal':
        styleName = styles.hover_normal;
        break;
      case 'error':
        styleName = styles.hover_error;
        break;
      case 'plan':
        styleName = styles.hover_plan;
        break;
      case 'wait':
        styleName = styles.hover_wait;
        break;
      case 'break':
        styleName = styles.hover_break;
        break;
    }
    return (
      <React.Fragment>
        {btnCol == 'normal' || btnCol == 'wait' ? (
          <CellMeasurer cache={cache} columnIndex={0} key={key} parent={parent} rowIndex={index}>
            <div className={styles.Normal_content} key={this._arr[index].assetNum} style={style}>
              <div
                style={{
                  padding: '10px 10px 10px 15px',
                  borderRadius: '2px',
                  marginBottom: '20px',
                }}
                className={`${styles.hover} ${styleName}`}
                onClick={this._clickHandler.bind(this, this._arr[index], index)}
                onMouseOver={this._mouseEnterHandler.bind(this, this._arr[index])}
              >
                <div className={styles.Normal_content_head}>
                  <h2>{this._arr[index].pvAssetName}</h2>
                  {btnCol == 'normal' ? (
                    <h3>发电</h3>
                  ) : (
                    <h3 style={{ background: '#A57CDB' }}>待机</h3>
                  )}
                </div>
                <div className={styles.Normal_content_body}>
                  <div className={styles.Normal_content_body1}>
                    <div>电压(V)</div>
                    <p>{this._arr[index].voltage ? this._arr[index].voltage : '-'}</p>
                  </div>
                  <div className={styles.Normal_content_body2}>
                    <div>电流(A)</div>
                    <p>
                      {this._arr[index].electricCurrent ? this._arr[index].electricCurrent : '-'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CellMeasurer>
        ) : (
          <CellMeasurer
            cache={cache}
            columnIndex={0}
            key={key + 's'}
            parent={parent}
            rowIndex={index}
          >
            <div className={styles.Error_content} key={this._arr[index].assetNum} style={style}>
              <div
                style={{
                  padding: '10px 10px 10px 15px',
                  borderRadius: '2px',
                  marginBottom: '20px',
                }}
                className={`${styles.hover} ${styleName}`}
                onClick={this._clickHandler.bind(this, this._arr[index], index)}
                onMouseOver={this._mouseEnterHandler.bind(this, this._arr[index])}
              >
                <div className={styles.Error_content_head}>
                  <h2>{this._arr[index].pvAssetName}</h2>
                  {this._difError()}
                </div>
                <div className={styles.Error_content_body}>
                  <div className={styles.Error_content_body1}>
                    {this._arr[index].errorMessage ? this._arr[index].errorMessage : '暂无信息'}
                  </div>
                  <div className={styles.Error_content_body2}>
                    {this._arr[index].messageTime ? this._arr[index].messageTime : '暂无时间'}
                  </div>
                </div>
              </div>
            </div>
          </CellMeasurer>
        )}
      </React.Fragment>
    );
  }
  _difNodeList() {
    cache.clearAll();
    let { normalArr1, errorArr1, awaitArr1, planArr1, breakArr1, btnCol } = this.props.Arr;
    let { name_checkshow, sort_checkshgow } = this.state;
    let defaultArr = [];
    let arr = [];
    switch (btnCol) {
      case 'normal':
        defaultArr = normalArr1;
        break;
      case 'await':
        defaultArr = awaitArr1;
        break;
      case 'error':
        defaultArr = errorArr1;
        break;
      case 'plan':
        defaultArr = planArr1;
        break;
      case 'break':
        defaultArr = breakArr1;
        break;
    }
    switch (name_checkshow) {
      case '设备名称':
        if (sort_checkshgow == '升序') {
          arr = defaultArr.sort(this._compare('pvAssetName'));
        } else {
          arr = [...defaultArr.sort(this._compare('pvAssetName'))].reverse();
        }
        break;
      case '设备编号':
        if (sort_checkshgow == '升序') {
          arr = defaultArr;
        } else {
          arr = [...defaultArr].reverse();
        }
        break;
      case '有功功率':
        if (sort_checkshgow == '升序') {
          arr = defaultArr.sort(this._compare('powerActive'));
        } else {
          arr = [...defaultArr.sort(this._compare('powerActive'))].reverse();
        }
        break;
      case '电流':
        if (sort_checkshgow == '升序') {
          arr = defaultArr.sort(this._compare('electricCurrent'));
        } else {
          arr = [...defaultArr.sort(this._compare('electricCurrent'))].reverse();
        }
        break;
      case '电压':
        if (sort_checkshgow == '升序') {
          arr = defaultArr.sort(this._compare('voltage'));
        } else {
          arr = [...defaultArr.sort(this._compare('voltage'))].reverse();
        }
        break;
    }
    this._arr = arr;
    return (
      <div className={styles.Normal}>
        <div className={styles.Normal_head}>
          <h2>设备列表</h2>
          <div className={styles.Normal_head_right}>
            <div>
              <span>{name_checkshow}</span>
              {sort_checkshgow == '升序' ? (
                <ArrowUpOutlined style={{ fontSize: '11px' }} />
              ) : (
                <ArrowDownOutlined style={{ fontSize: '11px' }} />
              )}
            </div>
            <Popover
              content={this._contenthandler.call(this)}
              placement="bottom"
              getPopupContainer={() => document.getElementById('fulldiv')}
            >
              <FilterOutlined type="filter" />
            </Popover>
          </div>
        </div>
        <div style={{ width: '100%', height: '100%' }} ref={`normals`}>
          {this._arr.length > 0 ? (
            <AutoSizer>
              {({ height, width }) => (
                <List
                  height={height}
                  rowCount={this._arr.length}
                  rowHeight={cache.rowHeight}
                  rowRenderer={this.cellRenderer_.bind(this)}
                  width={width}
                />
              )}
            </AutoSizer>
          ) : (
            <Empty />
          )}
        </div>
      </div>
    );
  }

  render() {
    return <div className={styles.diffBody}>{this._difNodeList.call(this)}</div>;
  }
}

DiffList.propTypes = {
  difflist: PropTypes.func,
  Arr: PropTypes.object,
};
