const { NODE_ENV } = process.env;

if (NODE_ENV === 'production' && !window.__POWERED_BY_QIANKUN__) {
  const scripts = [
    'https://static-pre.gw-greenenergy.com/react.production.min.js',
    'https://static-pre.gw-greenenergy.com/react-dom.production.min.js',
    'https://static-pre.gw-greenenergy.com/react-router-dom.min.js',
    'https://static-pre.gw-greenenergy.com/echarts.min.js',
  ];
  scripts.forEach((m) => {
    const script = document.createElement('script');
    script.src = m;
    script.type = 'text/javascript';
    document.body.appendChild(script);
  });
}
