# RoboRoute routing and mobility implementation

## Implemented in the current release

- Keeps the Leaflet map with standard, satellite and terrain layers.
- Provides four everyday travel choices: driving, public transport, walking and cycling. Keke Napep and Okada are not offered as modes.
- Uses Photon for Nigerian place lookup, with structured address search for house numbers where OpenStreetMap address data exists.
- Applies a Lagos-area search bias for UNILAG, Akoka and Yaba queries to reduce unrelated matches elsewhere in Nigeria.
- Requests device geolocation only after the user chooses a location control; the browser must grant permission.
- Requests car, foot and bicycle routes from the corresponding FOSSGIS OpenStreetMap routing profiles.
- Draws returned route geometry, start/stop/destination markers, alternatives and step instructions when the provider returns them.
- Displays route distance, provider-derived duration and estimated arrival.
- Provides editable stops, swapping start and destination, recent/saved journeys, map layers, fullscreen, location sharing and route clearing.
- Displays a clearly labelled national bus-fare reference from the NBS Transport Fare Watch (May 2026): ₦1,431 average city-bus journey. This is not a Lagos-only or route-specific quote.
- For public transport without a connected transit provider, displays a road-network reference only and links to external transit directions. It does not pretend that a car route is a bus itinerary.
- Does not claim live traffic when no traffic provider is configured.

## Provider-dependent work still pending

### Nigerian public-transport itineraries and route-specific fares
- Requires a valid N-Ways browser key with the appropriate route and fare permissions.
- Until configured, RoboRoute cannot reliably provide bus stops, transfers, route-specific bus fares or actual transit journey times.
- The current in-app public-transport line is explicitly a road reference only; use the external transit link for a real transit itinerary.

### Traffic-aware driving
- The page contains an empty `meta[name="mapbox-public-token"]` slot.
- Add a browser/public Mapbox token only after restricting its allowed origins and granting the minimum Directions API scope.
- Without that token, standard OpenStreetMap driving estimates are used; they are not live traffic predictions.

### Provider configuration safety
1. Use a browser/public key only. Never add a secret token, secret key or Supabase service-role key to this repository.
2. Restrict the key to the deployed Portfolio Labs origin and any explicitly required local development origin.
3. Grant only the minimum route, fare and traffic permissions required.
4. Monitor quota and billing before public launch.

## Verification still required before production

- Test representative journeys in Lagos, Ibadan, Abuja, Port Harcourt and Kano on Android and desktop.
- Verify route geometry, alternatives, step order and distance against a trusted navigation service.
- Confirm the current Photon house-number coverage for sample Nigerian addresses; missing OpenStreetMap address data cannot be fabricated.
- Test location permission granted, denied, unavailable and timed out.
- Test network failures, blocked third-party scripts, unknown addresses and no-route responses.
- Configure and test the optional N-Ways and Mapbox keys before claiming route-specific fares, transit routing or traffic-aware estimates.
- Confirm service-worker refresh and test with both a fresh install and an existing cached install.

## Important limits

- This is route planning, not continuous turn-by-turn GPS navigation or voice guidance.
- OpenStreetMap coverage varies by road, footpath, cycleway and address.
- Public bus routes and fares are not fully modelled in the map until a transit provider is connected.
- Traffic coverage varies by road; even traffic-aware estimates are not guaranteed to represent live observations everywhere.
- Road incidents and closures are not separately presented.
