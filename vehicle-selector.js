const VehicleFitment = (() => {
  const makeDictionary = typeof VEHICLE_MAKE_ALIASES === 'undefined' ? {} : VEHICLE_MAKE_ALIASES;
  const modelDictionary = typeof VEHICLE_MODEL_ALIASES === 'undefined' ? {} : VEHICLE_MODEL_ALIASES;
  const modelCache = new Map();
  let allMakeEntries;
  let allModelEntries;

  /** Нормализует регистр, букву ё, дефисы и пробелы для поискового сравнения. */
  function normalize(value) {
    return String(value ?? '').toLocaleLowerCase('ru-RU').replace(/ё/g,'е').replace(/[‐‑‒–—-]/g,' ').replace(/\s+/g,' ').trim();
  }

  /** Возвращает отсортированный список всех марок справочника. */
  function brands() {
    return [...new Set(VEHICLE_FITMENT_RECORDS.map(record => record.make))].sort((a,b) => a.localeCompare(b,'ru'));
  }

  /** Возвращает двуязычную подпись марки для поля ввода и подсказок. */
  function makeLabel(make) {
    const russian = makeDictionary[make]?.[0];
    return russian ? `${make} / ${russian}` : make;
  }

  /** Возвращает модели марки с исходным идентификатором и кратким названием для интерфейса. */
  function models(make) {
    const unique = new Map();
    VEHICLE_FITMENT_RECORDS.filter(record => record.make === make).forEach(record => {
      if (!unique.has(record.model)) unique.set(record.model,{model:record.model,display:record.model_display});
    });
    return [...unique.values()].sort((a,b) => a.display.localeCompare(b.display,'ru'));
  }

  /** Возвращает двуязычную подпись модели для поля ввода и подсказок. */
  function modelLabel(make,model) {
    const entry = models(make).find(item => item.model === model);
    if (!entry) return model;
    const russian = modelDictionary[make]?.[model]?.[0];
    return russian ? `${entry.display} / ${russian}` : entry.display;
  }

  function makeEntries() {
    if (!allMakeEntries) {
      allMakeEntries = brands().map(make => {
        const label = makeLabel(make);
        const names = [make,label,...(makeDictionary[make] || [])];
        return {value:make,label,searchNames:names.map(normalize)};
      });
    }
    return allMakeEntries;
  }

  function modelEntries(make) {
    if (!modelCache.has(make)) {
      const makeNames = [make,makeLabel(make),...(makeDictionary[make] || [])];
      const entries = models(make).map(item => {
        const aliases = modelDictionary[make]?.[item.model] || [];
        const russian = aliases[0];
        const label = russian ? `${item.display} / ${russian}` : item.display;
        const names = [item.model,item.display,label,...aliases,...makeNames.flatMap(makeName => [ `${makeName} ${item.model}`,`${makeName} ${item.display}`,...aliases.map(alias => `${makeName} ${alias}`) ])];
        return {value:item.model,label,searchNames:names.map(normalize)};
      });
      modelCache.set(make,entries);
    }
    return modelCache.get(make);
  }

  function everyModelEntry() {
    if (!allModelEntries) allModelEntries = brands().flatMap(make => modelEntries(make));
    return allModelEntries;
  }

  function score(entry,query) {
    if (!entry) return Infinity;
    const terms = normalize(query).split(' ').filter(Boolean);
    if (!terms.length) return 0;
    let total = 0;
    for (const term of terms) {
      let best = Infinity;
      for (const name of entry.searchNames) {
        if (name === term) best = Math.min(best,0);
        else if (name.startsWith(term)) best = Math.min(best,1);
        else if (name.split(' ').some(word => word.startsWith(term))) best = Math.min(best,2);
        else if (name.includes(term)) best = Math.min(best,3);
      }
      if (best === Infinity) return Infinity;
      total += best;
    }
    return total;
  }

  function ranked(entries,query,limit) {
    return entries.map(entry => ({entry,rank:score(entry,query)})).filter(item => Number.isFinite(item.rank)).sort((a,b) => a.rank - b.rank || a.entry.label.localeCompare(b.entry.label,'ru') || a.entry.value.localeCompare(b.entry.value)).slice(0,limit).map(item => item.entry);
  }

  /** Возвращает до limit наиболее подходящих марок; необязательный allowedMakes ограничивает выбор. */
  function makeSuggestions(query,allowedMakes = null,limit = 30) {
    const allowed = allowedMakes === null ? null : new Set(allowedMakes);
    return ranked(makeEntries().filter(entry => !allowed || allowed.has(entry.value)),query,limit);
  }

  /** Возвращает до limit подходящих моделей марки; пустая марка ищет по всему каталогу. */
  function modelSuggestions(make,query,limit = 40) {
    return ranked(make ? modelEntries(make) : everyModelEntry(),query,limit);
  }

  function resolve(entries,value) {
    const query = normalize(value);
    if (!query) return '';
    const matches = [...new Set(entries.filter(entry => entry.searchNames.includes(query)).map(entry => entry.value))];
    return matches.length === 1 ? matches[0] : '';
  }

  /** Возвращает каноническую марку при точном совпадении с любым языком либо пустую строку. */
  function resolveMake(value) {
    return resolve(makeEntries(),value);
  }

  /** Возвращает каноническую модель марки при точном совпадении с любым языком либо пустую строку. */
  function resolveModel(make,value) {
    return resolve(modelEntries(make),value);
  }

  /** Проверяет частичный ручной запрос по исходному и русскому названию марки. */
  function matchesMake(make,query) {
    return Number.isFinite(score(makeEntries().find(entry => entry.value === make),query));
  }

  /** Проверяет частичный ручной запрос по исходному и русскому названию модели. */
  function matchesModel(make,model,query) {
    const entry = modelEntries(make).find(item => item.value === model);
    return Number.isFinite(score(entry,query));
  }

  /** Заполняет datalist двуязычными вариантами, сохраняя свободный ввод в связанном поле. */
  function fillSuggestions(datalist,suggestions) {
    datalist.replaceChildren(...suggestions.map(entry => {
      const option = document.createElement('option');
      option.value = entry.label;
      return option;
    }));
  }

  /** Возвращает исходные записи выбранной модели; при указании года учитывает диапазоны лет. */
  function matchingRecords(make,model,year) {
    return VEHICLE_FITMENT_RECORDS.filter(record => record.make === make && record.model === model && (!year || (year >= record.year_start && year <= record.year_end)));
  }

  /** Возвращает доступные годы модели по убыванию, раскрывая диапазоны источника. */
  function years(make,model) {
    const values = new Set();
    matchingRecords(make,model).forEach(record => {
      for (let year = record.year_start; year <= record.year_end; year++) values.add(year);
    });
    return [...values].sort((a,b) => b-a);
  }

  /** Возвращает отсортированные заводские диаметры в дюймах без дублей и неизвестных значений. */
  function diameters(make,model,year) {
    return [...new Set(matchingRecords(make,model,year).flatMap(record => record.wheel_diameters_inches))].sort((a,b) => a-b);
  }

  /** Возвращает уникальные варианты OE−2, OE−1, OE и OE+1; заводской статус имеет приоритет над расчётным. */
  function wheelOptions(make,model,year) {
    const factoryDiameters = diameters(make,model,year);
    const options = new Map();
    factoryDiameters.forEach(sourceDiameter => {
      [-2,-1,0,1].forEach(relativeOffset => {
        const d = sourceDiameter + relativeOffset;
        if (d <= 0) return;
        const isOe = factoryDiameters.includes(d);
        const candidate = {d,offset:isOe ? 0 : relativeOffset,isOe,sourceDiameter:isOe ? d : sourceDiameter};
        const existing = options.get(d);
        const betterOffset = existing && !existing.isOe && !candidate.isOe && Math.abs(candidate.offset) < Math.abs(existing.offset);
        if (!existing || candidate.isOe || betterOffset) options.set(d,candidate);
      });
    });
    return [...options.values()].sort((a,b) => a.d - b.d);
  }

  return {normalize,brands,models,makeLabel,modelLabel,makeSuggestions,modelSuggestions,resolveMake,resolveModel,matchesMake,matchesModel,fillSuggestions,matchingRecords,years,diameters,wheelOptions};
})();
