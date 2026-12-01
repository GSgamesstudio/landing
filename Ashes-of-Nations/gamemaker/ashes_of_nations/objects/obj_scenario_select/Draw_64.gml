/// @description Draw the three-step world and scenario selection screen.
var _gw = display_get_gui_width();
var _gh = display_get_gui_height();
var _cream = make_color_rgb(231, 222, 201);
var _gold = make_color_rgb(202, 173, 112);
var _muted = make_color_rgb(145, 159, 158);
var _panel = make_color_rgb(23, 31, 34);
var _line = make_color_rgb(57, 68, 71);

draw_set_font(scenario_ui_font >= 0 ? scenario_ui_font : -1);
draw_set_color(make_color_rgb(14, 20, 23)); draw_rectangle(0, 0, _gw, _gh, false);
draw_set_color(make_color_rgb(22, 30, 33)); draw_rectangle(0, 0, _gw, 72, false);
draw_set_color(_gold); draw_set_halign(fa_left); draw_set_valign(fa_middle);
draw_text(34, 34, "←  НАЗАД");
draw_set_color(_muted); draw_text(205, 34, "НОВАЯ ИГРА");
draw_set_color(_cream); draw_text_transformed(380, 34, "ВЫБОР МИРА", 1.12, 1.12, 0);

draw_set_valign(fa_top);
draw_set_color(_muted); draw_text(40, 96, "Выберите сценарий и страну для новой кампании.");

// Step 1: scenario. The world map is part of this scenario, not a separate choice.
draw_set_color(_gold); draw_text(40, 136, "ШАГ 1  /  СЦЕНАРИЙ");
draw_set_color(scenario_hover ? make_color_rgb(43, 57, 58) : _panel); draw_roundrect(40, 164, 960, 435, false);
draw_set_color(scenario_selected ? _gold : _line); draw_roundrect(40, 164, 960, 435, true);
if (scenario_preview >= 0) draw_sprite_ext(scenario_preview, 0, 60, 184, 0.09, 0.09, 0, c_white, 1);
draw_set_alpha(0.92); draw_set_color(make_color_rgb(16, 23, 26)); draw_rectangle(60, 318, 420, 415, false); draw_set_alpha(1);
draw_set_color(_cream); draw_text(78, 337, "Весь мир");
draw_set_color(_muted); draw_text(78, 364, "Мировая карта · 2 035 регионов");
draw_set_color(make_color_rgb(69, 56, 36)); draw_roundrect(454, 184, 574, 315, false);
draw_set_color(_cream); draw_set_halign(fa_center); draw_text_transformed(514, 226, "2026", 1.55, 1.55, 0); draw_set_halign(fa_left);
draw_set_color(_gold); draw_text(598, 190, "СОВРЕМЕННОСТЬ");
draw_set_color(_cream); draw_text_transformed(598, 224, "Современный мир", 1.1, 1.1, 0);
draw_set_color(_muted); draw_text(598, 263, "1 января 2026 года");
draw_text_ext(598, 292, "Стартовая точка для глобальной кампании.", 22, 320);
draw_set_color(_gold); draw_text(912, 184, scenario_selected ? "●" : "○");

// Scenario summary under the map and scenario cards.
draw_set_color(_panel); draw_roundrect(40, 458, 960, 765, false);
draw_set_color(_line); draw_roundrect(40, 458, 960, 765, true);
draw_set_color(_gold); draw_text(68, 486, "ПОДГОТОВКА КАМПАНИИ");
draw_set_color(_cream); draw_text(68, 528, "Мировая карта");
draw_set_color(_muted); draw_text_ext(68, 558, "Административные регионы, тактические сектора и плотная сетка точек для будущего перемещения и боёв.", 24, 390);
draw_set_color(_cream); draw_text(520, 528, "Состав карты");
draw_set_color(_muted); draw_text_ext(520, 558, string(scenario_admin_count) + " основных регионов  ·  " + string(scenario_detail_count) + " ячеек второго уровня", 24, 390);
draw_set_color(make_color_rgb(62, 49, 34)); draw_rectangle(68, 678, 930, 679, false);
draw_set_color(_muted); draw_text(68, 704, "Данные стран и стартовых армий пока развиваются; сначала будет доступен выбор страны и просмотр карты.");

// Step 3: scrollable list of countries.
draw_set_color(_gold); draw_text(980, 136, "ШАГ 2  /  СТРАНА");
draw_set_color(_panel); draw_roundrect(country_panel_x1, country_panel_y1, country_panel_x2, country_panel_y2, false);
draw_set_color(_line); draw_roundrect(country_panel_x1, country_panel_y1, country_panel_x2, country_panel_y2, true);
draw_set_color(_cream); draw_text(1004, 184, "За кого играть?");
draw_set_color(_muted); draw_text(1004, 211, string(array_length(country_entries)) + " стран и территорий · прокрутите список");

var _page_start = country_page * country_page_size;
for (var _slot = 0; _slot < country_page_size; _slot += 1) {
    var _country_index = _page_start + _slot;
    if (_country_index >= array_length(country_entries)) break;
    var _col = _slot mod 2;
    var _row = floor(_slot / 2);
    var _x1 = 1000 + _col * 278;
    var _y1 = 250 + _row * 55;
    var _x2 = _x1 + 265;
    var _y2 = _y1 + 46;
    var _entry = country_entries[_country_index];
    var _mouse_x = device_mouse_x_to_gui(0);
    var _mouse_y = device_mouse_y_to_gui(0);
    var _is_selected = selected_country_code == _entry.code;
    var _is_hover = _mouse_x >= _x1 && _mouse_x <= _x2 && _mouse_y >= _y1 && _mouse_y <= _y2;
    draw_set_color(_is_selected ? make_color_rgb(75, 65, 45) : (_is_hover ? make_color_rgb(43, 52, 54) : make_color_rgb(31, 40, 43)));
    draw_roundrect(_x1, _y1, _x2, _y2, false);
    draw_set_color(_is_selected ? _gold : make_color_rgb(64, 75, 77)); draw_roundrect(_x1, _y1, _x2, _y2, true);
    draw_set_color(_is_selected ? _cream : _muted);
    draw_text_ext(_x1 + 13, _y1 + 5, _entry.name, 18, _x2 - _x1 - 66);
    draw_set_color(make_color_rgb(108, 117, 113)); draw_set_halign(fa_right);
    draw_text(_x2 - 12, _y1 + 14, _entry.code); draw_set_halign(fa_left);
}

var _page_count = max(1, ceil(array_length(country_entries) / country_page_size));
draw_set_color(country_page > 0 ? make_color_rgb(48, 60, 62) : make_color_rgb(29, 36, 38)); draw_roundrect(1080, 660, 1152, 704, false);
draw_set_color(country_page > 0 ? _cream : make_color_rgb(90, 95, 92)); draw_set_halign(fa_center); draw_text(1116, 672, "←");
draw_set_color(_muted); draw_text(1170, 672, string(country_page + 1) + " / " + string(_page_count));
draw_set_color(country_page + 1 < _page_count ? make_color_rgb(48, 60, 62) : make_color_rgb(29, 36, 38)); draw_roundrect(1380, 660, 1452, 704, false);
draw_set_color(country_page + 1 < _page_count ? _cream : make_color_rgb(90, 95, 92)); draw_text(1416, 672, "→"); draw_set_halign(fa_left);
draw_set_color(_muted); draw_text(1004, 721, selected_country_code == "" ? "Выберите страну, чтобы начать." : "Выбрано: " + selected_country_name);

// Footer controls.
draw_set_color(make_color_rgb(18, 25, 28)); draw_rectangle(0, 790, _gw, _gh, false);
draw_set_color(_muted); draw_text(40, 824, selected_country_code == "" ? "Сначала выберите страну во втором шаге." : "Кампания начнётся за страну: " + selected_country_name);
draw_set_color(selected_country_code == "" ? make_color_rgb(75, 75, 69) : (scenario_start_hover ? make_color_rgb(224, 194, 130) : _gold));
draw_roundrect(scenario_start_x1, scenario_start_y1, scenario_start_x2, scenario_start_y2, false);
draw_set_color(selected_country_code == "" ? make_color_rgb(145, 143, 133) : make_color_rgb(19, 27, 30)); draw_set_halign(fa_center); draw_set_valign(fa_middle);
draw_text(scenario_start_x1 + 110, scenario_start_y1 + 18, "НАЧАТЬ ИГРУ  →");
draw_set_halign(fa_left); draw_set_valign(fa_top);
draw_set_font(-1);
