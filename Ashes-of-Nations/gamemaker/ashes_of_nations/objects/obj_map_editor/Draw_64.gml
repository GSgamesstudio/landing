/// @description Draw the developer map editor UI.
var _gw = display_get_gui_width();
var _gh = display_get_gui_height();
var _scale = map_base_scale * zoom;
var _draw_w = map_width * _scale;
var _draw_h = map_height * _scale;
var _draw_x = map_area_x + (map_area_w - _draw_w) * 0.5 + pan_x;
var _draw_y = map_area_y + (map_area_h - _draw_h) * 0.5 + pan_y;
var _cream = make_color_rgb(231, 222, 201);
var _gold = make_color_rgb(202, 173, 112);
var _muted = make_color_rgb(145, 159, 158);

draw_set_color(make_color_rgb(14, 20, 23));
draw_rectangle(0, 0, _gw, _gh, false);

// Header
draw_set_color(make_color_rgb(22, 30, 33));
draw_rectangle(0, 0, _gw, 56, false);
draw_set_color(_gold);
draw_set_halign(fa_left);
draw_set_valign(fa_middle);
draw_text_transformed(22, 28, "ASHES OF NATIONS", 1.1, 1.1, 0);
draw_set_color(_cream);
draw_text(258, 28, "РЕДАКТОР КАРТЫ  /  ЕВРОПА");
draw_set_halign(fa_right);
draw_set_color(_muted);
draw_text(1252, 28, "DEV BUILD");
draw_set_halign(fa_left);

// Map canvas and preview image
draw_set_color(make_color_rgb(29, 53, 64));
draw_rectangle(map_area_x, map_area_y, map_area_x + map_area_w, map_area_y + map_area_h, false);
if (map_preview >= 0) draw_sprite_ext(map_preview, 0, _draw_x, _draw_y, _scale, _scale, 0, c_white, 1);
if (surface_exists(changes_surface)) draw_surface_ext(changes_surface, _draw_x, _draw_y, _scale, _scale, 0, c_white, 1);
if (surface_exists(overlay_surface)) draw_surface_ext(overlay_surface, _draw_x, _draw_y, _scale, _scale, 0, c_white, 1);
draw_set_color(make_color_rgb(77, 94, 98));
draw_rectangle(map_area_x, map_area_y, map_area_x + map_area_w, map_area_y + map_area_h, true);

draw_set_color(make_color_rgb(14, 20, 23));
draw_rectangle(map_area_x + 14, map_area_y + map_area_h - 43, map_area_x + 782, map_area_y + map_area_h - 13, false);
draw_set_color(_muted);
draw_text(map_area_x + 25, map_area_y + map_area_h - 37, "ЛКМ — выбрать регион    ПКМ — двигать    Колесо — масштаб");

// Right properties panel
var _panel_x = 1272;
draw_set_color(make_color_rgb(23, 31, 34));
draw_rectangle(_panel_x, 56, _gw, 884, false);
draw_set_color(make_color_rgb(57, 68, 71));
draw_line(_panel_x, 56, _panel_x, 884);
draw_set_color(_gold);
draw_text(_panel_x + 24, 82, "СВОЙСТВА РЕГИОНА");

if (is_struct(selected_region)) {
    draw_set_color(selected_region.display_color);
    draw_rectangle(_panel_x + 24, 119, _panel_x + 64, 159, false);
    draw_set_color(make_color_rgb(55, 66, 69));
    draw_rectangle(_panel_x + 24, 119, _panel_x + 64, 159, true);
    draw_set_color(_cream);
    draw_text_transformed(_panel_x + 78, 128, selected_region.name, 0.92, 0.92, 0);
    draw_set_color(_muted);
    draw_text(_panel_x + 78, 151, "ID " + string(selected_region.id) + "  ·  " + (selected_region.type == "sea" ? "ВОДА" : "СУША"));
    draw_set_color(make_color_rgb(54, 66, 69));
    draw_line(_panel_x + 22, 181, _gw - 22, 181);

    draw_set_color(_muted);
    draw_text(_panel_x + 24, 204, "ПЛОЩАДЬ НА КАРТЕ");
    draw_set_color(_cream);
    draw_text(_panel_x + 24, 228, string(selected_region.pixels) + " ячеек");
    draw_set_color(_muted);
    draw_text(_panel_x + 24, 265, "ЦЕНТР РЕГИОНА");
    draw_set_color(_cream);
    draw_text(_panel_x + 24, 289, string(selected_region.centerX) + ", " + string(selected_region.centerY));

    draw_set_color(_gold);
    draw_text(_panel_x + 24, 344, "ЦВЕТ РЕГИОНА");
    var _palette = selected_region.type == "sea" ? water_palette : land_palette;
    for (var _i = 0; _i < array_length(_palette); _i += 1) {
        var _col = _i mod 2;
        var _row = floor(_i / 2);
        var _sx = _panel_x + 24 + _col * 132;
        var _sy = 396 + _row * 72;
        draw_set_color(make_color_rgb(_palette[_i].r, _palette[_i].g, _palette[_i].b));
        draw_rectangle(_sx, _sy, _sx + 116, _sy + 54, false);
        draw_set_color(make_color_rgb(15, 22, 24));
        draw_rectangle(_sx, _sy, _sx + 116, _sy + 54, true);
        draw_set_color(_cream);
        draw_text(_sx + 9, _sy + 20, _palette[_i].label);
    }

    draw_set_color(_muted);
    draw_text(_panel_x + 24, 566, selected_region.modified ? "Есть несохранённое изменение" : "Исходный цвет карты");
} else {
    draw_set_color(_muted);
    draw_text(_panel_x + 24, 128, "Щёлкни по региону на карте,");
    draw_text(_panel_x + 24, 151, "чтобы посмотреть его свойства.");
}

// Map view reset and save buttons
draw_set_color(make_color_rgb(39, 51, 55));
draw_rectangle(1458, 64, 1556, 104, false);
draw_set_color(_cream);
draw_text(1476, 78, "Сброс вида");
draw_set_color(make_color_rgb(135, 104, 59));
draw_rectangle(1328, 818, 1556, 868, false);
draw_set_color(_cream);
draw_text_transformed(1442, 842, "СОХРАНИТЬ ЦВЕТА", 0.9, 0.9, 0);

// Footer/status
draw_set_color(make_color_rgb(18, 25, 28));
draw_rectangle(0, 884, _gw, _gh, false);
draw_set_color(editor_status_timer > 0 ? _gold : _muted);
draw_text(22, 889, editor_status);
draw_set_halign(fa_right);
draw_set_color(_muted);
draw_text(_gw - 22, 889, "РЕГИОНОВ: " + string(is_struct(map_metadata) ? array_length(map_metadata.regions) : 0) + "  ·  ИЗМЕНЕНО: " + string(array_length(modified_region_ids)));
draw_set_halign(fa_left);
draw_set_valign(fa_top);
