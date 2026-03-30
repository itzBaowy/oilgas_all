import { useMapEvents } from "react-leaflet";

const LocationPicker = ({ onLocationSelect, setPickerPos }) => {
  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      setPickerPos({ lat, lng });
      onLocationSelect?.({ lat, lng });
    },
  });
  return null;
};

export default LocationPicker;
