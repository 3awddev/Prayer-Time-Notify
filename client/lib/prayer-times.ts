// Prayer Times Calculation Library
// Based on the calculation methods from Islamic Finder and other sources

export interface PrayerTime {
  name: string;
  time: Date;
  displayTime: string;
}

export interface PrayerTimesResult {
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
}

export type CalculationMethod = 
  | 'MWL'      // Muslim World League
  | 'ISNA'     // Islamic Society of North America
  | 'Egypt'    // Egyptian General Authority of Survey
  | 'Makkah'   // Umm al-Qura University, Makkah
  | 'Karachi'  // University of Islamic Sciences, Karachi
  | 'Tehran'   // Institute of Geophysics, Tehran
  | 'Jafari';  // Shia Ithna Ashari

interface MethodParams {
  fajrAngle: number;
  ishaAngle: number;
  ishaMinutes?: number;
  maghribMinutes?: number;
}

const CALCULATION_METHODS: Record<CalculationMethod, MethodParams> = {
  MWL: { fajrAngle: 18, ishaAngle: 17 },
  ISNA: { fajrAngle: 15, ishaAngle: 15 },
  Egypt: { fajrAngle: 19.5, ishaAngle: 17.5 },
  Makkah: { fajrAngle: 18.5, ishaAngle: 0, ishaMinutes: 90 },
  Karachi: { fajrAngle: 18, ishaAngle: 18 },
  Tehran: { fajrAngle: 17.7, ishaAngle: 14, maghribMinutes: 4.5 },
  Jafari: { fajrAngle: 16, ishaAngle: 14 },
};

// Convert degrees to radians
function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

// Convert radians to degrees
function toDegrees(radians: number): number {
  return (radians * 180) / Math.PI;
}

// Calculate Julian Date
function getJulianDate(date: Date): number {
  let year = date.getFullYear();
  let month = date.getMonth() + 1;
  const day = date.getDate();

  if (month <= 2) {
    year = year - 1;
    month = month + 12;
  }

  const A = Math.floor(year / 100);
  const B = 2 - A + Math.floor(A / 4);

  return (
    Math.floor(365.25 * (year + 4716)) +
    Math.floor(30.6001 * (month + 1)) +
    day +
    B -
    1524.5
  );
}

// Calculate Sun's position
function getSunPosition(julianDate: number): { declination: number; equationOfTime: number } {
  const D = julianDate - 2451545.0;
  const g = 357.529 + 0.98560028 * D;
  const q = 280.459 + 0.98564736 * D;
  const L = q + 1.915 * Math.sin(toRadians(g)) + 0.020 * Math.sin(toRadians(2 * g));

  const e = 23.439 - 0.00000036 * D;
  const RA = toDegrees(Math.atan2(Math.cos(toRadians(e)) * Math.sin(toRadians(L)), Math.cos(toRadians(L)))) / 15;

  const declination = toDegrees(Math.asin(Math.sin(toRadians(e)) * Math.sin(toRadians(L))));
  const equationOfTime = q / 15 - RA;

  return { declination, equationOfTime };
}

// Calculate time for a given angle
function getTimeForAngle(
  angle: number,
  latitude: number,
  declination: number,
  direction: 'ccw' | 'cw'
): number {
  const latRad = toRadians(latitude);
  const decRad = toRadians(declination);
  const angleRad = toRadians(angle);

  const cosHourAngle =
    (Math.sin(angleRad) - Math.sin(latRad) * Math.sin(decRad)) /
    (Math.cos(latRad) * Math.cos(decRad));

  if (cosHourAngle > 1 || cosHourAngle < -1) {
    return NaN;
  }

  const hourAngle = toDegrees(Math.acos(cosHourAngle)) / 15;
  return direction === 'ccw' ? hourAngle : -hourAngle;
}

// Calculate Asr time (Shafi'i method: shadow = object height + shadow at noon)
function getAsrTime(
  latitude: number,
  declination: number,
  shadowFactor: number = 1
): number {
  const latRad = toRadians(latitude);
  const decRad = toRadians(declination);

  const angle = -toDegrees(
    Math.atan(1 / (shadowFactor + Math.tan(latRad - decRad)))
  );

  return getTimeForAngle(angle, latitude, declination, 'cw');
}

// Main calculation function
export function calculatePrayerTimes(
  date: Date,
  latitude: number,
  longitude: number,
  timezone: number,
  method: CalculationMethod = 'ISNA'
): PrayerTimesResult {
  const methodParams = CALCULATION_METHODS[method];
  const julianDate = getJulianDate(date);
  const { declination, equationOfTime } = getSunPosition(julianDate);

  // Base time (solar noon)
  const noon = 12 + timezone - longitude / 15 - equationOfTime;

  // Calculate each prayer time
  const fajrOffset = getTimeForAngle(-methodParams.fajrAngle, latitude, declination, 'ccw');
  const sunriseOffset = getTimeForAngle(-0.833, latitude, declination, 'ccw');
  const asrOffset = getAsrTime(latitude, declination);
  const maghribOffset = getTimeForAngle(-0.833, latitude, declination, 'cw');
  
  let ishaOffset: number;
  if (methodParams.ishaMinutes) {
    ishaOffset = maghribOffset + methodParams.ishaMinutes / 60;
  } else {
    ishaOffset = getTimeForAngle(-methodParams.ishaAngle, latitude, declination, 'cw');
  }

  // Create date objects for each prayer
  const createPrayerDate = (hours: number): Date => {
    const prayerDate = new Date(date);
    prayerDate.setHours(0, 0, 0, 0);
    const totalMinutes = hours * 60;
    prayerDate.setMinutes(totalMinutes);
    return prayerDate;
  };

  return {
    fajr: createPrayerDate(noon - fajrOffset),
    sunrise: createPrayerDate(noon - sunriseOffset),
    dhuhr: createPrayerDate(noon),
    asr: createPrayerDate(noon - asrOffset),
    maghrib: createPrayerDate(noon - maghribOffset),
    isha: createPrayerDate(noon - ishaOffset),
  };
}

// Format time for display
export function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

// Get all prayer times as array
export function getPrayerTimesArray(times: PrayerTimesResult): PrayerTime[] {
  return [
    { name: 'Fajr', time: times.fajr, displayTime: formatTime(times.fajr) },
    { name: 'Sunrise', time: times.sunrise, displayTime: formatTime(times.sunrise) },
    { name: 'Dhuhr', time: times.dhuhr, displayTime: formatTime(times.dhuhr) },
    { name: 'Asr', time: times.asr, displayTime: formatTime(times.asr) },
    { name: 'Maghrib', time: times.maghrib, displayTime: formatTime(times.maghrib) },
    { name: 'Isha', time: times.isha, displayTime: formatTime(times.isha) },
  ];
}

// Get next prayer
export function getNextPrayer(times: PrayerTimesResult): { name: string; time: Date; timeUntil: number } | null {
  const now = new Date();
  const prayers = getPrayerTimesArray(times).filter(p => p.name !== 'Sunrise');
  
  for (const prayer of prayers) {
    if (prayer.time > now) {
      return {
        name: prayer.name,
        time: prayer.time,
        timeUntil: prayer.time.getTime() - now.getTime(),
      };
    }
  }
  
  // If all prayers have passed, return Fajr of next day
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return {
    name: 'Fajr',
    time: times.fajr,
    timeUntil: 0,
  };
}

// Format countdown
export function formatCountdown(milliseconds: number): string {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m ${seconds}s`;
}

// Get Hijri date (approximate)
export function getHijriDate(date: Date): { day: number; month: string; year: number } {
  const hijriMonths = [
    'Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani',
    'Jumada al-Awwal', 'Jumada al-Thani', 'Rajab', 'Shaban',
    'Ramadan', 'Shawwal', 'Dhul Qadah', 'Dhul Hijjah'
  ];

  // Approximate conversion
  const julianDay = getJulianDate(date);
  const l = Math.floor(julianDay - 1948439.5) + 10632;
  const n = Math.floor((l - 1) / 10631);
  const l2 = l - 10631 * n + 354;
  const j = Math.floor((10985 - l2) / 5316) * Math.floor((50 * l2) / 17719) +
            Math.floor(l2 / 5670) * Math.floor((43 * l2) / 15238);
  const l3 = l2 - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
             Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
  const month = Math.floor((24 * l3) / 709);
  const day = l3 - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;

  return {
    day,
    month: hijriMonths[month - 1] || hijriMonths[0],
    year,
  };
}

// Calculate Qibla direction
export function calculateQiblaDirection(latitude: number, longitude: number): number {
  const kaabaLat = 21.4225;
  const kaabaLng = 39.8262;

  const latRad = toRadians(latitude);
  const lngRad = toRadians(longitude);
  const kaabaLatRad = toRadians(kaabaLat);
  const kaabaLngRad = toRadians(kaabaLng);

  const y = Math.sin(kaabaLngRad - lngRad);
  const x =
    Math.cos(latRad) * Math.tan(kaabaLatRad) -
    Math.sin(latRad) * Math.cos(kaabaLngRad - lngRad);

  let qibla = toDegrees(Math.atan2(y, x));
  if (qibla < 0) qibla += 360;

  return qibla;
}

// Calculate distance to Mecca
export function calculateDistanceToMecca(latitude: number, longitude: number): number {
  const kaabaLat = 21.4225;
  const kaabaLng = 39.8262;
  const R = 6371; // Earth's radius in km

  const lat1 = toRadians(latitude);
  const lat2 = toRadians(kaabaLat);
  const deltaLat = toRadians(kaabaLat - latitude);
  const deltaLng = toRadians(kaabaLng - longitude);

  const a =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLng / 2) * Math.sin(deltaLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}
