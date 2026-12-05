
/**
 * Geometría pura de la línea de tendencia.
 * Todas las coordenadas temporales utilizan segundos Unix.
 */

export function createTrendline(anchorOne, anchorTwo) {
  if (!anchorOne || !anchorTwo) {
    throw new Error("Se requieren dos puntos ancla.");
  }

  if (
    !Number.isFinite(anchorOne.time) ||
    !Number.isFinite(anchorTwo.time)
  ) {
    throw new Error("Los timestamps no son válidos.");
  }

  if (
    !Number.isFinite(anchorOne.price) ||
    !Number.isFinite(anchorTwo.price)
  ) {
    throw new Error("Los precios no son válidos.");
  }

  if (anchorTwo.time <= anchorOne.time) {
    throw new Error(
      "El segundo punto debe ser cronológicamente posterior al primero."
    );
  }

  const slopePerSecond =
    (anchorTwo.price - anchorOne.price) /
    (anchorTwo.time - anchorOne.time);

  const direction =
    anchorTwo.price > anchorOne.price
      ? "ALCISTA"
      : anchorTwo.price < anchorOne.price
        ? "BAJISTA"
        : "HORIZONTAL";

  return Object.freeze({
    anchorOne: Object.freeze({ ...anchorOne }),
    anchorTwo: Object.freeze({ ...anchorTwo }),
    slopePerSecond,
    direction,

    priceAt(time) {
      return anchorOne.price +
        slopePerSecond * (time - anchorOne.time);
    }
  });
}

/**
 * Genera puntos intermedios para la proyección de la línea.
 */
export function projectTrendline(
  line,
  endTime,
  stepSeconds,
  lastCandleTime
) {
  if (
    !line ||
    !Number.isFinite(endTime) ||
    !Number.isFinite(stepSeconds) ||
    stepSeconds <= 0 ||
    !Number.isFinite(lastCandleTime)
  ) {
    return [];
  }

  const points = [
    {
      time: line.anchorOne.time,
      value: line.anchorOne.price
    },
    {
      time: line.anchorTwo.time,
      value: line.anchorTwo.price
    }
  ];

  let time = Math.max(
    lastCandleTime,
    line.anchorTwo.time
  ) + stepSeconds;

  while (time < endTime) {
    points.push({
      time,
      value: line.priceAt(time)
    });

    time += stepSeconds;
  }

  if (endTime > lastCandleTime) {
    points.push({
      time: endTime,
      value: line.priceAt(endTime)
    });
  }

  return points;
}

/**
 * Distancia porcentual entre el rango High-Low y la línea.
 */
export function distanceFromCandleRangePct(candle, linePrice) {
  if (
    !candle ||
    !Number.isFinite(linePrice) ||
    linePrice <= 0 ||
    !Number.isFinite(candle.high) ||
    !Number.isFinite(candle.low)
  ) {
    return Infinity;
  }

  let distance = 0;

  if (linePrice < candle.low) {
    distance = candle.low - linePrice;
  } else if (linePrice > candle.high) {
    distance = linePrice - candle.high;
  }

  return (distance / linePrice) * 100;
}

/**
 * Comprueba si una vela está dentro de la tolerancia de contacto.
 */
export function isCandleContact(candle, linePrice, tolerancePct) {
  if (
    !Number.isFinite(tolerancePct) ||
    tolerancePct < 0
  ) {
    return false;
  }

  return (
    distanceFromCandleRangePct(candle, linePrice) <= tolerancePct
  );
}

/**
 * Clasifica la interacción de una vela con la línea:
 * CONTACTO: el rango High-Low atraviesa o alcanza la línea.
 * PROXIMIDAD: no toca la línea, pero está dentro de la tolerancia.
 * null: está fuera de la tolerancia.
 */
export function classifyCandleInteraction(
  candle,
  linePrice,
  tolerancePct
) {
  const distancePct = distanceFromCandleRangePct(
    candle,
    linePrice
  );

  if (
    !Number.isFinite(tolerancePct) ||
    tolerancePct < 0 ||
    !Number.isFinite(distancePct)
  ) {
    return {
      state: null,
      distancePct
    };
  }

  const contact =
    candle.low <= linePrice &&
    candle.high >= linePrice;

  if (contact) {
    return {
      state: "CONTACTO",
      distancePct: 0
    };
  }

  if (distancePct <= tolerancePct) {
    return {
      state: "PROXIMIDAD",
      distancePct
    };
  }

  return {
    state: null,
    distancePct
  };
}

/**
 * Calcula los límites superior e inferior de ruptura.
 *
 * thresholdPct se expresa en porcentaje:
 * 0.30 significa 0.30%.
 */
export function calculateBreakoutLevels(linePrice, thresholdPct) {
  if (
    !Number.isFinite(linePrice) ||
    linePrice <= 0 ||
    !Number.isFinite(thresholdPct) ||
    thresholdPct < 0
  ) {
    throw new Error("Parámetros de ruptura no válidos.");
  }

  const distance = thresholdPct / 100;

  return {
    upper: linePrice * (1 + distance),
    lower: linePrice * (1 - distance)
  };
}

/**
 * Detecta únicamente rupturas válidas según la dirección geométrica.
 *
 * Línea BAJISTA:
 *   Ruptura válida hacia arriba = LONG.
 *
 * Línea ALCISTA:
 *   Ruptura válida hacia abajo = SHORT.
 *
 * También exige que el cierre anterior estuviera en el lado
 * esperado de la línea. Así no confunde una posición existente
 * con un cruce nuevo.
 */
export function detectBreakout(
  candle,
  linePrice,
  thresholdPct,
  lineDirection,
  previousClose,
  previousLinePrice
) {
  const emptyResult = {
    potentialDirection: null,
    confirmedDirection: null,
    levels: null
  };

  if (
    !candle ||
    !Number.isFinite(candle.high) ||
    !Number.isFinite(candle.low) ||
    !Number.isFinite(candle.close) ||
    !Number.isFinite(previousClose) ||
    !Number.isFinite(linePrice) ||
    !Number.isFinite(previousLinePrice)
  ) {
    return emptyResult;
  }

  const levels = calculateBreakoutLevels(
    linePrice,
    thresholdPct
  );

  const previousLevels = calculateBreakoutLevels(
    previousLinePrice,
    thresholdPct
  );

  let direction = null;
  let crossedFromExpectedSide = false;
  let potential = false;
  let confirmed = false;

  if (lineDirection === "BAJISTA") {
    direction = "LONG";

    crossedFromExpectedSide =
      previousClose <= previousLevels.upper;

    potential =
      crossedFromExpectedSide &&
      candle.high >= levels.upper;

    confirmed =
      crossedFromExpectedSide &&
      candle.close >= levels.upper;

  } else if (lineDirection === "ALCISTA") {
    direction = "SHORT";

    crossedFromExpectedSide =
      previousClose >= previousLevels.lower;

    potential =
      crossedFromExpectedSide &&
      candle.low <= levels.lower;

    confirmed =
      crossedFromExpectedSide &&
      candle.close <= levels.lower;
  }

  // Las líneas horizontales no generan señales automáticas.
  if (!direction) {
    return {
      ...emptyResult,
      levels
    };
  }

  return {
    potentialDirection: potential ? direction : null,
    confirmedDirection: confirmed ? direction : null,
    levels
  };
}
