/// @description Build the main menu and its desktop fonts.
display_set_gui_size(1600, 900);
menu_title_font = font_add("Georgia", 76, false, false, 32, 1119);
menu_body_font = font_add("Georgia", 16, true, false, 32, 1119);
menu_small_font = font_add("Arial", 12, true, false, 32, 1119);
menu_labels = [
    "ИГРАТЬ",
    "Как играть · обучение",
    "Продолжить (нет сохранений)",
    "Сохранения",
    "Редактор карт",
    "Редактор сценариев",
    "Источники и лицензии",
    "Настройки",
];
menu_button_x = 84;
menu_button_w = 275;
menu_button_h = 43;
menu_button_gap = 9;
menu_button_y = 406;
menu_hover = -1;
menu_dialog = -1;
menu_pulse = 0;
menu_fullscreen = window_get_fullscreen();
