-- The days on which Início asks for each thing a person logs, such as
-- 'weight-mon'. Without a day, it is logged only when it happens.
alter table public.health_agreements add column ask_on text[] not null
  default '{weight-mon,weight-wed,weight-fri,
    sleep-mon,sleep-tue,sleep-wed,sleep-thu,sleep-fri,sleep-sat,sleep-sun,
    food-mon,food-tue,food-wed,food-thu,food-fri,food-sat,food-sun}'
  check (ask_on <@ array[
    'weight-mon', 'weight-tue', 'weight-wed', 'weight-thu', 'weight-fri', 'weight-sat', 'weight-sun',
    'sleep-mon', 'sleep-tue', 'sleep-wed', 'sleep-thu', 'sleep-fri', 'sleep-sat', 'sleep-sun',
    'food-mon', 'food-tue', 'food-wed', 'food-thu', 'food-fri', 'food-sat', 'food-sun',
    'workouts-mon', 'workouts-tue', 'workouts-wed', 'workouts-thu', 'workouts-fri', 'workouts-sat', 'workouts-sun',
    'pains-mon', 'pains-tue', 'pains-wed', 'pains-thu', 'pains-fri', 'pains-sat', 'pains-sun',
    'medicines-mon', 'medicines-tue', 'medicines-wed', 'medicines-thu', 'medicines-fri', 'medicines-sat', 'medicines-sun'
  ] and cardinality(ask_on) <= 42);

grant insert (ask_on), update (ask_on) on public.health_agreements to authenticated;
