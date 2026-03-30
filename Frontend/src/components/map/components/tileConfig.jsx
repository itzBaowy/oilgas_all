/* eslint-disable react-refresh/only-export-components */
const worldBounds = [[-90, -180], [90, 180]];

const TILES = {
  dark: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
    attr: "&copy; Esri &mdash; Esri, DeLorme, NAVTEQ",
    bg: "#242424",
  },
  light: {
    url: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
    attr: '&copy; <a href="https://carto.com/">CARTO</a>',
    bg: "#f4f3f0",
  },
};

// All available base map layers for the layer switcher panel
const BASE_MAPS = [
  {
    label: "Wikimedia Maps (Recommended)",
    url: "https://maps.wikimedia.org/osm-intl/{z}/{x}/{y}.png",
    attr: "&copy; Wikimedia",
    maxZoom: 19,
    isDefault: true,
  },
  {
    label: "OSM Standard",
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attr: "&copy; OpenStreetMap",
    subdomains: "abc",
    maxZoom: 19,
  },
  {
    label: "OSM France",
    url: "https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png",
    attr: "&copy; OpenStreetMap France",
    subdomains: "abc",
    maxZoom: 20,
  },
  {
    label: "OSM Humanitarian",
    url: "https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png",
    attr: "&copy; OSM Humanitarian",
    subdomains: "abc",
    maxZoom: 19,
  },
  {
    label: "Carto Voyager",
    url: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
    attr: "&copy; CARTO",
    subdomains: "abcd",
    maxZoom: 20,
  },
  {
    label: "Carto Light",
    url: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
    attr: "&copy; CARTO",
    subdomains: "abcd",
    maxZoom: 20,
  },
  {
    label: "Carto Dark",
    url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    attr: "&copy; CARTO",
    subdomains: "abcd",
    maxZoom: 20,
  },
  {
    label: "Carto Light (No Labels)",
    url: "https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png",
    attr: "&copy; CARTO",
    subdomains: "abcd",
    maxZoom: 20,
  },
  {
    label: "Carto Dark (No Labels)",
    url: "https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png",
    attr: "&copy; CARTO",
    subdomains: "abcd",
    maxZoom: 20,
  },
  {
    label: "ArcGIS Satellite",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attr: "&copy; Esri",
    maxZoom: 19,
  },
  {
    label: "ArcGIS Street Map",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
    attr: "&copy; Esri",
    maxZoom: 19,
  },
  {
    label: "ArcGIS Topo",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
    attr: "&copy; Esri",
    maxZoom: 19,
  },
  {
    label: "ArcGIS NatGeo",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/NatGeo_World_Map/MapServer/tile/{z}/{y}/{x}",
    attr: "&copy; Esri & NatGeo",
    maxZoom: 16,
  },
  {
    label: "ArcGIS Canvas Gray",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
    attr: "&copy; Esri",
    maxZoom: 16,
  },
];

export { worldBounds, TILES, BASE_MAPS };
