/// @description Draw the campaign screen with a live date header, Europe map, country panel, timeline and news strip.
if (!variable_instance_exists(id, "loading_pending")) {
    var _startup_error = variable_global_exists("runtime_error") ? global.runtime_error : "Карта не запустилась.";
    draw_set_color(make_color_rgb(13, 17, 20));
    draw_rectangle(0, 0, 1600, 900, false);
    draw_set_color(make_color_rgb(220, 96, 83));
    draw_set_halign(fa_center);
    draw_text(800, 330, "ОШИБКА ЗАПУСКА КАМПАНИИ");
    draw_set_color(c_white);
    draw_text_ext(800, 390, _startup_error, 24, 1000);
    draw_set_halign(fa_left);
    exit;
}
if (loading_pending) {
    var _load_bg = loading_visual == 0 ? loading_bg_atlas : (loading_visual == 1 ? loading_bg_capital : loading_bg_logistics);
    draw_set_color(make_color_rgb(13, 17, 20));
    draw_rectangle(0, 0, 1600, 900, false);
    if (_load_bg >= 0 && sprite_exists(_load_bg)) {
        draw_sprite_stretched(_load_bg, 0, -112, -63, 1824, 1026);
        draw_set_alpha(0.45);
        draw_set_color(c_black);
        draw_rectangle(0, 0, 1600, 900, false);
        draw_set_alpha(1);
    }
    draw_set_color(make_color_rgb(18, 22, 25));
    draw_set_alpha(0.94);
    draw_roundrect(150, 220, 1450, 680, false);
    draw_set_alpha(1);
    draw_set_halign(fa_center);
    draw_set_color(make_color_rgb(205, 171, 103));
    draw_text(800, 280, "ASHES OF NATIONS · ЗАГРУЗКА КАМПАНИИ");
    draw_set_color(c_white);
    draw_text(800, 354, loading_stage_text);
    draw_set_color(make_color_rgb(170, 174, 171));
    draw_text(800, 394, loading_hint);
    draw_set_color(make_color_rgb(57, 62, 63));
    draw_roundrect(250, 470, 1350, 500, false);
    draw_set_color(make_color_rgb(205, 171, 103));
    if (loading_percent > 0) draw_roundrect(250, 470, 250 + 1100 * clamp(loading_percent, 0, 100) / 100, 500, false);
    draw_set_color(c_white);
    draw_text(800, 535, string_format(loading_percent, 0, 0) + "% · ШАГ " + string(min(loading_stage + 1, 23)) + " / 23");
    var _load_error = variable_global_exists("runtime_error") ? global.runtime_error : "";
    if (_load_error != "") {
        draw_set_color(make_color_rgb(220, 96, 83));
        draw_text(800, 580, "ОШИБКА ЗАГРУЗКИ");
        draw_set_color(c_white);
        draw_text_ext(800, 615, _load_error, 20, 1100);
    }
    draw_set_halign(fa_left);
    exit;
}
var _global_runtime_error = variable_global_exists("runtime_error") ? global.runtime_error : "";
var _instance_runtime_error = variable_instance_exists(id, "runtime_error") ? runtime_error : "";
if (_instance_runtime_error != "" || _global_runtime_error != "") {
    draw_set_color(make_color_rgb(13, 17, 20)); draw_rectangle(0, 0, display_get_gui_width(), display_get_gui_height(), false);
    draw_set_color(make_color_rgb(220, 96, 83)); draw_set_halign(fa_center); draw_text(display_get_gui_width() * 0.5, 300, "ОШИБКА ИГРОВОГО КАДРА");
    draw_set_color(make_color_rgb(235, 228, 215)); draw_text_ext(display_get_gui_width() * 0.5, 350, _instance_runtime_error != "" ? _instance_runtime_error : _global_runtime_error, 24, 900);
    draw_set_halign(fa_left); exit;
}
try {
var _gw = display_get_gui_width();
var _gh = display_get_gui_height();
var _scale = base_scale * zoom;
var _draw_w = world_width * _scale;
var _draw_h = world_height * _scale;
var _draw_x = map_area_x + (map_area_w - _draw_w) * 0.5 + pan_x;
var _draw_y = map_area_y + (map_area_h - _draw_h) * 0.5 + pan_y;
var _left = max(_draw_x, map_area_x);
var _top = max(_draw_y, map_area_y);
var _right = min(_draw_x + _draw_w, map_area_x + map_area_w);
var _bottom = min(_draw_y + _draw_h, map_area_y + map_area_h);
var _ink = make_color_rgb(13, 17, 20);
var _panel = make_color_rgb(23, 28, 32);
var _panel_lite = make_color_rgb(34, 40, 44);
var _line = make_color_rgb(63, 69, 72);
var _cream = make_color_rgb(235, 228, 215);
var _gold = make_color_rgb(205, 171, 103);
var _muted = make_color_rgb(156, 163, 163);
var _green = make_color_rgb(111, 190, 104);
var _red = make_color_rgb(205, 91, 82);
var _player_code = variable_global_exists("current_player_country_code") ? global.current_player_country_code : "";
var _player_name = variable_global_exists("current_player_country_name") ? global.current_player_country_name : "Выбери страну";
var _player_population = 0;
var _player_gdp = 0;
var _army = -1;
var _army_year = is_struct(military_catalog) ? military_catalog.year : 0;
if (_player_code != "" && variable_struct_exists(country_totals, _player_code)) {
    var _player_stats = variable_struct_get(country_totals, _player_code);
    _player_population = _player_stats.population;
    _player_gdp = _player_stats.gdp;
}
if (_player_code != "" && is_struct(military_catalog) && is_struct(military_catalog.personnel) && variable_struct_exists(military_catalog.personnel, _player_code)) _army = variable_struct_get(military_catalog.personnel, _player_code);
var _date_month = date_get_month(sim_date);
var _date_year = date_get_year(sim_date);
var _date_label = string_format(date_get_day(sim_date), 2, 0) + " " + string_upper(date_month_names[_date_month - 1]) + " " + string(_date_year);

draw_set_color(_ink); draw_rectangle(0, 0, _gw, _gh, false);

// Header with the game's actual logo asset.
draw_set_color(make_color_rgb(20, 24, 28)); draw_rectangle(0, 0, _gw, 60, false);
draw_set_color(make_color_rgb(43, 47, 49)); draw_line(0, 59, _gw, 59);
if (game_logo_sprite >= 0 && sprite_exists(game_logo_sprite)) draw_sprite_stretched(game_logo_sprite, 0, 29, 5, 52, 50);
draw_set_halign(fa_left); draw_set_valign(fa_top);
draw_set_color(_cream); draw_set_font(ui_serif_font >= 0 ? ui_serif_font : -1); draw_text(92, 18, "ASHES OF NATIONS"); draw_set_font(-1);
draw_set_color(_line); draw_line(447, 10, 447, 50);

// Core country indicators.
draw_set_color(_gold); draw_ellipse(478, 22, 499, 34, false); draw_ellipse(481, 17, 502, 29, false); draw_ellipse(484, 12, 505, 24, false);
draw_set_color(_cream); draw_text(514, 10, format_compact(_player_gdp) + " $");
draw_set_color(_muted); draw_set_font(ui_small_font >= 0 ? ui_small_font : -1); draw_text(514, 34, "ВВП · ОЦЕНКА 2024"); draw_set_font(-1);
draw_set_color(_line); draw_line(640, 10, 640, 50);
draw_set_color(_cream); draw_circle(670, 19, 5, true); draw_circle(684, 19, 5, true); draw_set_color(_muted); draw_ellipse(664, 27, 676, 36, false); draw_ellipse(678, 27, 690, 36, false);
draw_set_color(_cream); draw_text(701, 10, format_compact(_player_population));
draw_set_color(_muted); draw_set_font(ui_small_font >= 0 ? ui_small_font : -1); draw_text(701, 34, "НАСЕЛЕНИЕ · 2025"); draw_set_font(-1);
draw_set_color(_line); draw_line(827, 10, 827, 50);
draw_set_color(_gold); draw_rectangle(852, 16, 876, 35, false); draw_line(856, 21, 872, 21); draw_line(856, 26, 872, 26); draw_line(856, 31, 872, 31);
draw_set_color(_cream); draw_text(888, 10, _army >= 0 ? format_compact(_army) : "—");
draw_set_color(_muted); draw_set_font(ui_small_font >= 0 ? ui_small_font : -1); draw_text(888, 34, "АРМИЯ · " + (_army >= 0 ? string(_army_year) : "НЕТ ДАННЫХ")); draw_set_font(-1);
draw_set_color(_line); draw_line(1020, 10, 1020, 50);

// Calendar and continuous simulation controls.
draw_set_color(_gold); draw_rectangle(1043, 14, 1072, 43, false); draw_line(1043, 22, 1072, 22); draw_line(1050, 10, 1050, 18); draw_line(1065, 10, 1065, 18);
draw_set_color(_cream); draw_text(1082, 10, _date_label);
draw_set_color(_muted); draw_set_font(ui_small_font >= 0 ? ui_small_font : -1); draw_text(1082, 34, "ДАТА КАМПАНИИ"); draw_set_font(-1);
var _time_buttons_x = [1248, 1293, 1338, 1383];
var _time_labels = ["Ⅱ", "›", "1×", "3×"];
for (var _tb = 0; _tb < 4; _tb += 1) {
    var _active = (_tb == 0 && sim_speed == 0) || (_tb == 2 && sim_speed == 1) || (_tb == 3 && sim_speed == 3);
    draw_set_color(_active ? make_color_rgb(102, 82, 48) : _panel_lite); draw_roundrect(_time_buttons_x[_tb], 10, _time_buttons_x[_tb] + 40, 50, false);
    draw_set_color(_active ? _gold : _cream); draw_set_halign(fa_center); draw_set_valign(fa_middle); draw_text(_time_buttons_x[_tb] + 20, 30, _time_labels[_tb]);
}
draw_set_halign(fa_left); draw_set_valign(fa_top);

// Global tension indicator.
draw_set_color(_line); draw_line(1434, 9, 1434, 51);
draw_set_color(_muted); draw_set_font(ui_small_font >= 0 ? ui_small_font : -1); draw_text(1450, 9, "МИРОВАЯ НАПРЯЖЁННОСТЬ"); draw_set_font(-1);
draw_set_color(_cream); draw_text(1450, 28, string_format(world_tension, 0, 0) + "%");
draw_set_color(_panel_lite); draw_roundrect(1511, 34, 1582, 43, false);
draw_set_color(world_tension >= 70 ? _red : _gold); draw_roundrect(1511, 34, 1511 + 71 * clamp(world_tension, 0, 100) / 100, 43, false);

// Left navigation for the country panel.
draw_set_color(_panel); draw_rectangle(0, 60, 96, 745, false); draw_set_color(_line); draw_line(95, 60, 95, 745);
var _nav_names = ["Карта", "Экономика", "Армия", "Дипломатия"];
var _nav_marks = ["К", "$", "А", "Д"];
for (var _nav = 0; _nav < 4; _nav += 1) {
    var _nav_y = 82 + _nav * 82;
    draw_set_color(_nav == right_panel_tab ? make_color_rgb(76, 65, 47) : _panel);
    draw_rectangle(7, _nav_y - 8, 89, _nav_y + 62, false);
    if (_nav == right_panel_tab) { draw_set_color(_gold); draw_rectangle(7, _nav_y - 8, 11, _nav_y + 62, false); }
    draw_set_color(_nav == right_panel_tab ? _gold : _muted); draw_circle(48, _nav_y + 11, 16, false);
    draw_set_font(ui_serif_font >= 0 ? ui_serif_font : -1); draw_set_halign(fa_center); draw_set_valign(fa_middle); draw_text(48, _nav_y + 10, _nav_marks[_nav]);
    draw_set_font(ui_small_font >= 0 ? ui_small_font : -1); draw_set_color(_nav == right_panel_tab ? _cream : _muted); draw_text(48, _nav_y + 39, _nav_names[_nav]);
}
draw_set_font(-1); draw_set_halign(fa_left); draw_set_valign(fa_top);

// Map viewport.
draw_set_color(make_color_rgb(29, 49, 60)); draw_rectangle(map_area_x, map_area_y, map_area_x + map_area_w, map_area_y + map_area_h, false);
if (_right > _left && _bottom > _top) {
    var _sprite = layer == 0 ? admin_preview : detail_preview;
    draw_sprite_part_ext(_sprite, 0, (_left - _draw_x) / _scale, (_top - _draw_y) / _scale, (_right - _left) / _scale, (_bottom - _top) / _scale, _left, _top, _scale, _scale, c_white, 1);
}
if (layer == 0 && is_struct(admin_catalog)) {
    for (var _r = 0; _r < array_length(admin_catalog.regions); _r += 1) {
        var _region = admin_catalog.regions[_r];
        if (!_region.keepSeparate || _region.areaKm2 >= 25000) continue;
        var _marker_x = _draw_x + _region.mapX * _scale;
        var _marker_y = _draw_y + _region.mapY * _scale;
        if (_marker_x < map_area_x || _marker_x > map_area_x + map_area_w || _marker_y < map_area_y || _marker_y > map_area_y + map_area_h) continue;
        draw_set_color(_ink); draw_circle(_marker_x, _marker_y, 6, true); draw_set_color(_gold); draw_circle(_marker_x, _marker_y, 4, false); draw_circle(_marker_x, _marker_y, 1, true);
    }
}
if (show_points && zoom >= 3) {
    draw_set_color(make_color_rgb(247, 238, 205));
    for (var _i = 0; _i < point_count; _i += 1) {
        var _px = _draw_x + buffer_peek(point_data, _i * 8, buffer_u16) * _scale;
        var _py = _draw_y + buffer_peek(point_data, _i * 8 + 2, buffer_u16) * _scale;
        if (_px >= map_area_x && _px <= map_area_x + map_area_w && _py >= map_area_y && _py <= map_area_y + map_area_h) draw_point(_px, _py);
    }
}
draw_set_color(_line); draw_rectangle(map_area_x, map_area_y, map_area_x + map_area_w, map_area_y + map_area_h, true);

// Map layer controls, intentionally inside the map frame.
draw_set_color(make_color_rgb(17, 22, 25)); draw_set_alpha(0.94); draw_roundrect(106, 74, 447, 116, false); draw_set_alpha(1);
var _layer_labels = ["РЕГИОНЫ", "ПРОВИНЦИИ", "ТОЧКИ"];
var _layer_x = [110, 218, 328];
var _layer_w = [104, 106, 110];
for (var _li = 0; _li < 3; _li += 1) {
    var _layer_active = (_li == 0 && layer == 0) || (_li == 1 && layer == 1) || (_li == 2 && show_points);
    draw_set_color(_layer_active ? make_color_rgb(91, 76, 50) : make_color_rgb(35, 42, 45));
    draw_roundrect(_layer_x[_li], 78, _layer_x[_li] + _layer_w[_li], 112, false);
    draw_set_color(_layer_active ? _gold : _cream); draw_set_font(ui_small_font >= 0 ? ui_small_font : -1); draw_set_halign(fa_center); draw_set_valign(fa_middle);
    draw_text(_layer_x[_li] + _layer_w[_li] * 0.5, 95, _layer_labels[_li]);
}
draw_set_font(-1); draw_set_halign(fa_left); draw_set_valign(fa_top);
if (status_timer > 0) {
    draw_set_color(_ink); draw_set_alpha(0.88); draw_roundrect(112, 704, 690, 736, false); draw_set_alpha(1);
    draw_set_color(_cream); draw_text(126, 711, status);
}

// Right country panel.
draw_set_color(_panel); draw_rectangle(1262, 60, _gw, 745, false); draw_set_color(_line); draw_line(1262, 60, 1262, 745);
draw_set_color(_gold); draw_set_font(ui_small_font >= 0 ? ui_small_font : -1); draw_text(1284, 79, right_panel_tab == 1 ? "ЭКОНОМИКА" : (right_panel_tab == 2 ? "ВООРУЖЁННЫЕ СИЛЫ" : (right_panel_tab == 3 ? "ДИПЛОМАТИЯ" : "ГОСУДАРСТВО"))); draw_set_font(-1);
draw_set_color(make_color_rgb(77, 68, 50)); draw_rectangle(1284, 103, 1352, 155, false);
draw_set_color(_cream); draw_set_font(ui_serif_font >= 0 ? ui_serif_font : -1); draw_set_halign(fa_center); draw_set_valign(fa_middle); draw_text(1318, 129, _player_code == "" ? "—" : _player_code); draw_set_font(-1); draw_set_halign(fa_left); draw_set_valign(fa_top);
draw_set_color(_cream); draw_set_font(ui_serif_font >= 0 ? ui_serif_font : -1); draw_text(1370, 108, _player_name); draw_set_font(-1);
draw_set_color(_muted); draw_set_font(ui_small_font >= 0 ? ui_small_font : -1); draw_text(1370, 138, "КАМПАНИЯ · " + string(_date_year)); draw_set_font(-1);
draw_set_color(_line); draw_line(1284, 174, 1580, 174);

if (right_panel_tab == 0 || right_panel_tab == 1) {
    draw_set_color(_muted); draw_set_font(ui_small_font >= 0 ? ui_small_font : -1); draw_text(1284, 192, "ВАЛОВЫЙ ВНУТРЕННИЙ ПРОДУКТ"); draw_set_font(-1);
    draw_set_color(_cream); draw_set_font(ui_serif_font >= 0 ? ui_serif_font : -1); draw_text(1284, 216, format_compact(_player_gdp) + " $"); draw_set_font(-1);
    draw_set_color(_green); draw_text(1284, 249, "Расчёт по населению точек · 2024");
    draw_set_color(_line); draw_line(1284, 275, 1580, 275);
    draw_set_color(_muted); draw_set_font(ui_small_font >= 0 ? ui_small_font : -1); draw_text(1284, 293, "НАСЕЛЕНИЕ"); draw_set_font(-1);
    draw_set_color(_cream); draw_text(1284, 317, format_compact(_player_population));
    draw_set_color(_muted); draw_text(1284, 345, "GHSL · оценка 2025");
    draw_set_color(_line); draw_line(1284, 370, 1580, 370);
}
if (right_panel_tab == 0 || right_panel_tab == 2) {
    draw_set_color(_muted); draw_set_font(ui_small_font >= 0 ? ui_small_font : -1); draw_text(1284, 389, "ДЕЙСТВУЮЩИЙ ВОЕННЫЙ ПЕРСОНАЛ"); draw_set_font(-1);
    draw_set_color(_cream); draw_set_font(ui_serif_font >= 0 ? ui_serif_font : -1); draw_text(1284, 413, _army >= 0 ? format_compact(_army) : "Нет доступных данных"); draw_set_font(-1);
    draw_set_color(_muted); draw_text(1284, 446, _army >= 0 ? "IISS / World Bank · " + string(_army_year) : "World Bank, IISS");
    draw_set_color(_line); draw_line(1284, 472, 1580, 472);
}
if (right_panel_tab == 0 || right_panel_tab == 3) {
    draw_set_color(_muted); draw_set_font(ui_small_font >= 0 ? ui_small_font : -1); draw_text(1284, 491, "МИРОВАЯ НАПРЯЖЁННОСТЬ"); draw_set_font(-1);
    draw_set_color(_cream); draw_text(1284, 515, string_format(world_tension, 0, 0) + "%");
    draw_set_color(_panel_lite); draw_roundrect(1284, 542, 1580, 553, false);
    draw_set_color(world_tension >= 70 ? _red : _gold); draw_roundrect(1284, 542, 1284 + 296 * clamp(world_tension, 0, 100) / 100, 553, false);
    draw_set_color(_muted); draw_text_ext(1284, 571, "Счётчик кампании пока не связан с событиями кризисов.", 20, 292);
}

if (is_struct(selected_point)) {
    draw_set_color(_line); draw_line(1284, 620, 1580, 620);
    draw_set_color(_gold); draw_set_font(ui_small_font >= 0 ? ui_small_font : -1); draw_text(1284, 638, "ВЫБРАННАЯ ТОЧКА · " + string(selected_point.id)); draw_set_font(-1);
    draw_set_color(_cream); draw_text_ext(1284, 661, is_struct(selected_point.settlement) ? selected_point.settlement.name : "Населённый пункт не указан", 20, 286);
    draw_set_color(_muted); draw_text(1284, 700, "Население " + format_compact(selected_point.population) + " · ВВП " + format_compact(selected_point.gdp) + " $");
} else if (is_struct(selected_region)) {
    draw_set_color(_line); draw_line(1284, 620, 1580, 620);
    draw_set_color(_gold); draw_set_font(ui_small_font >= 0 ? ui_small_font : -1); draw_text(1284, 638, layer == 0 ? "ВЫБРАННЫЙ РЕГИОН" : "ВЫБРАННАЯ ПРОВИНЦИЯ"); draw_set_font(-1);
    draw_set_color(_cream); draw_text_ext(1284, 661, selected_region.name, 20, 286);
    draw_set_color(_muted); draw_text(1284, 700, layer == 0 ? selected_region.country : "Административная область " + string(selected_region.adminId));
} else {
    draw_set_color(_line); draw_line(1284, 620, 1580, 620);
    draw_set_color(_muted); draw_text_ext(1284, 642, "Выбери регион на карте, чтобы посмотреть его название и принадлежность.", 20, 286);
}

// Bottom historical calendar and horizontally browsable event cards.
draw_set_color(make_color_rgb(18, 22, 26)); draw_rectangle(0, 752, _gw, _gh, false);
draw_set_color(_line); draw_line(0, 752, _gw, 752); draw_line(790, 752, 790, _gh);
draw_set_color(_gold); draw_set_font(ui_small_font >= 0 ? ui_small_font : -1); draw_text(30, 764, "ВРЕМЯ КАМПАНИИ"); draw_set_font(-1);
draw_set_color(_muted); draw_text(20, 764, "‹"); draw_text(754, 764, "›");
var _timeline_start = _date_year - 4 + timeline_scroll;
var _timeline_x0 = 84;
var _timeline_x1 = 747;
draw_set_color(_line); draw_line(_timeline_x0, 835, _timeline_x1, 835);
for (var _ty = 0; _ty < 5; _ty += 1) {
    var _year = _timeline_start + _ty;
    var _tx = _timeline_x0 + (_timeline_x1 - _timeline_x0) * _ty / 4;
    var _is_current = _year == _date_year;
    draw_set_color(_is_current ? _gold : _muted); draw_circle(_tx, 835, _is_current ? 7 : 4, true);
    draw_set_color(_is_current ? _cream : _muted); draw_set_halign(fa_center); draw_text(_tx, 802, string(_year));
    if (_is_current) { draw_set_color(_gold); draw_text(_tx, 852, date_month_names[_date_month - 1] + " " + string(date_get_day(sim_date))); }
}
draw_set_halign(fa_left);
draw_set_color(_cream); draw_set_font(ui_small_font >= 0 ? ui_small_font : -1); draw_text(818, 764, "ЛЕНТА СОБЫТИЙ"); draw_set_color(_muted); draw_text(1528, 764, "‹"); draw_text(1555, 764, "›"); draw_set_font(-1);
var _event_count = array_length(timeline_events);
for (var _ec = 0; _ec < 3; _ec += 1) {
    var _event_index = _event_count - 1 - event_scroll - _ec;
    if (_event_index < 0 || _event_index >= _event_count) continue;
    var _event = timeline_events[_event_index];
    var _card_x = 818 + _ec * 252;
    draw_set_color(_event.category == "СИСТЕМА" ? make_color_rgb(39, 46, 50) : make_color_rgb(41, 45, 42));
    draw_roundrect(_card_x, 790, _card_x + 238, 884, false);
    draw_set_color(_event.category == "СИСТЕМА" ? _gold : _green); draw_rectangle(_card_x + 8, 798, _card_x + 12, 876, false);
    draw_set_color(_muted); draw_set_font(ui_small_font >= 0 ? ui_small_font : -1); draw_text(_card_x + 22, 800, _event.category + " · " + string_format(_event.day, 2, 0) + " " + date_month_names[_event.month - 1] + " " + string(_event.year)); draw_set_font(-1);
    draw_set_color(_cream); draw_set_font(ui_serif_font >= 0 ? ui_serif_font : -1); draw_text_ext(_card_x + 22, 822, _event.title, 20, 205); draw_set_font(-1);
    draw_set_color(_muted); draw_text_ext(_card_x + 22, 856, _event.detail, 16, 205);
}
draw_set_halign(fa_left); draw_set_valign(fa_top); draw_set_alpha(1);
} catch (_draw_error) {
    runtime_error = "Ошибка отрисовки: " + _draw_error.message + " · " + _draw_error.script;
    show_debug_message(runtime_error);
    draw_set_color(make_color_rgb(13, 17, 20)); draw_rectangle(0, 0, display_get_gui_width(), display_get_gui_height(), false);
    draw_set_color(make_color_rgb(220, 96, 83)); draw_set_halign(fa_center); draw_text(display_get_gui_width() * 0.5, 300, "ОШИБКА ОТРИСОВКИ");
    draw_set_color(make_color_rgb(235, 228, 215)); draw_text_ext(display_get_gui_width() * 0.5, 350, runtime_error, 24, 900);
    draw_set_halign(fa_left);
}
