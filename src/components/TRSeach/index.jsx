import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import styles from './index.less';
import _ from 'lodash';
import moment from 'moment';
import QueueAnim from 'rc-queue-anim';
import message from '#/components/Message';
import { HttpCode } from '#/utils/contacts';
import { ImageRes } from '@/assets/img/control/index';
import { getHistoryRecord, insertHistoryRecord, deleteHistoryRecord } from '@/services/monitoring';
import { useUnmount, useMount, useSetState } from 'ahooks';

let isSearch = false;
const TRSearch = forwardRef((props = {}, ref) => {
  const [state, setState] = useSetState({
    isShowSearchRecords: false,
    searchRecordsList: new window.Map(),
    activeSearchRecords: {},
    hoverSearchRecords: {},
    errorMes: '',
    inpVal: '',
  });
  let thisInpRef = useRef({});

  useImperativeHandle(ref, () => {
    return {};
  });

  const onFocus = async () => {
    const params = {
      scn: 1,
      ...(props.globalParams ?? {}),
    };
    let res = await getHistoryRecord(params, props?.requestObj?.his || '');
    if (res?.statusCode === HttpCode.SUCCESS) {
      let searchRecordsList = new window.Map();
      _.map(res?.data || [], (_t) => {
        searchRecordsList.set(_t?.id, { ...(_t || {}) });
      });
      setState({
        searchRecordsList,
        isShowSearchRecords: !!searchRecordsList?.size,
      });
    } else {
      setState({
        errorMes: res?.message || '请求数据失败',
        isShowSearchRecords: true,
      });
    }
  };

  const blurFun = () => {
    setTimeout(() => {
      if (!isSearch) {
        props?.showSearch && props?.showSearch(false);
      }
    }, 500);
  };

  const searchData = async (record = '') => {
    if (!record) return;
    if (record?.length === 0) return;
    props?.searchDataFun &&
      props?.searchDataFun({ ...(state.activeSearchRecords || {}), record: record || '' });
    isSearch = true;
    setState({
      isShowSearchRecords: false,
    });
    const params = {
      createTime: moment().unix() * 1000,
      record: record || '',
      scn: 1,
      ...(props.globalParams ?? {}),
    };
    let res = await insertHistoryRecord(params, props?.requestObj?.sea || '');
    if (res?.statusCode !== HttpCode.SUCCESS) {
      message.error(res?.message || '新增历史搜索记录失败');
    }
  };

  const keydownFun = (e) => {
    if (e?.keyCode === 13) {
      searchData(thisInpRef?.current?.val || '');
    }
  };

  useMount(() => {
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('blur', blurFun);
    searchInput.addEventListener('keydown', keydownFun);
    searchInput?.focus();
    if (props.isFocus) {
      onFocus();
    }
  });

  useUnmount(() => {
    isSearch = false;
  });

  const onChange = (e = {}) => {
    thisInpRef.current.val = e.target.value || '';
    setState({
      inpVal: e.target.value || '',
    });
  };

  const onMouseEnter = (slide = {}) => {
    setState({
      hoverSearchRecords: slide,
    });
  };

  const onMouseLeave = () => {
    setState({
      hoverSearchRecords: {},
    });
  };

  const searchRecordsClick = (slide = {}) => {
    thisInpRef.current.val = slide?.record || '';
    setState({
      inpVal: slide?.record || '',
      activeSearchRecords: slide,
      isShowSearchRecords: false,
    });
    searchData(slide?.record || '');
  };

  const deleteSearch = async (slide = {}) => {
    const params = {
      id: slide?.id || '',
      scn: 1,
      ...(props.globalParams ?? {}),
    };
    if (props.isV2) {
      if (slide?.id) {
        params.ids = [slide?.id];
      } else {
        params.ids = [...state.searchRecordsList.keys()];
      }
    }
    let res = await deleteHistoryRecord(params, props?.requestObj?.del || '');
    if (res?.statusCode === HttpCode.SUCCESS) {
      // onFocus(); // TODO
      if (!Object.keys(slide)?.length) {
        // 如果slide为全部并且删除成功
        isSearch = false;
        setState({
          isShowSearchRecords: false,
          searchRecordsList: new window.Map(),
        });
      } else {
        let searchRecordsList = state.searchRecordsList?.size
          ? new window.Map([...state.searchRecordsList])
          : new window.Map();
        searchRecordsList.delete(slide?.id);
        if (!searchRecordsList?.size) isSearch = false;
        setState({
          searchRecordsList,
          isShowSearchRecords: !!searchRecordsList?.size,
        });
      }
    } else {
      message.error(res?.message || '删除失败');
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.search}>
        <input
          placeholder={props?.placeholder || '搜索'}
          className={styles.search_input}
          onFocus={onFocus}
          onChange={onChange}
          value={state.inpVal}
          id={'searchInput'}
          autoComplete={'off'}
        />
        <span className={styles.search_btn} onClick={() => searchData(state.inpVal)}>
          <img src={ImageRes.energy_search} />
        </span>

        <QueueAnim type={['top', 'top']} ease={['easeOutQuart', 'easeInOutQuart']}>
          {state?.isShowSearchRecords ? (
            <div className={styles.search_records} key={'searcBox'}>
              {_.map([...(state.searchRecordsList.values() || [])], (_t) => {
                return (
                  <div
                    key={_t?.id}
                    className={`${styles.search_records_slide} ${styles.search_records_flex} ${
                      state?.hoverSearchRecords?.id === _t?.id ? styles.search_records_del : ''
                    }`}
                    onClick={() => searchRecordsClick(_t)}
                    onMouseEnter={() => onMouseEnter(_t)}
                    onMouseLeave={onMouseLeave}
                  >
                    <span>{_t?.record || ''}</span>
                    {state?.hoverSearchRecords?.id === _t?.id ? (
                      <span
                        style={{ color: '#CED0D3' }}
                        onClick={(e) => {
                          deleteSearch(_t);
                          e.stopPropagation();
                          e.nativeEvent.stopImmediatePropagation();
                        }}
                      >
                        <img className={styles.srs_close} src={ImageRes.close_fork} />
                      </span>
                    ) : (
                      <span style={{ color: '#CED0D3' }}>搜索历史</span>
                    )}
                  </div>
                );
              })}
              <div className={`${styles.search_records_flex}`}>
                <span />
                <span className={styles.srf_alldel} onClick={() => deleteSearch({})}>
                  全部删除
                </span>
              </div>
            </div>
          ) : null}
        </QueueAnim>
      </div>
      {state?.isShowSearchRecords ? (
        <div
          className={styles.search_mask}
          onClick={() => {
            props?.showSearch && props?.showSearch(false);
            setState({ isShowSearchRecords: false });
          }}
        />
      ) : null}
    </div>
  );
});

export default TRSearch;
