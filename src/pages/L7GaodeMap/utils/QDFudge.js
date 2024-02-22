import { FudgeMap } from '@/Fudge';
import { GaodeMapV1, Scene, RasterLayer } from '@antv/l7';
import { Map_Default_Config } from '@/Fudge/assembly/FudgeMap/config.js';
import { onAMapLoad } from '@/Fudge/utils';
// import chinaData from '@/Fudge/utils/district/china.json';

class QDFudgeMap extends FudgeMap {
  constructor() {
    super();
  }

  async onInitMap(ref, initConfig = {}) {
    return new Promise(async (resolve) => {
      this.current = ref;
      this.l7Config = initConfig?.l7Config ?? {};
      this.mapConfig = { ...Map_Default_Config, ...(initConfig?.mapConfig ?? {}) };
      await this.onInitScene(initConfig?.mapBgList);
      this.addIconfont(initConfig?.fontList);
      this.scene.once('loaded', async () => {
        this.mapConfig.zoom = this.scene.getZoom();
        return resolve({ isOk: true });
      });
    });
  }

  async onInitScene(mapBgList) {
    const mapInstance = await this.onInitMapInstance(mapBgList);
    this.scene = new Scene({
      id: this.current,
      preserveDrawingBuffer: true,
      offsetCoordinate: false,
      logoVisible: false,
      pitch: 2,
      ...this.l7Config,
      map: new GaodeMapV1({
        mapInstance: mapInstance,
        style: 'blank',
      }),
    });
  }

  async onInitMapInstance(mapBgList = []) {
    await onAMapLoad();

    const gaodeMap = new AMap.Map(this.current, {
      ...this.mapConfig,
      layers: [...this.MapLayers(mapBgList), new AMap.TileLayer.Satellite()],
    });

    // 添加遮罩层
    const pathArray = [
      [
        new AMap.LngLat(-360, 90, true),
        new AMap.LngLat(-360, -90, true),
        new AMap.LngLat(360, -90, true),
        new AMap.LngLat(360, 90, true),
      ],
    ];
    const polygon = new AMap.Polygon({
      pathL: pathArray,
      fillColor: '#00071B',
      fillOpacity: 0.85,
    });

    polygon.setPath(pathArray);
    gaodeMap.add(polygon);

    return gaodeMap;
  }

  MapLayers(list = []) {
    return list
      .map((j) => {
        if (j.type === 'world') {
          return new AMap.DistrictLayer.World({
            zIndex: 10,
            styles: {
              'stroke-width': 0.8,
              opacity: 0.6,
              fill: function () {},
              'coastline-stroke': function () {},
              ...(j.styles ?? {}),
            },
          });
        }
        if (j.type === 'country') {
          return new AMap.DistrictLayer.Country({
            zIndex: 10,
            SOC: 'CHN',
            depth: 1,
            styles: {
              fill: function () {},
              ...(j.styles ?? {}),
            },
          });
        }
        return undefined;
      })
      .filter((q) => q !== undefined);
  }
}

export default QDFudgeMap;
