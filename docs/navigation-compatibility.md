# External navigation compatibility

Current adapters construct destination-coordinate deep links after a user click:

- Google Maps directions: destination coordinates and driving/bicycling/walking mode.
- Apple Maps: destination coordinates and `dirflg` for driving/bicycling/walking.
- Waze: destination coordinates, car mode only.

The selected provider preference is stored in local storage on this device. This is not proof that an app is installed. Links may open a browser, prompt the OS, or be blocked by a webview. LocaSimple does not claim to transfer the calculated polyline; the receiving navigation app recalculates its own route. Origin transfer and robust app-open failure detection are not implemented.
