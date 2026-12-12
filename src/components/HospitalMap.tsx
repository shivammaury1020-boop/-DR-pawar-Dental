import { useCallback, useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
  APILoadingStatus,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin, Navigation } from 'lucide-react';

interface HospitalMapProps {
  businessName: string;
  fullAddress: string;
  googleProfileUrl: string;
}

interface ResolvedPlace {
  lat: number;
  lng: number;
  displayName: string;
  formattedAddress: string;
  googleMapsURI: string;
}

// General Delhi region viewport before live Places API (New) lookup resolves exact pin
const DELHI_INITIAL_CENTER = { lat: 28.6139, lng: 77.209 };

function HospitalMapInner({
  businessName,
  fullAddress,
  googleProfileUrl,
}: HospitalMapProps) {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const loadingStatus = useApiLoadingStatus();
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);
  const [resolvedPlace, setResolvedPlace] = useState<ResolvedPlace | null>(null);
  const [lookupDone, setLookupDone] = useState(false);

  const lastFetchedQueryRef = useRef<string | null>(null);
  const inFlightRef = useRef<{ query: string; promise: Promise<ResolvedPlace | null> } | null>(
    null,
  );

  const searchQuery = `${businessName}, ${fullAddress}`;

  useEffect(() => {
    if (!placesLib) return;
    if (lastFetchedQueryRef.current === searchQuery) return;

    let cancelled = false;

    const runLookup = async (): Promise<ResolvedPlace | null> => {
      if (inFlightRef.current && inFlightRef.current.query === searchQuery) {
        return inFlightRef.current.promise;
      }

      const promise = (async () => {
        try {
          const { places } = await placesLib.Place.searchByText({
            textQuery: searchQuery,
            fields: ['displayName', 'formattedAddress', 'location', 'googleMapsURI'],
            maxResultCount: 1,
          });
          const match = places?.[0];
          if (match?.location) {
            return {
              lat: match.location.lat(),
              lng: match.location.lng(),
              displayName: match.displayName || businessName,
              formattedAddress: match.formattedAddress || fullAddress,
              googleMapsURI: match.googleMapsURI || googleProfileUrl,
            };
          }
          // Fallback text query scoped to Old Kondli / Mayur Vihar Phase 3 address
          const addressSearch = await placesLib.Place.searchByText({
            textQuery: fullAddress,
            fields: ['displayName', 'formattedAddress', 'location', 'googleMapsURI'],
            maxResultCount: 1,
          });
          const addrMatch = addressSearch.places?.[0];
          if (addrMatch?.location) {
            return {
              lat: addrMatch.location.lat(),
              lng: addrMatch.location.lng(),
              displayName: businessName,
              formattedAddress: addrMatch.formattedAddress || fullAddress,
              googleMapsURI: addrMatch.googleMapsURI || googleProfileUrl,
            };
          }
          return null;
        } catch (err) {
          console.error('Places lookup failed:', err);
          const msg = err instanceof Error ? err.message : String(err);
          if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
          return null;
        }
      })();

      inFlightRef.current = { query: searchQuery, promise };
      return promise;
    };

    void runLookup().then((result) => {
      if (cancelled) return;
      lastFetchedQueryRef.current = searchQuery;
      setResolvedPlace(result);
      setLookupDone(true);
    });

    return () => {
      cancelled = true;
    };
  }, [placesLib, searchQuery, businessName, fullAddress, googleProfileUrl]);

  useEffect(() => {
    if (!map || !resolvedPlace) return;
    // Offset camera slightly north so the open InfoWindow fits comfortably inside the viewport
    map.setCenter({ lat: resolvedPlace.lat + 0.0018, lng: resolvedPlace.lng });
    map.setZoom(15);
  }, [map, resolvedPlace]);

  const handleCloseInfo = useCallback(() => setInfoOpen(false), []);

  if (
    loadingStatus === APILoadingStatus.FAILED ||
    loadingStatus === APILoadingStatus.AUTH_FAILURE
  ) {
    return (
      <MapFallbackCard
        businessName={businessName}
        fullAddress={fullAddress}
        googleProfileUrl={googleProfileUrl}
      />
    );
  }

  const directionsHref =
    resolvedPlace?.googleMapsURI ||
    googleProfileUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(searchQuery)}`;

  return (
    <div className="relative w-full h-[380px] sm:h-[430px] rounded-[4px] overflow-hidden border border-[#DCE6EB] bg-[#EAF2F5]">
      <GoogleMap
        mapId="DEMO_MAP_ID"
        defaultCenter={DELHI_INITIAL_CENTER}
        defaultZoom={11}
        gestureHandling="cooperative"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
      >
        {resolvedPlace && (
          <>
            <AdvancedMarker
              ref={markerRef}
              position={{ lat: resolvedPlace.lat, lng: resolvedPlace.lng }}
              onClick={() => setInfoOpen(true)}
              title={resolvedPlace.displayName}
            >
              <Pin
                background="#398C83"
                borderColor="#142D40"
                glyphColor="#FFFFFF"
                scale={1.12}
              />
            </AdvancedMarker>
            {infoOpen && marker && (
              <InfoWindow anchor={marker} maxWidth={260} onCloseClick={handleCloseInfo}>
                <div className="p-1 text-[#142D40]">
                  <p className="font-display font-semibold text-sm">{resolvedPlace.displayName}</p>
                  <p className="text-xs text-[#34434D] mt-1 leading-relaxed">
                    {resolvedPlace.formattedAddress}
                  </p>
                  <a
                    href={directionsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2A6E67] hover:text-[#142D40] mt-2"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Open in Google Maps</span>
                  </a>
                </div>
              </InfoWindow>
            )}
          </>
        )}
      </GoogleMap>

      {!lookupDone && (
        <div className="absolute bottom-3 left-3 bg-white/95 border border-[#DCE6EB] rounded-[3px] px-3 py-1.5 text-xs text-[#34434D]">
          Locating hospital on Google Maps...
        </div>
      )}
    </div>
  );
}

function MapFallbackCard({
  businessName,
  fullAddress,
  googleProfileUrl,
}: HospitalMapProps) {
  const searchUrl =
    googleProfileUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${businessName}, ${fullAddress}`,
    )}`;

  return (
    <div className="w-full h-[380px] sm:h-[430px] rounded-[4px] border border-[#DCE6EB] bg-[#FAFAF8] flex flex-col items-center justify-center p-8 text-center">
      <div className="w-11 h-11 rounded-[3px] bg-[#142D40] text-white flex items-center justify-center mb-4">
        <MapPin className="w-5 h-5" strokeWidth={1.6} />
      </div>
      <h3 className="font-display font-semibold text-lg text-[#142D40]">{businessName}</h3>
      <p className="text-sm text-[#5B6D78] mt-1.5 max-w-sm leading-relaxed">{fullAddress}</p>
      <a
        href={searchUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="medical-btn-primary mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-[13px] font-medium text-white bg-[#142D40] hover:bg-[#1D3E57] rounded-[3px]"
      >
        <Navigation className="w-4 h-4 text-[#85C4BC]" strokeWidth={1.6} />
        <span>Open Hospital Location in Google Maps</span>
        <ExternalLink className="w-3.5 h-3.5" />
      </a>
    </div>
  );
}

export function HospitalMap(props: HospitalMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  if (!apiKey) {
    return <MapFallbackCard {...props} />;
  }

  return (
    <APIProvider
      apiKey={apiKey}
      language="en"
      region="IN"
      libraries={['marker', 'places']}
    >
      <HospitalMapInner {...props} />
    </APIProvider>
  );
}
