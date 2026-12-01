/// @description Handle map selection, navigation, palette edits, and saving.
var _mx = device_mouse_x_to_gui(0);
var _my = device_mouse_y_to_gui(0);
var _scale = map_base_scale * zoom;
var _draw_w = map_width * _scale;
var _draw_h = map_height * _scale;
var _draw_x = map_area_x + (map_area_w - _draw_w) * 0.5 + pan_x;
var _draw_y = map_area_y + (map_area_h - _draw_h) * 0.5 + pan_y;

if (editor_status_timer > 0) editor_status_timer -= delta_time / 1000000;

if (_mx >= map_area_x && _mx <= map_area_x + map_area_w && _my >= map_area_y && _my <= map_area_y + map_area_h) {
    if (mouse_wheel_up()) zoom = min(zoom * 1.12, 5);
    if (mouse_wheel_down()) zoom = max(zoom / 1.12, 0.75);
}

if (device_mouse_check_button_pressed(0, mb_right) && _mx >= map_area_x && _mx <= map_area_x + map_area_w && _my >= map_area_y && _my <= map_area_y + map_area_h) {
    dragging_map = true;
    drag_mouse_x = _mx;
    drag_mouse_y = _my;
    drag_start_x = pan_x;
    drag_start_y = pan_y;
}
if (dragging_map && device_mouse_check_button(0, mb_right)) {
    pan_x = drag_start_x + _mx - drag_mouse_x;
    pan_y = drag_start_y + _my - drag_mouse_y;
}
if (device_mouse_check_button_released(0, mb_right)) dragging_map = false;

if (device_mouse_check_button_pressed(0, mb_left)) {
    // Save button
    if (_mx >= 1328 && _mx <= 1556 && _my >= 818 && _my <= 868) {
        save_color_overrides();
    }
    // Reset view button
    else if (_mx >= 1458 && _mx <= 1555 && _my >= 64 && _my <= 104) {
        zoom = 1;
        pan_x = 0;
        pan_y = 0;
    }
    // Palette rows
    else if (is_struct(selected_region) && _mx >= 1296 && _mx <= 1558 && _my >= 385 && _my <= 565) {
        var _palette = selected_region.type == "sea" ? water_palette : land_palette;
        var _column = floor((_mx - 1296) / 132);
        var _row = floor((_my - 396) / 72);
        var _palette_index = _row * 2 + _column;
        if (_column >= 0 && _column < 2 && _row >= 0 && _row < 2 && _palette_index < array_length(_palette)) {
            var _choice = _palette[_palette_index];
            selected_region.r = _choice.r;
            selected_region.g = _choice.g;
            selected_region.b = _choice.b;
            selected_region.display_color = make_color_rgb(_choice.r, _choice.g, _choice.b);
            if (!selected_region.modified) {
                selected_region.modified = true;
                array_push(modified_region_ids, selected_region.id);
            }
            rebuild_map_changes();
            rebuild_selected_overlay();
            editor_status = "Цвет региона изменён · нажми «Сохранить»";
            editor_status_timer = 4;
        }
    }
    // Select map region
    else if (_mx >= map_area_x && _mx <= map_area_x + map_area_w && _my >= map_area_y && _my <= map_area_y + map_area_h && _mx >= _draw_x && _mx < _draw_x + _draw_w && _my >= _draw_y && _my < _draw_y + _draw_h) {
        if (map_ids >= 0) {
            var _map_x = clamp(floor((_mx - _draw_x) / _scale), 0, map_width - 1);
            var _map_y = clamp(floor((_my - _draw_y) / _scale), 0, map_height - 1);
            var _id = buffer_peek(map_ids, (_map_y * map_width + _map_x) * 2, buffer_u16);
            if (_id > 0 && _id < array_length(map_regions_by_id) && is_struct(map_regions_by_id[_id])) {
                selected_region_id = _id;
                selected_region = map_regions_by_id[_id];
                editor_status = "Выбран регион " + string(_id);
                editor_status_timer = 2;
                rebuild_selected_overlay();
            } else {
                selected_region_id = -1;
                selected_region = undefined;
                if (surface_exists(overlay_surface)) surface_free(overlay_surface);
                overlay_surface = -1;
                editor_status = "Здесь нет региона";
                editor_status_timer = 2;
            }
        }
    }
}
