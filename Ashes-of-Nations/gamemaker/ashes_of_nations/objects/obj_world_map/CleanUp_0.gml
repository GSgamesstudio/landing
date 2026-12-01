/// @description Release world map runtime resources.
if (admin_ids >= 0) buffer_delete(admin_ids);
if (detail_ids >= 0) buffer_delete(detail_ids);
if (point_data >= 0) buffer_delete(point_data);
if (point_details_data >= 0) buffer_delete(point_details_data);
if (point_links >= 0) buffer_delete(point_links);
if (admin_preview >= 0 && sprite_exists(admin_preview)) sprite_delete(admin_preview);
if (detail_preview >= 0 && sprite_exists(detail_preview)) sprite_delete(detail_preview);
if (loading_bg_atlas >= 0 && sprite_exists(loading_bg_atlas)) sprite_delete(loading_bg_atlas);
if (loading_bg_capital >= 0 && sprite_exists(loading_bg_capital)) sprite_delete(loading_bg_capital);
if (loading_bg_logistics >= 0 && sprite_exists(loading_bg_logistics)) sprite_delete(loading_bg_logistics);
if (game_logo_sprite >= 0 && sprite_exists(game_logo_sprite)) sprite_delete(game_logo_sprite);
if (ui_serif_font >= 0) font_delete(ui_serif_font);
if (ui_small_font >= 0) font_delete(ui_small_font);
