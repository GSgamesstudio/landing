/// @description Prepare the map, 2026 scenario, and country selection.
display_set_gui_size(1600, 900);
scenario_ui_font = font_add("Arial", 18, false, false, 32, 1119);
scenario_preview = sprite_add("map_world_preview.png", 1, false, true, 0, 0);
scenario_selected = true;
scenario_hover = false;
scenario_start_hover = false;
selected_country_code = "";
selected_country_name = "";
country_page = 0;
country_page_size = 14;
country_panel_x1 = 980;
country_panel_y1 = 164;
country_panel_x2 = 1560;
country_panel_y2 = 765;
scenario_start_x1 = 1320;
scenario_start_y1 = 812;
scenario_start_x2 = 1540;
scenario_start_y2 = 868;

global.current_scenario_id = "world_2026";
global.current_scenario_name = "Современный мир";
global.current_scenario_date = "2026-01-01";

// Build a compact country list from the generated administrative catalog.
var _catalog = undefined;
var _file = file_text_open_read("map_world_admin.json");
if (_file != -1) {
    _catalog = json_parse(file_text_readln(_file));
    file_text_close(_file);
}
scenario_admin_count = is_struct(_catalog) ? _catalog.count : 0;
scenario_detail_count = is_struct(_catalog) && variable_struct_exists(_catalog, "detailCount") ? _catalog.detailCount : 0;
global.campaign_admin_catalog = _catalog;
global.campaign_country_totals = undefined;
var _totals_file = file_text_open_read("map_world_country_totals.json");
if (_totals_file != -1) {
    var _totals_text = file_text_readln(_totals_file);
    file_text_close(_totals_file);
    global.campaign_country_totals = json_parse(_totals_text);
}
country_entries = [];
if (is_struct(_catalog) && is_array(_catalog.regions)) {
    var _labels = {
        RUS:"Россия", USA:"США", CHN:"Китай", IND:"Индия", FRA:"Франция", DEU:"Германия",
        GBR:"Великобритания", JPN:"Япония", BRA:"Бразилия", CAN:"Канада", AUS:"Австралия",
        UKR:"Украина", ITA:"Италия", ESP:"Испания", POL:"Польша", TUR:"Турция",
        MEX:"Мексика", IRN:"Иран", KOR:"Южная Корея", IDN:"Индонезия", PAK:"Пакистан",
        EGY:"Египет", ZAF:"ЮАР", SAU:"Саудовская Аравия", ARG:"Аргентина", SWE:"Швеция",
        NOR:"Норвегия", FIN:"Финляндия", NLD:"Нидерланды", CHE:"Швейцария", ISR:"Израиль",
        PRK:"КНДР", TWN:"Тайвань", NZL:"Новая Зеландия", MMR:"Мьянма", VNM:"Вьетнам"
    };
    for (var _r = 0; _r < array_length(_catalog.regions); _r += 1) {
        var _region = _catalog.regions[_r];
        var _found = -1;
        for (var _c = 0; _c < array_length(country_entries); _c += 1) {
            if (country_entries[_c].code == _region.countryCode) { _found = _c; break; }
        }
        if (_found < 0) {
            var _country_name = _region.country;
            if (variable_struct_exists(_labels, _region.countryCode)) _country_name = variable_struct_get(_labels, _region.countryCode);
            array_push(country_entries, { code:_region.countryCode, name:_country_name, region_count:1 });
        } else {
            country_entries[_found].region_count += 1;
        }
    }

    // Put the most commonly played countries on the first page.
    var _priority = ["RUS", "USA", "CHN", "IND", "FRA", "DEU", "GBR", "JPN", "BRA", "UKR", "POL", "TUR", "CAN", "AUS"];
    var _ordered = [];
    var _used = array_create(array_length(country_entries), false);
    for (var _p = 0; _p < array_length(_priority); _p += 1) {
        for (var _c = 0; _c < array_length(country_entries); _c += 1) {
            if (!_used[_c] && country_entries[_c].code == _priority[_p]) {
                array_push(_ordered, country_entries[_c]);
                _used[_c] = true;
                break;
            }
        }
    }
    for (var _c = 0; _c < array_length(country_entries); _c += 1) if (!_used[_c]) array_push(_ordered, country_entries[_c]);
    country_entries = _ordered;
}
