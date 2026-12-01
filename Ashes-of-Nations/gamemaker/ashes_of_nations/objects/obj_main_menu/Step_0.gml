/// @description Route the main menu controls.
menu_pulse += delta_time / 1000000;
var _mx = device_mouse_x_to_gui(0);
var _my = device_mouse_y_to_gui(0);
menu_hover = -1;
if (menu_dialog < 0) {
    for (var _i = 0; _i < array_length(menu_labels); _i += 1) {
        var _y = menu_button_y + _i * (menu_button_h + menu_button_gap);
        if (_mx >= menu_button_x && _mx <= menu_button_x + menu_button_w && _my >= _y && _my <= _y + menu_button_h) menu_hover = _i;
    }
}

if (keyboard_check_pressed(vk_escape) && menu_dialog >= 0) menu_dialog = -1;
if (mouse_check_button_pressed(mb_left)) {
    if (menu_dialog >= 0) {
        if (_mx < 500 || _mx > 1100 || _my < 220 || _my > 690) menu_dialog = -1;
        else if (menu_dialog == 4 && _mx >= 575 && _mx <= 1025 && _my >= 510 && _my <= 562) {
            menu_fullscreen = !window_get_fullscreen();
            window_set_fullscreen(menu_fullscreen);
        }
    } else if (menu_hover >= 0) {
        switch (menu_hover) {
            case 0: room_goto(rm_scenario_select); break;
            case 1: menu_dialog = 1; break;
            case 2: break; // Saves are not migrated into the GameMaker build yet.
            case 3: menu_dialog = 3; break;
            case 4: room_goto(rm_map_editor); break;
            case 5: menu_dialog = 5; break;
            case 6: menu_dialog = 6; break;
            case 7: menu_dialog = 4; break;
        }
    }
}
