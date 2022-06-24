import { Button } from 'antd';
import exportIcon from '@/assets/img/pVStatisticsQuery/export.png';
import { useTRState } from '#/utils/trHooks';
import useTable from './useTable';
import cls from 'classnames';
import styles from './index.less';
import useChart from './useChart';

function index(props) {
  const [state, setState] = useTRState({
    type: 'list',
  });
  const { UseTable } = useTable();
  const { UseChart } = useChart();
  const options = [
    { label: '曲线', value: 'quxian' },
    { label: '列表', value: 'list' },
  ];

  const onChange = (type: any) => {
    setState({ type });
  };

  const Header = () => (
    <div className={styles.rightHeader}>
      <span className={styles.tabs}>
        {options.map((item: any) => {
          return (
            <div
              key={item.value}
              className={cls({
                [styles.tabItem]: true,
                [styles.checked]: item.value === state.type,
              })}
              onClick={() => onChange(item.value)}
            >
              {item.label}
            </div>
          );
        })}
      </span>
      <Button
        type="link"
        className={styles.exportButton}
        icon={
          <img
            style={{ marginRight: 8, verticalAlign: 'baseline' }}
            src={exportIcon}
            width={12}
            height={12}
          />
        }
      >
        导出
      </Button>
    </div>
  );

  return (
    <>
      <Header />
      {state.type === 'quxian' && <UseChart />}
      {state.type === 'list' && <UseTable />}
    </>
  );
}

export default index;
