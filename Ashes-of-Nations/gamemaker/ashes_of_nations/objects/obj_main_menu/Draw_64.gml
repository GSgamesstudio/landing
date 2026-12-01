/// @description Draw the original Ashes of Nations title screen.
var _gw = display_get_gui_width();
var _gh = display_get_gui_height();
var _cream = make_color_rgb(238, 232, 219);
var _gold = make_color_rgb(200, 167, 99);
var _muted = make_color_rgb(184, 180, 171);

// Near-black left side and restrained warm glow on the right.
draw_set_color(make_color_rgb(8, 11, 12));
draw_rectangle_colour(0, 0, _gw, _gh,
    make_color_rgb(8, 11, 12), make_color_rgb(25, 24, 22),
    make_color_rgb(11, 13, 14), make_color_rgb(19, 18, 17), false);
draw_set_alpha(0.018);
for (var _r = 560; _r > 40; _r -= 34) {
    draw_set_color(make_color_rgb(183, 145, 83));
    draw_circle(_gw * 0.79, _gh * 0.31, _r, false);
}
draw_set_alpha(0.32);
draw_set_color(c_black);
draw_rectangle_colour(0, _gh * 0.78, _gw, _gh,
    c_black, c_black, make_color_rgb(6, 8, 9), make_color_rgb(6, 8, 9), false);
draw_set_alpha(1);

// Wordmark and subtitle.
draw_set_font(menu_small_font >= 0 ? menu_small_font : -1);
draw_set_color(_gold);
draw_set_halign(fa_left); draw_set_valign(fa_top);
draw_text(84, 82, "G R A N D   S T R A T E G Y");
draw_set_font(menu_title_font >= 0 ? menu_title_font : -1);
draw_set_color(_cream);
draw_text(82, 96, "ASHES");
draw_text(82, 162, "OF");
draw_text(82, 228, "NATIONS");
draw_set_font(menu_body_font >= 0 ? menu_body_font : -1);
draw_set_color(_muted);
draw_text(84, 326, "Перепишите историю наций");

// The gold primary action and the quiet secondary menu rows.
for (var _i = 0; _i < array_length(menu_labels); _i += 1) {
    var _x1 = menu_button_x;
    var _y1 = menu_button_y + _i * (menu_button_h + menu_button_gap);
    var _x2 = _x1 + menu_button_w;
    var _y2 = _y1 + menu_button_h;
    if (_i == 0) {
        draw_set_color(menu_hover == _i ? make_color_rgb(213, 185, 121) : _gold);
        draw_roundrect(_x1, _y1, _x2, _y2, false);
        draw_set_alpha(0.20); draw_set_color(c_white);
        draw_roundrect(_x1 + 1, _y1 + 1, _x2 - 1, _y1 + 9, false);
        draw_set_alpha(1);
        draw_set_color(make_color_rgb(255, 249, 234));
        draw_set_halign(fa_center);
        draw_text((_x1 + _x2) * 0.5, _y1 + 12, menu_labels[_i]);
        draw_set_halign(fa_left);
    } else {
        var _disabled = (_i == 2);
        draw_set_color(menu_hover == _i ? make_color_rgb(47, 51, 52) : make_color_rgb(31, 35, 37));
        if (_disabled) draw_set_color(make_color_rgb(28, 31, 33));
        draw_roundrect(_x1, _y1, _x2, _y2, false);
        draw_set_color(menu_hover == _i ? make_color_rgb(105, 101, 91) : make_color_rgb(65, 65, 61));
        draw_roundrect(_x1, _y1, _x2, _y2, true);
        draw_set_color(_disabled ? make_color_rgb(127, 126, 120) : _cream);
        draw_text(_x1 + 19, _y1 + 13, menu_labels[_i]);
    }
}

// Small legal note at the bottom-right, as in the original title screen.
draw_set_font(menu_small_font >= 0 ? menu_small_font : -1);
draw_set_color(make_color_rgb(160, 160, 157));
draw_set_halign(fa_right);
draw_text(1580, 860, "Художественная стратегическая симуляция. События, границы, решения и оценки не являются");
draw_text(1580, 875, "официальной позицией государств, организаций или изображённых лиц.");
draw_set_halign(fa_left);

// Compact modal for the menu items whose full systems have not been ported yet.
if (menu_dialog >= 0) {
    draw_set_alpha(0.72); draw_set_color(c_black); draw_rectangle(0, 0, _gw, _gh, false); draw_set_alpha(1);
    draw_set_color(make_color_rgb(24, 30, 32)); draw_roundrect(500, 220, 1100, 690, false);
    draw_set_color(make_color_rgb(93, 82, 59)); draw_roundrect(500, 220, 1100, 690, true);
    draw_set_font(menu_body_font >= 0 ? menu_body_font : -1);
    draw_set_color(_gold); draw_set_halign(fa_left);
    var _title = "ИНФОРМАЦИЯ";
    var _body = "";
    switch (menu_dialog) {
        case 1: _title = "КАК ИГРАТЬ"; _body = "Выберите сценарий и страну, чтобы начать партию. На карте щёлкните по области для просмотра её данных. Колесо мыши меняет масштаб, правая кнопка перемещает карту."; break;
        case 3: _title = "СОХРАНЕНИЯ"; _body = "Система сохранений пока не перенесена в сборку GameMaker. Здесь появятся ваши кампании."; break;
        case 4: _title = "НАСТРОЙКИ"; _body = "Настройка полноэкранного режима."; break;
        case 5: _title = "РЕДАКТОР СЦЕНАРИЕВ"; _body = "Редактор сценариев есть в браузерной версии. Его перенос в GameMaker будет отдельным этапом."; break;
        case 6: _title = "ИСТОЧНИКИ И ЛИЦЕНЗИИ"; _body = "Географическая основа карты: Natural Earth 10m Admin 1. Тактические сектора созданы процедурно и пока не являются историческими границами."; break;
    }
    draw_text(548, 264, _title);
    draw_set_color(_cream);
    draw_text_ext(548, 318, _body, 28, 500);
    if (menu_dialog == 4) {
        draw_set_color(menu_fullscreen ? _gold : make_color_rgb(49, 60, 62)); draw_roundrect(575, 510, 1025, 562, false);
        draw_set_color(menu_fullscreen ? make_color_rgb(23, 29, 30) : _cream); draw_set_halign(fa_center);
        draw_text(800, 526, "Полный экран: " + (menu_fullscreen ? "включён" : "выключен")); draw_set_halign(fa_left);
    }
    draw_set_color(_muted); draw_text(548, 644, "Щёлкните вне окна или нажмите Esc, чтобы закрыть.");
}

draw_set_font(-1); draw_set_valign(fa_top);
