# World Clock

Explore 181 locations on an interactive dotted globe built with Svelte 5 and Canvas. Click a city to rotate the globe. Dragging keeps the selected city and leaves the globe where you release it. The search accepts English and Turkish names and UTC offsets such as -12 and UTC+5:45.

Hover over the globe to preview a faint longitude band while keeping the selected cities and clock in place. Click a region, marker or label to select it. Drag horizontally to turn the globe. The longitude ribbon is a visual guide and does not trace administrative time zone boundaries.

The list follows current UTC offsets from UTC−12 to UTC+14, including fractional and seasonal offsets. Baker and Howland islands represent UTC−12. Ankara is initially selected. The browser supplies time zone rules through Intl.DateTimeFormat. Sun and moon icons indicate the local hour, with daytime shown from 06:00 to 18:00. The globe uses a bundled public domain land mask and approximate city coordinates. It works offline without a location service.

Use Node 22.23 or later. Run `npm ci` and `npm run dev`. Add `?lang=tr` to the URL for Turkish. Run `npm test` to check time offsets and `npm run build` to generate a static site.
