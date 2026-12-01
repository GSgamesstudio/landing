# World map data

- The main layer groups nearby Natural Earth Admin-1 areas within the same country when they are smaller than about 7,989 km². Very large groups are split to stay below about 3,100,000 km². The result contains 2037 playable regions.
- The detail layer follows Natural Earth Admin-1 boundaries. Larger administrative areas are subdivided into compact, connected gameplay cells; cells never cross an Admin-1 or primary region boundary. Separate islands receive separate IDs.
- Abkhazia, South Ossetia, Artsakh (Nagorno-Karabakh), Transnistria, Gaza, and Sevastopol are kept as separate regions. Disputed outlines use Natural Earth's Admin-0 Breakaway and Disputed Areas layer.
- The point grid uses a 10-pixel hex step and bounds normal influence cells to about 10×10 map pixels. Points are kept at least 8 pixels apart; isolated landmasses receive an anchor when space permits.
- Sources: Natural Earth 1:10m Admin-1 States/Provinces and 1:10m Admin-0 Breakaway/Disputed Areas, public-domain vector data.
