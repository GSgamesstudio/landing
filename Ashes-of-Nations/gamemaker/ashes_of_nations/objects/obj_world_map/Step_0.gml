/// @description Navigate the globe, inspect its layers, and show war nodes.
var _loading_point_index = -1;
if (loading_pending) {
    if (loading_percent >= 100) { loading_pending = false; exit; }
    window_set_caption("AshesOfNations · загрузка " + string(loading_stage + 1) + "/23");
    try {
    switch (loading_stage) {
        case 0:
            display_set_gui_size(1600, 900);
            game_logo_sprite = sprite_add("avatarka.png", 1, false, true, 0, 0);
            world_width = 8000; world_height = 4000;
            map_area_x = 96; map_area_y = 64; map_area_w = 1158; map_area_h = 681;
            base_scale = min((map_area_w - 8) / world_width, (map_area_h - 8) / world_height);
            zoom = 5.2; pan_x = -257; pan_y = 878;
            loading_stage_text = "Подготавливаем стратегическую карту";
            loading_hint = "Настраиваем масштаб и область отображения";
            loading_percent = 3; loading_stage = 1;
            break;
        case 1:
            loading_bg_atlas = sprite_add("loading_atlas.png", 1, false, true, 0, 0);
            loading_stage_text = "Открываем атлас Европы";
            loading_hint = "Загружаем географию и границы государств";
            loading_percent = 6; loading_visual = 0; loading_stage = 2;
            break;
        case 2:
            loading_bg_capital = sprite_add("loading_capital.png", 1, false, true, 0, 0);
            loading_stage_text = "Собираем карту поселений";
            loading_hint = "Подготавливаем города, регионы и провинции";
            loading_percent = 9; loading_visual = 1; loading_stage = 3;
            break;
        case 3:
            loading_bg_logistics = sprite_add("loading_logistics.png", 1, false, true, 0, 0);
            loading_stage_text = "Прокладываем стратегические связи";
            loading_hint = "Готовим логистику и узлы кампании";
            loading_percent = 12; loading_visual = 2; loading_stage = 4;
            break;
        case 4:
            admin_preview = sprite_add("map_world_preview.png", 1, false, true, 0, 0);
            loading_stage_text = "Загружаем карту государств";
            loading_hint = "Подключаем основной слой мира";
            loading_percent = 16; loading_visual = 0; loading_stage = 5;
            break;
        case 5:
            loading_stage_text = "Загружаем провинциальную карту";
            loading_hint = "Подробные провинции будут подключены при выборе этого слоя";
            loading_percent = 21; loading_visual = 0; loading_stage = 6;
            break;
        case 6:
            admin_ids = buffer_load("map_world_admin_ids.bin");
            loading_stage_text = "Читаем границы государств";
            loading_hint = "Загружаем крупный массив географических данных";
            loading_percent = 31; loading_visual = 0; loading_stage = 7;
            break;
        case 7:
            if (admin_ids < 0 || buffer_get_size(admin_ids) != world_width * world_height * 2) {
                runtime_error = "Не удалось загрузить растр карты государств: ожидалось " + string(world_width * world_height * 2) + " байт.";
                global.runtime_error = runtime_error;
                loading_pending = false;
                show_debug_message(runtime_error);
                break;
            }
            loading_stage_text = "Читаем границы провинций";
            loading_hint = "Подробный растр будет подключён при выборе слоя провинций";
            loading_percent = 41; loading_visual = 1; loading_stage = 8;
            break;
        case 8:
            point_data = buffer_load("map_world_points.bin");
            loading_stage_text = "Загружаем узлы населения";
            loading_hint = "Каждый узел представляет крупнейший населённый пункт своей области";
            loading_percent = 46; loading_visual = 1; loading_stage = 9;
            break;
        case 9:
            point_details_data = buffer_load("map_world_point_data.bin");
            loading_stage_text = "Загружаем население и ВВП";
            loading_hint = "Подключаем реальные оценки для игровых точек";
            loading_percent = 51; loading_visual = 1; loading_stage = 10;
            break;
        case 10:
            loading_stage_text = "Подготавливаем данные кампании";
            loading_hint = "Откладываем подробности узлов до их просмотра";
            loading_percent = 55; loading_visual = 2; loading_stage = 11;
            break;
        case 11: {
            admin_catalog = variable_global_exists("campaign_admin_catalog") ? global.campaign_admin_catalog : undefined;
            if (!is_struct(admin_catalog)) {
                var _admin_file = file_text_open_read("map_world_admin.json");
                if (_admin_file != -1) { admin_catalog = json_parse(file_text_readln(_admin_file)); file_text_close(_admin_file); }
            }
            global.campaign_admin_catalog = undefined;
            loading_stage_text = "Формируем список государств";
            loading_hint = "Читаем названия и административные принадлежности";
            loading_percent = 60; loading_visual = 0; loading_stage = 12;
            break;
        }
        case 12: {
            detail_catalog = undefined;
            detail_count = is_struct(admin_catalog) && variable_struct_exists(admin_catalog, "detailCount") ? admin_catalog.detailCount : 0;
            loading_stage_text = "Собираем административные регионы";
            loading_hint = "Подробные границы будут загружены при выборе провинций";
            loading_percent = 65; loading_visual = 1; loading_stage = 13;
            break;
        }
        case 13: {
            point_runtime = undefined;
            point_count = point_data >= 0 ? buffer_get_size(point_data) div 8 : 0;
            var _details_count = point_details_data >= 0 ? buffer_get_size(point_details_data) div 24 : 0;
            if (admin_ids < 0 || buffer_get_size(admin_ids) != world_width * world_height * 2 || admin_preview < 0 || game_logo_sprite < 0 || point_data < 0 || point_details_data < 0 || point_count <= 0 || _details_count != point_count || !is_struct(admin_catalog) || !is_array(admin_catalog.regions) || array_length(admin_catalog.regions) <= 0) {
                runtime_error = "Не удалось подготовить ресурсы карты (регионы: " + string(is_struct(admin_catalog) && is_array(admin_catalog.regions) ? array_length(admin_catalog.regions) : 0) + ", узлы: " + string(point_count) + ", записи показателей: " + string(_details_count) + "). Проверьте включённые файлы карты и каталоги.";
                global.runtime_error = runtime_error;
                loading_pending = false;
                show_debug_message(runtime_error);
                break;
            }
            loading_stage_text = "Подключаем сводку кампании";
            loading_hint = "Показатели стран подготовлены вместе с данными карты";
            loading_percent = 89; loading_visual = 1; loading_stage = 14;
            break;
        }
        case 14: {
            var _summary = variable_global_exists("campaign_country_totals") ? global.campaign_country_totals : undefined;
            if (!is_struct(_summary) || !variable_struct_exists(_summary, "countries") || !is_struct(_summary.countries) || _summary.pointCount != point_count) {
                runtime_error = "Сводка показателей стран отсутствует или не совпадает с данными карты.";
                global.runtime_error = runtime_error;
                loading_pending = false;
                show_debug_message(runtime_error);
            } else {
                country_totals = _summary.countries;
                world_population = _summary.population;
                world_gdp = _summary.gdp;
                loading_stage_text = "Показатели стран загружены";
                loading_hint = "Сводка подключена для " + string(_summary.count) + " стран";
                loading_percent = 94;
                loading_stage = 15;
            }
            break;
        }
        case 15: {
            loading_stage_text = "Завершаем подготовку данных";
            loading_hint = "Сводка готова, переходим к календарю";
            loading_stage = 16;
            break;
        }
        case 16: {
            loading_stage_text = "Переходим к настройке календаря";
            loading_hint = "Данные страны готовы";
            loading_percent = 95;
            loading_stage = 17;
            break;
        }
        case 17: {
            loading_stage_text = "Создаём дату кампании";
            loading_hint = "Отдельный этап инициализации календаря";
            loading_percent = 96;
            loading_stage = 18;
            break;
        }
        case 18: {
            sim_date = date_create_datetime(2026, 1, 1, 0, 0, 0);
            loading_stage = 19;
            break;
        }
        case 19: {
            loading_stage_text = "Настраиваем календарь";
            loading_hint = "Устанавливаем начальную дату и скорость времени";
            loading_percent = 97;
            sim_speed = 1; sim_clock = 0;
            sim_month = date_get_month(sim_date); sim_year = date_get_year(sim_date);
            date_month_names = ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
            date_iso = string(sim_year) + "-" + string_format(date_get_month(sim_date), 2, 0) + "-" + string_format(date_get_day(sim_date), 2, 0);
            loading_stage = 20;
            break;
        }
        case 20: {
            loading_stage_text = "Готовим журнал кампании";
            loading_hint = "Создаём первое системное событие";
            loading_percent = 98;
            timeline_scroll = 0; event_scroll = 0; right_panel_tab = 0;
            world_tension = variable_global_exists("world_tension") ? global.world_tension : 0;
            timeline_events = [{year:sim_year, month:date_get_month(sim_date), day:date_get_day(sim_date), title:"Кампания началась", detail:"Сценарий " + (variable_global_exists("current_scenario_name") ? global.current_scenario_name : "Современный мир") + " загружен.", category:"СИСТЕМА"}];
            loading_stage = 21;
            break;
        }
        case 21: {
            loading_stage_text = "Настраиваем показатели интерфейса";
            loading_hint = "Подключаем форматирование чисел";
            loading_percent = 99;
            format_compact = function(_value) {
                if (abs(_value) >= 1000000000000) return string_format(_value / 1000000000000, 1, 1) + " трлн";
                if (abs(_value) >= 1000000000) return string_format(_value / 1000000000, 1, 1) + " млрд";
                if (abs(_value) >= 1000000) return string_format(_value / 1000000, 1, 1) + " млн";
                if (abs(_value) >= 1000) return string_format(_value / 1000, 1, 1) + " тыс.";
                return string_format(_value, 0, 0);
            };
            loading_stage = 22;
            break;
        }
        case 22: {
            loading_stage_text = "Кампания готова";
            loading_hint = "Всё готово. Добро пожаловать на карту мира.";
            loading_percent = 100;
            loading_pending = false;
            window_set_caption("AshesOfNations");
            break;
        }
        default: {
            runtime_error = "Неизвестный этап загрузки: " + string(loading_stage);
            global.runtime_error = runtime_error;
            loading_pending = false;
            show_debug_message(runtime_error);
            break;
        }
    }
    } catch (_loading_error) {
        runtime_error = "Ошибка загрузки · этап " + string(loading_stage + 1) + " · узел " + string(_loading_point_index) + ": " + _loading_error.message;
        global.runtime_error = runtime_error;
        loading_pending = false;
        show_debug_message(runtime_error);
    }
    exit;
}
try {
var _mx = device_mouse_x_to_gui(0);
var _my = device_mouse_y_to_gui(0);
// A focus/pause gap can make delta_time enormous on the first gameplay frame.
// Cap simulation time per frame so the calendar cannot get trapped catching up.
var _frame_seconds = clamp(delta_time / 1000000, 0, 0.25);
var _scale = base_scale * zoom;
var _draw_w = world_width * _scale;
var _draw_h = world_height * _scale;
var _draw_x = map_area_x + (map_area_w - _draw_w) * 0.5 + pan_x;
var _draw_y = map_area_y + (map_area_h - _draw_h) * 0.5 + pan_y;
if (status_timer > 0) status_timer -= _frame_seconds;

if (sim_speed > 0) {
    sim_clock += _frame_seconds * sim_speed;
    while (sim_clock >= 1) {
        var _old_month = date_get_month(sim_date);
        sim_date = date_inc_day(sim_date, 1);
        sim_clock -= 1;
        var _new_month = date_get_month(sim_date);
        if (_new_month != _old_month) {
            array_push(timeline_events, {
                year:date_get_year(sim_date), month:_new_month, day:date_get_day(sim_date),
                title:"Начался " + date_month_names[_new_month - 1],
                detail:"Календарь кампании перешёл на новый месяц.", category:"ВРЕМЯ"
            });
            event_scroll = 0;
        }
    }
    global.current_scenario_date = string(date_get_year(sim_date)) + "-" + string_format(date_get_month(sim_date), 2, 0) + "-" + string_format(date_get_day(sim_date), 2, 0);
}

if (_mx >= map_area_x && _mx <= map_area_x + map_area_w && _my >= map_area_y && _my <= map_area_y + map_area_h) {
    if (mouse_wheel_up()) zoom = min(zoom * 1.15, 8);
    if (mouse_wheel_down()) zoom = max(zoom / 1.15, 0.8);
}
if (_my >= 758 && _my <= 900 && _mx >= 0 && _mx < 790) {
    if (mouse_wheel_up()) timeline_scroll -= 1;
    if (mouse_wheel_down()) timeline_scroll += 1;
}
if (_my >= 758 && _my <= 900 && _mx >= 790 && _mx <= 1600) {
    if (mouse_wheel_up()) event_scroll = clamp(event_scroll + 1, 0, max(0, array_length(timeline_events) - 1));
    if (mouse_wheel_down()) event_scroll = max(0, event_scroll - 1);
}
if (device_mouse_check_button_pressed(0, mb_right) && _mx >= map_area_x && _mx <= map_area_x + map_area_w && _my >= map_area_y && _my <= map_area_y + map_area_h) {
    dragging = true; drag_mouse_x = _mx; drag_mouse_y = _my; drag_pan_x = pan_x; drag_pan_y = pan_y;
}
if (dragging && device_mouse_check_button(0, mb_right)) {
    pan_x = drag_pan_x + _mx - drag_mouse_x;
    pan_y = drag_pan_y + _my - drag_mouse_y;
}
if (device_mouse_check_button_released(0, mb_right)) dragging = false;

if (device_mouse_check_button_pressed(0, mb_left)) {
    if (_my <= 58 && _mx >= 1248 && _mx <= 1288) sim_speed = 0;
    else if (_my <= 58 && _mx >= 1293 && _mx <= 1333) {
        var _manual_old_month = date_get_month(sim_date);
        sim_date = date_inc_day(sim_date, 1);
        global.current_scenario_date = string(date_get_year(sim_date)) + "-" + string_format(date_get_month(sim_date), 2, 0) + "-" + string_format(date_get_day(sim_date), 2, 0);
        if (date_get_month(sim_date) != _manual_old_month) {
            array_push(timeline_events, { year:date_get_year(sim_date), month:date_get_month(sim_date), day:date_get_day(sim_date), title:"Начался " + date_month_names[date_get_month(sim_date) - 1], detail:"Календарь кампании перешёл на новый месяц.", category:"ВРЕМЯ" });
            event_scroll = 0;
        }
    }
    else if (_my <= 58 && _mx >= 1338 && _mx <= 1378) sim_speed = 1;
    else if (_my <= 58 && _mx >= 1383 && _mx <= 1423) sim_speed = 3;
    else if (_mx >= 8 && _mx <= 88 && _my >= 74 && _my <= 390) {
        right_panel_tab = clamp(floor((_my - 76) / 78), 0, 3);
        status = right_panel_tab == 0 ? "Обзор государства" : (right_panel_tab == 1 ? "Экономика государства" : (right_panel_tab == 2 ? "Вооружённые силы" : "Дипломатия и претензии"));
        status_timer = 2;
    }
    else if (_my >= 76 && _my <= 112 && _mx >= 108 && _mx <= 214) { layer = 0; selected_region = undefined; selected_point = undefined; }
    else if (_my >= 76 && _my <= 112 && _mx >= 218 && _mx <= 324) {
        selected_region = undefined; selected_point = undefined;
        if (detail_ids < 0) detail_ids = buffer_load("map_world_detail_ids.bin");
        if (detail_preview < 0) detail_preview = sprite_add("map_world_detail_preview.png", 1, false, true, 0, 0);
        if (!is_struct(detail_catalog)) {
            var _file = file_text_open_read("map_world_detail.json");
            if (_file != -1) { detail_catalog = json_parse(file_text_readln(_file)); file_text_close(_file); }
        }
        if (detail_ids >= 0 && buffer_get_size(detail_ids) == world_width * world_height * 2 && detail_preview >= 0 && is_struct(detail_catalog) && is_array(detail_catalog.regions) && array_length(detail_catalog.regions) > 0) {
            layer = 1;
            status = "Провинциальная карта загружена";
        } else {
            layer = 0;
            status = "Не удалось загрузить данные провинций";
        }
        status_timer = 4;
    }
    else if (_my >= 76 && _my <= 112 && _mx >= 328 && _mx <= 438) show_points = !show_points;
    else if (_my >= 770 && _my <= 898 && _mx >= 0 && _mx <= 790) timeline_scroll += (_mx < 42 ? -1 : (_mx > 748 ? 1 : 0));
    else if (_my >= 770 && _my <= 898 && _mx >= 790 && _mx <= 1600) {
        if (_mx >= 1525 && _mx <= 1545) event_scroll = clamp(event_scroll + 1, 0, max(0, array_length(timeline_events) - 1));
        else if (_mx > 1545 && _mx <= 1575) event_scroll = max(0, event_scroll - 1);
    }
    else if (_mx >= map_area_x && _mx <= map_area_x + map_area_w && _my >= map_area_y && _my <= map_area_y + map_area_h && _mx >= _draw_x && _mx < _draw_x + _draw_w && _my >= _draw_y && _my < _draw_y + _draw_h) {
        var _map_x = clamp(floor((_mx - _draw_x) / _scale), 0, world_width - 1);
        var _map_y = clamp(floor((_my - _draw_y) / _scale), 0, world_height - 1);
        if (show_points && !is_struct(point_runtime)) {
            var _runtime_file = file_text_open_read("map_world_point_runtime.json");
            if (_runtime_file != -1) { point_runtime = json_parse(file_text_readln(_runtime_file)); file_text_close(_runtime_file); }
        }
        if (show_points && is_struct(point_runtime) && point_details_data >= 0) {
            var _point_id = -1;
            var _point_distance = 65;
            for (var _pi = 0; _pi < point_count; _pi += 1) {
                var _point_x = buffer_peek(point_data, _pi * 8, buffer_u16);
                var _point_y = buffer_peek(point_data, _pi * 8 + 2, buffer_u16);
                var _point_dx = _map_x - _point_x;
                var _point_dy = _map_y - _point_y;
                var _point_d2 = _point_dx * _point_dx + _point_dy * _point_dy;
                if (_point_d2 < _point_distance) { _point_distance = _point_d2; _point_id = _pi; }
            }
            selected_region = undefined;
            if (_point_id >= 0) {
                var _meta_offset = _point_id * 24;
                var _settlement_id = buffer_peek(point_details_data, _meta_offset + 8, buffer_u16);
                var _history_ref = buffer_peek(point_details_data, _meta_offset + 12, buffer_u16);
                var _history_count = buffer_peek(point_details_data, _meta_offset + 10, buffer_u16);
                var _claim_refs = point_runtime.claimsByPoint[_point_id];
                var _admin_id = buffer_peek(point_data, _point_id * 8 + 4, buffer_u16);
                selected_point = {
                    id: _point_id + 1,
                    x: buffer_peek(point_data, _point_id * 8, buffer_u16),
                    y: buffer_peek(point_data, _point_id * 8 + 2, buffer_u16),
                    population: buffer_peek(point_details_data, _meta_offset, buffer_f64),
                    gdp: buffer_peek(point_details_data, _meta_offset + 16, buffer_f64),
                    settlement: _settlement_id > 0 ? point_runtime.settlements[_settlement_id - 1] : undefined,
                    owner: admin_catalog.regions[_admin_id - 1].country,
                    claims: _claim_refs,
                    history: point_runtime.historyCatalog[_history_ref - 1],
                    historyCount: _history_count
                };
                selected_x = selected_point.x;
                selected_y = selected_point.y;
                status = "Выбран узел " + string(selected_point.id);
            } else {
                selected_point = undefined;
                status = "Нажми рядом с точкой узла войны";
            }
        } else {
        selected_point = undefined;
        var _id = layer == 0
            ? buffer_peek(admin_ids, (_map_y * world_width + _map_x) * 2, buffer_u16)
            : buffer_peek(detail_ids, (_map_y * world_width + _map_x) * 2, buffer_u16);
        var _marker_id = 0;
        var _marker_distance = 64;
        if (layer == 0 && is_struct(admin_catalog)) {
            for (var _r = 0; _r < array_length(admin_catalog.regions); _r += 1) {
                var _region = admin_catalog.regions[_r];
                if (!_region.keepSeparate || _region.areaKm2 >= 25000) continue;
                var _screen_x = _draw_x + _region.mapX * _scale;
                var _screen_y = _draw_y + _region.mapY * _scale;
                var _distance = (_mx - _screen_x) * (_mx - _screen_x) + (_my - _screen_y) * (_my - _screen_y);
                if (_distance <= _marker_distance) { _marker_distance = _distance; _marker_id = _region.id; }
            }
        }
        if (_marker_id > 0) _id = _marker_id;
        if (_id > 0) {
            selected_region = layer == 0 ? admin_catalog.regions[_id - 1] : detail_catalog.regions[_id - 1];
            selected_x = layer == 0 && _marker_id > 0 ? selected_region.mapX : _map_x;
            selected_y = layer == 0 && _marker_id > 0 ? selected_region.mapY : _map_y;
            status = "Выбран регион " + string(_id);
        } else {
            selected_region = undefined; selected_x = -1; selected_y = -1; status = "Это вода";
        }
        }
        status_timer = 3;
    }
}
} catch (_step_error) {
    runtime_error = "Ошибка игрового шага: " + _step_error.message + " · " + _step_error.script;
    sim_speed = 0;
    show_debug_message(runtime_error);
}
