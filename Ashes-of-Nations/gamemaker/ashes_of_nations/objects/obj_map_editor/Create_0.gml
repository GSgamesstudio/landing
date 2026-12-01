/// @description Load the compact Europe map dataset for the developer editor.
display_set_gui_size(1600, 900);

map_width = 1500;
map_height = 920;
map_preview = sprite_add("map_europe_preview.png", 1, false, true, 0, 0);
map_ids = buffer_load("map_europe_ids.bin");
map_pixels = buffer_load("map_europe_pixels.bin");
map_metadata = undefined;
map_regions_by_id = [];
selected_region_id = -1;
selected_region = undefined;
overlay_surface = -1;
changes_surface = -1;
modified_region_ids = [];
editor_status = "Выбери регион на карте";
editor_status_timer = 0;
dragging_map = false;
drag_mouse_x = 0;
drag_mouse_y = 0;
drag_start_x = 0;
drag_start_y = 0;
zoom = 1;
pan_x = 0;
pan_y = 0;

map_area_x = 18;
map_area_y = 68;
map_area_w = 1236;
map_area_h = 764;
map_base_scale = min((map_area_w - 20) / map_width, (map_area_h - 20) / map_height);

land_palette = [
    { label: "Красный", r: 217, g: 74, b: 74 },
    { label: "Жёлтый", r: 230, g: 189, b: 60 },
    { label: "Синий", r: 59, g: 130, b: 208 },
    { label: "Зелёный", r: 63, g: 166, b: 107 }
];
water_palette = [
    { label: "Тёмно-синий", r: 30, g: 36, b: 96 },
    { label: "Синий", r: 8, g: 37, b: 103 },
    { label: "Индиго", r: 25, g: 25, b: 112 },
    { label: "Фиолетово-синий", r: 32, g: 21, b: 94 }
];

var _file = file_text_open_read("map_europe_regions.json");
if (_file != -1) {
    var _json_line = file_text_readln(_file);
    file_text_close(_file);
    map_metadata = json_parse(_json_line);
}

if (is_struct(map_metadata)) {
    map_width = map_metadata.width;
    map_height = map_metadata.height;
    map_regions_by_id = array_create(map_metadata.maxId + 1, undefined);
    for (var _i = 0; _i < array_length(map_metadata.regions); _i += 1) {
        var _region = map_metadata.regions[_i];
        _region.base_r = _region.r;
        _region.base_g = _region.g;
        _region.base_b = _region.b;
        _region.display_color = make_color_rgb(_region.r, _region.g, _region.b);
        map_regions_by_id[_region.id] = _region;
    }
} else {
    editor_status = "Не удалось загрузить каталог регионов";
}

if (file_exists("europe_region_colors.json")) {
    var _override_file = file_text_open_read("europe_region_colors.json");
    if (_override_file != -1) {
        var _override_text = file_text_readln(_override_file);
        file_text_close(_override_file);
        var _override_data = json_parse(_override_text);
        if (is_struct(_override_data) && is_array(_override_data.colors)) {
            for (var _j = 0; _j < array_length(_override_data.colors); _j += 1) {
                var _saved = _override_data.colors[_j];
                if (_saved.id >= 0 && _saved.id < array_length(map_regions_by_id)) {
                    var _saved_region = map_regions_by_id[_saved.id];
                    if (is_struct(_saved_region)) {
                        _saved_region.r = _saved.r;
                        _saved_region.g = _saved.g;
                        _saved_region.b = _saved.b;
                        _saved_region.display_color = make_color_rgb(_saved.r, _saved.g, _saved.b);
                        _saved_region.modified = true;
                        array_push(modified_region_ids, _saved.id);
                    }
                }
            }
        }
    }
}

rebuild_map_changes = function() {
    if (surface_exists(changes_surface)) surface_free(changes_surface);
    changes_surface = surface_create(map_width, map_height);
    if (!surface_exists(changes_surface)) return;
    surface_set_target(changes_surface);
    draw_clear_alpha(c_black, 0);
    for (var _i = 0; _i < array_length(modified_region_ids); _i += 1) {
        var _region = map_regions_by_id[modified_region_ids[_i]];
        if (!is_struct(_region)) continue;
        draw_set_color(_region.display_color);
        for (var _p = 0; _p < _region.pixels; _p += 1) {
            var _pixel_index = buffer_peek(map_pixels, (_region.pixelOffset + _p) * 4, buffer_u32);
            draw_point(_pixel_index mod map_width, floor(_pixel_index / map_width));
        }
    }
    surface_reset_target();
};
rebuild_map_changes();

rebuild_selected_overlay = function() {
    if (surface_exists(overlay_surface)) surface_free(overlay_surface);
    overlay_surface = -1;
    if (selected_region_id < 0 || !is_struct(selected_region) || map_pixels < 0) return;

    overlay_surface = surface_create(map_width, map_height);
    if (!surface_exists(overlay_surface)) return;
    surface_set_target(overlay_surface);
    draw_clear_alpha(c_black, 0);
    draw_set_color(selected_region.display_color);
    draw_set_alpha(0.58);
    for (var _p = 0; _p < selected_region.pixels; _p += 1) {
        var _pixel_index = buffer_peek(map_pixels, (selected_region.pixelOffset + _p) * 4, buffer_u32);
        var _px = _pixel_index mod map_width;
        var _py = floor(_pixel_index / map_width);
        draw_point(_px, _py);
    }
    draw_set_alpha(1);
    surface_reset_target();
};

save_color_overrides = function() {
    var _entries = [];
    for (var _i = 0; _i < array_length(modified_region_ids); _i += 1) {
        var _id = modified_region_ids[_i];
        var _region = map_regions_by_id[_id];
        if (is_struct(_region)) array_push(_entries, { id: _id, r: _region.r, g: _region.g, b: _region.b });
    }
    var _file = file_text_open_write("europe_region_colors.json");
    if (_file == -1) {
        editor_status = "Не удалось сохранить файл";
        editor_status_timer = 3;
        return;
    }
    file_text_write_string(_file, json_stringify({ version: 1, map: "Европа", colors: _entries }, true));
    file_text_close(_file);
    editor_status = "Сохранено: " + string(array_length(_entries)) + " изменений";
    editor_status_timer = 4;
};
