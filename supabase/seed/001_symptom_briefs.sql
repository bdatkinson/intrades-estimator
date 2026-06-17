-- Seed: 3 Symptom Briefs
-- Run after 001_job_estimator_schema.sql

INSERT INTO symptom_briefs (slug, symptom_name, customer_phrasings, trade_area, naive_first_assumption, assumptions_that_proved_false, risks_that_materialized, the_iceberg, confirm_before_you_quote, scope_commonly_omitted, diagnostic_questions)
VALUES (
  'sticking-door',
  'Sticking / binding door',
  ARRAY['back door sticks on the bottom','door won''t close right','have to slam it to latch','door rubs the frame','door sticks in summer'],
  'general',
  'The door swelled from humidity — plane the bottom edge.',
  '[{"belief":"It is just a swollen door, planing fixes it.","why_it_failed":"Planed 3mm off; two weeks later it bound again at the top corner. The real cause was the frame racking, not the slab. The plane job made a dry-season gap."},{"belief":"Loose hinge screws — drive them tight and done.","why_it_failed":"Top screws spun free in stripped jamb. The jamb was no longer plumb because the header had dropped. Tightening did nothing."}]',
  '[{"risk":"Door binding is a symptom of structural movement (settling, dropped header, foundation).","how_often":"Roughly 1 in 6 sticking door calls in older homes.","cost_or_time_blowout":"A $150 door adjustment exposed a $4,000+ foundation issue."},{"risk":"Stripped or rotted jamb behind the hinge.","how_often":"Common on exterior doors with past water intrusion.","cost_or_time_blowout":"Half-day jamb repair + paint not quoted; 3-4 hrs eaten."}]',
  'A sticking back door in a 1920s house was the door telling you the corner of the house was settling. The customer wanted a 1-hour fix; the honest finding was a foundation call.',
  ARRAY['Put a level on the door edges AND across the top of the frame — is the OPENING out of square, or just the slab fat?','Open and close it morning and afternoon — humidity swing tells swelling from structural.','Check hinge screws: do they bite, or spin? Spinning = jamb or framing problem.','Look for drywall cracks at upper corners of nearby doors or windows — the tell for settling.'],
  ARRAY['Repaint or refinish the planed edge (raw wood on exterior = rot in a year).','Return visit to confirm after a humidity swing.','Weatherstripping disturbed by the adjustment.'],
  ARRAY['Before you touch it: is this the DOOR that changed, or the HOUSE that moved? What would tell you which?','If you plane it today, what happens in six months when the weather flips?','What is the worst thing this sticking door could be a symptom of — and have you ruled it out?']
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO symptom_briefs (slug, symptom_name, customer_phrasings, trade_area, naive_first_assumption, assumptions_that_proved_false, risks_that_materialized, the_iceberg, confirm_before_you_quote, scope_commonly_omitted, diagnostic_questions)
VALUES (
  'leaky-faucet',
  'Dripping / leaking faucet',
  ARRAY['faucet drips','faucet leaks under the sink','dripping faucet keeps me up at night','water under the cabinet','slow drip from the spout'],
  'plumbing',
  'Worn washer or cartridge — swap it out.',
  '[{"belief":"It is just a worn washer, a $3 part.","why_it_failed":"Seat was pitted from mineral buildup; new washer leaked again in 48 hours. Needed a seat wrench and grinder — or full valve replacement."},{"belief":"Shutoff valves under sink will hold.","why_it_failed":"Original 1970s shutoffs were frozen; forcing them cracked the valve body. A $45 faucet job became a $400 shutoff replacement."}]',
  '[{"risk":"Corroded valve seat destroys washers — repair is cosmetic without seat resurfacing.","how_often":"2 in 5 older faucets with mineral-rich water supply.","cost_or_time_blowout":"Callback same week; now the customer questions your competence."},{"risk":"Water damage under the cabinet from slow leak — visible moisture means invisible mold.","how_often":"1 in 4 under-sink drip calls.","cost_or_time_blowout":"$300 faucet call becomes $2,000 cabinet floor and mold remediation."}]',
  'A just-replace-the-cartridge call found the supply line braided hose had a pinhole fracture behind the cabinet wall. The faucet was a distraction. The real job was inside the wall.',
  ARRAY['Turn the faucet fully on and off — does the drip STOP completely or just slow? If it slows but continues, the seat is pitted.','Inspect the shutoff valves before touching anything — can you actually shut the water off, or are they frozen?','Open the cabinet and shine a light on the base of the P-trap — is there existing water damage or active moisture?','Check the supply lines: braided stainless or original copper? Age matters.'],
  ARRAY['Shutoff valve replacement if valves are frozen or corroded (quote separately).','Supply line replacement (worn lines fail after nearby work disturbs them).','Cleanup of mineral deposits on seat (labor often not quoted).','Test run and 10-minute observation before leaving.'],
  ARRAY['Does the drip stop completely when you close the handle, or does it slow? What does that tell you about the seat?','What is behind that cabinet wall — and when did anyone last look?','If both shutoff valves fail when you try to turn them, what is your plan before you start disassembling the faucet?']
)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO symptom_briefs (slug, symptom_name, customer_phrasings, trade_area, naive_first_assumption, assumptions_that_proved_false, risks_that_materialized, the_iceberg, confirm_before_you_quote, scope_commonly_omitted, diagnostic_questions)
VALUES (
  'outlet-not-working',
  'Dead outlet / outlet not working',
  ARRAY['outlet not working','plug does not work','nothing happens when I plug in','outlets dead in the bedroom','outlet stopped working'],
  'electrical',
  'Tripped GFCI or breaker — reset it.',
  '[{"belief":"It is a tripped breaker — flip it back.","why_it_failed":"Breaker was not tripped. Outlet was downstream of a GFCI in the bathroom that had tripped silently. Twenty minutes of panel work before finding the real cause."},{"belief":"Replace the outlet and it will work.","why_it_failed":"Outlet tested fine with a meter. Problem was a loose neutral on the pigtail two outlets upstream — intermittent dropout, invisible with a basic test."}]',
  '[{"risk":"Loose neutral causes voltage fluctuations that damage electronics on the circuit.","how_often":"1 in 3 dead outlet calls in homes over 20 years old.","cost_or_time_blowout":"Customer laptop and TV already damaged — you are fixing the outlet into a situation where they blame you."},{"risk":"Aluminum wiring plus dead outlet equals fire hazard, not a maintenance call.","how_often":"Common in homes built 1965 to 1973.","cost_or_time_blowout":"Entire circuit must be remediated. $200 job becomes $1,500+."}]',
  'A dead outlet in a 1968 house was aluminum wiring with oxidized connections. The outlet itself was fine. What was not fine was the 50-year-old connection method that had been slowly arcing for months.',
  ARRAY['Check ALL GFCI outlets in the house — bathroom, kitchen, garage, exterior — for tripped status before diagnosing the outlet.','Identify the circuit breaker and toggle it deliberately — note whether it was already in the tripped position or if toggling reveals a weak breaker.','Use a non-contact voltage tester on the outlet AND on the wires before any disassembly.','Look at the wiring: is it silver-colored (aluminum) or copper? Aluminum changes everything.'],
  ARRAY['GFCI replacement if the upstream GFCI is original (test-reset cycles degrade over time).','Pigtail corrections if other outlets on the same circuit have loose connections.','Panel inspection note if breaker feels soft or will not hold.','Time to locate and test ALL downstream outlets on the circuit.'],
  ARRAY['Have you checked every GFCI in the house? Which rooms share a bathroom or kitchen wall with this outlet?','What year was this house built — and do you know what that means for the wiring?','If you fix this outlet and it dies again in 30 days, what does that tell you about where the real problem is?']
)
ON CONFLICT (slug) DO NOTHING;
