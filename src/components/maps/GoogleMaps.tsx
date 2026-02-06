"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, MapPin, Search, X } from "lucide-react";

interface CityAutocompleteProps {
    onCitySelect: (city: string) => void;
    selectedCities: string[];
    placeholder?: string;
}

declare global {
    interface Window {
        google: any;
        initGoogleMaps: () => void;
    }
}

export function CityAutocomplete({
    onCitySelect,
    selectedCities,
    placeholder = "ابحث عن مدينة...",
}: CityAutocompleteProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const autocompleteRef = useRef<any>(null);
    const [isLoaded, setIsLoaded] = useState(false);
    const [inputValue, setInputValue] = useState("");

    useEffect(() => {
        // Check if Google Maps is already loaded
        if (window.google?.maps?.places) {
            initAutocomplete();
            return;
        }

        // Load Google Maps script
        const script = document.createElement("script");
        const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

        if (!apiKey) {
            console.warn("Google Maps API key not found");
            return;
        }

        script.src =
            `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places&language=ar&region=SA`;
        script.async = true;
        script.defer = true;
        script.onload = () => {
            initAutocomplete();
        };
        document.head.appendChild(script);

        return () => {
            if (autocompleteRef.current) {
                window.google?.maps?.event?.clearInstanceListeners(
                    autocompleteRef.current,
                );
            }
        };
    }, []);

    const initAutocomplete = () => {
        if (!inputRef.current || !window.google?.maps?.places) return;

        autocompleteRef.current = new window.google.maps.places.Autocomplete(
            inputRef.current,
            {
                types: ["(cities)"],
                componentRestrictions: { country: "sa" },
                fields: ["name", "formatted_address", "address_components"],
            },
        );

        autocompleteRef.current.addListener("place_changed", () => {
            const place = autocompleteRef.current.getPlace();
            if (place?.name) {
                // Extract city name in Arabic
                let cityName = place.name;

                // Try to get the Arabic name from address components
                if (place.address_components) {
                    const cityComponent = place.address_components.find(
                        (component: any) =>
                            component.types.includes("locality"),
                    );
                    if (cityComponent) {
                        cityName = cityComponent.long_name;
                    }
                }

                if (!selectedCities.includes(cityName)) {
                    onCitySelect(cityName);
                }
                setInputValue("");
                if (inputRef.current) {
                    inputRef.current.value = "";
                }
            }
        });

        setIsLoaded(true);
    };

    return (
        <div className="relative">
            <MapPin className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/50" />
            <input
                ref={inputRef}
                type="text"
                placeholder={placeholder}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="w-full pr-10 pl-4 py-3 rounded-xl glass text-foreground placeholder-foreground/50 focus:outline-none focus:ring-2 focus:ring-accent-500/50"
                dir="rtl"
            />
            {!isLoaded && (
                <div className="absolute left-3 top-1/2 -translate-y-1/2">
                    <Loader2 className="w-4 h-4 animate-spin text-foreground/50" />
                </div>
            )}
        </div>
    );
}

interface GoogleMapPickerProps {
    onCitySelect: (city: string) => void;
    selectedCities: string[];
}

export function GoogleMapPicker(
    { onCitySelect, selectedCities }: GoogleMapPickerProps,
) {
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<any>(null);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        // Check if Google Maps is already loaded
        if (window.google?.maps) {
            initMap();
            return;
        }

        // Load Google Maps script
        const script = document.createElement("script");
        const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

        if (!apiKey) {
            console.warn("Google Maps API key not found");
            return;
        }

        script.src =
            `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places&language=ar&region=SA`;
        script.async = true;
        script.defer = true;
        script.onload = () => {
            initMap();
        };
        document.head.appendChild(script);
    }, []);

    const initMap = () => {
        if (!mapRef.current || !window.google?.maps) return;

        // Center on Saudi Arabia
        const saudiCenter = { lat: 24.7136, lng: 46.6753 };

        mapInstanceRef.current = new window.google.maps.Map(mapRef.current, {
            center: saudiCenter,
            zoom: 5,
            styles: [
                {
                    "elementType": "geometry",
                    "stylers": [{ "color": "#1a1a2e" }],
                },
                {
                    "elementType": "labels.text.fill",
                    "stylers": [{ "color": "#8b8b8b" }],
                },
                {
                    "elementType": "labels.text.stroke",
                    "stylers": [{ "color": "#1a1a2e" }],
                },
                {
                    "featureType": "administrative",
                    "elementType": "geometry.stroke",
                    "stylers": [{ "color": "#4a4a6a" }],
                },
                {
                    "featureType": "road",
                    "elementType": "geometry",
                    "stylers": [{ "color": "#2a2a4a" }],
                },
                {
                    "featureType": "water",
                    "elementType": "geometry",
                    "stylers": [{ "color": "#0e0e1a" }],
                },
            ],
            disableDefaultUI: true,
            zoomControl: true,
        });

        // Add click listener
        mapInstanceRef.current.addListener("click", async (e: any) => {
            const geocoder = new window.google.maps.Geocoder();

            geocoder.geocode(
                { location: e.latLng },
                (results: any, status: any) => {
                    if (status === "OK" && results[0]) {
                        // Find the city from address components
                        const cityComponent = results[0].address_components
                            .find(
                                (component: any) =>
                                    component.types.includes("locality") ||
                                    component.types.includes(
                                        "administrative_area_level_2",
                                    ),
                            );

                        if (cityComponent) {
                            const cityName = cityComponent.long_name;
                            if (!selectedCities.includes(cityName)) {
                                onCitySelect(cityName);
                            }
                        }
                    }
                },
            );
        });

        setIsLoaded(true);
    };

    return (
        <div className="relative rounded-xl overflow-hidden border border-white/10">
            <div
                ref={mapRef}
                className="w-full h-[300px]"
            />
            {!isLoaded && (
                <div className="absolute inset-0 flex items-center justify-center bg-background/80">
                    <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
                </div>
            )}
            <div className="absolute bottom-2 left-2 right-2 text-center">
                <span className="text-xs bg-background/80 px-2 py-1 rounded-lg text-foreground/70">
                    اضغط على الخريطة لاختيار مدينة
                </span>
            </div>
        </div>
    );
}
