/// @description Initialize the illustrated boot loader.
display_set_gui_size(1600, 900);
load_elapsed = 0;
load_duration = 7.0;
load_progress = 0;
load_status = "Открываем атлас мира";
load_complete = false;
load_pulse = 0;
load_finish_elapsed = 0;
load_asset_stage = 0;
load_visual = 0;
load_bg_atlas = -1;
load_bg_capital = -1;
load_bg_logistics = -1;
load_logo = -1;
load_error = "";

load_stage_names = [
    "Открываем атлас мира",
    "Собираем города и регионы",
    "Настраиваем стратегические связи",
    "Готовим главное меню"
];
load_stage_hints = [
    "Подключаем карту и её границы",
    "Подготавливаем населённые пункты и провинции",
    "Синхронизируем данные мира и кампании",
    "Почти готово — завершаем запуск"
];
