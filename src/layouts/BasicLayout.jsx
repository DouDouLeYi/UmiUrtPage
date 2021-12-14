import React, { useEffect } from 'react';
import emitter from '#/utils/events';
import { connect, connectMaster, Redirect, history } from 'umi';
import { isTRSingle, isMain } from '#/utils/utils';
import { getPersonInfoByToken, queryMenus } from '#/services/user';
import PageLoading from '#/components/PageLoading';
import { HttpCode } from '#/utils/contacts';
import Empty from '#/components/Empty';

const flatArr = function(arr) {
  let rootarr = [];
  arr.forEach(item => {
    if (item.root) {
      rootarr.push(item.root);
    }
    if (item.children) {
      rootarr = rootarr.concat(flatArr(item.children));
    }
  });
  return rootarr;
};

const BasicLayout = ({ globalData, setGlobalState, children, dispatch, global, location }) => {
  if (!isMain() && !isTRSingle()) return <Empty isBorder={false} />;
  const [isDev, setDev] = React.useState(() => {
    if (isMain()) return false;
    return isTRSingle() && global?.configure?.token?.length > 0;
  });
  useEffect(() => {
    if (isTRSingle() && global?.configure?.token === undefined) {
      setDev(false);
    }
  }, [global.configure]);

  const getCurrentUser = async () => {
    const [res2, res] = await Promise.all([queryMenus(), getPersonInfoByToken()]);
    if (res2?.statusCode === HttpCode.SUCCESS && res?.statusCode === HttpCode.SUCCESS) {
      const { userMenus = [], displayMenus = [] } = res2;
      const permissionsList = flatArr(userMenus);
      dispatch({
        type: 'global/onSaveGlobalData',
        payload: {
          ...(global?.configure || {}),
          menuCode: globalData?.menuCode || '',
          routeList: flatArr(displayMenus),
          currentUser: res?.dataPersonBody,
          buttonPermissions: permissionsList,
          location: location,
        },
        successCallback: () => {
          setDev(false);
          history.push('dashboard');
        },
      });
    } else {
      dispatch({
        type: 'global/onSaveGlobalData',
        payload: {},
        successCallback: () => {
          setDev(false);
        },
      });
    }
  };

  useEffect(() => {
    if (isDev && Object.keys(global?.configure?.currentUser || {}).length === 0) {
      getCurrentUser();
    }
  }, []);
  const onSignal = e => {
    if (e.type === 'onChangeGlobalData') {
      dispatch({
        type: 'global/onSaveGlobalData',
        payload: {
          ...(e.data || {}),
          location: location,
        },
      });
    }
  };
  const onInteractive = e => {
    setGlobalState && setGlobalState(e);
  };
  const onHistory = e => {
    setGlobalState && setGlobalState(e);
  };
  React.useEffect(() => {
    emitter.addListener('onSignal', onSignal);
    emitter.addListener('onInteractive', onInteractive);
    emitter.addListener('onHistory', onHistory);
    if (globalData) {
      onSignal({ type: 'onChangeGlobalData', data: { ...globalData } });
    }
    return () => {
      emitter.removeListener('onSignal', onSignal);
      emitter.removeListener('onInteractive', onInteractive);
      emitter.removeListener('onHistory', onHistory);
    };
  }, []);
  if (isDev) {
    return <PageLoading />;
  }
  if (!isMain() && isTRSingle() && global?.configure?.token === undefined) {
    return <Redirect to={`/user/login`} />;
  }
  if (!global?.configure?.token) {
    return <PageLoading />;
  }
  return <React.Fragment>{children}</React.Fragment>;
};
export default connect(({ global }) => ({
  global,
}))(connectMaster(BasicLayout));
