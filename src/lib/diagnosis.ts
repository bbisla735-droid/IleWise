import type { DiagnosisResult, EquipmentCategory } from "./db";

export type Question = {
  id: string;
  prompt: string;
  options: string[];
};

export type CauseRule = {
  id: string;
  cause: string;
  keywords: string[];
  answerHints?: Record<string, string[]>;
  reasoning: string;
  steps: string[];
  expected: string;
  escalate: string;
  safety?: string;
};

type CategoryKnowledge = {
  questions: Question[];
  rules: CauseRule[];
};

const electricalWarning =
  "Do not open the equipment casing, touch exposed wires, or test live electrical parts. If you smell burning, see sparks, or feel tingling, stop and switch off at the mains if safe.";

const gasRefrigerantWarning =
  "Do not attempt to repair gas or refrigerant lines, and do not puncture or heat any part of the system. These require a qualified technician.";

const knowledge: Record<EquipmentCategory, CategoryKnowledge> = {
  Generator: {
    questions: [
      {
        id: "started",
        prompt: "Does the generator start at all when you try?",
        options: ["Yes, it starts", "No, it will not start", "It starts then stops"],
      },
      {
        id: "fuel",
        prompt: "Is there fresh fuel in the tank right now?",
        options: ["Yes, fresh fuel", "Yes, but fuel is old", "No / low fuel", "Not sure"],
      },
    ],
    rules: [
      {
        id: "gen-fuel",
        cause: "Fuel supply or stale fuel",
        keywords: ["start", "won't start", "not starting", "stopped", "dies", "fuel", "petrol"],
        answerHints: { fuel: ["No / low fuel", "Yes, but fuel is old", "Not sure"] },
        reasoning:
          "An engine that will not start, or stops shortly after starting, often has a fuel delivery problem. Old or contaminated fuel is common when a generator has been stored for a while.",
        steps: [
          "Confirm the fuel gauge or tank level with the generator switched off.",
          "If fuel has been stored for more than a few months, do not run the engine on it — arrange a fuel check.",
          "Check that the fuel cap vent is not blocked (visually only, with the engine off).",
        ],
        expected:
          "With fresh fuel and an open vent the engine should start normally and keep running.",
        escalate:
          "If fuel is fresh and the generator still will not start, or you suspect a blocked fuel line, contact a qualified generator technician.",
        safety: "Keep fuel away from flames and do not refuel while the engine is hot or running.",
      },
      {
        id: "gen-load",
        cause: "Overload or tripped protection",
        keywords: ["no power", "not powering", "trips", "shuts off", "output", "stops when", "load"],
        answerHints: { started: ["It starts then stops", "Yes, it starts"] },
        reasoning:
          "If the engine runs but connected appliances do not receive power, or it stops when appliances are plugged in, the load may exceed what the generator can supply or a protection device may have tripped.",
        steps: [
          "Switch the generator off and unplug all connected appliances.",
          "Look for any reset button or tripped breaker on the generator panel and reset it only with appliances disconnected.",
          "Restart with no load, then plug appliances in one at a time and note which one causes the problem.",
        ],
        expected:
          "The generator should run smoothly with no load and only trip when a specific heavy appliance is connected.",
        escalate:
          "If there is still no output with no load connected, stop using the generator and have the output checked by a qualified technician.",
        safety: electricalWarning,
      },
      {
        id: "gen-noise",
        cause: "Unusual engine noise or vibration",
        keywords: ["noise", "knocking", "vibration", "rattling", "loud", "smoke"],
        reasoning:
          "New knocking, rattling, or heavy vibration can indicate a mechanical problem that will get worse if the generator keeps running.",
        steps: [
          "Switch the generator off as soon as it is safe to do so.",
          "Note when the noise happens: at start, under load, or all the time.",
          "Do not continue running the generator while the noise is present.",
        ],
        expected: "A healthy generator runs with a steady, even sound.",
        escalate:
          "Arrange a technician visit before using the generator again. Continued running can cause serious damage.",
      },
    ],
  },
  "Inverter & Battery": {
    questions: [
      {
        id: "output",
        prompt: "What happens when you switch the inverter on?",
        options: ["Normal hum, no output", "Beeping or alarm", "Nothing at all", "It works briefly then stops"],
      },
      {
        id: "battery",
        prompt: "How does the battery look and how long does backup last?",
        options: ["Backup is much shorter than before", "Battery looks swollen or leaking", "Battery seems fine", "Not sure"],
      },
    ],
    rules: [
      {
        id: "inv-lowbattery",
        cause: "Low battery charge or reduced battery capacity",
        keywords: ["backup", "short", "drains", "low battery", "not lasting", "beep", "alarm"],
        answerHints: { battery: ["Backup is much shorter than before", "Not sure"] },
        reasoning:
          "A shorter backup time or a low-battery alarm can mean the battery is simply discharged, or that its capacity has reduced with age and use.",
        steps: [
          "Confirm the inverter is switched off before inspecting the battery area.",
          "Check that the battery terminals look clean and dry (visual check only).",
          "Note how long the inverter lasted on the last charge and whether this has changed over time.",
        ],
        expected:
          "A fully charged, healthy battery should provide roughly the backup time you normally get.",
        escalate:
          "If backup time keeps falling after a full charge, have the battery tested by a qualified technician.",
        safety: electricalWarning,
      },
      {
        id: "inv-overload",
        cause: "Overload or a connected appliance fault",
        keywords: ["trips", "stops", "no output", "not working", "shuts down", "overload"],
        answerHints: { output: ["It works briefly then stops", "Beeping or alarm"] },
        reasoning:
          "Many inverters shut down or alarm when the connected load is too high or when an appliance draws too much power at startup.",
        steps: [
          "Switch the inverter off and unplug all appliances.",
          "Restart with no load and confirm the inverter stays on.",
          "Reconnect appliances one at a time, starting with the smallest, and note which one causes the shutdown.",
        ],
        expected: "With no load the inverter should remain on without alarming.",
        escalate:
          "If it still shuts down with no appliances connected, stop using it and have it checked professionally.",
        safety: electricalWarning,
      },
      {
        id: "inv-battery-damage",
        cause: "Possible battery damage",
        keywords: ["swollen", "leaking", "bulging", "smell", "hot", "corrosion"],
        answerHints: { battery: ["Battery looks swollen or leaking"] },
        reasoning:
          "A swollen, leaking, or unusually hot battery is a safety concern and should not be used or charged.",
        steps: [
          "Do not touch leaking material and do not attempt to open the battery.",
          "Keep the area clear of children and pets.",
          "Switch off and disconnect power only if you can do so without touching damaged parts.",
        ],
        expected: "A healthy battery case is intact, dry, and not swollen.",
        escalate:
          "Contact a qualified battery technician or the supplier immediately. Do not continue using this battery.",
        safety: electricalWarning,
      },
    ],
  },
  "Refrigerator / Freezer": {
    questions: [
      {
        id: "power",
        prompt: "Is there any sign the refrigerator has power?",
        options: ["Light and sound are normal", "Light on but no sound", "No light, no sound", "Not sure"],
      },
      {
        id: "airflow",
        prompt: "How is the air flow inside the refrigerator?",
        options: ["Vents appear blocked by food", "Doors do not close tightly", "Everything looks clear", "Not sure"],
      },
    ],
    rules: [
      {
        id: "fridge-airflow",
        cause: "Blocked air vents or poor door seal",
        keywords: ["not cold", "warm", "not cooling", "freezer", "ice", "cooling", "temperature"],
        answerHints: { airflow: ["Vents appear blocked by food", "Doors do not close tightly", "Not sure"] },
        reasoning:
          "Cold air must circulate freely. Food blocking vents, a door that does not seal, or frequent door opening can stop the fridge from cooling properly even when the unit is running.",
        steps: [
          "Switch the appliance off at the socket before moving food or cleaning.",
          "Move food away from the air vents so air can circulate.",
          "Check that the door closes fully and that nothing is trapped in the seal.",
          "Allow several hours after restoring power for the temperature to settle.",
        ],
        expected: "After clearing the vents and sealing the door, the temperature should gradually return to normal.",
        escalate:
          "If the refrigerator still does not cool after these checks, contact a qualified appliance technician.",
        safety: gasRefrigerantWarning,
      },
      {
        id: "fridge-power",
        cause: "Power supply or outlet problem",
        keywords: ["no light", "off", "not working", "dead", "no power", "tripped"],
        answerHints: { power: ["No light, no sound", "Not sure"] },
        reasoning:
          "When there are no signs of power at all, the problem may be with the socket, plug, or tripped protection rather than the refrigerator itself.",
        steps: [
          "Check that the plug is firmly in the socket.",
          "Try a different known-working socket if one is available nearby.",
          "Look at your distribution board for a tripped breaker and reset it only if you are confident doing so.",
        ],
        expected: "The interior light should come on when the door is opened.",
        escalate:
          "If another appliance also has no power at that socket, contact a qualified electrician. If only the refrigerator is affected, contact an appliance technician.",
        safety: electricalWarning,
      },
      {
        id: "fridge-noise",
        cause: "Unusual noise or vibration",
        keywords: ["noise", "loud", "rattling", "buzzing", "vibrating"],
        reasoning:
          "A new loud or rattling sound can come from something loose near the appliance or from a component inside it. Changing sounds should be investigated.",
        steps: [
          "Check that the refrigerator is level and not touching other objects.",
          "Look for loose items on shelves or at the back that may be vibrating.",
          "Note whether the sound happens continuously or only at certain times.",
        ],
        expected: "A healthy refrigerator runs with a quiet, steady hum.",
        escalate:
          "If the noise is loud, new, or accompanied by leaking or overheating, stop using the unit and call a technician.",
        safety: gasRefrigerantWarning,
      },
    ],
  },
  "Air Conditioner": {
    questions: [
      {
        id: "ac-filter",
        prompt: "When was the air filter last cleaned?",
        options: ["Within the last month", "More than a month ago", "Never / not sure"],
      },
      {
        id: "ac-water",
        prompt: "Is any water leaking or dripping inside or outside?",
        options: ["Yes, inside", "Yes, outside only", "No water visible"],
      },
    ],
    rules: [
      {
        id: "ac-filter",
        cause: "Dirty or blocked air filter",
        keywords: ["not cooling", "warm", "weak air", "low airflow", "smell", "dust"],
        answerHints: { "ac-filter": ["More than a month ago", "Never / not sure"] },
        reasoning:
          "A clogged filter restricts airflow, reducing cooling and sometimes causing odours. It is one of the most common and safest things to check first.",
        steps: [
          "Switch the unit off at the socket before removing the filter.",
          "Remove the filter following the user manual and check for dust build-up.",
          "Clean it gently with water if the manual allows, let it dry fully, then refit it.",
        ],
        expected: "Airflow should feel stronger and the room should cool more effectively.",
        escalate:
          "If cooling does not improve after cleaning the filter, contact a qualified AC technician.",
        safety: electricalWarning,
      },
      {
        id: "ac-drain",
        cause: "Blocked drain or condensation issue",
        keywords: ["water", "dripping", "leaking", "wet", "damp"],
        answerHints: { "ac-water": ["Yes, inside"] },
        reasoning:
          "Air conditioners produce water as they cool. If the drain path is blocked, water can collect and drip inside the room.",
        steps: [
          "Switch the unit off at the socket.",
          "Check that the area around the indoor unit is dry and clear.",
          "Look for visible obstructions near the drain outlet without disassembling the unit.",
        ],
        expected: "Water should drain away without dripping into the room.",
        escalate:
          "Water leaking inside the room usually needs a technician to clear the drain safely.",
        safety: electricalWarning,
      },
      {
        id: "ac-power",
        cause: "Power or control problem",
        keywords: ["not turning on", "no power", "dead", "remote", "not responding"],
        reasoning:
          "If the unit does not respond at all, the cause may be the socket, the remote control, or the unit's electrical supply.",
        steps: [
          "Check that the plug is firmly connected and the socket has power using another appliance.",
          "Try the unit's own control buttons if it has them, to rule out the remote control.",
          "Replace remote batteries if they may be flat.",
        ],
        expected: "The unit should respond to its controls and begin running.",
        escalate:
          "If there is still no response, contact a qualified AC technician or electrician.",
        safety: electricalWarning,
      },
    ],
  },
  "Washing Machine": {
    questions: [
      {
        id: "wm-stage",
        prompt: "Where does the problem happen in the wash cycle?",
        options: ["It will not start", "It fills but does not wash", "It does not spin or drain", "Noise during the cycle"],
      },
      {
        id: "wm-door",
        prompt: "Is the door fully closed and the latch clicked?",
        options: ["Yes", "No / not sure", "The door seems stuck"],
      },
    ],
    rules: [
      {
        id: "wm-door",
        cause: "Door not latched correctly",
        keywords: ["not start", "won't start", "not starting", "door", "cycle"],
        answerHints: { "wm-door": ["No / not sure", "The door seems stuck"] },
        reasoning:
          "Washing machines will not start a cycle unless the door is securely locked. A door that is misaligned or stuck prevents the cycle from beginning.",
        steps: [
          "Switch the machine off at the socket.",
          "Open and firmly close the door, listening for the latch click.",
          "Check that clothing is not trapped in the door seal.",
        ],
        expected: "The door should lock and the cycle should begin when started.",
        escalate:
          "If the door will not close or the latch seems broken, contact an appliance technician.",
        safety: electricalWarning,
      },
      {
        id: "wm-drain",
        cause: "Blocked drain or filter",
        keywords: ["drain", "water", "spin", "not spinning", "standing water", "slow"],
        answerHints: { "wm-stage": ["It does not spin or drain"] },
        reasoning:
          "If water remains in the drum and the machine will not spin, the drain path or filter may be blocked. Many machines also refuse to spin when water has not drained.",
        steps: [
          "Switch off and unplug the machine before touching the drain area.",
          "Check the user manual for the location of the drain filter and any instructions for cleaning it.",
          "Look for coins, lint, or cloth around the filter area without forcing anything.",
        ],
        expected: "Water should drain away and the spin cycle should then run.",
        escalate:
          "If you are unsure about opening the filter, or water still will not drain, call a qualified appliance technician.",
        safety: electricalWarning,
      },
      {
        id: "wm-noise",
        cause: "Unbalanced load or loose item",
        keywords: ["noise", "knocking", "vibration", "loud", "banging"],
        answerHints: { "wm-stage": ["Noise during the cycle"] },
        reasoning:
          "Strong vibration or knocking often happens when the drum load is uneven or an item is caught between the drum and the seal.",
        steps: [
          "Pause the cycle and redistribute the clothes evenly around the drum.",
          "Check pockets for coins or keys before restarting.",
          "Confirm the machine is resting evenly on the floor.",
        ],
        expected: "A balanced load should spin with much less vibration and noise.",
        escalate:
          "If loud knocking continues with an even load, stop the machine and contact a technician.",
      },
    ],
  },
  "Water Pump": {
    questions: [
      {
        id: "pump-power",
        prompt: "Can you hear the pump running when it is switched on?",
        options: ["Yes, it hums", "No sound at all", "It clicks but does not run"],
      },
      {
        id: "pump-water",
        prompt: "Is there water available at the source (tank or borehole)?",
        options: ["Yes, plenty", "Low level", "Not sure"],
      },
    ],
    rules: [
      {
        id: "pump-source",
        cause: "Low or blocked water source",
        keywords: ["no water", "not pumping", "low pressure", "sucks", "dry", "air"],
        answerHints: { "pump-water": ["Low level", "Not sure"] },
        reasoning:
          "A pump cannot deliver water if the source level is too low or the intake is blocked. Running dry can damage the pump.",
        steps: [
          "Switch the pump off before checking the source.",
          "Confirm the water level in the tank or well is above the intake.",
          "Look for visible debris around the intake and clear it carefully.",
        ],
        expected: "With enough water at the source the pump should deliver a steady flow.",
        escalate:
          "If the source is fine but there is still no flow, contact a qualified pump technician.",
        safety: electricalWarning,
      },
      {
        id: "pump-power",
        cause: "Electrical supply or tripped protection",
        keywords: ["not working", "no sound", "dead", "trips", "no power", "not starting"],
        answerHints: { "pump-power": ["No sound at all", "It clicks but does not run"] },
        reasoning:
          "When the pump makes no sound, the issue may be the power supply, a switch, or a tripped protection device rather than the pump mechanism.",
        steps: [
          "Switch the pump off at the socket or isolator.",
          "Check that the plug and socket are dry and firmly connected.",
          "Look for a tripped breaker at the distribution board and reset it only if you are confident doing so.",
        ],
        expected: "The pump should start and produce its normal running sound.",
        escalate:
          "If power is present but the pump still does not run, stop trying and call a qualified technician.",
        safety: electricalWarning,
      },
      {
        id: "pump-noise",
        cause: "Air in the system or a mechanical fault",
        keywords: ["noise", "grinding", "rattling", "vibration", "loud"],
        reasoning:
          "A new grinding or rattling sound can indicate air in the line or a mechanical problem that needs inspection.",
        steps: [
          "Switch the pump off if the noise is loud or new.",
          "Note whether the noise started after the source ran low.",
          "Do not keep running the pump while it makes an abnormal sound.",
        ],
        expected: "A healthy pump runs with a steady, even sound and steady water flow.",
        escalate: "Contact a qualified pump technician before using the pump again.",
      },
    ],
  },
  Other: {
    questions: [
      {
        id: "other-power",
        prompt: "Does the equipment show any sign of power?",
        options: ["Yes", "No", "Not sure"],
      },
      {
        id: "other-change",
        prompt: "Did anything change before the problem started?",
        options: ["Power outage or surge", "Moved or cleaned recently", "Nothing noticeable"],
      },
    ],
    rules: [
      {
        id: "other-general",
        cause: "General power or setup issue",
        keywords: ["not working", "no power", "off", "stopped", "problem", "fault"],
        reasoning:
          "For equipment without a dedicated knowledge set, the safest first step is to check basic power and setup before assuming an internal fault.",
        steps: [
          "Switch the equipment off at the socket before inspecting it.",
          "Confirm the plug is secure and the socket has power using another appliance.",
          "Check the user manual for basic reset steps specific to your model.",
        ],
        expected: "The equipment should power on and behave as described in its manual.",
        escalate:
          "If basic checks do not help, contact the manufacturer or a qualified technician with the model number.",
        safety: electricalWarning,
      },
    ],
  },
};

export function getQuestions(category: EquipmentCategory): Question[] {
  return knowledge[category].questions;
}

export function diagnose(
  category: EquipmentCategory,
  problem: string,
  answers: Record<string, string>,
): DiagnosisResult[] {
  const text = problem.toLowerCase();
  const rules = knowledge[category].rules;

  const scored = rules.map((rule) => {
    let score = 0;
    for (const keyword of rule.keywords) {
      if (text.includes(keyword.toLowerCase())) score += 2;
    }
    if (rule.answerHints) {
      for (const [questionId, values] of Object.entries(rule.answerHints)) {
        if (answers[questionId] && values.includes(answers[questionId])) score += 3;
      }
    }
    return { rule, score };
  });

  const matched = scored.filter((item) => item.score > 0);
  const chosen = matched.length > 0 ? matched : [{ rule: rules[0], score: 0 }];
  const maxScore = Math.max(...chosen.map((item) => item.score));

  return chosen
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ rule, score }) => ({
      id: rule.id,
      cause: rule.cause,
      likelihood: score > 0 && score >= maxScore ? "more likely" : "possible",
      reasoning: rule.reasoning,
      steps: rule.steps,
      expected: rule.expected,
      escalate: rule.escalate,
      safety: rule.safety,
    }));
}
