/// @description Full-screen illustrated startup screen with phase and percentage.
var _gw = display_get_gui_width();
var _gh = display_get_gui_height();
var _cx = _gw * 0.5;
var _cy = _gh * 0.5;
var _gold = make_color_rgb(205, 171, 103);
var _cream = make_color_rgb(235, 228, 215);
var _muted = make_color_rgb(170, 174, 171);
var _bg = load_visual == 0 ? load_bg_atlas : (load_visual == 1 ? load_bg_capital : load_bg_logistics);

if (_bg >= 0 && sprite_exists(_bg)) {
    // Oversized full-bleed scene; the crop keeps the image large on every window size.
    draw_sprite_stretched(_bg, 0, -_gw * 0.08, -_gh * 0.08, _gw * 1.16, _gh * 1.16);
    draw_set_alpha(0.38);
    draw_set_color(make_color_rgb(5, 10, 13));
    draw_rectangle(0, 0, _gw, _gh, false);
    draw_set_alpha(1);
} else {
    draw_set_color(make_color_rgb(13, 23, 28));
    draw_rectangle(0, 0, _gw, _gh, false);
    draw_rectangle_colour(0, 0, _gw, _gh,
        make_color_rgb(24, 48, 57), make_color_rgb(12, 20, 24),
        make_color_rgb(9, 16, 20), make_color_rgb(20, 39, 46), false);
}

// Light contour rings retain the original loading screen's visual identity.
draw_set_alpha(0.20);
draw_set_color(make_color_rgb(166, 183, 177));
for (var _i = 0; _i < 5; _i++) {
    var _r = 168 + _i * 30 + sin(load_pulse + _i * 0.4) * 2;
    draw_circle(_cx, _cy - 36, _r, true);
}
draw_set_alpha(1);

if (load_error != "") {
    draw_set_alpha(0.90);
    draw_set_color(make_color_rgb(12, 18, 21));
    draw_roundrect(_cx - 420, _cy - 100, _cx + 420, _cy + 100, false);
    draw_set_alpha(1);
    draw_set_halign(fa_center);
    draw_set_color(make_color_rgb(220, 96, 83));
    draw_text(_cx, _cy - 55, "ОШИБКА ЗАГРУЗКИ");
    draw_set_color(_cream);
    draw_text_ext(_cx, _cy - 12, load_error, 22, 740);
    draw_set_halign(fa_left);
    exit;
}

// Real game emblem and title.
if (load_logo >= 0 && sprite_exists(load_logo)) {
    draw_sprite_stretched(load_logo, 0, _cx - 42, _cy - 260, 84, 84);
} else {
    draw_set_halign(fa_center);
    draw_set_color(_gold);
    draw_text_transformed(_cx, _cy - 218, "✦", 1.8, 1.8, 0);
}
draw_set_halign(fa_center);
draw_set_valign(fa_middle);
draw_set_color(_cream);
draw_text_transformed(_cx, _cy - 145, "ASHES OF NATIONS", 2.65, 2.65, 0);
draw_set_color(_gold);
draw_text_transformed(_cx, _cy - 100, "МИР НА ГРАНИ ПЕРЕМЕН", 1.05, 1.05, 0);

// Four startup phases, with the current one highlighted.
var _active_stage = min(array_length(load_stage_names) - 1, floor(load_progress * array_length(load_stage_names)));
var _phase_x = [_cx - 270, _cx - 90, _cx + 90, _cx + 270];
for (var _phase = 0; _phase < 4; _phase++) {
    var _phase_done = _phase < _active_stage || load_complete;
    draw_set_color(_phase_done || _phase == _active_stage ? _gold : make_color_rgb(66, 83, 86));
    draw_circle(_phase_x[_phase], _cy - 30, 9, false);
    if (_phase < 3) {
        draw_set_color(_phase_done ? _gold : make_color_rgb(66, 83, 86));
        draw_line(_phase_x[_phase] + 12, _cy - 30, _phase_x[_phase + 1] - 12, _cy - 30);
    }
}
draw_set_color(_cream);
draw_set_halign(fa_center);
draw_text(_cx, _cy + 12, load_status);
draw_set_color(_muted);
draw_text(_cx, _cy + 40, load_stage_hints[_active_stage]);

// Progress bar and live percent.
var _bar_w = min(600, _gw * 0.72);
var _bar_h = 12;
var _bar_x = _cx - _bar_w * 0.5;
var _bar_y = _cy + 94;
draw_set_color(make_color_rgb(40, 57, 62));
draw_roundrect(_bar_x, _bar_y, _bar_x + _bar_w, _bar_y + _bar_h, false);
draw_set_color(_gold);
draw_roundrect(_bar_x, _bar_y, _bar_x + _bar_w * load_progress, _bar_y + _bar_h, false);
if (!load_complete && load_asset_stage >= 3) {
    var _shine_x = _bar_x + _bar_w * load_progress;
    draw_set_alpha(0.65);
    draw_set_color(_cream);
    draw_rectangle(_shine_x - 2, _bar_y - 3, _shine_x + 2, _bar_y + _bar_h + 3, false);
    draw_set_alpha(1);
}
draw_set_halign(fa_right);
draw_set_color(_cream);
draw_text(_bar_x + _bar_w, _bar_y + 22, string(floor(load_progress * 100)) + "%");
draw_set_halign(fa_center);
draw_set_color(_muted);
draw_text(_cx, _gh - 48, "ЭТАП " + string(_active_stage + 1) + " / 4");
draw_set_halign(fa_left);
draw_set_valign(fa_top);
draw_set_alpha(1);
