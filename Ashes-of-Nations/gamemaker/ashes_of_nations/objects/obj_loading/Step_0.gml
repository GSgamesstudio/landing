/// @description Load the boot art, then advance through named startup phases.
var _dt = delta_time / 1000000;
load_pulse += _dt * 2.2;

try {
    switch (load_asset_stage) {
        case 0:
            load_logo = sprite_add("avatarka.png", 1, false, true, 0, 0);
            load_bg_atlas = sprite_add("loading_atlas.png", 1, false, true, 0, 0);
            load_asset_stage = 1;
            break;
        case 1:
            load_bg_capital = sprite_add("loading_capital.png", 1, false, true, 0, 0);
            load_asset_stage = 2;
            break;
        case 2:
            load_bg_logistics = sprite_add("loading_logistics.png", 1, false, true, 0, 0);
            load_asset_stage = 3;
            break;
        default:
            load_elapsed = min(load_elapsed + _dt, load_duration);
            load_progress = clamp(load_elapsed / load_duration, 0, 1);
            var _stage = min(array_length(load_stage_names) - 1, floor(load_progress * array_length(load_stage_names)));
            load_status = load_stage_names[_stage];
            load_visual = min(2, floor(load_progress * 3));
            if (load_progress >= 1) {
                load_complete = true;
                load_status = "Запуск завершён";
                load_finish_elapsed += _dt;
                if (load_finish_elapsed >= 0.45) {
                    if (load_logo >= 0 && sprite_exists(load_logo)) sprite_delete(load_logo);
                    if (load_bg_atlas >= 0 && sprite_exists(load_bg_atlas)) sprite_delete(load_bg_atlas);
                    if (load_bg_capital >= 0 && sprite_exists(load_bg_capital)) sprite_delete(load_bg_capital);
                    if (load_bg_logistics >= 0 && sprite_exists(load_bg_logistics)) sprite_delete(load_bg_logistics);
                    room_goto(rm_main_menu);
                }
            }
            break;
    }
} catch (_load_error) {
    load_error = "Не удалось загрузить экран запуска: " + _load_error.message;
    show_debug_message(load_error + " · " + _load_error.script);
}
