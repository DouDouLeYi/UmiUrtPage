import React from 'react';
import styles from './index.less';
import { useTRState } from '#/utils/trHooks';
import { CaretDownOutlined, CaretRightOutlined } from '#/utils/antdIcons';
import { cacheData } from './helper';
import { getDeviceData } from '@/services/pVStatisticsQuery';
import { HttpCode } from '#/utils/contacts';
import PickerView from './PickerView';

export default function TreePicker(props) {
  const { configData = {} } = props;
  const [state, setState] = useTRState({
    dataList: configData?.classifyList ?? [],
    deviceLoading: false,
    deviceErrMsg: '',
    deviceList: [],
    deviceObj: {},
    deviceCanObj: {},
    selectId: configData?.classifyList?.[0]?.deviceId ?? '',
  });
  const onChange = (deviceId) => {
    setState({
      selectId: state.selectId === deviceId ? '' : deviceId,
    });
  };
  React.useEffect(() => {
    onFetchDeviceData();
  }, [state.selectId]);
  const onFetchDeviceData = async () => {
    if (state?.selectId?.length === 0) return;
    const cpData = cacheData.equipment[state.selectId] ?? {};
    if ((cpData?.list ?? []).length > 0) {
      setState({
        deviceList: cpData?.list ?? [],
        deviceObj: cpData?.dataObj ?? {},
        deviceCanObj: cpData?.canObj ?? {},
        deviceLoading: false,
        deviceErrMsg: '',
      });
    } else {
      setState({ deviceLoading: true });
      const res = await getDeviceData(state.selectId);
      if (res?.statusCode === HttpCode.SUCCESS) {
        cacheData.equipment[state.selectId] = {
          list: res?.dataList ?? [],
          dataObj: res?.dataObj ?? {},
          canObj: res?.canObj ?? {},
        };
        setState({
          deviceObj: res?.dataObj ?? {},
          deviceList: res?.dataList ?? [],
          deviceCanObj: res?.canObj ?? {},
          deviceLoading: false,
          deviceErrMsg: '',
        });
      } else {
        setState({
          deviceLoading: false,
          deviceErrMsg: res?.message ?? '获取数据失败',
        });
      }
    }
  };
  return (
    <div className={styles.container}>
      {state.dataList.map((m) => {
        const isUnfold = state.selectId === m.deviceId;
        return (
          <div className={styles.tree_item} key={m.deviceId}>
            <div
              className={styles.tree_item_header}
              onClick={() => {
                onChange(m.deviceId);
              }}
            >
              <div className={styles.tree_item_icon}>
                {isUnfold ? <CaretDownOutlined /> : <CaretRightOutlined />}
              </div>
              <div>{m.title}</div>
            </div>
            {isUnfold ? (
              <div className={styles.picker}>
                <PickerView
                  loading={state.deviceLoading}
                  dataObj={state.deviceObj}
                  sourceTag={m.deviceId}
                  selectTreeTag={'treeSelectedKeys'}
                  classTag={'deviceFilter'}
                  isTemporary={true}
                  selectTag={'selectedKeys'}
                  filterObj={props.filterObj}
                  setFilterObj={props.setFilterObj}
                  errMsg={state.deviceErrMsg}
                  canObj={state.deviceCanObj}
                  dataList={state.deviceList}
                />
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
