        <article class="strategy-card accent-card">
          <header><strong>Валютный режим</strong><small>${CURRENCY_POLICIES.find((item) => item.id === runtime.currencyPolicy)?.name || "Плавающий курс"}</small></header>
          <div class="resource-grid">
            <span class="resource-pill"><small>ВВП ППС</small><strong>${runtime.pppGdp} млрд</strong></span>
            <span class="resource-pill"><small>ППС на душу</small><strong>${runtime.pppPerCapita.toLocaleString("ru-RU")}</strong></span>
            <span class="resource-pill"><small>Уровень жизни</small><strong>${runtime.livingStandard}</strong></span>
            <span class="resource-pill"><small>Стабильность валюты</small><strong>${runtime.currencyStability}%</strong></span>
          </div>
          <select id="currencyPolicy" class="strategy-select">
            ${CURRENCY_POLICIES.map((policy) => `<option value="${policy.id}" ${runtime.currencyPolicy === policy.id ? "selected" : ""}>${policy.name}</option>`).join("")}
          </select>
          <button class="mini-button" type="button" data-action="currency">Сменить валютный режим</button>
          <small>Модель без ЦБ: режим влияет на торговлю, ППС и стабильность валюты.</small>
        </article>
        <article class="strategy-card">
          <strong>Новый импорт</strong>
          <select id="tradeTarget" class="strategy-select">${countryOptions()}</select>
          <select id="tradeCategory" class="strategy-select">
            ${Object.entries(TRADE_CATEGORIES).map(([id, category]) => `<option value="${id}">${category.label}</option>`).join("")}
          </select>
          <button class="mini-button" type="button" data-action="trade">Заключить контракт</button>
          <small>Контракты идут по категориям: энергетика, сырье, продукты, промышленность.</small>
        </article>
        <article class="strategy-card">
          <strong>Иностранные активы</strong>
          <select id="assetOwner" class="strategy-select">${countryOptions()}</select>
          <button class="danger-button" type="button" data-action="seize-assets">Арестовать активы</button>
          <small>Арест дает бюджет, но резко ухудшает отношения.</small>
        </article>
        ${strategyState.trades.length ? strategyState.trades.map((trade) => {
          const from = gameData.scenario.countries.find((country) => Number(country.id) === Number(trade.from));
          const category = TRADE_CATEGORIES[trade.category];
          return `<article class="strategy-card"><p>${category?.label || RESOURCE_LABELS[trade.resource]}: ${from?.name || "страна"} → ежедневно</p></article>`;
        }).join("") : '<article class="strategy-card"><p>Активных торговых контрактов нет.</p></article>'}
      </section>
    `;
  }

  function renderWars() {
    const activeWars = strategyState.wars.filter((war) => war.active);
    const novorossiyaProgress = novorossiyaOccupationProgress();
    const capitulationTargets = [...new Map(activeWars.flatMap((war) => [war.attackerId, war.defenderId])
      .map((id) => countryById(id))
      .filter((country) => country && Number(country.id) !== Number(strategyState.playerCountryId))
      .map((country) => [country.id, country])).values()];
    const conference = strategyState.peaceConference;
    const peaceTargets = conference
      ? warEnemies(strategyState.playerCountryId, conference).map((id) => countryById(id)).filter(Boolean)
      : [];
    const peaceRegionChoices = conference
      ? peaceTargets.flatMap((country) => occupiedRegionsControlledBy(strategyState.playerCountryId, country.id).map((regionId) => ({ country, regionId })))
      : [];
    strategyContent.innerHTML = `
      <section class="tab-section">
        <h3>Войны</h3>
        ${novorossiyaProgress ? `<article class="strategy-card accent-card"><header><strong>Провозглашение Новороссии</strong><small>${novorossiyaProgress.occupied.length}/${novorossiyaProgress.regionIds.length} регионов занято</small></header><p>Условие: полностью занять восемь областей, связанных с первоначальным проектом Новороссии. Крым в цель не входит. После провозглашения государство получит максимальную зависимость от России.</p><button class="primary-button" type="button" data-action="proclaim-novorossiya" ${novorossiyaProgress.complete ? "" : "disabled"}>Провозгласить Новороссию</button></article>` : ""}
        <article class="strategy-card">
          <strong>Объявить войну</strong>
          <select id="warTarget" class="strategy-select">${countryOptions()}</select>
          <select id="warGoal" class="strategy-select">${WAR_GOALS.map((goal) => `<option value="${goal.id}">${goal.name}</option>`).join("")}</select>
          <button class="danger-button" type="button" data-action="war">Объявить</button>
          <button class="mini-button" type="button" data-action="occupy">Операция</button>
          <button class="danger-button" type="button" data-action="nuclear-deterrence">Ядерное сдерживание</button>
          <small>Выберите цель войны: она задает нужный военный счёт и показывает, когда переговорная позиция достигнута.</small>
        </article>
        <article class="strategy-card accent-card">
          <header><strong>Морские операции</strong><small>мощность флота: ${Math.round(currentPlayerState().navyPower || 0)}</small></header>
          <select id="navalTarget" class="strategy-select">${activeWars.filter((war) => Number(war.attackerId) === Number(strategyState.playerCountryId) || Number(war.defenderId) === Number(strategyState.playerCountryId)).map((war) => countryById(enemyForWar(war, strategyState.playerCountryId))).filter(Boolean).map((country) => `<option value="${country.id}">${country.name}</option>`).join("") || '<option value="">Нет противника в войне</option>'}</select>
          <select id="navalZone" class="strategy-select">${navalZoneOptions() || '<option value="">Нет морских зон на карте</option>'}</select>
          <button class="mini-button" type="button" data-action="naval-blockade" ${currentPlayerState().navyPower > 0 ? "" : "disabled"}>Начать блокаду</button>
          <button class="mini-button" type="button" data-action="naval-escort" ${currentPlayerState().navyPower > 0 ? "" : "disabled"}>Эскорт и прорыв</button>
          <button class="text-button" type="button" data-action="naval-clear" ${currentPlayerState().navalMission ? "" : "disabled"}>Снять задачу</button>
          <small>${currentPlayerState().navalMission ? `${currentPlayerState().navalMission.type === "blockade" ? "Блокада" : "Эскорт"}: ${countryById(currentPlayerState().navalMission.targetId)?.name || "цель"}${currentPlayerState().navalMission.seaRegionId ? ` · ${gameData.regionById.get(Number(currentPlayerState().navalMission.seaRegionId))?.name || "морская зона"}` : ""}. Блокада снижает бюджет, стабильность и объём контрактов при превосходстве на море.` : "Флот работает через порты и морские регионы; построенные корабли дают мощность для блокады или защиты торговых маршрутов."}</small>
        </article>
        ${capitulationTargets.length ? `<article class="strategy-card accent-card">
          <header><strong>Капитуляция</strong><small>столица и 50% регионов</small></header>
          <p>Захватите столицу и не менее половины регионов противника. После этого кнопка станет доступна и страна капитулирует целиком.</p>
          ${capitulationTargets.map((country) => {
            const total = (country.regionIds || []).length;
            const controlled = (country.regionIds || []).filter((regionId) => Number(controllerOfRegion(regionId)?.id) === Number(strategyState.playerCountryId)).length;
            const capitalControlled = Number(controllerOfRegion(country.capitalRegionId)?.id) === Number(strategyState.playerCountryId);
            const ready = canDemandCapitulation(country);
            return `<div class="inline-actions"><button class="danger-button" type="button" data-action="demand-capitulation" data-id="${country.id}" ${ready ? "" : "disabled"}>${ready ? "Полная капитуляция" : `Капитуляция: ${controlled}/${Math.ceil(total / 2)} регионов${capitalControlled ? "" : " · столица не захвачена"}`} — ${country.name}</button><button class="mini-button" type="button" data-action="make-subject" data-subject-type="puppet" data-id="${country.id}" ${ready ? "" : "disabled"}>Марионетка</button><button class="mini-button" type="button" data-action="make-subject" data-subject-type="vassal" data-id="${country.id}" ${ready ? "" : "disabled"}>Вассал</button><button class="mini-button" type="button" data-action="make-subject" data-subject-type="colony" data-id="${country.id}" ${ready ? "" : "disabled"}>Колония</button></div>`;
          }).join("")}
        </article>` : ""}
        ${canFormGovernmentInExile(currentPlayerCountry()) ? `<article class="strategy-card accent-card"><header><strong>Правительство в изгнании</strong><small>столица под угрозой</small></header><p>Подписать капитуляцию, сохранить довоенные границы как законные и обязать союзников освободить страну.</p><button class="danger-button" type="button" data-action="government-exile">Создать правительство в изгнании</button></article>` : ""}
        <article class="strategy-card">
          <strong>Пригласить к войне</strong>
          <select id="inviteTarget" class="strategy-select">${countryOptions()}</select>
          <select id="inviteEnemy" class="strategy-select">${countryOptions()}</select>
          <button class="mini-button" type="button" data-action="invite-war">Пригласить</button>
          <small>Согласие возможно при отношениях с вами от 0 и отношениях с врагом ниже -10.</small>
        </article>
        <article class="strategy-card">
          <strong>Вступить в чужую войну</strong>
          <select id="joinWarSide" class="strategy-select">${countryOptions()}</select>
          <button class="mini-button" type="button" data-action="join-war">Вступить</button>
          <small>Вы вступаете на стороне выбранной страны против ее противника. Отношения с выбранной стороной улучшаются.</small>
        </article>
        <article class="strategy-card accent-card">
          <header><strong>Мирная конференция</strong><small>${conference ? "идет" : activeWars.length ? "доступна" : "нет войны"}</small></header>
          ${conference ? `
            <p>Участники: ${conference.participants.map((id) => countryById(id)?.name).filter(Boolean).join(", ")}</p>
            ${conference.scheduled ? `<small>Временное перемирие действует до ${conference.negotiationDate}. Место: ${gameData.regionById.get(Number(conference.venueRegionId))?.name || "не выбрано"}.</small><button class="mini-button" type="button" data-action="open-peace">Открыть зал переговоров</button>` : `
              <small>Сначала назначьте место и дату. После назначения начинается временное перемирие до постоянного мира.</small>
              <label class="peace-field war-schedule-field"><span>Место договора</span><select id="peaceVenue" class="strategy-select">${peaceVenueChoices(conference).map(({ country, regionId }) => `<option value="${regionId}" ${Number(conference.venueRegionId) === regionId ? "selected" : ""}>${gameData.regionById.get(regionId)?.name || `Регион ${regionId}`} — ${country.name}</option>`).join("")}</select></label>
              <label class="peace-field war-schedule-field"><span>Дата договора</span><input id="peaceDate" class="strategy-select" type="date" min="${strategyState.date.toISOString().slice(0, 10)}" value="${conference.negotiationDate || strategyState.date.toISOString().slice(0, 10)}"></label>
              <button class="primary-button" type="button" data-action="schedule-peace">Назначить место и дату</button>
            `}
          ` : `
            <p>Полный мир подписывается на отдельной дипломатической встрече; там стороны обмениваются и согласуют условия.</p>
            <button class="mini-button" type="button" data-action="open-peace" ${activeWars.length ? "" : "disabled"}>Открыть конференцию</button>
          `}
        </article>
        <article class="strategy-card">
          <strong>Посредник для мира</strong>
          <select id="peaceMediator" class="strategy-select"><option value="un">Совет Безопасности ООН</option>${gameData.scenario.countries.filter((country) => Number(country.id) !== Number(strategyState.playerCountryId) && !activeWars.some((war) => Number(war.attackerId) === Number(country.id) || Number(war.defenderId) === Number(country.id))).map((country) => `<option value="${country.id}">${country.name}</option>`).join("")}</select>
          <button class="mini-button" type="button" data-action="invite-peace-mediator">Позвать посредника</button>
          <small>Посредник подготовит компромиссный проект, который можно принять или отклонить в зале переговоров.</small>
        </article>
        ${activeWars.length ? activeWars.map((war) => {
          const attacker = gameData.scenario.countries.find((country) => Number(country.id) === Number(war.attackerId));
          const defender = gameData.scenario.countries.find((country) => Number(country.id) === Number(war.defenderId));
          const attackerScore = warProgressScore(war, war.attackerId);
          const defenderScore = warProgressScore(war, war.defenderId);
          const goal = warGoalFor(war);
          const attackerAgenda = agendaFor(strategyState.countryStates[String(war.attackerId)]);
          return `<article class="strategy-card"><header><strong>${attacker?.name || "?"} vs ${defender?.name || "?"}</strong><small>с ${war.start}</small></header><p>Цель атакующего: <strong>${goal.name}</strong> · военный счёт ${attackerScore}/${goal.scoreNeed}${warGoalAchieved(war, war.attackerId) ? " · цель достигнута" : ""}</p><small>${attacker?.name || "Атакующий"}: ${attackerAgenda.name} · счёт обороны ${defenderScore}. ${goal.text}</small></article>`;
        }).join("") : '<article class="strategy-card"><p>Активных войн нет.</p></article>'}
      </section>
    `;
  }

  function armyRouteText(runtime, army, targetRegionId) {
    const route = armyRoute(runtime, army, targetRegionId);
    if (!route?.length) return "Маршрут недоступен";
    return route.map((regionId) => gameData.regionById.get(Number(regionId))?.name || regionId).join(" → ");
  }

  function renderArmy(runtime) {
    const ownRegions = currentPlayerCountry().regionIds || [];
    const currentMinister = ARMY_MINISTERS.find((item) => item.id === runtime.armyMinister) || ARMY_MINISTERS[0];
    const activeGeneral = runtime.characters?.find((character) => character.id === runtime.activeGeneralId && character.active && character.role === "Генерал");
    const regionOptions = ownRegions.map((regionId) => {
      const region = gameData.regionById.get(Number(regionId));
      const ready = Math.floor(Number(runtime.regionProfiles[String(regionId)]?.readySoldiers || 0) / 500);
      return `<option value="${regionId}">${region?.name || `Регион ${regionId}`} · доступно ${ready} див.</option>`;
    }).join("");
    strategyContent.innerHTML = `
      <section class="tab-section">
        <h3>Армия и базы</h3>
        <article class="strategy-card accent-card">
          <header><strong>Сухопутные силы</strong><small>${runtime.armies.length} армий · ${runtime.bases.length} баз</small></header>
          <div class="resource-grid">
            <span class="resource-pill"><small>Снабжение</small><strong>${runtime.supply?.level || 100}%</strong></span>
            <span class="resource-pill"><small>Статус</small><strong>${runtime.supply?.status || "норма"}</strong></span>
            <span class="resource-pill"><small>Потребность</small><strong>${Math.round(runtime.supply?.demand || 0)}</strong></span>
            <span class="resource-pill"><small>Мощность</small><strong>${Math.round(runtime.supply?.capacity || 0)}</strong></span>
          </div>
          <p>${currentMinister.id === "none" ? "Ручной режим: армии формируются и двигаются игроком." : `${currentMinister.name} сам формирует армии и отправляет их на фронт. Игрок может помогать вручную.`}</p>
          <small>${activeGeneral ? `Командующий фронтом: ${activeGeneral.name}. Во время войны он сам формирует части, направляет их и занимает регионы противника.` : "Генерал не назначен: армии формируются и получают маршруты вручную."}</small>
          ${runtime.supply?.lastLosses ? `<small>Последние потери от снабжения: ${runtime.supply.lastLosses} солд.</small>` : "<small>Логистика в норме: ежедневных потерь от снабжения нет.</small>"}
          <small>Выберите цель кликом по региону на карте, затем вернитесь сюда: перед приказом будет показан весь сухопутный маршрут. Вода не используется для маршрутов.</small>
        </article>
        <article class="strategy-card accent-card">
          <header><strong>Военный министр</strong><small>${currentMinister.name}</small></header>
          <select id="armyMinister" class="strategy-select">
            ${ARMY_MINISTERS.map((minister) => `<option value="${minister.id}" ${runtime.armyMinister === minister.id ? "selected" : ""}>${minister.name}${minister.cost ? ` · ${minister.cost} ПП` : ""}</option>`).join("")}
          </select>
          <button class="mini-button" type="button" data-action="army-minister">Назначить</button>
          <small>${currentMinister.text}</small>
          <small>Автокомандование работает каждый игровой день: набирает армии, отправляет несколько отрядов на разные регионы противника и автоматически оформляет оккупации.</small>
        </article>
        <article class="strategy-card">
          <strong>Сформировать дивизии</strong>
          <select id="recruitRegion" class="strategy-select">${regionOptions}</select>
          <label class="settings-field"><span>Количество дивизий</span><input id="recruitCount" class="strategy-select" type="number" min="1" max="100" step="1" value="1"></label>
          <button class="mini-button" type="button" data-action="recruit">Сформировать</button>
          <small>Все дивизии войдут в одну армию. Каждая требует ровно 500 готовых солдат и 9 бюджета.</small>
        </article>
        <article class="strategy-card accent-card">
          <strong>Сформировать и отправить на фронт</strong>
          <select id="deployRecruitRegion" class="strategy-select">${regionOptions}</select>
          <select id="deployTargetCountry" class="strategy-select">${countryOptions()}</select>
          <label class="settings-field"><span>Количество дивизий</span><input id="deployRecruitCount" class="strategy-select" type="number" min="1" max="100" step="1" value="1"></label>
          <button class="danger-button" type="button" data-action="recruit-deploy">Создать и отправить</button>
          <small>Каждая дивизия требует 500 готовых солдат и 9 бюджета. Армия получит маршрут, если с целью идёт война.</small>
        </article>
        ${runtime.armies.map((army) => {
          const location = gameData.regionById.get(Number(army.regionId));
          const targetRegionId = Number(strategyState.selectedRegionId || 0);
          const target = gameData.regionById.get(targetRegionId);
          const routeText = targetRegionId ? armyRouteText(runtime, army, targetRegionId) : "Выберите цель на карте";
          const canMove = targetRegionId && armyRoute(runtime, army, targetRegionId)?.length;
          return `
            <article class="strategy-card">
              <header><strong>${army.name}</strong><small>${army.divisions ? `${army.divisions} див. · ` : ""}${Math.floor(army.soldiers)} солд. · ${Math.round(army.readiness)}% · снаб. ${Math.round(army.lastSupply || runtime.supply?.level || 100)}%</small></header>
              ${army.lastBattleLosses ? `<small>Потери в последнем бою: ${army.lastBattleLosses} солдат</small>` : ""}
              <p>${army.movingTo ? `Движется: ${army.eta} дн.` : `Регион: ${location?.name || army.regionId}`}</p>
              ${army.order ? `<small>Приказ: ${army.order}</small>` : ""}
              <small>Цель: ${target?.name || "не выбрана"}</small>
              <small>Путь: ${routeText}</small>
              <button class="mini-button" type="button" data-action="move-army" data-id="${army.id}" data-target-id="${targetRegionId}" ${canMove ? "" : "disabled"}>Направить по маршруту</button>
            </article>
          `;
        }).join("")}
      </section>
    `;
  }

  function selectedRegionProfile() {
    const id = strategyState.selectedRegionId || currentPlayerCountry()?.capitalRegionId;
    const owner = ownerOfRegion(id);
    const runtime = owner ? strategyState.countryStates[String(owner.id)] : null;
    return { id: Number(id), owner, runtime, profile: runtime?.regionProfiles[String(id)] || null };
  }

  function renderAdministrationEditor() {
    const player = currentPlayerCountry();
    const runtime = currentPlayerState();
    const selectedMapRegion = Number(strategyState.selectedRegionId || player?.capitalRegionId || 0);
    const units = strategyState.administrativeRegions || [];
    const selected = units.find((unit) => unit.id === strategyState.selectedAdministrativeUnitId) || units[0];
    if (selected) strategyState.selectedAdministrativeUnitId = selected.id;
    const labels = { region: "Регион / провинция", district: "Район / городской округ", city: "Город" };
    const freeSlots = Math.max(0, Number(runtime?.administrativeSlots || 0) - Number(runtime?.administrativeSlotsUsed || 0));
    strategyContent.innerHTML = `
      <section class="tab-section">
        <h3>Административное деление</h3>
        <article class="strategy-card accent-card">
          <header><strong>Редактор административных единиц</strong><small>владение картой не меняется</small></header>
          <p>Страна по-прежнему состоит из обычных регионов карты. Здесь они объединяются в административные единицы; одна единица может включать регионы разных стран.</p>
          <p>Выбранный регион карты: <strong>${gameData.regionById.get(selectedMapRegion)?.name || "не выбран"}</strong></p>
          <button class="mini-button" type="button" data-action="create-admin-unit" ${selectedMapRegion ? "" : "disabled"}>Создать единицу из выбранного региона</button>
        </article>
        <article class="strategy-card">
          <header><strong>Строительные слоты администрации</strong><small>${freeSlots} свободно из ${runtime?.administrativeSlots || 0}</small></header>
          <p>Администрации сами запрашивают слот под завод. Армией, внешней политикой и обычными приказами вы управляете самостоятельно.</p>
        </article>
        <article class="strategy-card accent-card">
          <label class="law-row"><small>Административная единица</small><select id="adminUnitSelect" class="strategy-select">
            ${units.map((unit) => `<option value="${unit.id}" ${unit.id === selected?.id ? "selected" : ""}>${unit.name} · ${unit.regionIds.length} регионов</option>`).join("")}
          </select></label>
          ${selected ? `
            <label class="law-row"><small>Название</small><input id="adminUnitName" class="strategy-select" value="${selected.name}"></label>
            <label class="law-row"><small>Уровень</small><select id="adminUnitLevel" class="strategy-select">
              ${Object.entries(labels).map(([id, name]) => `<option value="${id}" ${selected.level === id ? "selected" : ""}>${name}</option>`).join("")}
            </select></label>
            <button class="mini-button" type="button" data-action="save-admin-unit">Сохранить изменения</button>
            <label class="law-row"><small>Добавить обычный регион</small><select id="adminMemberPicker" class="strategy-select">
              ${(gameData.map?.regions || []).filter((region) => region.type !== "sea" && !selected.regionIds.includes(Number(region.id))).map((region) => `<option value="${region.id}">${region.name}</option>`).join("")}
            </select></label>
            <button class="mini-button" type="button" data-action="add-admin-member">Добавить в единицу</button>
            <div class="event-log">
              ${selected.regionIds.map((regionId) => `<div class="advisor-row"><span><strong>${gameData.regionById.get(Number(regionId))?.name || regionId}</strong><small>${ownerOfRegion(regionId)?.name || "без владельца"}</small></span><button class="mini-button" type="button" data-action="remove-admin-member" data-id="${regionId}" ${selected.regionIds.length < 2 ? "disabled" : ""}>Убрать</button></div>`).join("")}
            </div>
          ` : "<p>Административных единиц пока нет.</p>"}
        </article>
      </section>`;
  }

  function createAdministrativeUnit() {
    const regionId = Number(strategyState.selectedRegionId || currentPlayerCountry()?.capitalRegionId || 0);
    if (!regionId) return;
    const previous = administrativeUnitForRegion(regionId);
    if (previous) previous.regionIds = previous.regionIds.filter((id) => Number(id) !== regionId);
    strategyState.administrativeRegions = strategyState.administrativeRegions.filter((unit) => unit.regionIds.length);
    const unit = { id: `admin-custom-${Date.now()}`, name: gameData.regionById.get(regionId)?.name || `Регион ${regionId}`, level: "region", regionIds: [regionId], nextRequestAt: null };
    strategyState.administrativeRegions.push(unit);
    strategyState.selectedAdministrativeUnitId = unit.id;
    addLog(`Создана административная единица «${unit.name}».`);
    renderStrategyPanel();
  }

  function saveAdministrativeUnit() {
    const unit = strategyState.administrativeRegions.find((item) => item.id === strategyState.selectedAdministrativeUnitId);
    if (!unit) return;
    unit.name = document.getElementById("adminUnitName")?.value.trim() || unit.name;
    unit.level = document.getElementById("adminUnitLevel")?.value || unit.level;
    addLog(`Административная единица «${unit.name}» обновлена.`);
    renderStrategyPanel();
  }

  function addAdministrativeMember() {
    const unit = strategyState.administrativeRegions.find((item) => item.id === strategyState.selectedAdministrativeUnitId);
    const regionId = Number(document.getElementById("adminMemberPicker")?.value);
    if (!unit || !regionId || unit.regionIds.includes(regionId)) return;
    const previous = administrativeUnitForRegion(regionId);
    if (previous) previous.regionIds = previous.regionIds.filter((id) => Number(id) !== regionId);
    unit.regionIds.push(regionId);
    strategyState.administrativeRegions = strategyState.administrativeRegions.filter((item) => item.regionIds.length);
    renderStrategyPanel();
  }

  function removeAdministrativeMember(regionId) {
    const unit = strategyState.administrativeRegions.find((item) => item.id === strategyState.selectedAdministrativeUnitId);
    if (!unit || unit.regionIds.length < 2) return;
    unit.regionIds = unit.regionIds.filter((id) => Number(id) !== Number(regionId));
    const region = gameData.regionById.get(Number(regionId));
    strategyState.administrativeRegions.push({ id: `admin-${regionId}-${Date.now()}`, name: region?.name || `Регион ${regionId}`, level: "region", regionIds: [Number(regionId)], nextRequestAt: null });
    renderStrategyPanel();
  }

  function renderRegions() {
    const player = currentPlayerCountry();
    const { id, owner, profile } = selectedRegionProfile();
    const region = gameData.regionById.get(Number(id));
    const controller = controllerOfRegion(id);
    const occupiedByPlayer = (gameData.scenario.occupations || []).some((occupation) => Number(occupation.regionId) === Number(id) && Number(occupation.controllerCountryId) === Number(player.id));
    const occupationPolicyState = occupiedByPlayer ? occupationPolicy(id) : null;
    strategyContent.innerHTML = `
      <section class="tab-section">
        <h3>Регионы</h3>
        <article class="strategy-card accent-card">
          <header><strong>${region?.name || `Регион ${id}`}</strong><small>${owner?.name || "нет владельца"}${controller && owner && Number(controller.id) !== Number(owner.id) ? ` · оккупант: ${controller.name}` : ""}</small></header>
          ${profile ? `
            <p>Уровень: ${profile.administration?.level || "регион"} · Подчинение: ${profile.administration?.parent || "центральная администрация"}</p>
            <div class="resource-grid">
              <span class="resource-pill"><small>Население</small><strong>${Math.floor(profile.population).toLocaleString("ru-RU")}</strong></span>
              <span class="resource-pill"><small>Готовые солдаты</small><strong>${Math.floor(profile.readySoldiers).toLocaleString("ru-RU")}</strong></span>
              <span class="resource-pill"><small>ВВП региона</small><strong>${profile.gdp} млрд</strong></span>
              <span class="resource-pill"><small>Экономика</small><strong>${profile.economy}</strong></span>
              <span class="resource-pill"><small>Администрация</small><strong>${GOVERNOR_EDUCATIONS.find((item) => item.id === profile.governor?.education)?.name || "не назначена"}</strong></span>
              <span class="resource-pill"><small>Доверие</small><strong>${Math.round(profile.governor?.approval || 0)}%</strong></span>
              <span class="resource-pill"><small>Здания</small><strong>${profile.buildings.length}</strong></span>
              <span class="resource-pill"><small>Снабжение</small><strong>${profile.supplyCapacity || 0}</strong></span>
              <span class="resource-pill"><small>Порт</small><strong>${profile.navalAccess ? "есть" : "нет"}</strong></span>
              <span class="resource-pill"><small>Аэродром</small><strong>${profile.airCapacity || 0}</strong></span>
              <span class="resource-pill"><small>Верфь</small><strong>${profile.navalCapacity || 0}</strong></span>
              ${Object.keys(RESOURCE_LABELS).map((resource) => `<span class="resource-pill"><small>${RESOURCE_LABELS[resource]}</small><strong>${profile.resources[resource]}</strong></span>`).join("")}
            </div>
          ` : "<p>Нет данных региона.</p>"}
          <label class="settings-field"><span>Количество дивизий</span><input id="selectedRecruitCount" class="strategy-select" type="number" min="1" max="100" step="1" value="1"></label>
          <button class="mini-button" type="button" data-action="recruit-selected" ${owner?.id !== player.id || !profile ? "disabled" : ""}>Сформировать здесь</button>
          <small>Одна дивизия: 500 готовых солдат и 9 бюджета.</small>
          <button class="mini-button" type="button" data-action="integrate" data-id="${id}" ${occupiedByPlayer ? "" : "disabled"}>Интегрировать оккупацию</button>
          <button class="mini-button" type="button" data-action="release-occupation" data-id="${id}" ${occupiedByPlayer ? "" : "disabled"}>Деоккупировать</button>
          ${occupiedByPlayer ? renderOccupationProclamationChoices(id) : ""}
        </article>
        ${occupiedByPlayer ? `
          <article class="strategy-card accent-card">
            <header><strong>Оккупация и сопротивление</strong><small>${Math.round(occupationPolicyState.resistance || 0)}%</small></header>
            <div class="resource-grid">
              <span class="resource-pill"><small>Политика</small><strong>${occupationPolicyState.mode}</strong></span>
              <span class="resource-pill"><small>Гарнизон</small><strong>${occupationPolicyState.garrison}</strong></span>
              <span class="resource-pill"><small>Сопротивление</small><strong>${Math.round(occupationPolicyState.resistance || 0)}%</strong></span>
            </div>
            <select id="occupationPolicyMode" class="strategy-select">
              <option value="soft" ${occupationPolicyState.mode === "soft" ? "selected" : ""}>Мягкая администрация</option>
              <option value="balanced" ${occupationPolicyState.mode === "balanced" ? "selected" : ""}>Военная администрация</option>
              <option value="harsh" ${occupationPolicyState.mode === "harsh" ? "selected" : ""}>Жесткая эксплуатация</option>
            </select>
            <div class="inline-actions">
              <button class="mini-button" type="button" data-action="occupation-policy" data-id="${id}">Сменить политику</button>
              <button class="mini-button" type="button" data-action="occupation-garrison" data-id="${id}">Усилить гарнизон</button>
            </div>
            <small>Высокое сопротивление устраивает диверсии, снижает снабжение и может сорвать оккупацию.</small>
          </article>
        ` : ""}
        <article class="strategy-card accent-card">
          <header><strong>Администрация региона</strong><small>${profile?.governor?.source || "игровое назначение"}</small></header>
          <p>Выберите профиль образования администрации: он определяет эффект развития региона.</p>
          <select id="governorEducation" class="strategy-select" ${owner?.id !== player.id ? "disabled" : ""}>
            ${GOVERNOR_EDUCATIONS.map((education) => `<option value="${education.id}" ${profile?.governor?.education === education.id ? "selected" : ""}>${education.name}</option>`).join("")}
          </select>
          <select id="governorPolicy" class="strategy-select" ${owner?.id !== player.id ? "disabled" : ""}>
            ${REGION_MINISTERS.map((minister) => `<option value="${minister.id}" ${profile?.minister === minister.id ? "selected" : ""}>${minister.name}</option>`).join("")}
          </select>
          <button class="mini-button" type="button" data-action="appoint-governor" data-id="${id}" ${owner?.id !== player.id || !profile ? "disabled" : ""}>Назначить администрацию · 15 ПП</button>
          <small>Образование и курс администрации автоматически направляют часть государственного бюджета в регион.</small>
        </article>
        <article class="strategy-card">
          <strong>Строительство в регионе</strong>
          <select id="constructionProject" class="strategy-select">
            ${CONSTRUCTION_PROJECTS.map((project) => `<option value="${project.id}">${project.name} · ${project.days} дн.</option>`).join("")}
          </select>
          <button class="mini-button" type="button" data-action="construction" data-id="${id}" ${owner?.id !== player.id ? "disabled" : ""}>Строить</button>
          ${currentPlayerState().constructions.length ? currentPlayerState().constructions.map((project) => {
            const template = CONSTRUCTION_PROJECTS.find((item) => item.id === project.projectId);
            const place = gameData.regionById.get(Number(project.regionId));
            return `<small>${template?.name || "Проект"}: ${place?.name || project.regionId} · ${Math.round(project.progress)}/${project.days}</small>`;
          }).join("") : "<small>Очередь строительства пуста.</small>"}
        </article>
        <article class="strategy-card">
          <strong>Ваши регионы</strong>
          <select id="regionPicker" class="strategy-select">
            ${(player.regionIds || []).map((regionId) => `<option value="${regionId}" ${Number(regionId) === Number(id) ? "selected" : ""}>${gameData.regionById.get(Number(regionId))?.name || regionId}</option>`).join("")}
          </select>
          <button class="mini-button" type="button" data-action="select-region">Показать</button>
        </article>
      </section>
    `;
  }

  function renderOrganizations() {
    const playerId = Number(strategyState.playerCountryId);
    const treaties = activeInternationalTreaties();
    const nextAssembly = nextUNGeneralAssemblyDate(strategyState.date);
    const assembly = strategyState.lastUNGeneralAssembly;
    strategyContent.innerHTML = `
      <section class="tab-section">
        <h3>Организации</h3>
        <article class="strategy-card accent-card">
          <header><strong>Международные договоры</strong><small>${treaties.length}</small></header>
          <p>Договоры задают глобальные правила, которые действуют независимо от союзов и отношений.</p>
        </article>
        <article class="strategy-card accent-card">
          <header><strong>Генеральная Ассамблея ООН</strong><small>${nextAssembly ? gameDateLabel(nextAssembly, { short: true }) : "нет даты"}</small></header>
          <p>Ежегодная дипломатическая сессия проводится автоматически и формирует повестку, резолюции и мягкое давление на участников конфликтов.</p>
          ${assembly ? `
            <small>Последняя сессия: ${gameDateLabel(new Date(`${assembly.date}T00:00:00`), { short: true })}</small>
            <small>Повестка: ${assembly.agenda.join(" · ")}</small>
            <small>Резолюции: ${assembly.resolutions.join(" · ")}</small>
            <small>Кризисы: ${assembly.wars} войн, ${assembly.sanctions} санкционных пакетов, ${assembly.countries} затронутых стран.</small>
          ` : `<small>${strategyState.lastUNGeneralAssemblyAt ? `Последняя сессия: ${gameDateLabel(new Date(`${strategyState.lastUNGeneralAssemblyAt}T00:00:00`), { short: true })}` : "Сессий в этом сохранении ещё не было."}</small>`}
        </article>
        ${Number(gameData?.scenario?.year) >= 1945 && strategyState.recognition?.unMembers?.includes(playerId) ? `
          <article class="strategy-card">
            <header><strong>Резолюция Генассамблеи</strong><small>3 политической силы · одна в год</small></header>
            <p>Внесите рекомендательное решение по досье признания. Голоса моделируются по позициям стран; результат не меняет их признание автоматически.</p>
            <label class="peace-field"><span>Досье</span><select id="unResolutionEntity" class="strategy-select">${(strategyState.recognition.entities || []).map((entity) => `<option value="${entity.key}">${entity.name}</option>`).join("")}</select></label>
            <button class="mini-button" type="button" data-action="un-resolution" ${currentPlayerState().politicalPower < 3 ? "disabled" : ""}>Внести резолюцию за текущую позицию</button>
            ${(strategyState.unResolutionHistory || []).slice(-5).reverse().map((item) => `<small>${item.year} · ${item.entityName}: ${item.passed ? "принята" : "отклонена"} · за ${item.votes.yes.length}, против ${item.votes.no.length}, воздержались ${item.votes.abstain.length}</small>`).join("")}
          </article>` : ""}
        ${treaties.map((treaty) => `
          <article class="strategy-card done">
            <header class="organization-card-header">
              ${organizationEmblemMarkup(TREATY_FLAG_PATHS[treaty.id], treaty.name, treaty.id)}
              <strong>${treaty.name}</strong><small>${treaty.status}</small>
            </header>
            <p>${treaty.text}</p>
            ${(treaty.effects || []).map((effect) => `<small>${effect}</small>`).join("")}
            ${treaty.id === "antarctic" ? `<small>Нейтральных регионов: ${gameData?.antarcticRegionIds?.size || 0}</small>` : ""}
          </article>
        `).join("")}
        ${strategyState.organizations.map((org) => {
          const isMember = org.members.includes(playerId);
          const members = org.members.map((id) => countryById(id)?.name).filter(Boolean).slice(0, 12).join(", ");
          return `
            <article class="strategy-card ${isMember ? "done" : ""}">
              <header class="organization-card-header">
                ${organizationEmblemMarkup(ORGANIZATION_FLAG_PATHS[org.id], org.name, org.id)}
                <strong>${org.name}</strong><small>${org.global ? "мировая" : "союзная"} · влияние ${Math.round(organizationInfluence(org.id))}</small>
              </header>
              <p>${members}${org.members.length > 12 ? "..." : ""}</p>
              <small>${org.global ? "Мировые организации не задают союзные отношения." : "Членство задает положительные отношения и стартовые союзы."}</small>
              ${isMember || org.global ? `
                <div class="inline-actions">
                  ${ORGANIZATION_ACTIONS.map((action) => `<button class="mini-button" type="button" data-action="org-action" data-org="${org.id}" data-id="${action.id}" ${currentPlayerState().politicalPower < action.cost ? "disabled" : ""}>${action.name}</button>`).join("")}
                </div>
                ${ORGANIZATION_ACTIONS.map((action) => `<small>${action.name}: ${action.text} · ${action.cost} ПП</small>`).join("")}
              ` : ""}
            </article>
          `;
        }).join("")}
      </section>
    `;
  }

  function upcomingHistoricalEvents(limit = 12) {
    const today = strategyState?.date?.toISOString?.().slice(0, 10) || "";
    const completed = new Set((strategyState?.historicalEvents || []).map((event) => event.id));
    return historicalEventsForScenario()
      .filter((event) => event.date >= today && !completed.has(event.id))
      .slice()
      .sort((left, right) => left.date.localeCompare(right.date))
      .slice(0, limit);
  }

  function resolvedHistoricalEvents() {
    const resolved = new Map((strategyState?.historicalEvents || []).map((entry) => [entry.id, entry]));
    return historicalEventsForScenario()
      .filter((event) => resolved.has(event.id))
      .sort((left, right) => right.date.localeCompare(left.date))
      .map((event) => ({ event, result: resolved.get(event.id) }));
  }

  function renderEventLog() {
    const log = (strategyState.log || []).map((entry, index) => typeof entry === "string"
      ? { id: `legacy-${index}`, text: entry, detail: "", action: "", severity: "info" }
      : entry);
    const selectedEvent = log.find((entry) => entry.id === selectedEventId) || log[0] || null;
    const runtime = currentPlayerState();
    const upcoming = upcomingHistoricalEvents();
    const resolvedHistory = resolvedHistoricalEvents();
    const historicalPhase = historicalPhaseForScenario();
    const historicalPhaseActive = isHistoricalPhaseActive();
    return `
      <section class="tab-section">
        <h3>События</h3>
        ${selectedEvent ? `
          <article class="strategy-card accent-card event-detail ${selectedEvent.severity || "info"}">
            <header><strong>${selectedEvent.text}</strong><small>${selectedEvent.date || "событие"}</small></header>
            <p>${selectedEvent.detail || "Подробностей для этого события нет."}</p>
            ${selectedEvent.action === "fix-logistics" ? `
              <button class="mini-button" type="button" data-action="fix-logistics" ${canFixLogistics(runtime) ? "" : "disabled"}>Наладить снабжение</button>
              <small>Цена: ${logisticsFixCostText(runtime)}</small>
            ` : ""}
          </article>
        ` : ""}
        ${historicalPhase ? `
          <article class="strategy-card ${historicalPhaseActive ? "accent-card" : ""}">
            <header><strong>Историческая фаза</strong><small>${historicalPhaseActive ? "активна" : "завершена"}</small></header>
            <p>${historicalPhase.label}. ${historicalPhaseActive ? "ИИ не начинает и не продвигает национальные фокусы, пока не будет разрешено последнее событие этой фазы." : "Историческая хронология завершена — ИИ перешёл к национальным фокусам."}</p>
            <small>Плановая граница: ${gameDateLabel(new Date(`${historicalPhase.endsOn}T00:00:00`))}</small>
          </article>
        ` : ""}
        ${(strategyState.crises || []).length ? `
          <article class="strategy-card accent-card">
            <header><strong>Последние кризисы</strong><small>${strategyState.crises.length}</small></header>
            ${strategyState.crises.slice(0, 4).map((crisis) => {
              const country = countryById(crisis.countryId);
              return `<small>${crisis.date}: ${country?.name || crisis.countryId} · ${crisis.type}</small>`;
            }).join("")}
          </article>
        ` : ""}
        ${upcoming.length ? `
          <article class="strategy-card">
            <header><strong>Исторический календарь</strong><small>ближайшие ${upcoming.length}</small></header>
            <p>Событие сработает в указанную дату, только если его исторические условия не изменены игроком.</p>
            ${upcoming.map((event) => `<small><strong>${gameDateLabel(new Date(`${event.date}T00:00:00`))}</strong> · ${event.title}</small>`).join("")}
          </article>
        ` : ""}
        ${resolvedHistory.length ? `
          <details class="strategy-card historical-chronicle">
            <summary><strong>Летопись кампании</strong><small>${resolvedHistory.length} исторических событий</small></summary>
            <p>Полный список уже наступивших событий сохраняется отдельно от короткого журнала уведомлений.</p>
            <div class="historical-chronicle-list">
              ${resolvedHistory.map(({ event, result }) => `<small class="${result.status === "skipped" ? "warning-text" : ""}"><strong>${gameDateLabel(new Date(`${event.date}T00:00:00`))}</strong> · ${event.title}${result.status === "skipped" ? " · альтернативная развилка" : ""}</small>`).join("")}
            </div>
          </details>
        ` : ""}
        <div class="event-log">
          ${log.map((entry) => `<button class="event-log-item ${entry.id === selectedEvent?.id ? "active" : ""} ${entry.severity || "info"}" type="button" data-event-id="${entry.id}">${entry.text}</button>`).join("")}
        </div>
      </section>
    `;
  }

  function isStrategyControlFocused() {
    const element = document.activeElement;
    return Boolean(element && strategyContent.contains(element) && /^(SELECT|INPUT|BUTTON|TEXTAREA)$/.test(element.tagName));
  }

  function renderUnitedNationsPanel() {
    const year = Number(gameData?.scenario?.year) || 0;
    const data = strategyState.recognition;
    const entities = data.entities || [];
    if (!entities.some((entity) => entity.key === recognitionTargetKey)) recognitionTargetKey = entities[0]?.key || "";
    const selected = entities.find((entity) => entity.key === recognitionTargetKey) || entities[0];
    const playerId = Number(strategyState.playerCountryId);
    const playerRecognitionPressure = recognitionPressureForCountry(playerId);
    const playerPosition = selected?.kind === "government" ? selected.governmentBy?.[playerId] : selected?.kind === "territory" ? selected.territoryBy?.[playerId] : "";
    const playerRecognizes = selected?.kind === "state" && selected.recognizedBy?.includes(playerId);
    if (selected?.governments?.length && !selected.governments.includes(recognitionMapPosition)) recognitionMapPosition = selected.governments[0];
    const scenarioCountryCount = gameData.scenario.countries.length;
    const recognizedCountries = (ids) => ids.map(countryById).filter(Boolean).map((country) => country.name).join(", ") || "Пока никто из стран этого сценария";
    const positionsByCountry = selected?.kind === "government" ? selected.governmentBy : selected?.kind === "territory" ? selected.territoryBy : null;
    const positionDetails = positionsByCountry ? Object.entries(positionsByCountry).map(([id, position]) => `${countryById(id)?.name || id}: ${position}`).join(" · ") : "";
    const positionCounts = positionsByCountry ? Object.entries(positionsByCountry).reduce((counts, [, position]) => { counts[position] = (counts[position] || 0) + 1; return counts; }, {}) : {};
    const statusLabel = selected?.kind === "territory" ? (playerPosition ? `позиция: ${playerPosition}` : "позиция не задана") : selected?.kind === "government" ? (playerPosition ? `признаёт: ${playerPosition}` : "не признаёт правительство") : (playerRecognizes ? "признаёт" : "не признаёт");
    strategyContent.innerHTML = `
      <section class="tab-section recognition-panel">
        <h3>ООН и дипломатическое признание</h3>
        ${selected?.key === "transnistria-status" ? `<article class="strategy-card"><header><strong>Принять ПМР под вассалитет</strong><small>10 политической силы</small></header><p>Доступно за Россию после фиксации позиции «Часть России». ПМР станет отдельной зависимой страной на карте.</p><button class="mini-button" type="button" data-action="accept-pmr-vassal" ${canAcceptTransnistriaVassalage() ? "" : "disabled"}>Предложить вассалитет ПМР</button></article>` : ""}
        <article class="strategy-card accent-card">
          <header><strong>Статус международных отношений</strong><small>сценарий ${year} · состояние сохраняется в партии</small></header>
          <p>Членство в ООН, признание государства, признание конкретного правительства и позиция по спорной территории учитываются раздельно. Изменение позиции вашей страны влияет на отношения и отображается на карте.</p>
          <div class="resource-grid">
            <span class="resource-pill"><small>Члены ООН в сценарии</small><strong>${data.unMembers.length}</strong></span>
            <span class="resource-pill"><small>Отдельные досье</small><strong>${entities.length}</strong></span>
            <span class="resource-pill"><small>Ваша позиция</small><strong>${statusLabel}</strong></span>
          </div>
          ${playerRecognitionPressure ? `<small class="status-bad">Месячный дебаф за непризнание: −${Math.min(3, playerRecognitionPressure)} к политической силе и −${(0.25 * Math.min(3, playerRecognitionPressure)).toFixed(2)} стабильности. Давление возникает по государствам, признанным не менее чем 65% членов ООН.</small>` : ""}
          <label class="peace-field"><span>Объект признания</span><select id="recognitionEntity" class="strategy-select">${entities.map((entity) => `<option value="${entity.key}" ${entity.key === selected?.key ? "selected" : ""}>${entity.name}${entity.nonMember ? " · вне ООН" : ""}${entity.historicalOnly ? " · историческое образование" : ""}</option>`).join("")}</select></label>
          ${selected ? `<div class="recognition-dossier"><header><strong>${selected.name}</strong><small>${selected.kind === "government" ? "признание правительства" : selected.kind === "territory" ? "статус территории" : selected.nonMember ? "государство вне ООН" : "международный статус"}</small></header>${selected.statusText ? `<small>${selected.statusText}</small>` : ""}
            ${selected.kind === "government" || selected.kind === "territory" ? `<label class="peace-field"><span>${selected.kind === "government" ? "Какую власть признаёт ваша страна" : "Как ваша страна считает территорию устроенной"}</span><select id="recognitionPosition" class="strategy-select"><option value="">Не признавать ни один вариант</option>${selected.governments.map((government) => `<option value="${government}" ${(selected.governmentBy?.[playerId] || selected.territoryBy?.[playerId]) === government ? "selected" : ""}>${government}</option>`).join("")}</select></label><button class="mini-button" type="button" data-action="recognition-position">Зафиксировать позицию</button>` : `<button class="${playerRecognizes ? "mini-button" : "primary-button"}" type="button" data-action="recognition-toggle" data-id="${selected.key}">${playerRecognizes ? "Отозвать признание" : "Признать государство"}</button>`}
            <button class="mini-button" type="button" data-action="recognition-map">Показать карту признания</button>
            <small>${selected.kind === "territory" || selected.kind === "government" ? "Зелёный цвет — выбрана эта позиция; красный — другая позиция; серый — позиция не задана." : "Зелёный цвет — признаёт государство; красный — не признаёт."}</small>
            <div class="resource-grid"><span class="resource-pill"><small>${selected.kind === "territory" ? "Распределение позиций" : selected.kind === "government" ? "Страны с позицией по власти" : "Признают государство"}</small><strong>${selected.kind === "territory" ? `${Object.keys(selected.territoryBy || {}).length}/${scenarioCountryCount} позиций` : selected.kind === "government" ? `${Object.keys(selected.governmentBy || {}).length}/${scenarioCountryCount}` : `${selected.recognizedBy.length}${selected.referenceRecognizedCount ? ` · ${selected.referenceRecognizedCount}/193 в мире, ${selected.referenceDate}` : ""}`}</strong></span><span class="resource-pill"><small>Членство в ООН</small><strong>${selected.nonMember ? "не является членом" : "отдельное досье"}</strong></span></div>
            ${selected.kind === "territory" || selected.kind === "government" ? `<small>Позиции: ${Object.entries(positionCounts).map(([position, count]) => `${position} — ${count}`).join("; ") || "не заданы"}.</small>` : `<small>Кто признаёт: ${recognizedCountries(selected.recognizedBy)}.</small>`}
            ${positionDetails ? `<small>Конкретная позиция стран: ${positionDetails}.</small>` : ""}
            ${selected.kind === "territory" || selected.kind === "government" ? `<label class="peace-field"><span>Цветом выделить на карте</span><select id="recognitionMapPosition" class="strategy-select">${selected.governments.map((position) => `<option value="${position}" ${position === recognitionMapPosition ? "selected" : ""}>${position}</option>`).join("")}</select></label>` : ""}
          </div>` : ""}
        </article>
        <article class="strategy-card"><header><strong>Досье и позиции</strong><small>${entities.length}</small></header>${entities.map((entity) => `<button class="geo-feature-row ${entity.key === selected?.key ? "active" : ""}" type="button" data-action="recognition-select" data-id="${entity.key}"><span><strong>${entity.name}</strong><small>${entity.historicalOnly ? "историческое образование · альтернативное признание" : entity.kind === "government" ? "выбор власти" : entity.kind === "territory" ? "территориальный статус" : entity.nonMember ? "не член ООН" : "международный статус"}</small></span><small>${entity.kind === "government" ? Object.keys(entity.governmentBy || {}).length : entity.kind === "territory" ? Object.keys(entity.territoryBy || {}).length + " позиций" : entity.recognizedBy.length + " признаний"}</small></button>`).join("")}</article>
        <article class="strategy-card"><header><strong>Решения Генеральной Ассамблеи</strong><small>модель кампании</small></header><p>Сценарная статистика задаёт стартовые позиции, а не обязательный исход дипломатии. Признание Палестины, например, уже заполнено для стран сценария; ходы игрока сохраняются отдельно в истории.</p>${data.history.slice(-8).reverse().map((entry) => `<small>${entry.date}: ${entry.countryName} ${entry.action} — ${entry.entityName}${entry.position ? ` (${entry.position})` : ""}</small>`).join("") || "<small>Изменений позиции в этой партии ещё не было.</small>"}</article>
      </section>`;
    const selector = document.getElementById("recognitionEntity");
    selector?.addEventListener("change", () => { recognitionTargetKey = selector.value; renderStrategyPanel(); });
    document.getElementById("recognitionMapPosition")?.addEventListener("change", (event) => { recognitionMapPosition = event.target.value; renderGameMap(); });
  }

  function updateStrategyFullscreenButton() {
    strategyFullscreenButton.hidden = !activeTab;
    strategyFullscreenButton.classList.toggle("active", strategyPanelFullscreen);
    strategyFullscreenButton.title = strategyPanelFullscreen ? "Вернуть панель" : "Развернуть панель";
    strategyFullscreenButton.setAttribute("aria-label", strategyFullscreenButton.title);
    strategyFullscreenButton.textContent = strategyPanelFullscreen ? "×" : "⛶";
  }

  function setStrategyPanelFullscreen(enabled) {
    strategyPanelFullscreen = Boolean(enabled && activeTab);
    gameScreen.classList.toggle("strategy-panel-fullscreen", strategyPanelFullscreen);
    updateStrategyFullscreenButton();
  }

  function renderStrategyPanel(options = {}) {
    const refreshContent = options.refreshContent !== false;
    if (!gameData || !strategyState) return;
    updateNextTurnControl();
    const player = currentPlayerCountry();
    const runtime = currentPlayerState();
    strategyTabs.querySelectorAll('[data-era-from]').forEach((button) => {
      button.hidden = Number(gameData.scenario.year) < Number(button.dataset.eraFrom);
      if (button.hidden && activeTab === button.dataset.tab) activeTab = null;
    });
    renderStateSummary(player, runtime);
    renderSelectedRegionSummary();
    strategyTabs.querySelectorAll("button").forEach((button) => {
      button.classList.toggle("active", button.dataset.tab === activeTab);
    });
    strategyContent.classList.toggle("hidden", !activeTab);
    gameScreen.classList.toggle("mobile-sheet-open", Boolean(activeTab) && !relationMapMode);
    if (!activeTab && strategyPanelFullscreen) setStrategyPanelFullscreen(false);
    updateStrategyFullscreenButton();
    if (!activeTab) {
      strategyContent.innerHTML = "";
      turnStatus.textContent = `${gameDateLabel(strategyState.date, { short: true })} · пошаговый режим · панель скрыта`;
      return;
    }
    const activeFocusCount = getActiveFocuses(runtime).length;
    turnStatus.textContent = `${gameDateLabel(strategyState.date, { short: true })} · пошаговый режим · ${activeFocusCount ? `фокусы: ${activeFocusCount}/${maxActiveFocuses(runtime)}` : "фокус не выбран"}`;
    if (!refreshContent) return;
    if (activeTab === "focuses") renderFocuses(player, runtime);
    if (activeTab === "internal") renderInternal(runtime);
    if (activeTab === "production") renderProduction(runtime);
    if (activeTab === "research") renderResearch(runtime);
    if (activeTab === "foreign") renderForeign();
    if (activeTab === "maps") renderMapsPanel();
    if (activeTab === "trade") renderTrade();
    if (activeTab === "wars") renderWars();
    if (activeTab === "army") renderArmy(runtime);
    if (activeTab === "regions") renderRegions();
    if (activeTab === "administration") renderAdministrationEditor();
    if (activeTab === "orgs") renderOrganizations();
    if (activeTab === "un" && Number(gameData.scenario.year) >= 1945) renderUnitedNationsPanel();
    strategyContent.insertAdjacentHTML("beforeend", renderEventLog());
  }

  function compatibleScenarios() {
    if (!selectedMap) return [];
    return scenarios.filter((scenario) =>
      Number(scenario.year) >= MIN_SCENARIO_YEAR &&
      (!scenario.mapFile ||
      scenario.mapFile === selectedMap.file ||
      scenario.mapName === selectedMap.name)
    );
  }

  function updateSelection() {
    mapStatus.textContent = selectedMap ? `Выбрано: ${selectedMap.name}` : "Карта не выбрана";
    if (selectedMap && selectedScenario && selectedCountry) {
      setupStatus.textContent = `Выбрана страна: ${selectedCountry.name}`;
      startGameButton.disabled = false;
    } else if (selectedMap && selectedScenario) {
      setupStatus.textContent = "Выберите страну";
      startGameButton.disabled = true;
    } else if (selectedMap) {
      setupStatus.textContent = "Выберите совместимый сценарий";
      startGameButton.disabled = true;
    } else {
      setupStatus.textContent = "Выберите карту, сценарий и страну";
      startGameButton.disabled = true;
    }
  }

  const scenarioCountryNamesCache = new Map();

  async function loadScenarioCountryNames(scenario) {
    if (!scenarioCountryNamesCache.has(scenario.path)) {
      const load = fetch(`${scenario.path}?v=${CACHE_VERSION}`, { cache: "force-cache" })
        .then(async (response) => {
          if (!response.ok) throw new Error(`Не удалось загрузить ${scenario.path}`);
          const data = await response.json();
          return Array.isArray(data.countries)
            ? data.countries.map((country) => ({ name: country?.name, focusCountryName: country?.focusCountryName }))
            : [];
        })
        .catch((error) => {
          scenarioCountryNamesCache.delete(scenario.path);
          throw error;
        });
      scenarioCountryNamesCache.set(scenario.path, load);
    }
    return scenarioCountryNamesCache.get(scenario.path);
  }

  async function loadCatalogs() {
    if (gameScreen.classList.contains("active")) return;
    try {
      const stamp = CACHE_VERSION;
      const [mapsResponse, scenariosResponse, focusesResponse] = await Promise.all([
        fetch(`maps/manifest.json?v=${stamp}`, { cache: "force-cache" }),
        fetch(`scenarios/manifest.json?v=${stamp}`, { cache: "force-cache" }),
        fetch(`focuses/manifest.json?v=${stamp}`, { cache: "force-cache" }),
      ]);
      if (!mapsResponse.ok || !scenariosResponse.ok || !focusesResponse.ok) return;

      const mapsManifest = await mapsResponse.json();
      const scenariosManifest = await scenariosResponse.json();
      const focusesManifest = await focusesResponse.json();
      const focusFiles = Array.isArray(focusesManifest.files) ? focusesManifest.files : [];
      const focusKeys = new Set(focusFiles.map((file) => String(file).replace(/\.csv$/i, "").toLocaleLowerCase("ru-RU")));
      const focusYears = new Set(focusFiles
        .map((file) => String(file).match(/\[(\d{4})\]\.csv$/i))
        .filter(Boolean)
        .map((match) => Number(match[1])));
      if (Object.keys(MAJOR_FOCUS_TREES).length > 0) focusYears.add(PLAYABLE_SCENARIO_YEAR);
      const rawScenarios = Array.isArray(scenariosManifest.scenarios) ? scenariosManifest.scenarios : [];
      const hiddenScenarioFiles = new Set(["Евразия 1960.json", "Евразия 1914.json", "Европа 2007.json"]);
      const focusYearScenarios = rawScenarios.filter((scenario) =>
        Number(scenario.year) >= MIN_SCENARIO_YEAR &&
        focusYears.has(Number(scenario.year)) &&
        !hiddenScenarioFiles.has(scenario.file) &&
        (scenario.mapFile !== "мир.json" || Number(scenario.year) === PLAYABLE_SCENARIO_YEAR));
      const nextScenarios = (await Promise.all(focusYearScenarios.map(async (scenario) => {
        const countries = await loadScenarioCountryNames(scenario);
        const year = Number(scenario.year);
        return countries.some((country) => {
          const focusName = country?.focusCountryName || country?.name;
          return focusKeys.has(focusCsvKey(focusName, year)) ||
            (year === PLAYABLE_SCENARIO_YEAR && Boolean(MAJOR_FOCUS_TREES[focusName] ||
              (isRussiaCountry(country) && MAJOR_FOCUS_TREES["Россия"])));
        }) ? scenario : null;
      }))).filter(Boolean);
      const playableMapFiles = new Set(nextScenarios.map((scenario) => scenario.mapFile).filter(Boolean));
      const nextMaps = (Array.isArray(mapsManifest.maps) ? mapsManifest.maps : [])
        .filter((map) => playableMapFiles.size === 0 || playableMapFiles.has(map.file));
      const nextSignature = JSON.stringify([nextMaps, nextScenarios]);
      if (nextSignature === catalogSignature) return;

      catalogSignature = nextSignature;
      const selectedMapFile = selectedMap?.file;
      const selectedScenarioFile = selectedScenario?.file;
      maps = nextMaps;
      scenarios = nextScenarios;
      selectedMap = maps.find((map) => map.file === selectedMapFile) || maps[0] || null;
      selectedScenario = scenarios.find((scenario) => scenario.file === selectedScenarioFile) || null;
      if (!selectedScenario) {
        clearCountries();
      }
      renderMaps();
      renderScenarios();
      updateSelection();
    } catch (error) {
      console.warn("Не удалось обновить каталоги контента.", error);
    }
  }

  function renderMaps() {
    mapsList.innerHTML = "";
    if (maps.length === 0) {
      mapsList.innerHTML = '<div class="empty-state"><strong>Карты не найдены</strong><p>Положите JSON-карту в папку maps и запустите игру через «Запустить игру.bat».</p></div>';
      return;
    }
    maps.forEach((map) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `map-card${selectedMap?.file === map.file ? " selected" : ""}`;
      button.dataset.file = map.file;
      button.innerHTML = `
        <div class="map-preview"><span>MAP</span></div>
        <span class="card-copy">
          <strong></strong>
          <small>${map.width} × ${map.height} · ${map.regions} регионов</small>
        </span>
        <span class="check">✓</span>
      `;
      button.querySelector("strong").textContent = map.name;
      mapsList.append(button);
    });
  }

  function renderScenarios() {
    scenariosList.innerHTML = "";
    const compatible = compatibleScenarios();
    if (!selectedMap) {
      scenariosList.innerHTML = '<div class="empty-state"><strong>Сначала выберите карту</strong></div>';
      return;
    }
    if (compatible.length === 0) {
      selectedScenario = null;
      clearCountries();
      scenariosList.innerHTML = '<div class="empty-state"><strong>Совместимых сценариев нет</strong><p>Положите JSON-сценарий в папку scenarios и снова запустите игру.</p></div>';
      return;
    }
    if (!compatible.some((scenario) => scenario.file === selectedScenario?.file)) {
      selectedScenario = compatible[0];
      clearCountries();
    }
    compatible.forEach((scenario) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `scenario-card${selectedScenario?.file === scenario.file ? " selected" : ""}`;
      button.dataset.file = scenario.file;
      button.innerHTML = `
        <span class="scenario-year">${scenario.year || "—"}</span>
        <span class="card-copy">
          <strong></strong>
          <small>${scenario.mapName || selectedMap.name} · ${scenario.countries} стран</small>
        </span>
        <span class="check">✓</span>
      `;
      button.querySelector("strong").textContent = scenario.name;
      scenariosList.append(button);
    });
    loadSelectedScenarioCountries();
  }

  function clearCountries() {
    scenarioLoadId += 1;
    loadedScenarioFile = null;
    scenarioCountries = [];
    selectedCountry = null;
    renderCountries();
  }

  const FRENCH_FLAG_PATHS = Object.freeze({
    "Франция": "flags/01-современные-страны/Франция современная.png",
    "Вторая Французская империя": "flags/01-современные-страны/Франция современная.png",
    "Французская Гвиана": "flags/01-современные-страны/Французская Гвиана.png",
    "Реюньон": "flags/01-современные-страны/Реюньон.png",
    "Сен-Бартелеми": "flags/01-современные-страны/Сен-Бартелеми.png",
  });

  const TREATY_FLAG_PATHS = Object.freeze({
    antarctic: "flags/01-современные-страны/Антарктида.png",
    un_charter: "flags/05-организации-и-соглашения/Устав ООН.png",
    geneva: "flags/05-организации-и-соглашения/Женевские конвенции.png",
    npt: "flags/05-организации-и-соглашения/Договор о нераспространении ядерного оружия.png",
    paris_climate: "flags/05-организации-и-соглашения/Парижское соглашение.png",
  });

  const ORGANIZATION_FLAG_PATHS = Object.freeze({
    un: "flags/05-организации-и-соглашения/ООН.png",
    nato: "flags/05-организации-и-соглашения/НАТО.png",
    csto: "flags/05-организации-и-соглашения/ОДКБ.png",
    eu: "flags/05-организации-и-соглашения/Европейский союз.png",
    brics: "flags/05-организации-и-соглашения/БРИКС.png",
    au: "flags/05-организации-и-соглашения/Африканский союз.png",
    sco: "flags/05-организации-и-соглашения/ШОС.png",
    eaeu: "flags/05-организации-и-соглашения/ЕАЭС.png",
    cis: "flags/05-организации-и-соглашения/СНГ.png",
    asean: "flags/05-организации-и-соглашения/АСЕАН.png",
    arab_league: "flags/05-организации-и-соглашения/Лига арабских государств.png",
    gcc: "flags/05-организации-и-соглашения/Совет сотрудничества арабских государств Залива.png",
    opec: "flags/05-организации-и-соглашения/ОПЕК.png",
    oecd: "flags/05-организации-и-соглашения/ОЭСР.png",
    g7: "flags/05-организации-и-соглашения/G7.png",
    g20: "flags/05-организации-и-соглашения/G20.png",
    mercosur: "flags/05-организации-и-соглашения/МЕРКОСУР.png",
    oas: "flags/05-организации-и-соглашения/ОАГ.png",
    league_of_nations: "flags/05-организации-и-соглашения/Лига Наций.png",
    warsaw_pact: "flags/05-организации-и-соглашения/Организация Варшавского договора.png",
    non_aligned: "flags/05-организации-и-соглашения/Движение неприсоединения.png",
  });

  function organizationEmblemMarkup(path, name, id) {
    const initials = String(name || id || "?")
      .split(/[\s—–-]+/)
      .filter(Boolean)
      .slice(0, 3)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
    return path
      ? `<span class="organization-emblem"><img src="${resolveFlagUrl(path)}" alt=""></span>`
      : `<span class="organization-emblem organization-emblem-placeholder" aria-label="${name}">${initials}</span>`;
  }

  function applyFrenchFlagOverrides(scenario) {
    if (!Array.isArray(scenario?.countries)) return;
    scenario.countries.forEach((country) => {
      if (country.name === "Французская колониальная империя") {
        country.flag = Number(scenario.year) === 1941
          ? "flags/02-исторические-государства/Свободная Франция.png"
          : "flags/01-современные-страны/Франция современная.png";
        return;
      }
      const flag = FRENCH_FLAG_PATHS[country.name];
      if (flag) country.flag = flag;
    });
  }

  function renderCountries() {
    countriesList.innerHTML = "";
    if (!selectedScenario) {
      countriesList.innerHTML = '<div class="empty-state"><strong>Сначала выберите сценарий</strong></div>';
      return;
    }
    if (loadedScenarioFile !== selectedScenario.file) {
      countriesList.innerHTML = '<div class="empty-state"><strong>Загрузка стран…</strong></div>';
      return;
    }
    if (scenarioCountries.length === 0) {
      countriesList.innerHTML = '<div class="empty-state"><strong>Нет стран с уникальными фокусами</strong><p>Для игры доступны только страны с полноценным деревом фокусов.</p></div>';
      return;
    }

    scenarioCountries.forEach((country) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `country-card${selectedCountry?.id === country.id ? " selected" : ""}`;
      button.dataset.id = String(country.id);

      const flag = document.createElement("span");
      flag.className = "country-flag";
      if (country.flag) {
        const image = document.createElement("img");
        image.src = resolveFlagUrl(country.flag);
        image.alt = "";
        image.addEventListener("error", () => {
          image.remove();
          flag.textContent = country.name.slice(0, 2).toUpperCase();
        }, { once: true });
        flag.append(image);
      } else {
        flag.textContent = country.name.slice(0, 2).toUpperCase();
      }

      const copy = document.createElement("span");
      copy.className = "card-copy";
      const name = document.createElement("strong");
      name.textContent = country.name;
      const details = document.createElement("small");
      details.textContent = `${country.regionIds?.length || 0} регионов`;
      copy.append(name, details);

      const check = document.createElement("span");
      check.className = "check";
      check.textContent = "✓";
      button.append(flag, copy, check);
      countriesList.append(button);
    });
  }

  async function loadSelectedScenarioCountries() {
    if (!selectedScenario || loadedScenarioFile === selectedScenario.file) return;
    const scenario = selectedScenario;
    const loadId = ++scenarioLoadId;
    scenarioCountries = [];
    selectedCountry = null;
    renderCountries();
    try {
      const response = await fetch(`${scenario.path}?v=${CACHE_VERSION}`, { cache: "force-cache" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      applyFrenchFlagOverrides(data);
      if (loadId !== scenarioLoadId || selectedScenario?.file !== scenario.file) return;
      loadedScenarioFile = scenario.file;
      await loadFocusManifest();
      if (loadId !== scenarioLoadId || selectedScenario?.file !== scenario.file) return;
      const scenarioYear = data.year || scenario.year || PLAYABLE_SCENARIO_YEAR;
      scenarioCountries = (Array.isArray(data.countries) ? data.countries : [])
        .filter((country) => hasUniqueFocusTree(country, scenarioYear));
      selectedCountry = scenarioCountries[0] || null;
      renderCountries();
      updateSelection();
    } catch (error) {
      if (loadId !== scenarioLoadId) return;
      loadedScenarioFile = scenario.file;
      scenarioCountries = [];
      countriesList.innerHTML = '<div class="empty-state"><strong>Не удалось загрузить страны сценария</strong></div>';
      console.warn("Не удалось загрузить сценарий.", error);
      updateSelection();
    }
  }

  function gameHexToRgb(hex) {
    const value = /^#[0-9a-f]{6}$/i.test(hex) ? hex.slice(1) : "777777";
    return [
      parseInt(value.slice(0, 2), 16),
      parseInt(value.slice(2, 4), 16),
      parseInt(value.slice(4, 6), 16),
    ];
  }

  function isCyclicMap(map) {
    if (!map) return false;
    if (map.cyclic === true) return true;
    if (map.cyclic === false) return false;
    if (selectedMap?.cyclic === true) return true;
    if (selectedMap?.cyclic === false) return false;
    const name = String(map.name || "").trim().toLowerCase();
    const file = String(map.file || selectedMap?.file || "").trim().toLowerCase();
    return name === "мир" || name === "world" || file === "мир.json" || file === "world.json";
  }

  function resolveFlagUrl(value) {
    const source = String(value || "");
    if (source.startsWith("data:")) return source;
    const normalized = source
      .replace(/^\.\.\//, "")
      .replace(/^flags\/pixel\//, "flags/");
    return normalized ? `${normalized}${normalized.includes("?") ? "&" : "?"}v=${CACHE_VERSION}` : normalized;
  }

  function gameWaterRgb(x, y, width, height, cyclic = false) {
    const yDepth = y / Math.max(1, height - 1);
    const edgeFade = cyclic
      ? 1
      : Math.min(1, Math.min(x, width - 1 - x) / Math.max(1, width * 0.08));
    const depth = 0.55 + 0.45 * yDepth;
    const wave = Math.sin(x * 0.018 + y * 0.011) * 5 + Math.sin(x * 0.006 - y * 0.02) * 3;
    const shade = 0.82 + edgeFade * 0.18;
    return [
      Math.round((18 + wave * 0.25) * shade),
      Math.round((55 + depth * 32 + wave * 0.45) * shade),
      Math.round((95 + depth * 58 + wave * 0.65) * shade),
    ];
  }

  function blendRgb(left, right, amount = 0.5) {
    return [
      Math.round(left[0] * (1 - amount) + right[0] * amount),
      Math.round(left[1] * (1 - amount) + right[1] * amount),
      Math.round(left[2] * (1 - amount) + right[2] * amount),
    ];
  }

  function packRgba(red, green, blue, alpha = 255) {
    return ((alpha << 24) | (blue << 16) | (green << 8) | red) >>> 0;
  }

  function relationMapColor(countryId, baseColor) {
    if ((!relationMapMode && mapMode !== "relations") || !strategyState) return baseColor;
    const sourceId = Number(relationMapCountryId || strategyState.playerCountryId);
    const targetId = Number(countryId);
    if (sourceId === targetId) return blendRgb(baseColor, [245, 220, 92], 0.5);
    const relation = getRelation(sourceId, targetId);
    const strength = Math.min(1, Math.abs(relation) / 100);
    const neutral = [118, 118, 118];
    const target = relation < 0 ? [255, 0, 0] : relation > 0 ? [0, 255, 0] : neutral;
    return blendRgb(neutral, target, strength);
  }

  function heatColor(value, low, mid, high) {
    const amount = clamp(Number(value || 0), 0, 100) / 100;
    return amount < 0.5
      ? blendRgb(low, mid, amount * 2)
      : blendRgb(mid, high, (amount - 0.5) * 2);
  }

  function regionName(regionId) {
    return String(gameData?.regionById?.get(Number(regionId))?.name || "");
  }

  function geoProfile(regionId) {
    return gameData?.regionGeoProfiles?.get(Number(regionId)) || null;
  }

  function terrainRgb(profile, baseColor) {
    if (!profile) return baseColor;
    if (profile.type === "sea") return [28, 89, 132];
    if (profile.tags.includes("mountain")) return [112, 103, 90];
    if (profile.tags.includes("island")) return [82, 126, 89];
    if (profile.tags.includes("peninsula")) return [122, 139, 93];
    if (profile.tags.includes("coast")) return [150, 142, 96];
    if (profile.roughness >= 65) return [126, 118, 84];
    return [72, 112, 74];
  }

  function waterRgbForMode(profile, baseColor) {
    if (!profile) return baseColor;
    if (profile.type === "sea") {
      if (profile.tags.includes("strait")) return [42, 135, 169];
      if (profile.tags.includes("naval_chokepoint")) return [31, 111, 153];
      return [20, 72, 116];
    }
    if (profile.tags.includes("archipelago")) return [77, 147, 132];
    if (profile.tags.includes("island")) return [87, 161, 113];
    if (profile.tags.includes("peninsula")) return [144, 152, 94];
    if (profile.tags.includes("coast")) return [160, 149, 91];
    return blendRgb(baseColor, [55, 76, 80], 0.5);
  }

  function strategicGeoRgb(profile, country, baseColor) {
    if (!profile) return baseColor;
    if (profile.type === "sea") {
      if (profile.tags.includes("strait") || profile.tags.includes("naval_chokepoint")) return [45, 142, 182];
      return [24, 74, 116];
    }
    if (profile.tags.includes("mountain")) return [138, 86, 74];
    if (profile.tags.includes("island") || profile.tags.includes("archipelago")) return [83, 157, 118];
    if (profile.tags.includes("peninsula")) return [162, 142, 76];
    if (profile.tags.includes("coast")) return [116, 137, 100];
    if (country && Number(country.capitalRegionId) === Number(profile.regionId)) return [207, 183, 90];
    return blendRgb(baseColor, [70, 80, 74], 0.55);
  }

  function logisticsGeoRgb(profile, country, baseColor) {
    if (!profile) return baseColor;
    if (profile.type === "sea") return profile.tags.includes("naval_chokepoint") ? [38, 121, 156] : [19, 65, 104];
    const runtime = country ? strategyState?.countryStates?.[String(country.id)] : null;
    const regionProfile = runtime?.regionProfiles?.[String(profile.regionId)];
    const hasBase = runtime?.bases?.some((base) => Number(base.regionId) === Number(profile.regionId));
    if (hasBase) return [204, 185, 95];
    if (regionProfile?.navalAccess) return [68, 144, 170];
    if (regionProfile?.airCapacity) return [115, 145, 196];
    if (regionProfile?.supplyCapacity) return [103, 164, 95];
    if (country && Number(country.capitalRegionId) === Number(profile.regionId)) return [214, 160, 74];
    if (profile.tags.includes("mountain")) return [124, 79, 71];
    if (profile.tags.includes("coast")) return [91, 137, 112];
    return blendRgb(baseColor, [72, 91, 73], 0.62);
  }

  function strategicMapColor(country, regionId, baseColor) {
    const profile = geoProfile(regionId);
    if (mapMode === "recognition") {
      const entry = strategyState?.recognition?.entities?.find((item) => item.key === recognitionTargetKey);
      if (!entry || profile?.type === "sea") return baseColor;
      const countryId = Number(country?.id);
      if (entry.projectAreas) return entry.mapRegionIds?.includes(Number(regionId)) ? [214, 160, 74] : [78, 87, 94];
      if (entry.kind === "state") return entry.recognizedBy?.includes(countryId) ? [55, 177, 111] : [207, 70, 61];
      const position = entry.kind === "government" ? entry.governmentBy?.[countryId] : entry.territoryBy?.[countryId];
      if (!position) return [103, 111, 120];
      return position === recognitionMapPosition ? [55, 177, 111] : [207, 70, 61];
    }
    if (mapMode === "terrain") return terrainRgb(profile, baseColor);
    if (mapMode === "water") return waterRgbForMode(profile, baseColor);
    if (mapMode === "strategic") return strategicGeoRgb(profile, country, baseColor);
    if (mapMode === "logistics") return logisticsGeoRgb(profile, country, baseColor);
    if (!country || mapMode === "political" || relationMapMode) return baseColor;
    const runtime = strategyState?.countryStates?.[String(country.id)];
    if (!runtime) return baseColor;
    if (mapMode === "stability") return heatColor(runtime.stability, [116, 38, 36], [179, 148, 65], [75, 143, 92]);
    if (mapMode === "economy") {
      const maxGdp = gameData?.maxRuntimeGdp || Math.max(runtime.gdp || 1, 1);
      return heatColor(Math.sqrt((runtime.gdp || 1) / maxGdp) * 100, [45, 60, 74], [126, 126, 76], [205, 184, 104]);
    }
    if (mapMode === "supply") return heatColor(runtime.supply?.level || 100, [124, 45, 42], [188, 143, 64], [80, 151, 102]);
    if (mapMode === "war") {
      const playerId = Number(strategyState.playerCountryId);
      if (Number(country.id) === playerId) return blendRgb(baseColor, [245, 221, 111], 0.45);
      if (isAtWar(playerId, country.id)) return blendRgb(baseColor, [226, 52, 43], 0.62);
      if (hasMilitaryAccess(playerId, country.id)) return blendRgb(baseColor, [91, 166, 105], 0.42);
      return blendRgb(baseColor, [55, 61, 66], 0.45);
    }
    return baseColor;
  }

  function gameRegionCenters(regionAtPixel, width, height, regionIds) {
    const centers = new Map([...regionIds].map((id) => [id, { x: 0, y: 0, count: 0 }]));
    for (let index = 0; index < regionAtPixel.length; index += 1) {
      const center = centers.get(regionAtPixel[index]);
      if (!center) continue;
      center.x += index % width + 0.5;
      center.y += Math.floor(index / width) + 0.5;
      center.count += 1;
    }
    centers.forEach((center, id) => {
      if (!center.count) centers.delete(id);
      else {
        center.x /= center.count;
        center.y /= center.count;
        center.targetX = center.x;
        center.targetY = center.y;
        center.distance = Infinity;
      }
    });
    for (let index = 0; index < regionAtPixel.length; index += 1) {
      const center = centers.get(regionAtPixel[index]);
      if (!center) continue;
      const x = index % width + 0.5;
      const y = Math.floor(index / width) + 0.5;
      const distance = (x - center.targetX) ** 2 + (y - center.targetY) ** 2;
      if (distance < center.distance) {
        center.distance = distance;
        center.x = x;
        center.y = y;
      }
    }
    return centers;
  }

  function buildRegionGeoProfiles(map, regionAtPixel, regionAdjacency, regionById, regionTypeById, centers) {
    const pixelCounts = new Map();
    for (let index = 0; index < regionAtPixel.length; index += 1) {
      const regionId = regionAtPixel[index];
      if (!regionId) continue;
      pixelCounts.set(regionId, (pixelCounts.get(regionId) || 0) + 1);
    }
    const landSizes = [...pixelCounts.entries()]
      .filter(([id]) => regionTypeById.get(id) !== "sea")
      .map(([, count]) => count)
      .sort((a, b) => a - b);
    const smallLand = landSizes[Math.max(0, Math.floor(landSizes.length * 0.28))] || 40;
    const profiles = new Map();
    pixelCounts.forEach((area, regionId) => {
      const region = regionById.get(Number(regionId));
      const name = String(region?.name || "");
      const type = regionTypeById.get(Number(regionId)) || "";
      const neighbors = [...(regionAdjacency.get(Number(regionId)) || [])];
      const seaNeighbors = neighbors.filter((id) => regionTypeById.get(Number(id)) === "sea").length;
      const landNeighbors = neighbors.filter((id) => regionTypeById.get(Number(id)) !== "sea").length;
      const tags = [];
      const isSea = type === "sea";
      const mountainName = /гор|хреб|альп|кавказ|урал|карпат|памир|тибет|гимала|анд|апеннин|пирен|atlas|alp|caucasus|ural|andes|himal|tibet|mount/i.test(name);
      const islandName = /остров|island|sardinia|sicily|corsica|crete|кипр|крит|сахалин|тайван|japan|iceland|greenland/i.test(name);
      const peninsulaName = /полуостров|peninsula|крым|crimea|корея|korea|скандинав|scandin|арав|arab|балкан|balkan|апеннин|iberia|ибер/i.test(name);
      const roughness = Math.round((hashNumber(`${regionId}:${name}:rough`) % 100) * 0.55 + Math.min(45, landNeighbors * 5));
      if (isSea) {
        if (landNeighbors >= 3) tags.push("strait");
        if (landNeighbors >= 4 || /пролив|strait|channel|канал|босфор|дарданелл|suez|panama/i.test(name)) tags.push("naval_chokepoint");
      } else {
        if (seaNeighbors > 0) tags.push("coast");
        if ((seaNeighbors >= 2 && landNeighbors <= 1) || islandName) tags.push("island");
        if ((seaNeighbors >= 2 && landNeighbors >= 2) || peninsulaName) tags.push("peninsula");
        if ((area <= smallLand && seaNeighbors > 0) || islandName) tags.push("archipelago");
        if (mountainName || (roughness >= 78 && seaNeighbors === 0)) tags.push("mountain");
        if (landNeighbors <= 2 && seaNeighbors === 0) tags.push("land_chokepoint");
      }
      const help = [];
      const problem = [];
      if (tags.includes("mountain")) {
        help.push("сильная оборона");
        problem.push("медленное наступление и снабжение");
      }
      if (tags.includes("island") || tags.includes("archipelago")) {
        help.push("морская оборона");
        problem.push("зависимость от флота и портов");
      }
      if (tags.includes("peninsula")) {
        help.push("удобная линия обороны");
        problem.push("риск блокады узкого выхода");
      }
      if (tags.includes("coast")) help.push("портовые маршруты и морская торговля");
      if (tags.includes("strait") || tags.includes("naval_chokepoint")) {
        help.push("контроль морского прохода");
        problem.push("узкое место для флота и снабжения");
      }
      profiles.set(Number(regionId), {
        regionId: Number(regionId),
        name,
        type,
        area,
        roughness,
        seaNeighbors,
        landNeighbors,
        tags,
        help,
        problem,
        center: centers.get(Number(regionId)) || null,
      });
    });
    return profiles;
  }

  function drawGameCrown(x, y) {
    const pixels = [
      [0,0],[4,0],[8,0],[0,1],[1,1],[4,1],[7,1],[8,1],
      [1,2],[2,2],[4,2],[6,2],[7,2],[2,3],[3,3],[4,3],[5,3],[6,3],
      [2,4],[3,4],[4,4],[5,4],[6,4],[2,5],[3,5],[4,5],[5,5],[6,5],
    ];
    const left = Math.round(x - 4);
    const top = Math.round(y - 3);
    gameOverlayCtx.fillStyle = "#17120a";
    pixels.forEach(([px, py]) => gameOverlayCtx.fillRect(left + px - 1, top + py - 1, 3, 3));
    gameOverlayCtx.fillStyle = "#ffd34d";
    pixels.forEach(([px, py]) => gameOverlayCtx.fillRect(left + px, top + py, 1, 1));
  }

  function drawFallbackSoldier(x, y) {
    const px = Math.round(x);
    const py = Math.round(y);
    gameOverlayCtx.fillStyle = "#101210";
    gameOverlayCtx.fillRect(px - 4, py - 6, 8, 11);
    gameOverlayCtx.fillStyle = "#d6c7a5";
    gameOverlayCtx.fillRect(px - 2, py - 5, 4, 3);
    gameOverlayCtx.fillStyle = "#52663d";
    gameOverlayCtx.fillRect(px - 3, py - 2, 6, 6);
    gameOverlayCtx.fillStyle = "#8c6a38";
    gameOverlayCtx.fillRect(px + 3, py - 2, 1, 7);
  }

  function capitalMarkerPosition(country, map, fallbackCenter) {
    const position = CAPITAL_COORDINATES[country?.name];
    const bounds = map?.geographicBounds;
    if (!position || !bounds?.sourceWindow || !bounds?.sourceDimensions) return fallbackCenter;
    const [latitude, longitude] = position;
    const sourceX = (longitude + 180) / 360 * Number(bounds.sourceDimensions.width);
    const sourceY = (90 - latitude) / 180 * Number(bounds.sourceDimensions.height);
    const scale = Number(bounds.scale) || 1;
    const x = (sourceX - Number(bounds.sourceWindow.left)) * scale + Number(bounds.offset?.x || 0);
    const y = (sourceY - Number(bounds.sourceWindow.top)) * scale + Number(bounds.offset?.y || 0);
    if (x < 0 || y < 0 || x >= map.width || y >= map.height) return fallbackCenter;
    return { x, y };
  }

  function drawRoundedRect(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + r);
    ctx.lineTo(x + width, y + height - r);
    ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    ctx.lineTo(x + r, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
  }

  function drawArmyMarker(army, x, y) {
    // The map canvas is scaled with gameZoom. Counter-scale the marker so it
    // stays a compact UI symbol rather than growing as part of the terrain.
    const px = 0;
    const py = 0;
    const markerScale = 1 / Math.max(0.5, gameZoom);
    const label = String(Math.max(1, Math.round((army.soldiers || army.strength || 1) / 1000)));
    const isNaval = isSeaRegion(army.regionId);
    const unitIcons = isNaval
      ? [shipImage]
      : [soldierImage, ...(Number(label) > 3 ? [artilleryImage] : []), ...(Number(label) > 10 ? [tankImage] : []), ...(Number(label) > 50 ? [aircraftImage] : [])];
    const halfWidth = unitIcons.length >= 3 ? 13 : 10;
    gameOverlayCtx.save();
    gameOverlayCtx.translate(Math.round(x), Math.round(y));
    gameOverlayCtx.scale(markerScale, markerScale);
    gameOverlayCtx.shadowColor = "rgba(0, 0, 0, .72)";
    gameOverlayCtx.shadowBlur = 4;
    gameOverlayCtx.shadowOffsetY = 2;
    gameOverlayCtx.fillStyle = "rgba(16, 20, 18, .9)";
    gameOverlayCtx.strokeStyle = "rgba(255, 220, 128, .88)";
    gameOverlayCtx.lineWidth = 1.25;
    gameOverlayCtx.beginPath();
    drawRoundedRect(gameOverlayCtx, px - halfWidth, py - 13, halfWidth * 2, 23, 4);
    gameOverlayCtx.fill();
    gameOverlayCtx.stroke();
    gameOverlayCtx.shadowBlur = 0;

    gameOverlayCtx.fillStyle = "rgba(58, 72, 46, .95)";
    gameOverlayCtx.strokeStyle = "rgba(12, 14, 12, .85)";
    gameOverlayCtx.lineWidth = 1;
    gameOverlayCtx.beginPath();
    gameOverlayCtx.moveTo(px, py - 11);
    gameOverlayCtx.lineTo(px + 7, py - 7);
    gameOverlayCtx.lineTo(px + 5, py + 2);
    gameOverlayCtx.quadraticCurveTo(px, py + 5, px - 5, py + 2);
    gameOverlayCtx.lineTo(px - 7, py - 7);
    gameOverlayCtx.closePath();
    gameOverlayCtx.fill();
    gameOverlayCtx.stroke();

    const iconSize = unitIcons.length >= 4 ? 6 : unitIcons.length === 3 ? 7 : unitIcons.length === 2 ? 9 : 12;
    const iconGap = 1;
    const iconRowWidth = unitIcons.length * iconSize + (unitIcons.length - 1) * iconGap;
    gameOverlayCtx.imageSmoothingEnabled = true;
    unitIcons.forEach((image, index) => {
      const iconX = px - iconRowWidth / 2 + index * (iconSize + iconGap);
      if (image?.complete && image.naturalWidth) gameOverlayCtx.drawImage(image, iconX, py - 10, iconSize, iconSize);
      else if (!isNaval && index === 0) drawFallbackSoldier(iconX + iconSize / 2, py - 4);
    });
    gameOverlayCtx.restore();
    drawArmyVectorLabel(x, y, label, halfWidth);
  }

  function hasArmyIntelligence(countryId) {
    const playerId = Number(strategyState?.playerCountryId);
    return Number(countryId) === playerId || Boolean(currentPlayerState()?.armyIntel?.[String(countryId)]);
  }

  function drawArmyVectorLabel(x, y, label, halfWidth) {
    if (!armyTextLayer) return;
    const ns = "http://www.w3.org/2000/svg";
    const group = document.createElementNS(ns, "g");
    group.setAttribute("transform", `translate(${Math.round(x)} ${Math.round(y)}) scale(${1 / Math.max(0.5, gameZoom)})`);
    const background = document.createElementNS(ns, "rect");
    background.setAttribute("x", String(-Math.max(8, halfWidth - 1)));
    background.setAttribute("y", "5");
    background.setAttribute("width", String(Math.max(16, (halfWidth - 1) * 2)));
    background.setAttribute("height", "6");
    background.setAttribute("rx", "1.5");
    background.setAttribute("fill", "rgba(0,0,0,.62)");
    const text = document.createElementNS(ns, "text");
    text.setAttribute("x", "0");
    text.setAttribute("y", "8.5");
    text.setAttribute("text-anchor", "middle");
    text.setAttribute("font-size", "8");
    text.setAttribute("fill", "#fff7d6");
    text.textContent = label;
    group.append(background, text);
    armyTextLayer.append(group);
  }

  function addCountryLabelAggregate(stats, country, sample) {
    if (!country || !sample?.count) return;
    const id = Number(country.id);
    if (!stats.has(id)) {
      stats.set(id, {
        country,
        x: 0,
        y: 0,
        count: 0,
        minX: sample.minX,
        maxX: sample.maxX,
        minY: sample.minY,
        maxY: sample.maxY,
      });
    }
    const item = stats.get(id);
    item.x += sample.x;
    item.y += sample.y;
    item.count += sample.count;
    item.minX = Math.min(item.minX, sample.minX);
    item.maxX = Math.max(item.maxX, sample.maxX);
    item.minY = Math.min(item.minY, sample.minY);
    item.maxY = Math.max(item.maxY, sample.maxY);
  }

  function buildRegionLabelSamples(regionAtPixel, width, height, regionIds) {
    const samples = new Map([...regionIds].map((id) => [id, {
      x: 0,
      y: 0,
      count: 0,
      minX: width,
      maxX: 0,
      minY: height,
      maxY: 0,
    }]));
    for (let index = 0; index < regionAtPixel.length; index += 6) {
      const regionId = regionAtPixel[index];
      const sample = samples.get(regionId);
      if (!sample) continue;
      const x = index % width;
      const y = Math.floor(index / width);
      sample.x += x;
      sample.y += y;
      sample.count += 1;
      sample.minX = Math.min(sample.minX, x);
      sample.maxX = Math.max(sample.maxX, x);
      sample.minY = Math.min(sample.minY, y);
      sample.maxY = Math.max(sample.maxY, y);
    }
    samples.forEach((sample, id) => {
      if (!sample.count) samples.delete(id);
    });
    return samples;
  }

  function drawCountryLabels(countryStats) {
    gameOverlayCtx.save();
    gameOverlayCtx.textAlign = "center";
    gameOverlayCtx.textBaseline = "middle";
    [...countryStats.values()]
      .filter((item) => item.count >= 1600)
      .sort((a, b) => b.count - a.count)
      .forEach((item) => {
        const width = Math.max(1, item.maxX - item.minX);
        const height = Math.max(1, item.maxY - item.minY);
        const maxLabelWidth = Math.max(28, Math.min(width * 0.78, Math.sqrt(item.count) * 3.2));
        let fontSize = Math.max(10, Math.min(42, Math.round(Math.sqrt(item.count) / 5.8)));
        const name = String(item.country.name || "").toUpperCase();
        if (!name || width < 34 || height < 12) return;

        do {
          gameOverlayCtx.font = `900 ${fontSize}px Georgia, "Times New Roman", serif`;
          if (gameOverlayCtx.measureText(name).width <= maxLabelWidth || fontSize <= 9) break;
          fontSize -= 1;
        } while (fontSize > 9);

        if (fontSize < 9) return;
        const x = item.x / item.count;
        const y = item.y / item.count;
        gameOverlayCtx.lineJoin = "round";
        gameOverlayCtx.strokeStyle = "rgba(18, 18, 16, 0.62)";
        gameOverlayCtx.lineWidth = Math.max(2.5, fontSize * 0.18);
        gameOverlayCtx.strokeText(name, x, y);
        gameOverlayCtx.fillStyle = "rgba(244, 238, 218, 0.78)";
        gameOverlayCtx.fillText(name, x, y);
      });
    gameOverlayCtx.restore();
  }

  function flagImage(path) {
    if (!path) return null;
    if (!flagImageCache.has(path)) {
      const image = new Image();
      image.src = resolveFlagUrl(path);
      image.addEventListener("load", renderGameMap, { once: true });
      flagImageCache.set(path, image);
    }
    const image = flagImageCache.get(path);
    return image?.complete && image.naturalWidth ? image : null;
  }

  function flagTexture(path) {
    const image = flagImage(path);
    if (!image) return null;
    if (!flagTextureCache.has(path)) {
      const canvas = document.createElement("canvas");
      // A country flag can span most of the map. 192×108 made detailed coats
      // of arms turn into visible block mosaics after that expansion.
      canvas.width = 640;
      // Keep the source flag at 16:9 so map-mode sampling never introduces
      // an independent horizontal/vertical stretch.
      canvas.height = 360;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      flagTextureCache.set(path, context.getImageData(0, 0, canvas.width, canvas.height));
    }
    return flagTextureCache.get(path);
  }

  function drawCountryFlags(countryStats) {
    gameOverlayCtx.save();
    [...countryStats.values()].filter((item) => item.count >= 1600).forEach((item) => {
      const image = flagImage(item.country.flag);
      if (!image) return;
      const width = Math.max(24, Math.min(96, Math.sqrt(item.count) * 2.7));
      const height = Math.round(width * (image.naturalHeight / Math.max(1, image.naturalWidth)));
      const x = item.x / item.count - width / 2;
      const y = item.y / item.count - height / 2;
      gameOverlayCtx.fillStyle = "rgba(10, 12, 12, .7)";
      gameOverlayCtx.fillRect(x - 2, y - 2, width + 4, height + 4);
      gameOverlayCtx.drawImage(image, x, y, width, height);
    });
    gameOverlayCtx.restore();
  }

  function buildMapBorderSegments(map, regionAtPixel, regionTypeById) {
    const segments = [];
    const isDrawablePair = (regionA, regionB) => {
      if (!regionA || !regionB || regionA === regionB) return false;
      return !(regionTypeById.get(regionA) === "sea" && regionTypeById.get(regionB) === "sea");
    };
    const addRuns = (length, edgeCount, getPair, makeSegment) => {
      for (let edge = 1; edge < edgeCount; edge += 1) {
        let runStart = -1;
        let runA = 0;
        let runB = 0;
        const flush = (end) => {
          if (runStart < 0) return;
          segments.push(...makeSegment(edge, runStart, end, runA, runB));
          runStart = -1;
        };
        for (let along = 0; along < length; along += 1) {
          const [left, right] = getPair(edge, along);
          const regionA = Math.min(left, right);
          const regionB = Math.max(left, right);
          if (!isDrawablePair(regionA, regionB)) {
            flush(along);
            continue;
          }
          if (runStart >= 0 && (regionA !== runA || regionB !== runB)) flush(along);
          if (runStart < 0) {
            runStart = along;
            runA = regionA;
            runB = regionB;
          }
        }
        flush(length);
      }
    };
    // Coalesce adjacent pixel edges into continuous lines. Coordinates lie on
    // pixel seams, so strokes stay centered between the two territories.
    addRuns(map.height, map.width, (x, y) => {
      const index = y * map.width + x;
      return [regionAtPixel[index - 1], regionAtPixel[index]];
    }, (x, y1, y2, regionA, regionB) => [regionA, regionB, x, y1, x, y2]);
    addRuns(map.width, map.height, (y, x) => {
      const index = y * map.width + x;
      return [regionAtPixel[index - map.width], regionAtPixel[index]];
    }, (y, x1, x2, regionA, regionB) => [regionA, regionB, x1, y, x2, y]);
    return segments;
  }

  function drawFrontLines(controllerByRegion) {
    if (!gameData || !strategyState) return;
    gameOverlayCtx.save();
    gameOverlayCtx.beginPath();
    for (let index = 0; index < gameData.borderSegments.length; index += 6) {
      const countryA = controllerByRegion.get(gameData.borderSegments[index]);
      const countryB = controllerByRegion.get(gameData.borderSegments[index + 1]);
      if (!countryA || !countryB || Number(countryA.id) === Number(countryB.id)) continue;
      if (!isAtWar(countryA.id, countryB.id)) continue;
      gameOverlayCtx.moveTo(gameData.borderSegments[index + 2], gameData.borderSegments[index + 3]);
      gameOverlayCtx.lineTo(gameData.borderSegments[index + 4], gameData.borderSegments[index + 5]);
    }
    gameOverlayCtx.lineCap = "round";
    gameOverlayCtx.lineJoin = "round";
    gameOverlayCtx.strokeStyle = "rgba(35, 12, 13, .88)";
    gameOverlayCtx.lineWidth = 4.2;
    gameOverlayCtx.shadowColor = "rgba(218, 48, 39, .46)";
    gameOverlayCtx.shadowBlur = 3;
    gameOverlayCtx.stroke();
    gameOverlayCtx.beginPath();
    for (let index = 0; index < gameData.borderSegments.length; index += 6) {
      const countryA = controllerByRegion.get(gameData.borderSegments[index]);
      const countryB = controllerByRegion.get(gameData.borderSegments[index + 1]);
      if (!countryA || !countryB || Number(countryA.id) === Number(countryB.id) || !isAtWar(countryA.id, countryB.id)) continue;
      gameOverlayCtx.moveTo(gameData.borderSegments[index + 2], gameData.borderSegments[index + 3]);
      gameOverlayCtx.lineTo(gameData.borderSegments[index + 4], gameData.borderSegments[index + 5]);
    }
    gameOverlayCtx.strokeStyle = "rgba(235, 55, 45, .96)";
    gameOverlayCtx.lineWidth = 2.6;
    gameOverlayCtx.shadowBlur = 0;
    gameOverlayCtx.stroke();
    gameOverlayCtx.restore();
  }

  function drawArmyOrderLine(army, x, y, routeOverride = null) {
    const route = Array.isArray(routeOverride) ? routeOverride : (Array.isArray(army?.route) ? army.route : []);
    if (!army || !gameData?.centers || !route.length) return;
    const points = route.map((regionId) => gameData.centers.get(Number(regionId))).filter(Boolean);
    if (!points.length) return;
    gameOverlayCtx.save();
    gameOverlayCtx.strokeStyle = "rgba(255, 227, 137, .74)";
    gameOverlayCtx.lineWidth = 1.4;
    gameOverlayCtx.setLineDash([5, 4]);
    gameOverlayCtx.beginPath();
    gameOverlayCtx.moveTo(x, y);
    points.forEach((point) => gameOverlayCtx.lineTo(point.x, point.y));
    gameOverlayCtx.stroke();
    gameOverlayCtx.setLineDash([]);
    gameOverlayCtx.fillStyle = "rgba(255, 227, 137, .9)";
    points.forEach((point, index) => {
      gameOverlayCtx.beginPath();
      gameOverlayCtx.arc(point.x, point.y, index === points.length - 1 ? 4 : 2.5, 0, Math.PI * 2);
      gameOverlayCtx.fill();
      if (index === 0) return;
      const previous = index === 1 ? { x, y } : points[index - 2];
      const angle = Math.atan2(point.y - previous.y, point.x - previous.x);
      const size = 5;
      gameOverlayCtx.beginPath();
      gameOverlayCtx.moveTo(point.x, point.y);
      gameOverlayCtx.lineTo(point.x - Math.cos(angle - Math.PI / 6) * size, point.y - Math.sin(angle - Math.PI / 6) * size);
      gameOverlayCtx.lineTo(point.x - Math.cos(angle + Math.PI / 6) * size, point.y - Math.sin(angle + Math.PI / 6) * size);
      gameOverlayCtx.closePath();
      gameOverlayCtx.fill();
    });
    gameOverlayCtx.restore();
  }

  function drawGeoMarker(profile) {
    if (!profile?.center || profile.type === "sea" && !profile.tags.includes("strait") && !profile.tags.includes("naval_chokepoint")) return;
    const x = profile.center.x;
    const y = profile.center.y;
    gameOverlayCtx.save();
    gameOverlayCtx.shadowColor = "rgba(0,0,0,.72)";
    gameOverlayCtx.shadowBlur = 3;
    gameOverlayCtx.lineWidth = 1;
    if (profile.tags.includes("mountain")) {
      gameOverlayCtx.fillStyle = "rgba(230, 218, 184, .9)";
      gameOverlayCtx.strokeStyle = "rgba(55, 47, 40, .9)";
      gameOverlayCtx.beginPath();
      gameOverlayCtx.moveTo(x, y - 7);
      gameOverlayCtx.lineTo(x + 7, y + 6);
      gameOverlayCtx.lineTo(x - 7, y + 6);
      gameOverlayCtx.closePath();
      gameOverlayCtx.fill();
      gameOverlayCtx.stroke();
    } else if (profile.tags.includes("naval_chokepoint") || profile.tags.includes("strait")) {
      gameOverlayCtx.strokeStyle = "rgba(135, 226, 255, .92)";
      gameOverlayCtx.beginPath();
      gameOverlayCtx.arc(x, y, 6, 0, Math.PI * 2);
      gameOverlayCtx.stroke();
      gameOverlayCtx.beginPath();
      gameOverlayCtx.moveTo(x - 5, y);
      gameOverlayCtx.lineTo(x + 5, y);
      gameOverlayCtx.stroke();
    } else if (profile.tags.includes("island") || profile.tags.includes("archipelago")) {
      gameOverlayCtx.fillStyle = "rgba(111, 201, 132, .88)";
      gameOverlayCtx.beginPath();
      gameOverlayCtx.arc(x, y, profile.tags.includes("archipelago") ? 4 : 5, 0, Math.PI * 2);
      gameOverlayCtx.fill();
      if (profile.tags.includes("archipelago")) {
        gameOverlayCtx.beginPath();
        gameOverlayCtx.arc(x + 6, y - 3, 2, 0, Math.PI * 2);
        gameOverlayCtx.arc(x - 5, y + 4, 2, 0, Math.PI * 2);
        gameOverlayCtx.fill();
      }
    } else if (profile.tags.includes("peninsula") || profile.tags.includes("land_chokepoint")) {
      gameOverlayCtx.fillStyle = "rgba(224, 190, 100, .9)";
      gameOverlayCtx.fillRect(Math.round(x) - 4, Math.round(y) - 4, 8, 8);
    }
    gameOverlayCtx.restore();
  }

  function drawGeographicMarkers() {
    if (!["terrain", "water", "strategic", "logistics"].includes(mapMode)) return;
    const profiles = importantGeoProfiles(mapMode === "strategic" ? 48 : 34);
    profiles.forEach(drawGeoMarker);
  }

  function createCanvasCloneStack(className) {
    const stack = document.createElement("div");
    stack.className = `game-canvas-stack game-canvas-clone ${className}`;
    const mapCanvas = document.createElement("canvas");
    const overlayCanvas = document.createElement("canvas");
    stack.append(mapCanvas, overlayCanvas);
    return stack;
  }

  function ensureWorldWrap() {
    if (gameWorldStrip) return;
    gameWorldStrip = document.createElement("div");
    gameWorldStrip.id = "gameWorldStrip";
    gameWorldStrip.className = "game-world-strip";
    gameWorldBefore = createCanvasCloneStack("before");
    gameWorldAfter = createCanvasCloneStack("after");
    gameMapViewport.insertBefore(gameWorldStrip, gameCanvasStack);
    gameWorldStrip.append(gameWorldBefore, gameCanvasStack, gameWorldAfter);
  }

  function disableWorldWrap() {
    if (!gameWorldStrip) return;
    if (gameCanvasStack.parentElement === gameWorldStrip) {
      gameMapViewport.insertBefore(gameCanvasStack, gameWorldStrip);
    }
    gameWorldStrip.hidden = true;
  }

  function allCanvasStacks() {
    return [gameWorldBefore, gameCanvasStack, gameWorldAfter].filter(Boolean);
  }

  function syncWorldClone(sourceCanvas, targetCanvas) {
    if (!sourceCanvas || !targetCanvas) return;
    targetCanvas.width = sourceCanvas.width;
    targetCanvas.height = sourceCanvas.height;
    const ctx = targetCanvas.getContext("2d");
    ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
    ctx.drawImage(sourceCanvas, 0, 0);
  }

  function syncWorldClones() {
    if (!isCyclicMap(gameData?.map)) return;
    if (!gameWorldBefore || !gameWorldAfter) return;
    [gameWorldBefore, gameWorldAfter].forEach((stack) => {
      const [mapClone, overlayClone] = stack.querySelectorAll("canvas");
      syncWorldClone(gameMapCanvas, mapClone);
      syncWorldClone(gameOverlayCanvas, overlayClone);
    });
  }

  function setWorldHidden(hidden) {
    const cyclic = isCyclicMap(gameData?.map);
    if (cyclic) ensureWorldWrap();
    else disableWorldWrap();
    if (gameWorldStrip) gameWorldStrip.hidden = hidden || !cyclic;
    gameCanvasStack.hidden = hidden;
  }

  function centerWrappedMap() {
    if (!gameData || !isCyclicMap(gameData.map) || !gameWorldStrip) return;
    const width = Math.round(gameData.map.width * gameZoom);
    gameMapViewport.scrollLeft = width;
  }

  function wrapMapScroll() {
    if (!gameData || !isCyclicMap(gameData.map) || !gameWorldStrip) return;
    const width = Math.round(gameData.map.width * gameZoom);
    if (width <= 0) return;
    if (gameMapViewport.scrollLeft < width * 0.35) gameMapViewport.scrollLeft += width;
    if (gameMapViewport.scrollLeft > width * 1.65) gameMapViewport.scrollLeft -= width;
  }

  function renderGameMap() {
    if (!gameData) return;
    const { map, scenario, regionAtPixel, centers, waterPacked } = gameData;
    sanitizeRussianTerritory(scenario);
    const ownerByRegion = new Map();
    const countryById = new Map(scenario.countries.map((country) => [Number(country.id), country]));
    const countryRgbById = new Map(scenario.countries.map((country) => [Number(country.id), gameHexToRgb(country.color)]));
    const regionTypeById = gameData.regionTypeById;
    const regionRgbById = gameData.regionRgbById;
    const antarcticRgb = gameHexToRgb("#d7e6ee");
    const fallbackRgb = gameHexToRgb("#263238");
    const regionRenderPacked = new Uint32Array(gameData.maxRegionId + 1);
    const dynamicWaterByRegion = new Uint8Array(gameData.maxRegionId + 1);
    const occupiedPatternByRegion = new Uint8Array(gameData.maxRegionId + 1);
    const usesGeoWaterColor = ["terrain", "water", "strategic", "logistics"].includes(mapMode);
    const countryStats = new Map();
    const flagTerritoryMode = mapMode === "political" && userSettings.politicalMap === "flags";
    scenario.countries.forEach((country) => {
      (country.regionIds || []).forEach((regionId) => ownerByRegion.set(Number(regionId), country));
    });
    gameData.ownerByRegion = ownerByRegion;
    const controllerByRegion = new Map(ownerByRegion);
    const occupationByRegion = new Map();
    (scenario.occupations || []).forEach((occupation) => {
      const owner = ownerByRegion.get(Number(occupation.regionId));
      if (RUSSIAN_TERRITORY_TRANSFER_LOCKED && isProtectedRussianRegion(occupation.regionId) && owner && Number(occupation.controllerCountryId) !== Number(owner.id)) return;
      const controller = countryById.get(Number(occupation.controllerCountryId));
      if (controller) {
        controllerByRegion.set(Number(occupation.regionId), controller);
        occupationByRegion.set(Number(occupation.regionId), { owner, controller });
      }
    });
    gameData.controllerByRegion = controllerByRegion;
    const flagBoundsByRegion = new Map();
    if (flagTerritoryMode) {
      const unvisited = new Set([...controllerByRegion.keys()]);
      while (unvisited.size) {
        const firstRegionId = unvisited.values().next().value;
        const country = controllerByRegion.get(firstRegionId);
        const component = [];
        const queue = [firstRegionId];
        unvisited.delete(firstRegionId);
        while (queue.length) {
          const regionId = queue.pop();
          component.push(regionId);
          (gameData.regionAdjacency.get(regionId) || []).forEach((neighborId) => {
            if (unvisited.has(neighborId) && controllerByRegion.get(neighborId) === country) {
              unvisited.delete(neighborId);
              queue.push(neighborId);
            }
          });
        }
        const bounds = { minX: map.width, maxX: 0, minY: map.height, maxY: 0 };
        component.forEach((regionId) => {
          const sample = gameData.regionLabelSamples.get(regionId);
          if (!sample?.count) return;
          bounds.minX = Math.min(bounds.minX, sample.minX);
          bounds.maxX = Math.max(bounds.maxX, sample.maxX);
          bounds.minY = Math.min(bounds.minY, sample.minY);
          bounds.maxY = Math.max(bounds.maxY, sample.maxY);
        });
        if (bounds.maxX > bounds.minX && bounds.maxY > bounds.minY) {
          component.forEach((regionId) => flagBoundsByRegion.set(regionId, bounds));
        }
      }
    }
    gameData.maxRuntimeGdp = Math.max(...allCountryStates().map((runtime) => runtime.gdp || 1), 1);
    gameData.regionById.forEach((region, regionId) => {
      const country = controllerByRegion.get(regionId);
      let color = country
        ? countryRgbById.get(Number(country.id))
        : isAntarcticRegion(regionId)
          ? antarcticRgb
        : regionTypeById.get(regionId) === "sea"
          ? null
          : regionRgbById.get(regionId) || fallbackRgb;
      const occupation = occupationByRegion.get(regionId);
      const ownerColor = occupation?.owner ? countryRgbById.get(Number(occupation.owner.id)) : null;
      const controllerColor = occupation?.controller ? countryRgbById.get(Number(occupation.controller.id)) : null;
      if (occupation && ownerColor && controllerColor && Number(occupation.owner?.id) !== Number(occupation.controller?.id)) {
        color = blendRgb(ownerColor, controllerColor, 0.58);
        occupiedPatternByRegion[regionId] = 1;
      }
      if (!color && regionTypeById.get(regionId) === "sea") {
        dynamicWaterByRegion[regionId] = usesGeoWaterColor ? 0 : 1;
        color = fallbackRgb;
      }
      color = strategicMapColor(country, regionId, color);
      if (country && (relationMapMode || mapMode === "relations")) color = relationMapColor(country.id, color);
      regionRenderPacked[regionId] = packRgba(color[0], color[1], color[2]);
      if (country) {
        addCountryLabelAggregate(countryStats, country, gameData.regionLabelSamples.get(regionId));
      }
    });

    const image = gameData.mapImageData;
    const imagePixels = gameData.mapImagePixels;
    for (let y = 0; y < map.height; y += 1) {
      const row = y * map.width;
      for (let x = 0; x < map.width; x += 1) {
        const index = row + x;
        const regionId = regionAtPixel[index];
        let packed = regionRenderPacked[regionId];
        const flagCountry = flagTerritoryMode ? controllerByRegion.get(regionId) : null;
        const bounds = flagCountry ? flagBoundsByRegion.get(regionId) : null;
        const texture = bounds ? flagTexture(flagCountry.flag) : null;
        if (texture) {
          const boundsWidth = Math.max(1, bounds.maxX - bounds.minX);
          const boundsHeight = Math.max(1, bounds.maxY - bounds.minY);
          const scale = Math.max(boundsWidth / texture.width, boundsHeight / texture.height);
          const sampledWidth = boundsWidth / scale;
          const sampledHeight = boundsHeight / scale;
          const sourceOffsetX = (texture.width - sampledWidth) / 2;
          const sourceOffsetY = (texture.height - sampledHeight) / 2;
          const textureX = Math.max(0, Math.min(texture.width - 1, Math.floor(sourceOffsetX + (x - bounds.minX) / boundsWidth * sampledWidth)));
          const textureY = Math.max(0, Math.min(texture.height - 1, Math.floor(sourceOffsetY + (y - bounds.minY) / boundsHeight * sampledHeight)));
          const offset = (textureY * texture.width + textureX) * 4;
          if (texture.data[offset + 3] > 32) packed = packRgba(texture.data[offset], texture.data[offset + 1], texture.data[offset + 2]);
        }
        if (dynamicWaterByRegion[regionId]) {
          packed = waterPacked[index];
        } else if (occupiedPatternByRegion[regionId]) {
          let red = packed & 255;
          let green = (packed >>> 8) & 255;
          let blue = (packed >>> 16) & 255;
          if (((x + y) % 11) < 4) {
            red = Math.round(red * 0.72 + 28 * 0.28);
            green = Math.round(green * 0.72 + 24 * 0.28);
            blue = Math.round(blue * 0.72 + 20 * 0.28);
          }
          if (((x - y + 4000) % 17) < 2) {
            red = Math.round(red * 0.82 + 255 * 0.18);
            green = Math.round(green * 0.82 + 235 * 0.18);
            blue = Math.round(blue * 0.82 + 170 * 0.18);
          }
          packed = packRgba(red, green, blue);
        }
        imagePixels[index] = regionId ? packed : 0;
      }
    }
    gameMapCtx.putImageData(image, 0, 0);
    gameOverlayCtx.clearRect(0, 0, map.width, map.height);
    armyTextLayer.replaceChildren();

    function strokeBorders(countryBorders) {
      gameOverlayCtx.beginPath();
      for (let index = 0; index < gameData.borderSegments.length; index += 6) {
        const countryA = controllerByRegion.get(gameData.borderSegments[index])?.id ?? null;
        const countryB = controllerByRegion.get(gameData.borderSegments[index + 1])?.id ?? null;
        const isCountry = countryA !== countryB && (countryA !== null || countryB !== null);
        if (isCountry !== countryBorders) continue;
        gameOverlayCtx.moveTo(gameData.borderSegments[index + 2], gameData.borderSegments[index + 3]);
        gameOverlayCtx.lineTo(gameData.borderSegments[index + 4], gameData.borderSegments[index + 5]);
      }
      gameOverlayCtx.stroke();
    }

    gameOverlayCtx.lineCap = "round";
    gameOverlayCtx.lineJoin = "round";
    gameOverlayCtx.strokeStyle = "rgba(15,22,24,.28)";
    gameOverlayCtx.lineWidth = 0.65;
    strokeBorders(false);
    gameOverlayCtx.strokeStyle = "rgba(16,23,25,.82)";
    gameOverlayCtx.lineWidth = 2.4;
    strokeBorders(true);
    gameOverlayCtx.strokeStyle = "rgba(237,226,198,.82)";
    gameOverlayCtx.lineWidth = 1.1;
    strokeBorders(true);

    drawFrontLines(controllerByRegion);

    if (!flagTerritoryMode) drawCountryLabels(countryStats);
    drawGeographicMarkers();

    scenario.countries.forEach((country) => {
      const center = centers.get(Number(country.capitalRegionId));
      const marker = capitalMarkerPosition(country, map, center);
      if (!marker) return;
      drawGameCrown(marker.x, marker.y);
    });

    const runtimeArmies = strategyState ? allCountryStates().flatMap((runtime) => runtime.armies) : (scenario.armies || []);
    runtimeArmies.filter((army) => hasArmyIntelligence(army.ownerCountryId)).forEach((army) => {
      const drawRegionId = Number(army.regionId);
      const center = centers.get(drawRegionId);
      if (!center) return;
      const hasCapital = scenario.countries.some(
        (country) => Number(country.capitalRegionId) === drawRegionId
      );
      const markerX = center.x + (hasCapital ? 8 : 0);
      const markerY = center.y + (hasCapital ? 5 : 0);
      const dragPreview = armyDragState?.army === army && armyDragState.targetRegionId
        ? armyRoute(strategyState.countryStates[String(army.ownerCountryId)], army, armyDragState.targetRegionId)
        : null;
      drawArmyOrderLine(army, markerX, markerY, dragPreview);
      drawArmyMarker(army, markerX, markerY);
    });
    syncWorldClones();
    gameData.mapDirty = false;
  }

  function setGameZoom(value) {
    gameZoom = Math.max(window.matchMedia("(max-width: 900px)").matches ? 0.25 : 0.5, Math.min(4, value));
    if (gameData) {
      const cyclic = isCyclicMap(gameData.map);
      if (cyclic) ensureWorldWrap();
      else disableWorldWrap();
      const width = Math.round(gameData.map.width * gameZoom);
      const height = Math.round(gameData.map.height * gameZoom);
      allCanvasStacks().forEach((stack) => {
        stack.style.width = `${width}px`;
        stack.style.height = `${height}px`;
        stack.querySelectorAll("canvas").forEach((canvas) => {
          canvas.style.width = `${width}px`;
          canvas.style.height = `${height}px`;
        });
      });
      if (cyclic && gameWorldStrip) {
        gameWorldStrip.style.width = `${width * 3}px`;
        gameWorldStrip.style.height = `${height}px`;
      }
      syncWorldClones();
      if (cyclic) centerWrappedMap();
    }
    applySmoothing();
    gameZoomLabel.textContent = `${Math.round(gameZoom * 100)}%`;
  }

  function selectRegionFromMap(event) {
    if (!gameData || !strategyState) return;
    if (performance.now() < suppressMapClickUntil) return;
    if (mapDragState?.moved) return;
    const hit = mapHitFromEvent(event);
    if (!hit) return;
    if (relationMapMode) {
      const country = controllerOfRegion(hit.regionId) || ownerOfRegion(hit.regionId);
      if (!country) return;
      relationMapCountryId = Number(country.id);
      relationPair = null;
      addLog(`Карта отношений: выбрана страна ${country.name}.`);
      renderGameMap();
      renderStrategyPanel();
      return;
    }
    if (peaceMapMode) {
      assignPeaceMapRegion(hit.regionId);
      renderGameMap();
      return;
    }
    strategyState.selectedRegionId = Number(hit.regionId);
    activeTab = "regions";
    renderStrategyPanel();
  }

  function mapHitFromEvent(event) {
    if (!gameData) return null;
    const cyclic = isCyclicMap(gameData.map);
    const stripRect = (cyclic ? gameWorldStrip : gameCanvasStack)?.getBoundingClientRect();
    if (!stripRect) return null;
    const scaledWidth = gameData.map.width * gameZoom;
    const scaledHeight = gameData.map.height * gameZoom;
    const rawX = event.clientX - stripRect.left;
    const rawY = event.clientY - stripRect.top;
    if (!cyclic && (rawX < 0 || rawX >= scaledWidth)) return null;
    const mapX = cyclic ? ((rawX % scaledWidth) + scaledWidth) % scaledWidth : rawX;
    const x = Math.floor(mapX / scaledWidth * gameData.map.width);
    const y = Math.floor(rawY / scaledHeight * gameData.map.height);
    if (y < 0 || y >= gameData.map.height) return null;
    const regionId = gameData.regionAtPixel[y * gameData.map.width + x];
    if (!regionId) return null;
    if (gameData.regionTypeById.get(Number(regionId)) === "sea") return null;
    return { x, y, regionId: Number(regionId) };
  }

  function inspectRelationPairFromMap(event) {
    if (!gameData || !strategyState || !relationMapMode) return;
    event.preventDefault();
    const hit = mapHitFromEvent(event);
    if (!hit) return;
    const target = controllerOfRegion(hit.regionId) || ownerOfRegion(hit.regionId);
    const source = countryById(relationMapCountryId || strategyState.playerCountryId);
    if (!source || !target || Number(source.id) === Number(target.id)) return;
    relationPair = { sourceId: Number(source.id), targetId: Number(target.id) };
    addLog(`Отношения: ${source.name} и ${target.name}: ${getRelation(source.id, target.id)}.`);
    renderStrategyPanel();
  }

  function armyAtMapPoint(hit) {
    if (!hit || !strategyState || !gameData?.centers) return null;
    const runtime = currentPlayerState();
    if (!runtime) return null;
    const radius = Math.max(9, 14 / Math.max(0.75, gameZoom));
    return runtime.armies.find((army) => {
      const center = gameData.centers.get(Number(army.regionId));
      if (!center) return false;
      const dx = Number(hit.x) - Number(center.x);
      const dy = Number(hit.y) - Number(center.y);
      return dx * dx + dy * dy <= radius * radius;
    }) || null;
  }

  const mapTouchPointers = new Map();
  let mapPinchStart = null;
  let suppressMapClickUntil = 0;

  function mapPinchDistance() {
    const [first, second] = [...mapTouchPointers.values()];
    return Math.hypot(first.x - second.x, first.y - second.y);
  }

  function handleMapPointerDown(event) {
    if (event.pointerType !== "touch") {
      beginMapDrag(event);
      return;
    }
    mapTouchPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (mapTouchPointers.size === 1) {
      beginMapDrag(event);
      return;
    }
    if (mapTouchPointers.size === 2) {
      mapDragState = null;
      armyDragState = null;
      mapPinchStart = { distance: mapPinchDistance(), zoom: gameZoom };
      suppressMapClickUntil = performance.now() + 500;
      if (gameMapViewport.setPointerCapture) gameMapViewport.setPointerCapture(event.pointerId);
    }
  }

  function handleMapPointerMove(event) {
    if (event.pointerType === "touch" && mapTouchPointers.has(event.pointerId)) {
      mapTouchPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (mapPinchStart && mapTouchPointers.size >= 2) {
        const [first, second] = [...mapTouchPointers.values()];
        const rect = gameMapViewport.getBoundingClientRect();
        const centerX = (first.x + second.x) / 2 - rect.left;
        const centerY = (first.y + second.y) / 2 - rect.top;
        const oldZoom = gameZoom;
        const oldScrollLeft = gameMapViewport.scrollLeft;
        const oldScrollTop = gameMapViewport.scrollTop;
        setGameZoom(mapPinchStart.zoom * mapPinchDistance() / Math.max(1, mapPinchStart.distance));
        const ratio = gameZoom / oldZoom;
        gameMapViewport.scrollLeft = (oldScrollLeft + centerX) * ratio - centerX;
        gameMapViewport.scrollTop = (oldScrollTop + centerY) * ratio - centerY;
        wrapMapScroll();
        return;
      }
    }
    updateMapDrag(event);
  }

  function handleMapPointerEnd(event, cancelled = false) {
    const wasPinching = Boolean(mapPinchStart);
    if (event.pointerType === "touch") mapTouchPointers.delete(event.pointerId);
    if (wasPinching) {
      suppressMapClickUntil = performance.now() + 500;
      if (mapTouchPointers.size < 2) mapPinchStart = null;
      gameMapViewport.classList.remove("dragging-map");
      return;
    }
    if (mapDragState?.moved) suppressMapClickUntil = performance.now() + 300;
    endMapDrag(event, cancelled);
  }

  function beginMapDrag(event) {
    if (!gameData || event.button !== 0) return;
    const army = event.pointerType === "touch" ? null : armyAtMapPoint(mapHitFromEvent(event));
    if (army) {
      armyDragState = { army, targetRegionId: null, moved: false, pointerId: event.pointerId };
      mapDragState = { moved: true };
      gameMapViewport.classList.add("dragging-map");
      event.preventDefault();
      if (event.pointerId !== undefined && gameMapViewport.setPointerCapture) {
        gameMapViewport.setPointerCapture(event.pointerId);
      }
      return;
    }
    mapDragState = {
      startX: event.clientX,
      startY: event.clientY,
      scrollLeft: gameMapViewport.scrollLeft,
      scrollTop: gameMapViewport.scrollTop,
      moved: false,
      pointerId: event.pointerId,
    };
    gameMapViewport.classList.add("dragging-map");
    if (event.pointerId !== undefined && gameMapViewport.setPointerCapture) {
      gameMapViewport.setPointerCapture(event.pointerId);
    }
  }

  function updateMapDrag(event) {
    if (armyDragState) {
      if (armyDragState.pointerId !== undefined && event.pointerId !== armyDragState.pointerId) return;
      const hit = mapHitFromEvent(event);
      const targetRegionId = hit?.regionId ? Number(hit.regionId) : null;
      if (targetRegionId && targetRegionId !== Number(armyDragState.army.regionId)) armyDragState.moved = true;
      if (targetRegionId !== armyDragState.targetRegionId) {
        armyDragState.targetRegionId = targetRegionId;
        renderGameMap();
      }
      return;
    }
    if (!mapDragState) return;
    if (mapDragState.pointerId !== undefined && event.pointerId !== mapDragState.pointerId) return;
    // Army drags keep a click-suppression marker in mapDragState, but do not
    // have pan coordinates. Never let that marker turn into scrollLeft/Top=NaN
    // (the browser coerces NaN to zero, jumping the map to its upper-left).
    if (!Number.isFinite(mapDragState.startX) || !Number.isFinite(mapDragState.startY)) return;
    const dx = event.clientX - mapDragState.startX;
    const dy = event.clientY - mapDragState.startY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) mapDragState.moved = true;
    gameMapViewport.scrollLeft = mapDragState.scrollLeft - dx;
    gameMapViewport.scrollTop = mapDragState.scrollTop - dy;
    wrapMapScroll();
  }

  function endMapDrag(event, cancelled = false) {
    if (armyDragState) {
      if (armyDragState.pointerId !== undefined && event.pointerId !== armyDragState.pointerId) return;
      const drag = armyDragState;
      const hit = mapHitFromEvent(event);
      const targetRegionId = hit?.regionId ? Number(hit.regionId) : Number(drag.targetRegionId || 0);
      const runtime = currentPlayerState();
      const target = !cancelled && targetRegionId && runtime ? armyRoute(runtime, drag.army, targetRegionId) : null;
      if (target?.length) {
        drag.army.route = target;
        drag.army.movingTo = Number(target[0]);
        drag.army.eta = 1;
        drag.army.order = `Маршрут: ${target.map((id) => gameData.regionById.get(Number(id))?.name || id).join(" → ")}`;
        addLog(`${drag.army.name} получила маршрут через ${target.length} регион(а/ов).`);
        renderStrategyPanel();
      }
      armyDragState = null;
      renderGameMap();
      window.setTimeout(() => {
        mapDragState = null;
        gameMapViewport.classList.remove("dragging-map");
      }, 0);
      return;
    }
    if (!mapDragState) return;
    if (mapDragState.pointerId !== undefined && event.pointerId !== mapDragState.pointerId) return;
    window.setTimeout(() => {
      mapDragState = null;
      gameMapViewport.classList.remove("dragging-map");
    }, 0);
  }

  function buildRuntimeGameData(map, scenario, protectedRussianRegionIds = null) {
    const novorossiya = scenario?.countries?.find((country) => country.name === "Новороссия");
    if (novorossiya) {
      // Migrate existing saves created before the custom flag was added.
      novorossiya.flag = "flags/07-альтернативные-выдуманные-флаги/Новороссия.png";
      const zaporizhzhiaCapital = (map?.regions || []).find((region) =>
        /Запорожская область.*центр-восток/i.test(region.name || "") &&
        (novorossiya.regionIds || []).some((id) => Number(id) === Number(region.id)));
      if (zaporizhzhiaCapital) novorossiya.capitalRegionId = Number(zaporizhzhiaCapital.id);
    }
    ensureYearTreaties(scenario);
    const protectedRussianRegions = protectedRussianRegionIds
      ? new Set(protectedRussianRegionIds.map(Number))
      : initialRussianRegionIds(scenario);
    sanitizeRussianTerritory(scenario, protectedRussianRegions);
    const regionAtPixel = new Uint32Array(map.width * map.height);
    const regionById = new Map();
    const regionTypeById = new Map();
    const regionRgbById = new Map();
    map.regions.forEach((region) => {
      const id = Number(region.id);
      regionById.set(id, region);
      regionTypeById.set(id, region.type || "");
      regionRgbById.set(id, gameHexToRgb(region.color || "#263238"));
      (region.pixels || []).forEach((pixel) => {
        if (pixel.x >= 0 && pixel.y >= 0 && pixel.x < map.width && pixel.y < map.height) {
          regionAtPixel[pixel.y * map.width + pixel.x] = id;
        }
      });
    });
    const antarcticRegionIds = applyAntarcticTreaty(scenario, map, regionById);
    const regionAdjacency = new Map();
    const addAdjacency = (a, b) => {
      if (!a || !b || a === b) return;
      if (!regionAdjacency.has(a)) regionAdjacency.set(a, new Set());
      if (!regionAdjacency.has(b)) regionAdjacency.set(b, new Set());
      regionAdjacency.get(a).add(b);
      regionAdjacency.get(b).add(a);
    };
    for (let y = 0; y < map.height; y += 1) {
      for (let x = 0; x < map.width; x += 1) {
        const index = y * map.width + x;
        const regionId = regionAtPixel[index];
        if (x < map.width - 1) addAdjacency(regionId, regionAtPixel[index + 1]);
        if (y < map.height - 1) addAdjacency(regionId, regionAtPixel[index + map.width]);
      }
    }
    const waterPacked = new Uint32Array(map.width * map.height);
    for (let index = 0; index < regionAtPixel.length; index += 1) {
      if (regionTypeById.get(regionAtPixel[index]) !== "sea") continue;
      const x = index % map.width;
      const y = Math.floor(index / map.width);
      const color = gameWaterRgb(x, y, map.width, map.height, isCyclicMap(map));
      waterPacked[index] = packRgba(color[0], color[1], color[2]);
    }
    const allRegionIds = new Set(map.regions.map((region) => Number(region.id)));
    const maxRegionId = Math.max(0, ...allRegionIds);
    const centers = gameRegionCenters(regionAtPixel, map.width, map.height, allRegionIds);
    const regionGeoProfiles = buildRegionGeoProfiles(map, regionAtPixel, regionAdjacency, regionById, regionTypeById, centers);
    const borderSegments = buildMapBorderSegments(map, regionAtPixel, regionTypeById);
    const regionLabelSamples = buildRegionLabelSamples(regionAtPixel, map.width, map.height, allRegionIds);
    const mapImageData = gameMapCtx.createImageData(map.width, map.height);
    const mapImagePixels = new Uint32Array(mapImageData.data.buffer);
    return {
      map,
      scenario,
      regionAtPixel,
      regionAdjacency,
      protectedRussianRegionIds: protectedRussianRegions,
      antarcticRegionIds,
      regionById,
      regionTypeById,
      regionRgbById,
      regionGeoProfiles,
      waterPacked,
      borderSegments,
      regionLabelSamples,
      mapImageData,
      mapImagePixels,
      maxRegionId,
      mapDirty: true,
      centers,
    };
  }

  async function enterGame(map, scenario, playerCountry, restoredState = null, protectedRussianRegionIds = null) {
    setLoadingProgress(79, "Создаём игровую карту…");
    gameData = buildRuntimeGameData(map, scenario, protectedRussianRegionIds);
    strategyState = restoredState ? restoreStrategyState(restoredState) : createInitialStrategyState(scenario, playerCountry);
    normalizeStrategyState(strategyState, scenario);
    settingsGameMode.value = strategyState.gameMode;
    enforceSpecialRelations(strategyState, scenario);
    activeTab = null;
    mapMode = "political";
    selectedEventId = null;
    expandedFocusId = null;
    relationMapMode = false;
    relationMapCountryId = Number(playerCountry.id);
    relationPair = null;
    updateRelationMapUi();
    setStrategyPanelFullscreen(false);
    gamePaused = true;
    gameSpeed = 1;
    gameMapCanvas.width = map.width;
    gameMapCanvas.height = map.height;
    gameOverlayCanvas.width = map.width;
    gameOverlayCanvas.height = map.height;
    armyTextLayer.setAttribute("viewBox", `0 0 ${map.width} ${map.height}`);
    armyTextLayer.replaceChildren();
    const mapAssetLoads = [];
    const loadMapAsset = (image, url) => new Promise((resolve) => {
      image.addEventListener("load", resolve, { once: true });
      image.addEventListener("error", resolve, { once: true });
      image.src = url;
      if (image.complete) resolve();
    });
    soldierImage = new Image();
    mapAssetLoads.push(loadMapAsset(soldierImage, `assets/армия.png?v=${CACHE_VERSION}`));
    soldierImage.addEventListener("load", renderGameMap, { once: true });
    [["арта.png", "artilleryImage"], ["танки.png", "tankImage"], ["самолёты.png", "aircraftImage"], ["корабли.png", "shipImage"]].forEach(([fileName, property]) => {
      const image = new Image();
      mapAssetLoads.push(loadMapAsset(image, `assets/${fileName}?v=${CACHE_VERSION}`));
      image.addEventListener("load", renderGameMap, { once: true });
      if (property === "artilleryImage") artilleryImage = image;
      if (property === "tankImage") tankImage = image;
      if (property === "aircraftImage") aircraftImage = image;
      if (property === "shipImage") shipImage = image;
    });
    renderGameMap();
    setGameZoom(Math.min(1.5, 1100 / map.width, 720 / map.height));
    renderStrategyPanel();
    strategyContent.scrollTop = 0;
    renderAdministrativeNotifications();
    updateSettingsPlayerOptions();
    stopRealtimeClock();
    setWorldHidden(false);
    setLoadingProgress(91, "Загружаем изображения и отрисовываем карту…");
    await Promise.all(mapAssetLoads);
    renderGameMap();
    setLoadingProgress(98, "Завершаем подготовку мира…");
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    gameLoading.hidden = true;
    setLoadingProgress(100, "Мир готов");
    loadingScreen.hidden = true;
  }

  function setLoadingProgress(percent, status) {
    const value = Math.max(0, Math.min(100, Math.round(percent)));
    loadingStatus.textContent = status;
    loadingProgress.style.width = `${value}%`;
    loadingPercent.textContent = `${value}%`;
    loadingProgressBar.setAttribute("aria-valuenow", String(value));
  }

  function beginLoading(status) {
    loadingBackButton.hidden = true;
    loadingScreen.hidden = false;
    gameLoading.hidden = false;
    gameLoading.textContent = status;
    setLoadingProgress(3, status);
  }

  function preloadLoadingArtwork() {
    return new Promise((resolve) => {
      const artwork = new Image();
      artwork.addEventListener("load", resolve, { once: true });
      artwork.addEventListener("error", resolve, { once: true });
      artwork.src = `assets/loading-atlas.png?v=${CACHE_VERSION}`;
      if (artwork.complete) resolve();
    });
  }

  function failLoading(error, context) {
    const message = `${context}: ${error.message}`;
    gameLoading.textContent = message;
    loadingStatus.textContent = message;
    loadingBackButton.hidden = false;
    console.error(error);
  }

  function importSavesFromMainSite() {
    const mainOrigin = "https://gamestudio.su";
    const channel = "games-studio-save-transfer-v1";
    const nonce = typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}${Math.random().toString(16).slice(2)}`;
    const url = new URL("/save-transfer.html", mainOrigin);
    url.searchParams.set("game", "ashesofnations");
    url.searchParams.set("nonce", nonce);
    let transferWindow = null;
    let finished = false;
    let timeout = 0;

    const finish = (message, ok = false) => {
      if (finished) return;
      finished = true;
      window.removeEventListener("message", onMessage);
      window.clearTimeout(timeout);
      saveModalHint.textContent = message;
      if (ok) window.setTimeout(() => window.location.reload(), 350);
    };

    const onMessage = (event) => {
      const message = event.data;
      if (event.origin !== mainOrigin || event.source !== transferWindow || !message || message.channel !== channel || message.nonce !== nonce || message.game !== "ashesofnations") return;
      if (message.type === "ready") {
        transferWindow.postMessage({ channel, type: "request", game: "ashesofnations", nonce }, mainOrigin);
        return;
      }
      if (message.type !== "payload") return;

      const values = message.values && typeof message.values === "object" ? message.values : {};
      let autosave = null;
      let slots = [];
      let settings = null;
      try { autosave = JSON.parse(values[SAVE_STORAGE_KEY] || "null"); } catch { /* Invalid autosaves are ignored. */ }
      try { slots = JSON.parse(values[SAVE_SLOTS_STORAGE_KEY] || "[]"); } catch { /* Invalid slots are ignored. */ }
      try { settings = JSON.parse(values[SETTINGS_STORAGE_KEY] || "null"); } catch { /* Invalid settings are ignored. */ }
      const hasAutosave = Boolean(autosave?.strategyState && autosave?.scenario && autosave?.mapPath);
      const hasSlots = Array.isArray(slots) && slots.some((slot) => slot?.strategyState && slot?.scenario && slot?.mapPath);
      if (!hasAutosave && !hasSlots && !settings) {
        transferWindow.postMessage({ channel, type: "result", game: "ashesofnations", nonce, ok: false, message: "На основном сайте не найдены сохранения Ashes of Nations." }, mainOrigin);
        finish("На основном сайте не найдены сохранения Ashes of Nations.");
        return;
      }

      const localHasSaves = Boolean(savedGame()?.strategyState || savedSlots().length);
      if (localHasSaves && !window.confirm("На этом поддомене уже есть сохранения. Заменить их данными с основного сайта?")) {
        transferWindow.postMessage({ channel, type: "result", game: "ashesofnations", nonce, ok: false, message: "Вы оставили сохранения поддомена без изменений." }, mainOrigin);
        finish("Перенос отменён. Сохранения на поддомене не изменены.");
        return;
      }

      if (hasAutosave || hasSlots) {
        window.localStorage.removeItem(SAVE_STORAGE_KEY);
        window.localStorage.removeItem(SAVE_SLOTS_STORAGE_KEY);
        if (hasAutosave) window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(autosave));
        if (hasSlots) window.localStorage.setItem(SAVE_SLOTS_STORAGE_KEY, JSON.stringify(slots));
      }
      if (settings && !window.localStorage.getItem(SETTINGS_STORAGE_KEY)) {
        window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
      }
      transferWindow.postMessage({ channel, type: "result", game: "ashesofnations", nonce, ok: true }, mainOrigin);
      finish("Сохранения перенесены. Перезапускаем игру…", true);
    };

    window.addEventListener("message", onMessage);
    transferWindow = window.open(url.toString(), "games-studio-save-transfer", "popup,width=560,height=420");
    if (!transferWindow) {
      window.removeEventListener("message", onMessage);
      saveModalHint.textContent = "Браузер заблокировал окно переноса. Разрешите всплывающие окна и попробуйте ещё раз.";
      return;
    }
    timeout = window.setTimeout(() => finish("Не удалось соединиться с основным сайтом. Проверьте соединение и попробуйте ещё раз."), 60000);
  }

  async function startGame() {
    if (!selectedMap || !selectedScenario || !selectedCountry) return;
    void lockLandscapeOrientation();
    showScreen(gameScreen);
    beginLoading("Подготавливаем кампанию…");
    setWorldHidden(true);
    gameCountryName.textContent = selectedCountry.name;
    gameScenarioName.textContent = `${selectedScenario.name} · ${selectedScenario.year || ""}`;
    try {
      await new Promise((resolve) => requestAnimationFrame(resolve));
      setLoadingProgress(7, "Загружаем карту мира…");
      await preloadLoadingArtwork();
      const stamp = CACHE_VERSION;
      setLoadingProgress(12, "Загружаем карту и сценарий…");
      const [mapResponse, scenarioResponse] = await Promise.all([
        fetch(`${selectedMap.path}?v=${stamp}`, { cache: "force-cache" }),
        fetch(`${selectedScenario.path}?v=${stamp}`, { cache: "force-cache" }),
      ]);
      if (!mapResponse.ok || !scenarioResponse.ok) throw new Error("Не удалось загрузить файлы игры");
      const [map, scenario] = await Promise.all([mapResponse.json(), scenarioResponse.json()]);
      setLoadingProgress(43, "Подготавливаем данные мира…");
      applyFrenchFlagOverrides(scenario);
      const playerCountry = scenario.countries.find((country) => Number(country.id) === Number(selectedCountry.id)) || scenario.countries[0];
      setLoadingProgress(55, "Загружаем национальные фокусы…");
      await preloadScenarioFocusTrees(scenario);
      setLoadingProgress(68, "Подготавливаем исторические данные…");
      await preloadHistoricalTerritoryProfiles();
      await enterGame(map, scenario, playerCountry);
      if (!historicalViewerMode) saveGame("new-game");
    } catch (error) {
      failLoading(error, "Ошибка загрузки игры");
    }
  }

  async function startHistoricalViewer() {
    historicalViewerMode = true;
    tutorialCampaign = false;
    selectedMap = maps.find((map) => map.file === "мир.json") || { file: "мир.json", path: "maps/мир.json", name: "Мир" };
    selectedScenario = scenarios.find((scenario) => scenario.file === "Мир 1960.json") || { file: "Мир 1960.json", path: "scenarios/Мир 1960.json", name: "Мир 1960", year: 1960 };
    try {
      const response = await fetch(`${selectedScenario.path}?v=${CACHE_VERSION}`, { cache: "force-cache" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const scenario = await response.json();
      selectedCountry = scenario.countries.find((country) => country.name === "Швейцария");
      if (!selectedCountry) throw new Error("В сценарии 1960 не найдена Швейцария");
      await startGame();
      if (!gameData || !strategyState) return;
      gameScenarioName.textContent = "Мир 1960 · просмотр истории";
      startRealtimeClock();
      addLog({ text: "Запущен режим просмотра: сохранения отключены.", detail: "Время идёт автоматически; историческая хронология будет показана до 2026 года.", severity: "info" });
      renderStrategyPanel();
    } catch (error) {
      historicalViewerMode = false;
      console.error("Не удалось запустить режим просмотра истории.", error);
      window.alert("Не удалось запустить просмотр истории.");
    }
  }

  async function continueGame(saveOverride = null) {
    const save = saveOverride || savedGame();
    if (!save?.mapPath || !save?.scenario || !save?.strategyState) {
      updateContinueButton();
      return;
    }
    void lockLandscapeOrientation();
    showScreen(gameScreen);
    beginLoading("Загружаем сохранение…");
    setWorldHidden(true);
    try {
      await new Promise((resolve) => requestAnimationFrame(resolve));
      setLoadingProgress(7, "Подготавливаем сохранённую игру…");
      await preloadLoadingArtwork();
      setLoadingProgress(16, "Загружаем сохранённую карту…");
      const mapResponse = await fetch(`${save.mapPath}?v=${CACHE_VERSION}`, { cache: "force-cache" });
      if (!mapResponse.ok) throw new Error("Не удалось загрузить карту сохранения");
      const map = await mapResponse.json();
      const scenario = save.scenario;
      selectedMap = maps.find((mapItem) => mapItem.file === save.mapFile) || { file: save.mapFile, path: save.mapPath, name: map.name };
      selectedScenario = scenarios.find((scenarioItem) => scenarioItem.file === save.scenarioFile) || {
        file: save.scenarioFile,
        path: save.scenarioPath,
        name: save.scenarioName || scenario.name || "Сохраненный сценарий",
        year: scenario.year,
      };
      selectedCountry = scenario.countries.find((country) => Number(country.id) === Number(save.selectedCountryId)) || scenario.countries[0];
      gameCountryName.textContent = selectedCountry?.name || "Страна";
      gameScenarioName.textContent = `${selectedScenario.name} · ${scenario.year || ""}`;
      setLoadingProgress(55, "Загружаем национальные фокусы…");
      await preloadScenarioFocusTrees(scenario);
      setLoadingProgress(68, "Подготавливаем исторические данные…");
      await preloadHistoricalTerritoryProfiles();
      await enterGame(map, scenario, selectedCountry, save.strategyState, save.protectedRussianRegionIds);
      addLog(save.name ? `Загружен слот «${save.name}».` : "Партия загружена из автосохранения.");
      renderStrategyPanel();
    } catch (error) {
      failLoading(error, "Ошибка загрузки сохранения");
    }
  }

  mapsList.addEventListener("click", (event) => {
    ensureAudio();
    playSound("click");
    const card = event.target.closest(".map-card");
    if (!card) return;
    selectedMap = maps.find((map) => map.file === card.dataset.file) || null;
    selectedScenario = null;
    clearCountries();
    renderMaps();
    renderScenarios();
    updateSelection();
  });

  scenariosList.addEventListener("click", (event) => {
    ensureAudio();
    playSound("click");
    const card = event.target.closest(".scenario-card");
    if (!card) return;
    selectedScenario = scenarios.find((scenario) => scenario.file === card.dataset.file) || null;
    clearCountries();
    renderScenarios();
    updateSelection();
  });

  countriesList.addEventListener("click", (event) => {
    ensureAudio();
    playSound("click");
    const card = event.target.closest(".country-card");
    if (!card) return;
    selectedCountry = scenarioCountries.find((country) => String(country.id) === card.dataset.id) || null;
    renderCountries();
    updateSelection();
  });

  strategyTabs.addEventListener("click", (event) => {
    ensureAudio();
    const button = event.target.closest("button[data-tab]");
    if (!button) return;
    playSound("click");
    activeTab = activeTab === button.dataset.tab ? null : button.dataset.tab;
    if (activeTab !== "foreign" && relationMapMode) {
      exitRelationMapMode(false);
    }
    if (!activeTab) setStrategyPanelFullscreen(false);
    renderStrategyPanel();
  });

  strategyFullscreenButton.addEventListener("click", () => {
    ensureAudio();
    if (!activeTab) return;
    playSound("click");
    setStrategyPanelFullscreen(!strategyPanelFullscreen);
  });

  document.getElementById("mobileMapButton")?.addEventListener("click", () => {
    activeTab = null;
    setStrategyPanelFullscreen(false);
    renderStrategyPanel();
  });

  gameScreen.addEventListener("click", (event) => {
    ensureAudio();
    const closeDetails = event.target.closest("[data-close-focus-details]");
    if (closeDetails) {
      expandedFocusId = null;
      playSound("click");
      renderStrategyPanel();
      return;
    }
    const eventItem = event.target.closest("[data-event-id]");
    if (eventItem) {
      selectedEventId = eventItem.dataset.eventId;
      playSound("click");
      renderStrategyPanel();
      return;
    }
    const button = event.target.closest("button[data-action]");
    if (!button || button.disabled) return;
    playSound("click");
    const action = button.dataset.action;
    if (action === "recognition-select") { recognitionTargetKey = button.dataset.id; renderStrategyPanel(); }
    if (action === "recognition-toggle") {
      const entry = strategyState.recognition.entities.find((item) => item.key === button.dataset.id);
      if (entry) {
        const ids = new Set(entry.recognizedBy || []);
        if (ids.has(Number(strategyState.playerCountryId))) ids.delete(Number(strategyState.playerCountryId)); else ids.add(Number(strategyState.playerCountryId));
        entry.recognizedBy = [...ids];
        strategyState.recognition.history.push({ date: strategyState.date.toISOString().slice(0, 10), countryId: Number(strategyState.playerCountryId), countryName: currentPlayerCountry()?.name, action: ids.has(Number(strategyState.playerCountryId)) ? "признала" : "отозвала признание", entityName: entry.name });
        addLog(`${currentPlayerCountry()?.name || "Ваша страна"} ${ids.has(Number(strategyState.playerCountryId)) ? "признала" : "отозвала признание"}: ${entry.name}.`);
        renderGameMap(); renderStrategyPanel();
      }
    }
    if (action === "recognition-position") {
      const entry = strategyState.recognition.entities.find((item) => item.key === recognitionTargetKey);
      if (entry) {
        const position = document.getElementById("recognitionPosition")?.value || "";
        const field = entry.kind === "government" ? "governmentBy" : "territoryBy";
        if (position) entry[field][Number(strategyState.playerCountryId)] = position; else delete entry[field][Number(strategyState.playerCountryId)];
        strategyState.recognition.history.push({ date: strategyState.date.toISOString().slice(0, 10), countryId: Number(strategyState.playerCountryId), countryName: currentPlayerCountry()?.name, action: position ? "установила позицию" : "сняла позицию", entityName: entry.name, position });
        addLog(`${currentPlayerCountry()?.name || "Ваша страна"} установила позицию по досье «${entry.name}»${position ? `: ${position}` : ": нейтралитет"}.`);
        renderGameMap(); renderStrategyPanel();
      }
    }
    if (action === "accept-pmr-vassal") acceptTransnistriaVassalage();
    if (action === "proclaim-novorossiya") proclaimNovorossiya();
    if (action === "recognition-map") { recognitionMapPosition = document.getElementById("recognitionMapPosition")?.value || recognitionMapPosition; mapMode = "recognition"; renderGameMap(); renderStrategyPanel(); }
    if (action === "un-resolution") { submitUNResolution(document.getElementById("unResolutionEntity")?.value); renderStrategyPanel(); }
    if (action === "focus") startFocus(button.dataset.id);
    if (action === "decision") applyDomesticDecision(button.dataset.id);
    if (action === "form-nation") formNation(button.dataset.id);
    if (action === "ideology") changeIdeology(document.getElementById("ideologySelect")?.value);
    if (action === "democracy-campaign") democracyCampaign();
    if (action === "democracy-reform") democracyReform();
    if (action === "democracy-election") democracyElection(true);
    if (action === "regional-election-approve") decideRegionalElection(button.dataset.id, true);
    if (action === "regional-election-refuse") decideRegionalElection(button.dataset.id, false);
    if (action === "reform") enactReform(button.dataset.id);
    if (action === "law") enactLaw(button.dataset.id, document.getElementById(`law-${button.dataset.id}`)?.value);
    if (action === "advisor") hireAdvisor(button.dataset.id);
    if (action === "character") appointCharacter(button.dataset.id);
    if (action === "doctrine") chooseDoctrine(button.dataset.id);
    if (action === "improve") improveRelations(document.getElementById("foreignTarget")?.value);
    if (action === "set-tax") setTaxRate(document.getElementById("taxRateSelect")?.value);
    if (action === "relation-map") toggleRelationMapMode();
    if (action === "map-mode") {
      mapMode = button.dataset.id || "political";
      if (mapMode === "relations") {
        relationMapMode = true;
        relationMapCountryId = relationMapCountryId || strategyState.playerCountryId;
        updateRelationMapUi();
      } else if (relationMapMode && activeTab === "maps") {
        relationMapMode = false;
        relationPair = null;
        updateRelationMapUi();
      }
      renderGameMap();
      renderStrategyPanel();
    }
    if (action === "alliance") signAlliance(document.getElementById("foreignTarget")?.value);
    if (action === "trade") signTrade(document.getElementById("tradeTarget")?.value, document.getElementById("tradeCategory")?.value || "energy");
    if (action === "currency") changeCurrencyPolicy(document.getElementById("currencyPolicy")?.value);
    if (action === "sanction") imposeSanction(document.getElementById("sanctionTarget")?.value, document.getElementById("sanctionType")?.value);
    if (action === "lift-sanction") liftSanction(button.dataset.id);
    if (action === "seize-assets") seizeForeignAssets(document.getElementById("assetOwner")?.value);
    if (action === "war") declareWar(document.getElementById("warTarget")?.value, document.getElementById("warGoal")?.value);
    if (action === "naval-blockade") setNavalMission("blockade", document.getElementById("navalTarget")?.value, document.getElementById("navalZone")?.value);
    if (action === "naval-escort") setNavalMission("escort", document.getElementById("navalTarget")?.value, document.getElementById("navalZone")?.value);
    if (action === "naval-clear") clearNavalMission();
    if (action === "map-country-diplomacy") {
      activeTab = "foreign";
      relationMapCountryId = Number(button.dataset.id);
      renderStrategyPanel();
    }
    if (action === "map-country-war") declareWar(button.dataset.id);
    if (action === "occupy") occupyEnemyRegion(document.getElementById("warTarget")?.value);
    if (action === "open-peace") openPeaceConference();
    if (action === "schedule-peace") schedulePeaceConference();
    if (action === "invite-peace-mediator") invitePeaceMediator(document.getElementById("peaceMediator")?.value || "un");
    if (action === "add-peace-demand") addPlayerPeaceDemand(document.getElementById("peaceDemandType")?.value, document.getElementById("peaceTarget")?.value, selectedPeaceRegionIds(), document.getElementById("peaceRecognitionEntity")?.value, document.getElementById("peaceRecognitionPosition")?.value);
    if (action === "finalize-peace") finalizePeaceConference();
    if (action === "demand-capitulation") demandCapitulation(button.dataset.id);
    if (action === "make-subject") makeSubject(button.dataset.id, button.dataset.subjectType);
    if (action === "manage-subject") manageSubject(document.getElementById("subjectTarget")?.value, { name: document.getElementById("subjectName")?.value, flag: document.getElementById("subjectFlag")?.value, capitalRegionId: document.getElementById("subjectCapital")?.value, ideology: document.getElementById("subjectIdeology")?.value });
    if (action === "subject-policy") setSubjectPolicy(document.getElementById("subjectTarget")?.value, { autonomy: document.getElementById("subjectAutonomy")?.value, armyDemand: document.getElementById("subjectArmyDemand")?.value });
    if (action === "annex-subject") annexSubject(document.getElementById("subjectTarget")?.value);
    if (action === "government-exile") formGovernmentInExile(currentPlayerCountry());
    if (action === "nuclear-deterrence") nuclearDeterrence(document.getElementById("warTarget")?.value);
    if (action === "invite-war") inviteToWar(document.getElementById("inviteTarget")?.value, document.getElementById("inviteEnemy")?.value);
    if (action === "join-war") joinWarOnSide(document.getElementById("joinWarSide")?.value);
    if (action === "access") requestAccess(document.getElementById("treatyTarget")?.value);
    if (action === "visa") signVisaFree(document.getElementById("treatyTarget")?.value);
    if (action === "base") requestForeignBase(document.getElementById("treatyTarget")?.value, document.getElementById("baseRegion")?.value, document.getElementById("baseType")?.value);
    if (action === "claim") {
      const regionId = Number(document.getElementById("claimRegion")?.value);
      const owner = ownerOfRegion(regionId);
      createTerritorialClaim(owner?.id, regionId);
    }
    if (action === "non-aggression") signNonAggression(document.getElementById("treatyTarget")?.value, document.getElementById("nonAggressionMonths")?.value);
    if (action === "guarantee") guaranteeIndependence(document.getElementById("treatyTarget")?.value);
    if (action === "security-guarantee") giveSecurityGuarantees(document.getElementById("treatyTarget")?.value);
    if (action === "ultimatum") issueUltimatum(document.getElementById("pressureTarget")?.value);
    if (action === "ceasefire") offerCeasefire(document.getElementById("pressureTarget")?.value);
    if (action === "operation") startOperation(document.getElementById("operationType")?.value, document.getElementById("operationTarget")?.value);
    if (action === "army-minister") appointArmyMinister(document.getElementById("armyMinister")?.value);
    if (action === "recruit") recruitArmies(document.getElementById("recruitRegion")?.value, document.getElementById("recruitCount")?.value);
    if (action === "recruit-deploy") recruitAndDeployArmy(document.getElementById("deployRecruitRegion")?.value, document.getElementById("deployTargetCountry")?.value, document.getElementById("deployRecruitCount")?.value);
    if (action === "recruit-selected") recruitArmies(strategyState.selectedRegionId || currentPlayerCountry()?.capitalRegionId, document.getElementById("selectedRecruitCount")?.value);
    if (action === "move-army") moveArmy(button.dataset.id, button.dataset.targetId || strategyState.selectedRegionId);
    if (action === "integrate") integrateOccupation(button.dataset.id);
    if (action === "release-occupation") releaseSelectedOccupation(button.dataset.id);
    if (action === "proclaim-occupation-country") createOccupationCountry(button.dataset.id, button.dataset.preset);
    if (action === "construction") startConstruction(document.getElementById("constructionProject")?.value, button.dataset.id);
    if (action === "create-admin-unit") createAdministrativeUnit();
    if (action === "save-admin-unit") saveAdministrativeUnit();
    if (action === "add-admin-member") addAdministrativeMember();
    if (action === "remove-admin-member") removeAdministrativeMember(button.dataset.id);
    if (action === "appoint-governor") appointGovernor(button.dataset.id, document.getElementById("governorEducation")?.value, document.getElementById("governorPolicy")?.value);
    if (action === "occupation-policy") setOccupationPolicy(button.dataset.id, document.getElementById("occupationPolicyMode")?.value);
    if (action === "occupation-garrison") addOccupationGarrison(button.dataset.id);
    if (action === "org-action") runOrganizationAction(button.dataset.org, button.dataset.id);
    if (action === "select-region") {
      strategyState.selectedRegionId = Number(document.getElementById("regionPicker")?.value || currentPlayerCountry()?.capitalRegionId);
      renderStrategyPanel();
    }
    if (action === "select-map-region") {
      strategyState.selectedRegionId = Number(button.dataset.id || currentPlayerCountry()?.capitalRegionId);
      renderGameMap();
      renderStrategyPanel();
    }
    if (action === "prod-minus") setProductionLine(button.dataset.id, -1);
    if (action === "prod-plus") setProductionLine(button.dataset.id, 1);
    if (action === "save-design") saveEquipmentDesign(button.dataset.kind);
    if (action === "research") startResearch(button.dataset.id);
    if (action === "nuclear-program") enableNuclearProgram();
    if (action === "nuclear-reactor") buildNuclearReactor();
    if (action === "nuclear-warhead") buildNuclearWarhead();
    if (action === "fix-logistics") fixLogistics();
  });

  peaceBackButton.addEventListener("click", () => {
    showScreen(gameScreen);
    activeTab = "wars";
    renderStrategyPanel();
  });
  window.addEventListener("resize", () => {
    if (peaceScreen.classList.contains("active") && strategyState?.peaceConference) renderPeace3D(strategyState.peaceConference);
  });
  peaceScreen.addEventListener("pointerdown", (event) => {
    if (event.target.closest("button, input, select, textarea, a, .peace-laptop")) return;
    peaceCameraDragging = true;
    peaceCameraPointer = { x: event.clientX, y: event.clientY };
    peaceScreen.setPointerCapture?.(event.pointerId);
    peace3dCanvas.classList.add("camera-dragging");
  });
  peaceScreen.addEventListener("pointermove", (event) => {
    if (!peaceCameraDragging) return;
    const dx = event.clientX - peaceCameraPointer.x;
    const dy = event.clientY - peaceCameraPointer.y;
    peaceCameraPointer = { x: event.clientX, y: event.clientY };
    peaceCameraYaw = Math.max(-70 * Math.PI / 180, Math.min(70 * Math.PI / 180, peaceCameraYaw + dx * 0.006));
    peaceCameraPitch = Math.max(-30 * Math.PI / 180, Math.min(30 * Math.PI / 180, peaceCameraPitch + dy * 0.006));
    if (strategyState?.peaceConference) renderPeace3D(strategyState.peaceConference);
  });
  const stopPeaceCameraDrag = () => { peaceCameraDragging = false; peace3dCanvas.classList.remove("camera-dragging"); };
  peaceScreen.addEventListener("pointerup", stopPeaceCameraDrag);
  peaceScreen.addEventListener("pointercancel", stopPeaceCameraDrag);

  peaceScreen.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-peace-action]");
    if (!button || button.disabled) return;
    ensureAudio();
    playSound("click");
    const action = button.dataset.peaceAction;
    if (action === "respond") respondToPeaceDemand(button.dataset.index, button.dataset.accepted === "true");
    if (action === "add") addPlayerPeaceDemand(document.getElementById("peaceDemandType")?.value, document.getElementById("peaceTarget")?.value, selectedPeaceRegionIds(), document.getElementById("peaceRecognitionEntity")?.value, document.getElementById("peaceRecognitionPosition")?.value);
    if (action === "submit") submitPeaceOffer();
    if (action === "sign") {
      const venue = document.getElementById("peaceVenue");
      if (strategyState?.peaceConference && venue) strategyState.peaceConference.venueRegionId = Number(venue.value) || null;
      const pactExpiry = document.getElementById("peaceNonAggressionExpires")?.value;
      if (strategyState?.peaceConference && pactExpiry) strategyState.peaceConference.nonAggressionExpires = pactExpiry;
      const title = document.getElementById("peaceTitle")?.value?.trim();
      if (strategyState?.peaceConference && title) strategyState.peaceConference.title = title;
      finalizePeaceConference();
    }
    if (action === "map") { peaceLaptopMapVisible = true; renderPeaceSigningScreen(); }
    if (action === "close-map") { peaceLaptopMapVisible = false; renderPeaceSigningScreen(); }
    if (action === "schedule") schedulePeaceConference();
  });

  strategyContent.addEventListener("dblclick", (event) => {
    ensureAudio();
    if (event.target.closest("button")) return;
    const card = event.target.closest(".focus-card[data-focus-id]");
    if (!card) return;
    expandedFocusId = expandedFocusId === card.dataset.focusId ? null : card.dataset.focusId;
    playSound("click");
    renderStrategyPanel();
  });

  strategyContent.addEventListener("change", (event) => {
    if (event.target.id !== "adminUnitSelect") return;
    strategyState.selectedAdministrativeUnitId = event.target.value;
    renderStrategyPanel();
  });

  gameScreen.addEventListener("click", (event) => {
    const notification = event.target.closest("button[data-notification-id]");
    if (notification) {
      ensureAudio();
      playSound("click");
      openNotificationDetails(notification.dataset.notificationId);
      return;
    }
    if (event.target.closest("[data-close-notification]")) {
      document.getElementById("notificationDetails")?.remove();
      return;
    }
    const button = event.target.closest("button[data-admin-request]");
    if (!button) return;
    ensureAudio();
    playSound("click");
    decideAdministrativeRequest(button.dataset.id, button.dataset.adminRequest === "approve");
  });

  playButton.addEventListener("click", () => {
    ensureAudio();
    playSound("click");
    historicalViewerMode = false;
    showScreen(setupScreen);
  });
  howToPlayButton.addEventListener("click", () => {
    ensureAudio();
    playSound("click");
    void startTutorialCampaign();
  });
  gameGuideButton.addEventListener("click", () => {
    ensureAudio();
    playSound("click");
    tutorialCampaign = false;
    openTutorial(0);
  });
  tutorialClose.addEventListener("click", closeTutorial);
  tutorialModal.addEventListener("click", (event) => {
    if (event.target === tutorialModal) closeTutorial();
  });
  tutorialBack.addEventListener("click", () => {
    tutorialStep = Math.max(0, tutorialStep - 1);
    renderTutorial();
  });
  tutorialNext.addEventListener("click", () => {
    if (tutorialStep >= TUTORIAL_STEPS.length - 1) {
      closeTutorial();
      return;
    }
    tutorialStep += 1;
    renderTutorial();
  });
  tutorialAction.addEventListener("click", () => {
    const tab = tutorialAction.dataset.tab;
    if (!tab || !gameData || !strategyState) return;
    activeTab = tab;
    closeTutorial();
    renderStrategyPanel();
  });
  continueButton?.addEventListener("click", () => {
    ensureAudio();
    playSound("click");
    continueGame();
  });
  savesButton?.addEventListener("click", () => openSaveDialog("load"));
  importMainSiteSavesButton?.addEventListener("click", importSavesFromMainSite);
  saveSlotButton?.addEventListener("click", () => openSaveDialog("save"));
  saveModalClose?.addEventListener("click", closeSaveDialog);
  saveSlotConfirm?.addEventListener("click", () => {
    if (saveNamedSlot(saveSlotName?.value)) {
      playSound("save");
      renderSaveDialog();
      closeSaveDialog();
    }
  });
  saveSlotsList?.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-save-action]");
    if (!button) return;
    const index = button.dataset.index;
    if (button.dataset.saveAction === "delete") deleteSaveSlot(index);
    if (button.dataset.saveAction === "overwrite") {
      const slot = savedSlots()[Number(index)];
      if (slot && saveNamedSlot(slot.name)) {
        playSound("save");
        renderSaveDialog();
      }
    }
    if (button.dataset.saveAction === "load") {
      const save = index === "auto" ? savedGame() : savedSlots()[Number(index)];
      if (!save) return;
      closeSaveDialog();
      void continueGame(save);
    }
  });
  backButton.addEventListener("click", () => {
    ensureAudio();
    playSound("click");
    showScreen(mainScreen);
  });
  leaveGameButton.addEventListener("click", () => {
    ensureAudio();
    playSound("click");
    stopRealtimeClock();
    saveGame("leave-menu");
    strategyState = null;
    gameData = null;
    tutorialCampaign = false;
    historicalViewerMode = false;
    relationMapMode = false;
    relationMapCountryId = null;
    relationPair = null;
    updateRelationMapUi();
    updateSettingsPlayerOptions();
    showScreen(mainScreen);
    updateContinueButton();
  });
  gameZoomOut.addEventListener("click", () => {
    ensureAudio();
    playSound("click");
    setGameZoom(gameZoom - 0.25);
  });
  gameZoomIn.addEventListener("click", () => {
    ensureAudio();
    playSound("click");
    setGameZoom(gameZoom + 0.25);
  });
  gameMapViewport.addEventListener("pointerdown", handleMapPointerDown);
  window.addEventListener("pointermove", handleMapPointerMove);
  window.addEventListener("pointerup", handleMapPointerEnd);
  window.addEventListener("pointercancel", (event) => handleMapPointerEnd(event, true));
  gameMapViewport.addEventListener("scroll", wrapMapScroll);
  gameMapViewport.addEventListener("click", selectRegionFromMap);
  gameMapViewport.addEventListener("contextmenu", inspectRelationPairFromMap);
  document.addEventListener("click", (event) => {
    if (!relationMapMode) return;
    const button = event.target.closest("button");
    if (!button || button.id === "relationMapBackButton" || button.dataset.action === "relation-map") return;
    exitRelationMapMode(false);
  });
  nextTurnButton.addEventListener("click", () => {
    ensureAudio();
    playSound("click");
    void advanceDay();
  });
  startGameButton.addEventListener("click", () => {
    ensureAudio();
    playSound("click");
    startGame();
  });
  loadingBackButton.addEventListener("click", () => {
    loadingScreen.hidden = true;
    showScreen(setupScreen);
  });
  settingsButton.addEventListener("click", () => {
    ensureAudio();
    playSound("click");
    openSettings();
  });
  gameSettingsButton.addEventListener("click", openSettings);
  settingsClose.addEventListener("click", closeSettings);
  settingsModal.addEventListener("click", (event) => {
    if (event.target === settingsModal) closeSettings();
  });
  settingsLanguage.addEventListener("change", () => {
    userSettings.language = settingsLanguage.value;
    saveUserSettings();
    applyLanguage();
    updateSettingsPlayerOptions();
  });
  settingsSmoothing.addEventListener("change", () => {
    userSettings.smoothing = settingsSmoothing.value;
    saveUserSettings();
    applySmoothing();
  });
  settingsPoliticalMap.addEventListener("change", () => {
    userSettings.politicalMap = settingsPoliticalMap.value;
    saveUserSettings();
    syncPoliticalMapOptions();
    if (gameData && mapMode === "political") renderGameMap();
  });
  settingsGameMode.addEventListener("change", () => {
    const mode = settingsGameMode.value === "focus" ? "focus" : "historical";
    userSettings.gameMode = mode;
    saveUserSettings();
    if (!strategyState || !gameData || historicalViewerMode) return;
    strategyState.gameMode = mode;
    addLog(mode === "focus" ? "Включён фокусный режим: страны действуют по национальным фокусам." : "Включён исторический режим: активен календарь событий.");
    renderStrategyPanel();
    saveGame("game-mode");
  });
  document.querySelectorAll("[data-map-display]").forEach((button) => {
    button.addEventListener("click", () => {
      settingsPoliticalMap.value = button.dataset.mapDisplay;
      settingsPoliticalMap.dispatchEvent(new Event("change", { bubbles: true }));
    });
  });
  settingsFullscreen.addEventListener("click", toggleFullscreen);
  mobileFullscreenAccept?.addEventListener("click", async () => {
    try {
      const entered = await requestFullscreenMode();
      if (entered) closeMobileFullscreenPrompt();
      else {
        const text = document.getElementById("mobileFullscreenText");
        if (text) text.textContent = "Этот браузер не даёт сайту включить fullscreen. Добавьте игру на экран Домой и запустите её оттуда.";
      }
    } catch (error) {
      console.warn("Не удалось включить полноэкранный режим.", error);
    }
  });
  mobileFullscreenClose?.addEventListener("click", () => closeMobileFullscreenPrompt());
  mobileFullscreenLater?.addEventListener("click", () => closeMobileFullscreenPrompt());
  document.addEventListener("fullscreenchange", () => {
    if (document.fullscreenElement) closeMobileFullscreenPrompt(false);
  });
  settingsApplyPlayer.addEventListener("click", () => {
    ensureAudio();
    playSound("click");
    switchPlayerCountry();
  });

  applyUserSettings();
  renderMaps();
  renderScenarios();
  renderCountries();
  updateSelection();
  updateContinueButton();
  loadCatalogs();
  window.setInterval(loadCatalogs, CATALOG_REFRESH_MS);
  window.setTimeout(showMobileFullscreenPrompt, 900);
})();
