import { Fragment } from 'react';
import MyOwn from '../MyOwn';
import { Map } from '../trmap/map';

export default () => {
  return (
    <Fragment>
      <div style={{ height: '100vh' }}>
        <Map
          mapKey="5a8d77e1703016b45a758f6ab9467202"
          showLabel={false}
          zoom={5.37}
          center={[107.399433, 34.378871]}
          plugins={['AMap.DistrictLayer']}
          features={['bg', 'point']}
          //   layers={[
          //     disCountry,
          // ]}
        >
          <MyOwn />
        </Map>
      </div>
    </Fragment>
  );
};
