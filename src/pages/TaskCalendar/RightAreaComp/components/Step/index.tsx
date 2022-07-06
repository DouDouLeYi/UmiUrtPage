import React, { Fragment, useEffect, useState } from 'react';
import { unstable_batchedUpdates } from 'react-dom';
import { Spin } from 'antd';
import { INFO_LIST, STEP_LIST } from './helper';
import { CloseOutlined } from '#/utils/antdIcons';
// @ts-ignore
import { HttpCode } from '#/utils/contacts';
import TRDefault from '#/components/TRTheme/TRDefault';
import type { cardType } from '../../TaskCard/helper';
import type { taskDetailType } from './helper';
import { getTaskDetailApi } from '../../../service';
import styles from './index.less';
import style from '../../TaskCard/index.less';
import _ from 'lodash';
import moment from 'moment';
const Step: React.FC<cardType> = ({ clickInfo, setClickInfo }) => {
  const [taskDetail, setTaskDetail] = useState<taskDetailType | null>();
  const [loading, setLoading] = useState<boolean>(false);
  const [errMsg, setErrMsg] = useState<string | undefined>();
  useEffect(() => {
    getTaskDetail();
  }, [clickInfo]);
  const getTaskDetail = async () => {
    unstable_batchedUpdates(() => {
      setLoading(true);
      setErrMsg(undefined);
    });
    const res = await getTaskDetailApi({ taskId: clickInfo.row.id });
    setLoading(false);
    if (res?.statusCode === HttpCode.SUCCESS) {
      setTaskDetail(res?.data ?? {});
    } else {
      setErrMsg(res?.message || '请求失败');
      setTaskDetail(null);
    }
  };
  const renderTime = (time) => {
    if (time) {
      return moment(time).format('MM/DD HH:mm');
    } else {
      return '-';
    }
  };
  const isGrey = (name) => {
    if (taskDetail?.data && taskDetail?.data.length) {
      return taskDetail?.data.map((item) => item.taskApproval).includes(name);
    }
    return false;
  };
  const renderContent = () => {
    if (loading) {
      return (
        <div className={style.otherInfo_loading}>
          <Spin />
        </div>
      );
    }
    if (errMsg) {
      return (
        <div className={style.empty}>
          <TRDefault message={errMsg} type="error" />
        </div>
      );
    }
    if (_.isEmpty(taskDetail) && !loading) {
      return (
        <div className={style.empty}>
          <TRDefault message={'暂无数据'} type="sm" />
        </div>
      );
    }
    return (
      <section className={styles.stepWrap}>
        <div className={styles.step}>
          {STEP_LIST.map((item, index) => {
            return (
              <Fragment key={item.name}>
                {index > 0 && (
                  <div className={styles.step_line} data-task-point={`${isGrey(item.name)}`} />
                )}
                <div className={styles.step_item} data-task-point={`${isGrey(item.name)}`}>
                  <div className={styles.step_title}>
                    <div className={styles.step_title_number}>{index + 1}</div>
                    <div className={styles.step_title_name}>{item.name}</div>
                  </div>
                  {(taskDetail?.data ?? []).length > 0 && (
                    <div className={styles.step_time}>
                      {(taskDetail?.data ?? []).length > 0 &&
                        (taskDetail?.data.filter((node) => node.taskApproval === item.name)[0]
                          ?.userName ??
                          '-')}
                      &nbsp;
                      {renderTime(
                        taskDetail?.data?.filter((node) => node.taskApproval === item.name)[0]
                          ?.time,
                      )}
                    </div>
                  )}
                </div>
              </Fragment>
            );
          })}
        </div>
        <div className={styles.info}>
          {INFO_LIST.map((item) => {
            return (
              <div className={styles.info_item} key={item.infoKey}>
                <div className={styles.info_title}>{item.name}</div>
                <div className={styles.info_desc}>
                  {item.infoKey === 'partner'
                    ? (taskDetail?.[item.infoKey] ?? []).join(' ') || '-'
                    : taskDetail?.[item.infoKey] || '-'}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  };
  return (
    <>
      <div className={style.otherInfo_header}>
        <div className={style.title}>{clickInfo?.title}</div>
        <CloseOutlined
          style={{ color: '#A7A8A9', cursor: 'pointer', fontSize: '16px' }}
          onClick={() => setClickInfo(null)}
        />
      </div>
      {renderContent()}
    </>
  );
};

export default Step;
