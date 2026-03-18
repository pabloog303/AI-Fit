export type StatCard = {
  label: string;
  value: string;
  trend: string;
};

export type WorkoutCard = {
  title: string;
  focus: string;
  duration: string;
  intensity: string;
};

export type MealCard = {
  title: string;
  calories: string;
  macros: string;
  time: string;
};

export const dashboardStats: StatCard[] = [
  { label: 'Adherencia semanal', value: '92%', trend: '+4% vs. semana pasada' },
  { label: 'Carga total', value: '18.4k', trend: '+1.2k volumen' },
  { label: 'Recuperación', value: 'Óptima', trend: 'HRV estable' },
  { label: 'Calorías objetivo', value: '2,320', trend: 'Déficit ligero' },
];

export const workouts: WorkoutCard[] = [
  {
    title: 'Upper Strength',
    focus: 'Pecho, espalda y hombro',
    duration: '55 min',
    intensity: 'RPE 8/10',
  },
  {
    title: 'Lower Power',
    focus: 'Glúteo, femoral y core',
    duration: '60 min',
    intensity: 'RPE 7.5/10',
  },
  {
    title: 'Conditioning',
    focus: 'Zone 2 + movilidad',
    duration: '35 min',
    intensity: 'Moderada',
  },
];

export const meals: MealCard[] = [
  {
    title: 'Desayuno funcional',
    calories: '540 kcal',
    macros: '38P / 52C / 18G',
    time: '07:30',
  },
  {
    title: 'Almuerzo recovery',
    calories: '710 kcal',
    macros: '48P / 66C / 24G',
    time: '13:00',
  },
  {
    title: 'Cena lean',
    calories: '620 kcal',
    macros: '44P / 40C / 22G',
    time: '20:30',
  },
];
