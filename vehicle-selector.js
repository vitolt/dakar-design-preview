const VehicleFitment = (() => {
  /** Возвращает отсортированный список всех марок справочника. */
  function brands() {
    return [...new Set(VEHICLE_FITMENT_RECORDS.map(record => record.make))].sort((a,b) => a.localeCompare(b,'ru'));
  }

  /** Возвращает модели марки с исходным идентификатором и кратким названием для интерфейса. */
  function models(make) {
    const unique = new Map();
    VEHICLE_FITMENT_RECORDS.filter(record => record.make === make).forEach(record => {
      if (!unique.has(record.model)) unique.set(record.model,{model:record.model,display:record.model_display});
    });
    return [...unique.values()].sort((a,b) => a.display.localeCompare(b.display,'ru'));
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

  return {brands,models,matchingRecords,years,diameters};
})();
