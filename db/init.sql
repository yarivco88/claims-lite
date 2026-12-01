CREATE TABLE policies (
  id          SERIAL PRIMARY KEY,
  holder_name TEXT NOT NULL,
  country     TEXT NOT NULL,
  plan        TEXT NOT NULL,
  valid_from  DATE NOT NULL,
  valid_to    DATE NOT NULL
);

CREATE TABLE claims (
  id           SERIAL PRIMARY KEY,
  policy_id    INTEGER NOT NULL REFERENCES policies(id),
  kind         TEXT NOT NULL,
  amount_cents INTEGER NOT NULL,
  currency     TEXT NOT NULL DEFAULT 'USD',
  status       TEXT NOT NULL DEFAULT 'pending',
  note         TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO policies (holder_name, country, plan, valid_from, valid_to) VALUES
  ('Dana Levi',      'Portugal', 'Traveler Plus', '2026-11-01', '2026-12-20'),
  ('Marco Rossi',    'Italy',    'Traveler',      '2026-10-15', '2027-01-15'),
  ('Sofia Almeida',  'Spain',    'Family',        '2026-11-20', '2026-12-10'),
  ('Yoni Barak',     'Thailand', 'Traveler Plus', '2026-12-01', '2027-02-01');

INSERT INTO claims (policy_id, kind, amount_cents, currency, status, note, submitted_at) VALUES
  (1, 'Medical',        48250,  'EUR', 'approved', 'Clinic visit in Lisbon, fever',        now() - interval '6 days'),
  (1, 'Baggage delay',  12000,  'EUR', 'paid',     'Bag arrived 31h late',                 now() - interval '5 days'),
  (2, 'Medical',        215400, 'EUR', 'pending',  'Scooter accident, ER + x-ray',          now() - interval '2 days'),
  (2, 'Trip delay',     8900,   'EUR', 'rejected', 'Delay under the 4h threshold',          now() - interval '2 days'),
  (3, 'Medical',        31500,  'EUR', 'pending',  'Pharmacy, child ear infection',         now() - interval '1 day'),
  (3, 'Lost documents', 22000,  'EUR', 'pending',  'Passport replacement in Barcelona',     now() - interval '20 hours'),
  (4, 'Medical',        96750,  'USD', 'approved', 'Dengue test and treatment, Bangkok',    now() - interval '10 hours'),
  (4, 'Baggage loss',   140000, 'USD', 'pending',  'Checked bag never arrived',             now() - interval '3 hours');
