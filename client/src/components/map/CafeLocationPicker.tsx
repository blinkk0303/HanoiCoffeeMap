
import { useEffect } from "react";
import {
    MapContainer,
    TileLayer,
    Marker,
    useMap,
    useMapEvents,
} from "react-leaflet";

import L from "leaflet";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

// Cấu hình icon Marker cho Vite
const cafeMarkerIcon = L.icon({
    iconUrl: markerIcon,
    iconRetinaUrl: markerIcon2x,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
});

// Kiểu dữ liệu tọa độ
export interface Coordinates {
    lat: number;
    lng: number;
}

interface CafeLocationPickerProps {
    value: Coordinates | null;
    onChange: (coordinates: Coordinates) => void;
}

// Vị trí mặc định: trung tâm Hà Nội
const DEFAULT_CENTER: Coordinates = {
    lat: 21.0285,
    lng: 105.8542,
};

// Xử lý sự kiện click trên bản đồ
const MapClickHandler = ({
    onSelect,
}: {
    onSelect: (coordinates: Coordinates) => void;
}) => {
    useMapEvents({
        click(event) {
            onSelect({
                lat: event.latlng.lat,
                lng: event.latlng.lng,
            });
        },
    });

    return null;
};

// Tự động di chuyển bản đồ đến vị trí Marker
const MapCenterUpdater = ({
    position,
}: {
    position: Coordinates | null;
}) => {
    const map = useMap();

    useEffect(() => {
        if (!position) return;

        map.flyTo(
            [position.lat, position.lng],
            Math.max(map.getZoom(), 16),
            { duration: 0.5 }
        );
    }, [position?.lat, position?.lng, map]);

    return null;
};

const CafeLocationPicker = ({
    value,
    onChange,
}: CafeLocationPickerProps) => {
    const center = value
        ? [value.lat, value.lng] as [number, number]
        : [DEFAULT_CENTER.lat, DEFAULT_CENTER.lng] as [number, number];

    // Xử lý kéo Marker
    const handleMarkerDrag = (event: L.LeafletEvent) => {
        const marker = event.target as L.Marker;
        const position = marker.getLatLng();

        onChange({
            lat: position.lat,
            lng: position.lng,
        });
    };

    return (
        <div className="space-y-3">
            <div className="overflow-hidden rounded-lg border">
                <MapContainer
                    center={center}
                    zoom={value ? 16 : 12}
                    scrollWheelZoom
                    className="h-[350px] w-full"
                >
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    <MapClickHandler onSelect={onChange} />

                    <MapCenterUpdater position={value} />

                    {value && (
                        <Marker
                            position={[value.lat, value.lng]}
                            icon={cafeMarkerIcon}
                            draggable
                            eventHandlers={{
                                dragend: handleMarkerDrag,
                            }}
                        />
                    )}
                </MapContainer>
            </div>

            <div className="flex flex-col gap-1 text-sm text-muted-foreground">
                {value ? (
                    <>
                        <p>
                            <span className="font-medium text-foreground">
                                Latitude:
                            </span>{" "}
                            {value.lat.toFixed(7)}
                        </p>

                        <p>
                            <span className="font-medium text-foreground">
                                Longitude:
                            </span>{" "}
                            {value.lng.toFixed(7)}
                        </p>
                    </>
                ) : (
                    <p>
                        Nhấn vào bản đồ để chọn vị trí quán cafe.
                    </p>
                )}
            </div>
        </div>
    );
};

export default CafeLocationPicker;
