/**
 * context
 * @returns 底图组件自定义 DistrictLayer配置
 */
const CusDistrictLayer = (AMap, props) => {
  const { layerIds = [] } = props;
  const disCountry = new AMap.DistrictLayer.Country({
    zIndex: 10,
    SOC: 'CHN',
    depth: 1,
    styles: {
      'nation-stroke': '#277180',
      'coastline-stroke': '#277180',
      'province-stroke': '#277180',
      // 'city-stroke': '#2FF3FF',//中国特有字段
      fill: function () {
        //中国特有字段
        return '#1C2025';
      },
    },
  });
  const disWorld = new AMap.DistrictLayer.World({
    zIndex: 10,
    styles: {
      'stroke-width': 0.8,
      fill: function () {
        return '#1C2025';
      },
      'coastline-stroke': function () {
        return 'rgba(0,0,0,0)';
      },
    },
  });
  const disList = { disCountry, disWorld };
  return layerIds.map((disId) => disList[disId]);
};

export default CusDistrictLayer;
