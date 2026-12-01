/// @description Release runtime editor resources.
if (surface_exists(overlay_surface)) surface_free(overlay_surface);
if (surface_exists(changes_surface)) surface_free(changes_surface);
if (map_ids >= 0) buffer_delete(map_ids);
if (map_pixels >= 0) buffer_delete(map_pixels);
if (sprite_exists(map_preview)) sprite_delete(map_preview);
