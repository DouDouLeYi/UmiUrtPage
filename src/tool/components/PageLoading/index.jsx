import React from 'react';
import { FacebookProgress } from '../PLoading';
const PageLoading = () => (
  <div
    style={{
      paddingTop: 100,
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'center',
    }}
  >
    <FacebookProgress />
  </div>
);

export default PageLoading;
