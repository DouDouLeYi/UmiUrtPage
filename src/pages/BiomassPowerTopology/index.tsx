import React, { useEffect } from 'react';
import { connect } from 'umi';
import { useSetState } from 'ahooks';
import { HttpCode } from '#/utils/contacts';
import _ from 'lodash';
import { getRiceHuskInfo } from './service';
import { Spin } from 'antd';
import TRDefault from '#/components/TRTheme/TRDefault';
import styles from './index.less';
import { BiomassHeader, TopologyComp } from './components';

interface IAppProps {
  menuCode: string;
}

const BiomassPowerTopology: React.FunctionComponent<IAppProps> = (props) => {
  const { menuCode = 'carbonAnalysis' } = props;
  const [state, setState] = useSetState({
    loading: false,
    errorMes: '',
    displayData: {},
    filterObj: {
      deptNum: '',
    },
  });

  const _onFetchData = async (fresh?: boolean) => {
    setState({ loading: true, errorMes: '' });
    const sendParams = { ...state.filterObj, type: 'biomass' };
    const res = await getRiceHuskInfo(sendParams);
    if (res?.statusCode === HttpCode.SUCCESS) {
      setState({
        displayData: res?.data,
        loading: false,
      });
    } else {
      setState({ errorMes: res?.message || '系统异常', loading: false });
    }
  };

  useEffect(() => {
    if (state.filterObj.deptNum) {
      // _onFetchData();
    }
  }, [state.filterObj.deptNum]);

  const onChangeLegend = (__, selectedOptions: any[]) => {
    const { deptNum } = selectedOptions?.[1] || {};
    setState({
      filterObj: {
        deptNum,
      },
    });
  };

  const _renderContentComp = () => {
    if (state.loading) {
      return <Spin spinning />;
    }
    if (state.errorMes.length) {
      return <TRDefault message={state.errorMes} type="error" />;
    }
    return (
      <>
        <p>海螺水泥9MW生物质气化补充发电</p>
        <BiomassHeader />
        <TopologyComp chartData={state.displayData} />
      </>
    );
  };

  return <main className={styles.mainWrap}>{_renderContentComp()}</main>;
};

export default connect(({ global }) => ({
  menuCode: global?.configure?.menuCode || '',
}))(BiomassPowerTopology);
