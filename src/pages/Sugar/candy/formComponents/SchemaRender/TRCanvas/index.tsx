import { Fragment } from 'react';
import type { Pen } from '@topology/core';
import { Container } from '@/pages/Sugar/candy';
import { PAGE_TYPE } from '@/pages/Sugar/helper';
import UserConfig from '@/pages/Sugar/config';

const config = new UserConfig();

interface ITRCanvasProps {
  onChange: Function;
  pens: Pen[];
}
const options = {
  disableDockLine: false,
  background: '#fff',
};

export default function TRCanvas(props: ITRCanvasProps) {
  const { pens } = props;
  config.setContext('preview');
  console.log(config);
  // config.topology?.setBackgroundColor('#1890ff');
  config.topology?.addPens(pens);
  config.topology?.fitView();
  // config.topology?.setOptions(options);
  // config.topology?.lock(1);
  config.topology?.render(Infinity);

  return (
    <Fragment>
      <Container
        config={config}
        context={PAGE_TYPE.PREVIEW}
        previewContainerStyle={{ width: '100%' }}
        editContainerStyle={{ width: `100%` }}
      />
    </Fragment>
  );
}
