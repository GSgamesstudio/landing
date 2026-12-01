/// @description Handle map, scenario, country, and start selections.
var _mx = device_mouse_x_to_gui(0);
var _my = device_mouse_y_to_gui(0);
scenario_hover = (_mx >= 40 && _mx <= 960 && _my >= 164 && _my <= 435);
scenario_start_hover = (_mx >= scenario_start_x1 && _mx <= scenario_start_x2 && _my >= scenario_start_y1 && _my <= scenario_start_y2);

if (_mx >= country_panel_x1 && _mx <= country_panel_x2 && _my >= 248 && _my <= 638) {
    if (mouse_wheel_up()) country_page = max(0, country_page - 1);
    if (mouse_wheel_down()) country_page = min(max(0, ceil(array_length(country_entries) / country_page_size) - 1), country_page + 1);
}

if (keyboard_check_pressed(vk_escape)) room_goto(rm_main_menu);
if (keyboard_check_pressed(vk_enter) && selected_country_code != "") {
    global.current_player_country_code = selected_country_code;
    global.current_player_country_name = selected_country_name;
    room_goto(rm_world_map);
}

if (mouse_check_button_pressed(mb_left)) {
    if (_mx >= 28 && _mx <= 160 && _my >= 22 && _my <= 66) {
        room_goto(rm_main_menu);
    } else if (scenario_hover) {
        scenario_selected = true;
    } else if (_mx >= 1000 && _mx <= 1560 && _my >= 250 && _my <= 626) {
        var _row = floor((_my - 250) / 55);
        var _index = country_page * country_page_size + _row * 2;
        if (_mx >= 1278) _index += 1;
        if (_index >= 0 && _index < array_length(country_entries)) {
            selected_country_code = country_entries[_index].code;
            selected_country_name = country_entries[_index].name;
        }
    } else if (_mx >= 1080 && _mx <= 1152 && _my >= 660 && _my <= 704) {
        country_page = max(0, country_page - 1);
    } else if (_mx >= 1380 && _mx <= 1452 && _my >= 660 && _my <= 704) {
        country_page = min(max(0, ceil(array_length(country_entries) / country_page_size) - 1), country_page + 1);
    } else if (scenario_start_hover && selected_country_code != "") {
        global.current_player_country_code = selected_country_code;
        global.current_player_country_name = selected_country_name;
        room_goto(rm_world_map);
    }
}
