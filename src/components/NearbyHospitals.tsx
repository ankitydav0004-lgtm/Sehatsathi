"use client";

import { useState, useEffect, useCallback } from "react";
import { soundEngine } from "@/lib/audioService";
import {
  Building2, PhoneCall, Navigation, ShieldCheck, Search, MapPin,
  LocateFixed, Loader2, MapPinOff, RefreshCw, Compass, Crosshair, ExternalLink
} from "lucide-react";

interface UserLocation {
  lat: number;
  lon: number;
  accuracy: number;
  city: string;
  timestamp: number;
}

export default function NearbyHospitals() {
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [helplines, setHelplines] = useState<any[]>([]);
  const [query, setQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("all");
  const [loading, setLoading] = useState(false);

  // GPS Location States
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [locationStatus, setLocationStatus] = useState<"idle" | "requesting" | "granted" | "denied" | "unavailable">("idle");
  const [locationError, setLocationError] = useState("");
  const [isTracking, setIsTracking] = useState(false);
  const [watchId, setWatchId] = useState<number | null>(null);

  // Reverse Geocode to get city name from coords (approximate)
  const getCityFromCoords = (lat: number, lon: number): string => {
    // Major Indian city coordinate ranges
    const cities: { name: string; lat: number; lon: number; radius: number }[] = [
      { name: "Delhi NCR", lat: 28.6139, lon: 77.2090, radius: 0.5 },
      { name: "Mumbai", lat: 19.0760, lon: 72.8777, radius: 0.4 },
      { name: "Bengaluru", lat: 12.9716, lon: 77.5946, radius: 0.4 },
      { name: "Chennai", lat: 13.0827, lon: 80.2707, radius: 0.3 },
      { name: "Kolkata", lat: 22.5726, lon: 88.3639, radius: 0.3 },
      { name: "Hyderabad", lat: 17.3850, lon: 78.4867, radius: 0.4 },
      { name: "Pune", lat: 18.5204, lon: 73.8567, radius: 0.3 },
      { name: "Ahmedabad", lat: 23.0225, lon: 72.5714, radius: 0.3 },
      { name: "Jaipur", lat: 26.9124, lon: 75.7873, radius: 0.3 },
      { name: "Lucknow", lat: 26.8467, lon: 80.9462, radius: 0.3 },
      { name: "Chandigarh", lat: 30.7333, lon: 76.7794, radius: 0.2 },
      { name: "Bhopal", lat: 23.2599, lon: 77.4126, radius: 0.3 },
    ];

    for (const c of cities) {
      if (Math.abs(lat - c.lat) < c.radius && Math.abs(lon - c.lon) < c.radius) {
        return c.name;
      }
    }
    return `${lat.toFixed(4)}°N, ${lon.toFixed(4)}°E`;
  };

  // Request GPS Permission & Start Tracking
  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationStatus("unavailable");
      setLocationError("Aapke browser me GPS / Location service support nahi karti.");
      return;
    }

    setLocationStatus("requesting");
    setLocationError("");
    setLoading(true);

    // High accuracy one-shot position
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const loc: UserLocation = {
          lat: position.coords.latitude,
          lon: position.coords.longitude,
          accuracy: Math.round(position.coords.accuracy),
          city: getCityFromCoords(position.coords.latitude, position.coords.longitude),
          timestamp: Date.now(),
        };
        setUserLocation(loc);
        setLocationStatus("granted");

        soundEngine.playSuccessSound();
        soundEngine.speak(`Location mil gayi! Aap ${loc.city} ke paas hain. Nearest hospitals load ho rahe hain.`);

        // Fetch hospitals with GPS
        fetchHospitalsWithLocation(loc.lat, loc.lon);

        // Start continuous tracking for live updates
        startContinuousTracking();
      },
      (error) => {
        setLocationStatus("denied");
        setLoading(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setLocationError("Location permission deny ki gayi hai. Kripya browser settings me location allow karein.");
            break;
          case error.POSITION_UNAVAILABLE:
            setLocationError("Location service available nahi hai. GPS on karein.");
            break;
          case error.TIMEOUT:
            setLocationError("Location request timeout. Network ya GPS signal check karein.");
            break;
          default:
            setLocationError("Location detect karne me error aayi.");
        }
        soundEngine.speak("Location access nahi mil payi. Kripya phone ki GPS setting on karein.");
        // Fetch hospitals without location
        fetchHospitalsWithLocation(0, 0);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 30000,
      }
    );
  }, []);

  // Continuous background GPS tracking
  const startContinuousTracking = () => {
    if (!navigator.geolocation || isTracking) return;

    const id = navigator.geolocation.watchPosition(
      (position) => {
        const loc: UserLocation = {
          lat: position.coords.latitude,
          lon: position.coords.longitude,
          accuracy: Math.round(position.coords.accuracy),
          city: getCityFromCoords(position.coords.latitude, position.coords.longitude),
          timestamp: Date.now(),
        };
        setUserLocation(loc);
        setLocationStatus("granted");
      },
      () => {},
      { enableHighAccuracy: true, timeout: 30000, maximumAge: 10000 }
    );

    setWatchId(id);
    setIsTracking(true);
  };

  // Stop tracking
  const stopTracking = () => {
    if (watchId !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
      setIsTracking(false);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (watchId !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [watchId]);

  // Auto-request location on mount
  useEffect(() => {
    requestLocation();
  }, [requestLocation]);

  // Fetch hospitals with or without GPS coordinates
  const fetchHospitalsWithLocation = async (lat: number, lon: number) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query) params.set("query", query);
      if (selectedCity !== "all") params.set("city", selectedCity);
      if (lat !== 0) params.set("lat", lat.toString());
      if (lon !== 0) params.set("lon", lon.toString());

      const res = await fetch(`/api/hospitals?${params.toString()}`);
      const data = await res.json();
      setHospitals(data.hospitals || []);
      setHelplines(data.nationalHelplines || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch when city changes
  useEffect(() => {
    fetchHospitalsWithLocation(userLocation?.lat || 0, userLocation?.lon || 0);
  }, [selectedCity]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchHospitalsWithLocation(userLocation?.lat || 0, userLocation?.lon || 0);
  };

  const handleRefreshLocation = () => {
    soundEngine.speak("Location refresh ho rahi hai. Kripya GPS on rakhein.");
    requestLocation();
  };

  const getDirectionsUrl = (h: any) => {
    if (userLocation) {
      return `https://www.google.com/maps/dir/${userLocation.lat},${userLocation.lon}/${h.latitude || h.lat},${h.longitude || h.lon}`;
    }
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(h.name + " " + h.address)}`;
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl text-white space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-blue-500/20 border border-blue-500/40 text-blue-400 flex items-center justify-center">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base text-white flex items-center gap-2">
              Nearby Hospitals & Pharmacies
              {isTracking && (
                <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-950 border border-emerald-500/40 text-emerald-300 font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                  LIVE GPS
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-400">
              Phone ki GPS location se nearest hospital auto-sort hoga
            </p>
          </div>
        </div>
      </div>

      {/* 📍 GPS Location Tracker Panel */}
      <div className={`p-4 rounded-2xl border transition-all ${
        locationStatus === "granted"
          ? "bg-emerald-950/50 border-emerald-500/40"
          : locationStatus === "denied"
          ? "bg-red-950/50 border-red-500/40"
          : "bg-slate-950 border-slate-700"
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
              locationStatus === "granted"
                ? "bg-emerald-500/20 text-emerald-400"
                : locationStatus === "requesting"
                ? "bg-amber-500/20 text-amber-400"
                : locationStatus === "denied"
                ? "bg-red-500/20 text-red-400"
                : "bg-slate-800 text-slate-400"
            }`}>
              {locationStatus === "requesting" ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : locationStatus === "granted" ? (
                <Crosshair className="w-5 h-5 animate-pulse" />
              ) : locationStatus === "denied" ? (
                <MapPinOff className="w-5 h-5" />
              ) : (
                <LocateFixed className="w-5 h-5" />
              )}
            </div>

            <div>
              {locationStatus === "granted" && userLocation ? (
                <>
                  <p className="text-sm font-bold text-emerald-300 flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5" />
                    {userLocation.city}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    📐 {userLocation.lat.toFixed(4)}°N, {userLocation.lon.toFixed(4)}°E
                    {userLocation.accuracy > 0 && (
                      <span className="ml-2 text-emerald-400">± {userLocation.accuracy}m accuracy</span>
                    )}
                  </p>
                </>
              ) : locationStatus === "requesting" ? (
                <>
                  <p className="text-sm font-semibold text-amber-300">GPS Location Track Ho Rahi Hai...</p>
                  <p className="text-[10px] text-slate-400">Phone ki location detect kar rahe hain</p>
                </>
              ) : locationStatus === "denied" ? (
                <>
                  <p className="text-sm font-semibold text-red-300">Location Permission Denied</p>
                  <p className="text-[10px] text-red-200/70">{locationError}</p>
                </>
              ) : (
                <>
                  <p className="text-sm font-semibold text-slate-300">Location Not Connected</p>
                  <p className="text-[10px] text-slate-400">GPS button dabayein nearest hospitals dekhne ke liye</p>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {locationStatus === "granted" && isTracking && (
              <button
                onClick={stopTracking}
                className="px-3 py-2 rounded-xl text-[10px] font-bold bg-slate-800 border border-slate-700 text-slate-300 hover:text-white"
              >
                Stop Live
              </button>
            )}
            <button
              onClick={handleRefreshLocation}
              className={`px-3 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-md transition-all cursor-pointer ${
                locationStatus === "granted"
                  ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                  : "bg-blue-600 hover:bg-blue-500 text-white animate-pulse"
              }`}
            >
              {locationStatus === "requesting" ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <LocateFixed className="w-4 h-4" />
              )}
              <span>{locationStatus === "granted" ? "Refresh" : "Detect Location"}</span>
            </button>
          </div>
        </div>

        {/* Live Compass Badge */}
        {userLocation && locationStatus === "granted" && (
          <div className="mt-3 pt-3 border-t border-emerald-500/20 flex items-center justify-between text-[10px] text-emerald-300/80">
            <span className="flex items-center gap-1">
              <Compass className="w-3 h-3 text-emerald-400" />
              Last updated: {new Date(userLocation.timestamp).toLocaleTimeString("en-IN")}
            </span>
            <span>
              Hospitals sorted by nearest distance ↓
            </span>
          </div>
        )}
      </div>

      {/* Search & Filter */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Search Hospital, ICU, Pharmacy, Blood Bank..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-400"
          />
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        </div>

        <select
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value)}
          className="bg-slate-950 border border-slate-800 text-xs text-white rounded-xl px-3 py-2.5"
        >
          <option value="all">📍 All Cities</option>
          <option value="delhi">Delhi NCR</option>
          <option value="mumbai">Mumbai</option>
          <option value="bengaluru">Bengaluru</option>
          <option value="chennai">Chennai</option>
          <option value="kolkata">Kolkata</option>
          <option value="hyderabad">Hyderabad</option>
          <option value="pune">Pune</option>
          <option value="jaipur">Jaipur</option>
          <option value="lucknow">Lucknow</option>
          <option value="chandigarh">Chandigarh</option>
          <option value="bhopal">Bhopal</option>
          <option value="ahmedabad">Ahmedabad</option>
        </select>

        <button
          type="submit"
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs cursor-pointer shadow-md"
        >
          Find
        </button>
      </form>

      {/* Hospital Cards with GPS Distance */}
      <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-blue-400" />
            <span>GPS location se nearest hospitals search ho rahe hain...</span>
          </div>
        ) : hospitals.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            <MapPinOff className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            Koi hospital nahi mila. Search ya location change karein.
          </div>
        ) : (
          hospitals.map((h, idx) => (
            <div
              key={h.id}
              className={`p-4 rounded-2xl border transition-all flex flex-col gap-3 ${
                idx === 0 && userLocation
                  ? "bg-emerald-950/30 border-emerald-500/50 shadow-lg shadow-emerald-500/10"
                  : "bg-slate-950 border-slate-800 hover:border-blue-500/40"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    {idx === 0 && userLocation && (
                      <span className="px-2 py-0.5 rounded text-[9px] bg-emerald-500 text-white font-black uppercase tracking-wider">
                        NEAREST
                      </span>
                    )}
                    <h4 className="font-bold text-sm text-white">{h.name}</h4>
                    {h.isOpen247 && (
                      <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-950 border border-emerald-500/40 text-emerald-300 font-bold">
                        24×7
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-400 mt-1.5 flex items-start gap-1">
                    <MapPin className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                    <span>{h.address}</span>
                  </p>

                  {/* GPS Distance Badge */}
                  {userLocation && h.distanceKm > 0 && (
                    <div className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-blue-950/70 border border-blue-500/30">
                      <Navigation className="w-3.5 h-3.5 text-blue-400" />
                      <span className="text-xs font-bold text-blue-300">
                        {h.distanceKm < 1
                          ? `${(h.distanceKm * 1000).toFixed(0)} meters door`
                          : `${h.distanceKm} km door`}
                      </span>
                      <span className="text-[10px] text-blue-400/70">
                        (approx {Math.ceil(h.distanceKm * 3)} min by road)
                      </span>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {h.specialties?.map((s: string, si: number) => (
                      <span key={si} className="px-2 py-0.5 rounded text-[10px] bg-slate-900 text-slate-300 border border-slate-800">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2 border-t border-slate-800/60">
                <a
                  href={`tel:${h.phone}`}
                  onClick={() => soundEngine.playSuccessSound()}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md transition-all"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Call {h.phone}</span>
                </a>

                <a
                  href={getDirectionsUrl(h)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md transition-all"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Get Directions</span>
                </a>

                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(h.name + " " + h.address)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all"
                  title="Open in Maps"
                >
                  <ExternalLink className="w-4 h-4 text-blue-400" />
                </a>
              </div>
            </div>
          ))
        )}
      </div>

      {/* National Helplines */}
      <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800/80">
        <p className="text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Emergency National Helplines (Works without GPS):</span>
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
          {helplines.map((h, idx) => (
            <a
              key={idx}
              href={`tel:${h.number}`}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40 text-left transition-all"
            >
              <div className="font-bold text-teal-300 flex items-center justify-between">
                <span className="truncate">{h.name}</span>
                <span className="text-white font-mono bg-slate-800 px-1.5 py-0.5 rounded shrink-0">{h.number}</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5 truncate">{h.note}</p>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
