import React from 'react';
import Header from './Header';
import { PAGE_TYPE } from './helper';
import styles from './index.less';
import LeftConfig from './LeftConfig';
import Panel from './Panel';
import RightConfig from './RightConfig';
const defaultData = [
  {
    id: 1,
    type: '1',
    width: '33%',
    name: '1',
    height: '300px',
  },
  {
    id: 2,
    type: '13',
    width: '33%',
    name: '2',
    height: '300px',
  },
  {
    id: 3,
    type: '213',
    width: '33%',
    name: '3',
    height: '300px',
  },
];
export default function Journal() {
  const [dataList, setDataList] = React.useState([]);
  const [pageType, setPageType] = React.useState(PAGE_TYPE.EDIT);
  const [selectIndex, setSelectIndex] = React.useState(null);
  const [pageConfig, setPageConfig] = React.useState({});
  React.useEffect(() => {
    setDataList(defaultData);
  }, []);
  const add = () => {
    setDataList([
      ...dataList,
      {
        type: '213',
        width: '33%',
        name: dataList.length + 1,
        height: '300px',
        id: new Date().getTime(),
      },
    ]);
  };
  const changeConfig = (value, key) => {
    if (selectIndex === null) {
      setPageConfig({
        ...pageConfig,
        response: {
          ...pageConfig.response,
          [key]: value,
        },
      });
    } else {
      const result = dataList.map((n, ind) => {
        let item = n;
        if (ind === selectIndex) {
          item.response = {
            ...item?.response,
            [key]: value,
          };
        }
        return item;
      });
      setDataList(result);
    }
  };
  const onDelete = (index) => {
    setDataList(dataList.filter((i, n) => n !== index));
    if (index === selectIndex) {
      setSelectIndex(null);
    }
  };
  const onSelect = (currentIndex) => {
    setSelectIndex(selectIndex === currentIndex || currentIndex === null ? null : currentIndex);
  };
  return (
    <div className={styles.container}>
      <Header pageType={pageType} setPageType={setPageType} />
      <div className={styles.containerBox}>
        {pageType === PAGE_TYPE.EDIT ? <LeftConfig add={add} /> : ''}
        <Panel
          dataList={dataList}
          pageType={pageType}
          add={add}
          selectIndex={selectIndex}
          setDataList={setDataList}
          onDelete={onDelete}
          onSelect={onSelect}
        />
        {pageType === PAGE_TYPE.EDIT ? (
          <RightConfig
            changeConfig={changeConfig}
            configData={
              selectIndex === null
                ? pageConfig.response || {}
                : dataList[selectIndex]?.response || {}
            }
          />
        ) : (
          ''
        )}
      </div>
    </div>
  );
}
