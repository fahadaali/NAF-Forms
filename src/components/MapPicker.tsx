"use client";
import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Icon } from "@/components/ui/Icon";
import { Input } from "@/components/ui/input";
import { NAF_PRIMARY, NAF_CARD } from "@/lib/brand";
import { formatCoordinates } from "@/lib/naf-format";

// إصلاح أيقونة العلامة الافتراضية في Leaflet مع الحزم
const icon = L.icon({
  iconUrl:
    "data:image/svg+xml;base64," +
    btoa(
      `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="42" viewBox="0 0 32 42"><path fill="${NAF_PRIMARY}" stroke="${NAF_CARD}" stroke-width="2" d="M16 1C8 1 2 7 2 15c0 10 14 26 14 26s14-16 14-26C30 7 24 1 16 1z"/><circle cx="16" cy="15" r="5" fill="${NAF_CARD}"/></svg>`
    ),
  iconSize: [32, 42],
  iconAnchor: [16, 42],
});

function ClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

// يعيد توسيط الخريطة عند تغيّر القيمة (إدخال يدوي أو تحديد الموقع الحالي)
function Recenter({ value }: { value: { lat: number; lng: number } | null }) {
  const map = useMap();
  useEffect(() => {
    if (value) map.setView([value.lat, value.lng], Math.max(map.getZoom(), 13));
  }, [value?.lat, value?.lng]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

export default function MapPicker({
  value,
  defaultCenter,
  zoom = 5,
  onChange,
}: {
  value?: { lat: number; lng: number } | null;
  defaultCenter: { lat: number; lng: number };
  zoom?: number;
  onChange: (v: { lat: number; lng: number }) => void;
}) {
  const center = value ?? defaultCenter;
  const [geoBusy, setGeoBusy] = useState(false);
  const [geoError, setGeoError] = useState("");
  // مسودّات نصية لحقلي الإحداثيات (حتى يتمكن المستخدم من الكتابة بحرية)
  const [latText, setLatText] = useState(value ? String(value.lat) : "");
  const [lngText, setLngText] = useState(value ? String(value.lng) : "");

  /* حين تتغيّر القيمة من خارج الحقلين (نقرٌ على الخريطة أو «استخدام موقعي
     الحالي») تُعاد كتابة المسودّتين. تُقارن بالقيمة السابقة أثناء الرسم —
     النمط الذي يوصي به React بدل effect يكتب الحالة بعد الرسم. */
  const key = value ? `${value.lat},${value.lng}` : "";
  const [prevKey, setPrevKey] = useState(key);
  if (key !== prevKey) {
    setPrevKey(key);
    if (value) {
      setLatText(String(value.lat));
      setLngText(String(value.lng));
    }
  }

  function applyManual(latRaw: string, lngRaw: string) {
    const lat = Number(latRaw);
    const lng = Number(lngRaw);
    if (
      latRaw.trim() === "" ||
      lngRaw.trim() === "" ||
      Number.isNaN(lat) ||
      Number.isNaN(lng)
    )
      return;
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      setGeoError("الإحداثيات خارج النطاق. خط العرض بين ‎-90 و90، وخط الطول بين ‎-180 و180");
      return;
    }
    setGeoError("");
    onChange({ lat, lng });
  }

  function useMyLocation() {
    setGeoError("");
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGeoError("المتصفح لا يدعم تحديد الموقع. أدخل الإحداثيات يدوياً");
      return;
    }
    setGeoBusy(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoBusy(false);
        onChange({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      (err) => {
        setGeoBusy(false);
        setGeoError(
          err.code === err.PERMISSION_DENIED
            ? "رُفض إذن تحديد الموقع. اسمح به من إعدادات المتصفح، أو أدخل الإحداثيات"
            : "تعذّر تحديد موقعك. أعد المحاولة أو أدخل الإحداثيات"
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={useMyLocation}
        disabled={geoBusy}
        className="flex w-full items-center justify-center gap-2 rounded-sm border border-border px-4 py-2.5 text-sm font-medium hover:border-primary hover:bg-accent disabled:opacity-60"
      >
        <Icon name="map-pin" className="h-4 w-4" />
        {geoBusy ? "جارٍ تحديد موقعك" : "استخدام موقعي الحالي"}
      </button>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="label">خط العرض</label>
          <Input size="sm"
            dir="ltr"
            inputMode="decimal"
            className="text-start"
            placeholder="24.7136"
            value={latText}
            onChange={(e) => setLatText(e.target.value)}
            onBlur={() => applyManual(latText, lngText)}
          />
        </div>
        <div>
          <label className="label">خط الطول</label>
          <Input size="sm"
            dir="ltr"
            inputMode="decimal"
            className="text-start"
            placeholder="46.6753"
            value={lngText}
            onChange={(e) => setLngText(e.target.value)}
            onBlur={() => applyManual(latText, lngText)}
          />
        </div>
      </div>
      {geoError && (
        <p className="flex items-center gap-1.5 text-sm text-destructive-strong">
          <Icon name="alert" className="h-4 w-4" /> {geoError}
        </p>
      )}

      <div className="overflow-hidden rounded-md border border-border">
        <MapContainer
          center={[center.lat, center.lng]}
          zoom={value ? 13 : zoom}
          style={{ height: 300, width: "100%" }}
          scrollWheelZoom
        >
          <TileLayer
            attribution="&copy; OpenStreetMap"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onPick={(lat, lng) => onChange({ lat, lng })} />
          <Recenter value={value ?? null} />
          {value && <Marker position={[value.lat, value.lng]} icon={icon} />}
        </MapContainer>
        <div className="bg-muted px-3 py-2 text-xs text-muted-foreground">
          {value ? (
            <>
              الإحداثيات: <bdi>{formatCoordinates(value.lat, value.lng)}</bdi>
            </>
          ) : (
            "انقر على الخريطة، أو أدخل الإحداثيات، أو استخدم موقعك الحالي"
          )}
        </div>
      </div>
    </div>
  );
}
