/* The intake questions, copied from the schema staging serves ("GLP-1 Beluga New", version 2).
   Wording, options, conditions, limits and safety rules are unchanged. Fields used only by the server were left out. */
window.STC = window.STC || {};
STC.schema = {
 "name": "GLP-1 Beluga New",
 "version": 2,
 "parts": [
  "Your goal",
  "About you",
  "Your health",
  "Finish"
 ],
 "steps": [
  {
   "slug": "goal",
   "part": 0,
   "title": "What would you like help with?",
   "nextLabel": "Continue",
   "htmlContent": "<div class=\"bn-welcome\"><div class=\"bn-welcome__copy\"><h1>What would you like help with?</h1></div><div class=\"bn-welcome__photo\" role=\"img\" aria-label=\"A smiling woman outdoors by the ocean\"></div></div>",
   "fields": [
    {
     "id": "field_bn_main_goal",
     "key": "main_goal",
     "type": "radio",
     "label": "What would you like help with?",
     "required": true,
     "showLabelInUi": false,
     "typeConfig": {
      "options": [
       {
        "label": "Lose weight",
        "value": "Lose weight"
       },
       {
        "label": "Continue my GLP-1\nI take one now, or I’m restarting",
        "value": "Continue my GLP-1"
       },
       {
        "label": "Stay at my current weight",
        "value": "Stay at my current weight"
       },
       {
        "label": "I’m not sure yet\nI’d like to see my options",
        "value": "Not sure yet"
       }
      ]
     }
    },
    {
     "id": "field_bn_note_assure",
     "key": "note_assure",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "typeConfig": {
      "html": "<div class=\"bn-trust\"><span>Most questions take one tap. Then a licensed clinician reviews your answers and decides whether treatment is right for you.</span></div>"
     }
    }
   ]
  },
  {
   "slug": "body",
   "part": 0,
   "title": "Where are you starting from?",
   "nextLabel": "Continue",
   "fields": [
    {
     "id": "field_bn_note_body_estimate",
     "key": "note_body_estimate",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "Stay at my current weight",
        "operator": "not_equals",
        "parentKey": "main_goal"
       }
      ]
     },
     "typeConfig": {
      "html": "<div class=\"bn-intro\">Your best estimate is fine.</div>"
     }
    },
    {
     "id": "field_bn_note_body_maintain",
     "key": "note_body_maintain",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "Stay at my current weight",
        "operator": "equals",
        "parentKey": "main_goal"
       }
      ]
     },
     "typeConfig": {
      "html": "<div class=\"bn-intro\">We’ll use today’s weight as your goal.</div>"
     }
    },
    {
     "id": "field_bn_bmi",
     "key": "bmi",
     "type": "composite",
     "label": "Height",
     "required": true,
     "showLabelInUi": true,
     "disqualificationRule": {
      "value": "18.5",
      "message": "<p><strong>Please check your height and weight.</strong> If they’re right, this may disqualify you from a prescription.</p>",
      "operator": "less_than",
      "displayMode": "warning",
      "internalLabel": "BMI below 18.5"
     },
     "typeConfig": {
      "formula": "round(((weight_lbs / ((height_feet*12+height_inches)*(height_feet*12+height_inches)))*703)*100)/100",
      "resultKey": "bmi_result",
      "subFields": [
       {
        "key": "height_feet",
        "max": 8,
        "min": 2,
        "type": "number",
        "label": "Feet",
        "decimals": false,
        "placeholder": "e.g. 5",
        "sendToDoctorsNetwork": false
       },
       {
        "key": "height_inches",
        "max": 11,
        "min": 0,
        "type": "number",
        "label": "Inches",
        "decimals": false,
        "placeholder": "e.g. 6",
        "sendToDoctorsNetwork": false
       },
       {
        "key": "weight_lbs",
        "max": 600,
        "min": 80,
        "type": "number",
        "label": "Weight today",
        "decimals": true,
        "dnQuestion": "What is your weight in pounds?",
        "placeholder": "Enter your weight",
        "sendToDoctorsNetwork": true
       }
      ],
      "resultLabel": "Your BMI is:",
      "resultSendToDoctorsNetwork": true
     }
    },
    {
     "id": "field_bn_highest_weight",
     "key": "highest_weight",
     "type": "composite",
     "label": "What was the highest weight that you have reached?",
     "required": false,
     "showLabelInUi": false,
     "typeConfig": {
      "formula": "weight_lbs",
      "resultKey": "highest_weight",
      "subFields": [
       {
        "type": "ref",
        "label": "Weight today",
        "refKey": "weight_lbs"
       }
      ],
      "resultLabel": "What was the highest weight that you have reached?",
      "resultSendToDoctorsNetwork": true
     }
    },
    {
     "id": "field_bn_goal_max",
     "key": "goal_max",
     "type": "composite",
     "label": "Highest goal weight",
     "required": false,
     "showLabelInUi": false,
     "typeConfig": {
      "formula": "main_goal == \"Continue my GLP-1\" ? weight_lbs : weight_lbs - 0.1",
      "resultKey": "goal_max",
      "subFields": [
       {
        "type": "ref",
        "label": "Goal",
        "refKey": "main_goal"
       },
       {
        "type": "ref",
        "label": "Weight today",
        "refKey": "weight_lbs"
       }
      ],
      "resultLabel": "Highest goal weight",
      "resultSendToDoctorsNetwork": false
     }
    }
   ]
  },
  {
   "slug": "target",
   "part": 0,
   "title": "What weight would feel right for you?",
   "nextLabel": "Continue",
   "fields": [
    {
     "id": "field_bn_head_target_continue",
     "key": "head_target_continue",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "Continue my GLP-1",
        "operator": "equals",
        "parentKey": "main_goal"
       }
      ]
     },
     "typeConfig": {
      "html": "<div class=\"bn-head\"><h1 class=\"bn-h1\">What weight are you working toward?</h1><p class=\"bn-intro\">It doesn’t have to be exact. You can change it later.</p></div>"
     }
    },
    {
     "id": "field_bn_head_target",
     "key": "head_target",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "Continue my GLP-1",
        "operator": "not_equals",
        "parentKey": "main_goal"
       },
       {
        "value": "Stay at my current weight",
        "operator": "not_equals",
        "parentKey": "main_goal"
       }
      ]
     },
     "typeConfig": {
      "html": "<div class=\"bn-head\"><h1 class=\"bn-h1\">What weight would feel right for you?</h1><p class=\"bn-intro\">It doesn’t have to be exact. You can change it later.</p></div>"
     }
    },
    {
     "id": "field_bn_weight_goal",
     "key": "weight_goal",
     "type": "number",
     "label": "Goal weight",
     "required": true,
     "showLabelInUi": true,
     "placeholder": "Enter your goal weight",
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "no",
        "operator": "equals",
        "parentKey": "goal_with_clinician"
       },
       {
        "value": "Stay at my current weight",
        "operator": "not_equals",
        "parentKey": "main_goal"
       }
      ]
     },
     "validationRule": {
      "value": "{{goal_max}}",
      "message": "Enter a goal below your weight today, or decide with your clinician.",
      "operator": "greater_than",
      "internalLabel": "Goal weight must be below today’s weight"
     },
     "typeConfig": {
      "max": 600,
      "min": 80,
      "step": 0.1,
      "decimals": true
     }
    },
    {
     "id": "field_bn_goal_with_clinician",
     "key": "goal_with_clinician",
     "type": "radio",
     "required": false,
     "showLabelInUi": false,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "Stay at my current weight",
        "operator": "not_equals",
        "parentKey": "main_goal"
       }
      ]
     },
     "validationRule": {
      "value": "{{goal_check}}",
      "message": "That goal is below the healthy range for your height. Try a higher number, or decide with your clinician.",
      "operator": "equals",
      "internalLabel": "Goal weight must keep BMI at 18.5 or above"
     },
     "typeConfig": {
      "options": [
       {
        "label": "I’d like to decide this with my clinician",
        "value": "yes"
       },
       {
        "label": "No",
        "value": "no"
       }
      ],
      "displayAs": "checkbox",
      "defaultChecked": false
     }
    },
    {
     "id": "field_bn_goal_check",
     "key": "goal_check",
     "type": "composite",
     "label": "Goal check",
     "required": false,
     "showLabelInUi": false,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "no",
        "operator": "equals",
        "parentKey": "goal_with_clinician"
       },
       {
        "value": "Stay at my current weight",
        "operator": "not_equals",
        "parentKey": "main_goal"
       }
      ]
     },
     "typeConfig": {
      "formula": "(703 * weight_goal / ((height_feet*12 + height_inches)*(height_feet*12 + height_inches))) < 18.5 ? \"no\" : \"ok\"",
      "resultKey": "goal_check",
      "subFields": [
       {
        "type": "ref",
        "label": "Goal weight",
        "refKey": "weight_goal"
       },
       {
        "type": "ref",
        "label": "Feet",
        "refKey": "height_feet"
       },
       {
        "type": "ref",
        "label": "Inches",
        "refKey": "height_inches"
       }
      ],
      "resultLabel": "Goal check",
      "resultSendToDoctorsNetwork": false
     }
    },
    {
     "id": "field_bn_goal_loss_lbs",
     "key": "goal_loss_lbs",
     "type": "composite",
     "label": "Pounds to lose",
     "required": false,
     "showLabelInUi": false,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "no",
        "operator": "equals",
        "parentKey": "goal_with_clinician"
       },
       {
        "value": "Stay at my current weight",
        "operator": "not_equals",
        "parentKey": "main_goal"
       }
      ]
     },
     "typeConfig": {
      "formula": "round((weight_lbs - weight_goal)*10)/10",
      "resultKey": "goal_loss_lbs",
      "subFields": [
       {
        "type": "ref",
        "label": "Goal weight",
        "refKey": "weight_goal"
       },
       {
        "type": "ref",
        "label": "Weight today",
        "refKey": "weight_lbs"
       }
      ],
      "resultLabel": "Pounds to lose",
      "resultSendToDoctorsNetwork": false
     }
    },
    {
     "id": "field_bn_note_target_ruler",
     "key": "note_target_ruler",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "0",
        "operator": "greater_than",
        "parentKey": "goal_loss_lbs"
       },
       {
        "value": "no",
        "operator": "equals",
        "parentKey": "goal_with_clinician"
       },
       {
        "value": "Stay at my current weight",
        "operator": "not_equals",
        "parentKey": "main_goal"
       }
      ]
     },
     "typeConfig": {
      "html": "<div class=\"bn-ruler\"><div class=\"bn-ruler__ends\"><div>Today<strong>{{weight_lbs}} lb</strong></div><div class=\"bn-ruler__mid\"><strong>{{goal_loss_lbs}} lb</strong>to lose</div><div>Goal<strong>{{weight_goal}} lb</strong></div></div><div class=\"bn-ruler__bar\" aria-hidden=\"true\"></div></div>"
     }
    },
    {
     "id": "field_bn_goal_clinician_text",
     "key": "goal_clinician_text",
     "type": "composite",
     "label": "Goal weight",
     "required": false,
     "showLabelInUi": false,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "yes",
        "operator": "equals",
        "parentKey": "goal_with_clinician"
       },
       {
        "value": "Stay at my current weight",
        "operator": "not_equals",
        "parentKey": "main_goal"
       }
      ]
     },
     "typeConfig": {
      "formula": "goal_with_clinician == \"yes\" ? \"Decide with my clinician\" : \"\"",
      "resultKey": "goal_clinician_text",
      "subFields": [
       {
        "type": "ref",
        "label": "Decide with clinician",
        "refKey": "goal_with_clinician"
       }
      ],
      "resultLabel": "Goal weight",
      "resultSendToDoctorsNetwork": false
     }
    },
    {
     "id": "field_bn_note_goal_clinician",
     "key": "note_goal_clinician",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "yes",
        "operator": "equals",
        "parentKey": "goal_with_clinician"
       },
       {
        "value": "Stay at my current weight",
        "operator": "not_equals",
        "parentKey": "main_goal"
       }
      ]
     },
     "typeConfig": {
      "html": "<div class=\"bn-note\">Good choice. You can set a goal together that fits your health.</div>"
     }
    }
   ]
  },
  {
   "slug": "why",
   "part": 0,
   "title": "What’s driving you right now?",
   "nextLabel": "Continue",
   "fields": [
    {
     "id": "field_bn_head_why_maintain",
     "key": "head_why_maintain",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "Stay at my current weight",
        "operator": "equals",
        "parentKey": "main_goal"
       }
      ]
     },
     "typeConfig": {
      "html": "<div class=\"bn-head\"><h1 class=\"bn-h1\">Staying near <span class=\"bn-nb\">{{weight_lbs}} lb</span> is your goal.</h1></div>"
     }
    },
    {
     "id": "field_bn_head_why_loss",
     "key": "head_why_loss",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "0",
        "operator": "greater_than",
        "parentKey": "goal_loss_lbs"
       },
       {
        "value": "no",
        "operator": "equals",
        "parentKey": "goal_with_clinician"
       },
       {
        "value": "Stay at my current weight",
        "operator": "not_equals",
        "parentKey": "main_goal"
       }
      ]
     },
     "typeConfig": {
      "html": "<div class=\"bn-head\"><h1 class=\"bn-h1\">Your goal is to lose <span class=\"bn-nb\">{{goal_loss_lbs}} lb</span>.</h1></div>"
     }
    },
    {
     "id": "field_bn_head_why_same",
     "key": "head_why_same",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "0",
        "operator": "equals",
        "parentKey": "goal_loss_lbs"
       },
       {
        "value": "no",
        "operator": "equals",
        "parentKey": "goal_with_clinician"
       },
       {
        "value": "Continue my GLP-1",
        "operator": "equals",
        "parentKey": "main_goal"
       }
      ]
     },
     "typeConfig": {
      "html": "<div class=\"bn-head\"><h1 class=\"bn-h1\">Let’s build on what you’ve started.</h1></div>"
     }
    },
    {
     "id": "field_bn_head_why_continue",
     "key": "head_why_continue",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "yes",
        "operator": "equals",
        "parentKey": "goal_with_clinician"
       },
       {
        "value": "Continue my GLP-1",
        "operator": "equals",
        "parentKey": "main_goal"
       }
      ]
     },
     "typeConfig": {
      "html": "<div class=\"bn-head\"><h1 class=\"bn-h1\">Let’s build on what you’ve started.</h1></div>"
     }
    },
    {
     "id": "field_bn_head_why_clinician",
     "key": "head_why_clinician",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "yes",
        "operator": "equals",
        "parentKey": "goal_with_clinician"
       },
       {
        "value": "Continue my GLP-1",
        "operator": "not_equals",
        "parentKey": "main_goal"
       },
       {
        "value": "Stay at my current weight",
        "operator": "not_equals",
        "parentKey": "main_goal"
       }
      ]
     },
     "typeConfig": {
      "html": "<div class=\"bn-head\"><h1 class=\"bn-h1\">You can set your goal with your clinician.</h1></div>"
     }
    },
    {
     "id": "field_bn_note_why_ruler",
     "key": "note_why_ruler",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "0",
        "operator": "greater_than",
        "parentKey": "goal_loss_lbs"
       },
       {
        "value": "no",
        "operator": "equals",
        "parentKey": "goal_with_clinician"
       },
       {
        "value": "Stay at my current weight",
        "operator": "not_equals",
        "parentKey": "main_goal"
       }
      ]
     },
     "typeConfig": {
      "html": "<div class=\"bn-ruler\"><div class=\"bn-ruler__ends\"><div>Today<strong>{{weight_lbs}} lb</strong></div><div class=\"bn-ruler__mid\"><strong>{{goal_loss_lbs}} lb</strong>to lose</div><div>Goal<strong>{{weight_goal}} lb</strong></div></div><div class=\"bn-ruler__bar\" aria-hidden=\"true\"></div></div>"
     }
    },
    {
     "id": "field_bn_note_why_ruler_maintain",
     "key": "note_why_ruler_maintain",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "Stay at my current weight",
        "operator": "equals",
        "parentKey": "main_goal"
       }
      ]
     },
     "typeConfig": {
      "html": "<div class=\"bn-ruler bn-ruler--one\"><div class=\"bn-ruler__ends\"><div><strong>{{weight_lbs}} lb</strong>Your weight today, and your goal</div></div><div class=\"bn-ruler__bar\" aria-hidden=\"true\"></div></div>"
     }
    },
    {
     "id": "field_bn_note_why_ruler_clinician",
     "key": "note_why_ruler_clinician",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "yes",
        "operator": "equals",
        "parentKey": "goal_with_clinician"
       },
       {
        "value": "Stay at my current weight",
        "operator": "not_equals",
        "parentKey": "main_goal"
       }
      ]
     },
     "typeConfig": {
      "html": "<div class=\"bn-ruler bn-ruler--one\"><div class=\"bn-ruler__ends\"><div><strong>{{weight_lbs}} lb</strong>Your weight today</div></div><div class=\"bn-ruler__bar\" aria-hidden=\"true\"></div></div>"
     }
    },
    {
     "id": "field_bn_note_why_ruler_same",
     "key": "note_why_ruler_same",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "0",
        "operator": "equals",
        "parentKey": "goal_loss_lbs"
       },
       {
        "value": "no",
        "operator": "equals",
        "parentKey": "goal_with_clinician"
       },
       {
        "value": "Continue my GLP-1",
        "operator": "equals",
        "parentKey": "main_goal"
       }
      ]
     },
     "typeConfig": {
      "html": "<div class=\"bn-ruler bn-ruler--one\"><div class=\"bn-ruler__ends\"><div><strong>{{weight_lbs}} lb</strong>Your weight today</div></div><div class=\"bn-ruler__bar\" aria-hidden=\"true\"></div></div>"
     }
    },
    {
     "id": "field_bn_bmi_rounded",
     "key": "bmi_rounded",
     "type": "composite",
     "label": "BMI, rounded",
     "required": false,
     "showLabelInUi": false,
     "typeConfig": {
      "formula": "round(bmi_result*10)/10",
      "resultKey": "bmi_rounded",
      "subFields": [
       {
        "type": "ref",
        "label": "BMI",
        "refKey": "bmi_result"
       }
      ],
      "resultLabel": "BMI, rounded",
      "resultSendToDoctorsNetwork": false
     }
    },
    {
     "id": "field_bn_note_why_bmi",
     "key": "note_why_bmi",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "typeConfig": {
      "html": "<div class=\"bn-bmi\">Your BMI is <strong>{{bmi_rounded}}</strong>. It compares weight to height. Clinicians look at it along with your health history.</div>"
     }
    },
    {
     "id": "field_bn_goal_reason",
     "key": "goal_reason",
     "type": "radio",
     "label": "What’s driving you right now?",
     "required": true,
     "showLabelInUi": true,
     "typeConfig": {
      "options": [
       {
        "label": "Better long-term health",
        "value": "Better long-term health"
       },
       {
        "label": "Feeling more confident",
        "value": "Feeling more confident"
       },
       {
        "label": "A health concern I have now",
        "value": "A health concern I have now"
       },
       {
        "label": "All of these",
        "value": "All of these"
       }
      ]
     }
    }
   ]
  },
  {
   "slug": "register",
   "part": 1,
   "title": "Where can we reach you?",
   "nextLabel": "Continue",
   "fields": [
    {
     "id": "field_bn_head_lead_continue",
     "key": "head_lead_continue",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "Continue my GLP-1",
        "operator": "equals",
        "parentKey": "main_goal"
       }
      ]
     },
     "typeConfig": {
      "html": "<div class=\"bn-head\"><h1 class=\"bn-h1\">Where can we reach you about your <span class=\"bn-nb\">GLP-1</span> care?</h1><p class=\"bn-intro\">This puts your intake in your name, so our care team can contact you about it. We save your answers as you go.</p></div>"
     }
    },
    {
     "id": "field_bn_head_lead_loss",
     "key": "head_lead_loss",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "0",
        "operator": "greater_than",
        "parentKey": "goal_loss_lbs"
       },
       {
        "value": "no",
        "operator": "equals",
        "parentKey": "goal_with_clinician"
       },
       {
        "value": "Continue my GLP-1",
        "operator": "not_equals",
        "parentKey": "main_goal"
       },
       {
        "value": "Stay at my current weight",
        "operator": "not_equals",
        "parentKey": "main_goal"
       }
      ]
     },
     "typeConfig": {
      "html": "<div class=\"bn-head\"><h1 class=\"bn-h1\">Where can we reach you about your <span class=\"bn-nb\">{{goal_loss_lbs}} lb</span> goal?</h1><p class=\"bn-intro\">This puts your intake in your name, so our care team can contact you about it. We save your answers as you go.</p></div>"
     }
    },
    {
     "id": "field_bn_head_lead_maintain",
     "key": "head_lead_maintain",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "Stay at my current weight",
        "operator": "equals",
        "parentKey": "main_goal"
       }
      ]
     },
     "typeConfig": {
      "html": "<div class=\"bn-head\"><h1 class=\"bn-h1\">Where can we reach you?</h1><p class=\"bn-intro\">This puts your intake in your name, so our care team can contact you about it. We save your answers as you go.</p></div>"
     }
    },
    {
     "id": "field_bn_head_lead_clinician",
     "key": "head_lead_clinician",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "yes",
        "operator": "equals",
        "parentKey": "goal_with_clinician"
       },
       {
        "value": "Continue my GLP-1",
        "operator": "not_equals",
        "parentKey": "main_goal"
       },
       {
        "value": "Stay at my current weight",
        "operator": "not_equals",
        "parentKey": "main_goal"
       }
      ]
     },
     "typeConfig": {
      "html": "<div class=\"bn-head\"><h1 class=\"bn-h1\">Where can we reach you?</h1><p class=\"bn-intro\">This puts your intake in your name, so our care team can contact you about it. We save your answers as you go.</p></div>"
     }
    },
    {
     "id": "field_bn_customer_first_name",
     "key": "customer_first_name",
     "type": "text",
     "label": "First name",
     "required": true,
     "showLabelInUi": true,
     "placeholder": "e.g. Jane",
     "typeConfig": {
      "pattern": null,
      "maxLength": 35,
      "minLength": 1
     }
    },
    {
     "id": "field_bn_customer_last_name",
     "key": "customer_last_name",
     "type": "text",
     "label": "Last name",
     "required": true,
     "showLabelInUi": true,
     "placeholder": "e.g. Smith",
     "typeConfig": {
      "pattern": null,
      "maxLength": 35,
      "minLength": 1
     }
    },
    {
     "id": "field_bn_customer_email",
     "key": "customer_email",
     "type": "text",
     "label": "Email",
     "required": true,
     "showLabelInUi": true,
     "placeholder": "name@example.com",
     "typeConfig": {
      "pattern": "^[^@\\s]+@[^@\\s]+\\.[^@\\s.]{2,}$",
      "maxLength": 120,
      "minLength": 5
     }
    },
    {
     "id": "field_bn_customer_phone",
     "key": "customer_phone",
     "type": "text",
     "label": "Phone number",
     "required": true,
     "showLabelInUi": true,
     "placeholder": "(000) 000-0000",
     "typeConfig": {
      "pattern": "^(\\+?1)?[\\s.()\\-]*(?!555|[2-9]11)[2-9][0-8]\\d[\\s.()\\-]*(?![2-9]11)[2-9]\\d{2}[\\s.()\\-]*\\d{4}$",
      "maxLength": null,
      "minLength": null,
      "patternMessage": "Enter a valid 10-digit US phone number."
     }
    },
    {
     "id": "field_bn_state",
     "key": "state",
     "type": "single-select",
     "label": "State where you’d get deliveries",
     "required": true,
     "showLabelInUi": true,
     "placeholder": "Choose your state",
     "helperHtmlBelow": "<p>Clinicians are licensed state by state.</p>",
     "typeConfig": {
      "options": [
       {
        "label": "Alabama",
        "value": "AL"
       },
       {
        "label": "Alaska",
        "value": "AK"
       },
       {
        "label": "American Samoa",
        "value": "AS"
       },
       {
        "label": "Arizona",
        "value": "AZ"
       },
       {
        "label": "Arkansas",
        "value": "AR"
       },
       {
        "label": "California",
        "value": "CA"
       },
       {
        "label": "Colorado",
        "value": "CO"
       },
       {
        "label": "Connecticut",
        "value": "CT"
       },
       {
        "label": "Delaware",
        "value": "DE"
       },
       {
        "label": "District of Columbia",
        "value": "DC"
       },
       {
        "label": "Florida",
        "value": "FL"
       },
       {
        "label": "Georgia",
        "value": "GA"
       },
       {
        "label": "Guam",
        "value": "GU"
       },
       {
        "label": "Hawaii",
        "value": "HI"
       },
       {
        "label": "Idaho",
        "value": "ID"
       },
       {
        "label": "Illinois",
        "value": "IL"
       },
       {
        "label": "Indiana",
        "value": "IN"
       },
       {
        "label": "Iowa",
        "value": "IA"
       },
       {
        "label": "Kansas",
        "value": "KS"
       },
       {
        "label": "Kentucky",
        "value": "KY"
       },
       {
        "label": "Louisiana",
        "value": "LA"
       },
       {
        "label": "Maine",
        "value": "ME"
       },
       {
        "label": "Maryland",
        "value": "MD"
       },
       {
        "label": "Massachusetts",
        "value": "MA"
       },
       {
        "label": "Michigan",
        "value": "MI"
       },
       {
        "label": "Minnesota",
        "value": "MN"
       },
       {
        "label": "Mississippi",
        "value": "MS"
       },
       {
        "label": "Missouri",
        "value": "MO"
       },
       {
        "label": "Montana",
        "value": "MT"
       },
       {
        "label": "Nebraska",
        "value": "NE"
       },
       {
        "label": "Nevada",
        "value": "NV"
       },
       {
        "label": "New Hampshire",
        "value": "NH"
       },
       {
        "label": "New Jersey",
        "value": "NJ"
       },
       {
        "label": "New Mexico",
        "value": "NM"
       },
       {
        "label": "New York",
        "value": "NY"
       },
       {
        "label": "North Carolina",
        "value": "NC"
       },
       {
        "label": "North Dakota",
        "value": "ND"
       },
       {
        "label": "Northern Mariana Islands",
        "value": "MP"
       },
       {
        "label": "Ohio",
        "value": "OH"
       },
       {
        "label": "Oklahoma",
        "value": "OK"
       },
       {
        "label": "Oregon",
        "value": "OR"
       },
       {
        "label": "Pennsylvania",
        "value": "PA"
       },
       {
        "label": "Puerto Rico",
        "value": "PR"
       },
       {
        "label": "Rhode Island",
        "value": "RI"
       },
       {
        "label": "South Carolina",
        "value": "SC"
       },
       {
        "label": "South Dakota",
        "value": "SD"
       },
       {
        "label": "Tennessee",
        "value": "TN"
       },
       {
        "label": "Texas",
        "value": "TX"
       },
       {
        "label": "Utah",
        "value": "UT"
       },
       {
        "label": "Vermont",
        "value": "VT"
       },
       {
        "label": "Virgin Islands",
        "value": "VI"
       },
       {
        "label": "Virginia",
        "value": "VA"
       },
       {
        "label": "Washington",
        "value": "WA"
       },
       {
        "label": "West Virginia",
        "value": "WV"
       },
       {
        "label": "Wisconsin",
        "value": "WI"
       },
       {
        "label": "Wyoming",
        "value": "WY"
       }
      ]
     }
    },
    {
     "id": "field_bn_customer_sms_consent",
     "key": "customer_sms_consent",
     "type": "multi-select",
     "label": "Marketing texts",
     "required": false,
     "showLabelInUi": false,
     "typeConfig": {
      "options": [
       {
        "label": "By checking this box, you agree to receive recurring automated promotional and personalized marketing text messages from abundrx.health at the phone number provided. Consent is not a condition of purchase. Message frequency varies. Msg & data rates may apply. Reply STOP to cancel.",
        "value": "yes"
       }
      ],
      "rendering": "checkboxes",
      "maxSelections": null,
      "minSelections": 1,
      "exclusiveValues": []
     }
    }
   ]
  },
  {
   "slug": "about",
   "part": 1,
   "title": "Nice to meet you.",
   "nextLabel": "Continue",
   "htmlContent": "<h1 class=\"bn-h1\">Nice to meet you, {{customer_first_name}}.</h1><p class=\"bn-intro\">A clinician needs a few basics to review your answers safely.</p>",
   "fields": [
    {
     "id": "field_bn_customer_dob",
     "key": "customer_dob",
     "type": "date",
     "label": "Date of birth",
     "required": true,
     "showLabelInUi": true,
     "typeConfig": {
      "max": {
       "mode": "relative",
       "unit": "years",
       "offset": 18,
       "direction": "before"
      },
      "min": {
       "mode": "relative",
       "unit": "years",
       "offset": 100,
       "direction": "before"
      },
      "displayFormat": "dropdown"
     }
    },
    {
     "id": "field_bn_customer_gender",
     "key": "customer_gender",
     "type": "radio",
     "label": "Sex assigned at birth",
     "required": true,
     "showLabelInUi": true,
     "helperText": "Some safety questions depend on this.",
     "typeConfig": {
      "options": [
       {
        "label": "Female",
        "value": "female",
        "dnValue": "Female"
       },
       {
        "label": "Male",
        "value": "male",
        "dnValue": "Male"
       }
      ]
     }
    },
    {
     "id": "field_bn_pregnancy_status",
     "key": "pregnancy_status",
     "type": "radio",
     "label": "Are you pregnant, breastfeeding, or planning a pregnancy?",
     "required": true,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "female",
        "operator": "equals",
        "parentKey": "customer_gender"
       }
      ]
     },
     "disqualificationRule": {
      "value": "Yes",
      "message": "<p><strong>For your safety, this answer may disqualify you from a prescription.</strong> These medicines aren’t safe during pregnancy or breastfeeding.</p>",
      "operator": "equals",
      "displayMode": "warning",
      "internalLabel": "Pregnant, breastfeeding or planning a pregnancy"
     },
     "typeConfig": {
      "options": [
       {
        "label": "No\nI understand these medicines aren’t safe during pregnancy or breastfeeding because they may harm a developing baby.",
        "value": "No"
       },
       {
        "label": "Yes, or I might be",
        "value": "Yes"
       }
      ]
     }
    }
   ]
  },
  {
   "slug": "glp1-use",
   "part": 2,
   "title": "Have you taken a GLP-1 in the last 2 months?",
   "nextLabel": "Continue",
   "fields": [
    {
     "id": "field_bn_head_med_continue",
     "key": "head_med_continue",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "Continue my GLP-1",
        "operator": "equals",
        "parentKey": "main_goal"
       }
      ]
     },
     "typeConfig": {
      "html": "<div class=\"bn-head\"><h1 class=\"bn-h1\">Which <span class=\"bn-nb\">GLP-1</span> did you take last?</h1><p class=\"bn-intro\">Choose the one you took most recently in the last 2 months.</p></div>"
     }
    },
    {
     "id": "field_bn_head_med",
     "key": "head_med",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "Continue my GLP-1",
        "operator": "not_equals",
        "parentKey": "main_goal"
       }
      ]
     },
     "typeConfig": {
      "html": "<div class=\"bn-head\"><h1 class=\"bn-h1\">Have you taken a <span class=\"bn-nb\">GLP-1</span> in the last 2 months?</h1><p class=\"bn-intro\">Count shots, tablets and drops. If you’ve used more than one, choose the most recent.</p></div>"
     }
    },
    {
     "id": "field_bn_glp1_none_label",
     "key": "glp1_none_label",
     "type": "composite",
     "label": "None label",
     "required": false,
     "showLabelInUi": false,
     "typeConfig": {
      "formula": "main_goal == \"Continue my GLP-1\" ? \"I haven’t taken one in the last 2 months\" : \"No, I haven’t\"",
      "resultKey": "glp1_none_label",
      "subFields": [
       {
        "type": "ref",
        "label": "Goal",
        "refKey": "main_goal"
       }
      ],
      "resultLabel": "None label",
      "resultSendToDoctorsNetwork": false
     }
    },
    {
     "id": "field_bn_glp1_unsure_label",
     "key": "glp1_unsure_label",
     "type": "composite",
     "label": "Not sure label",
     "required": false,
     "showLabelInUi": false,
     "typeConfig": {
      "formula": "main_goal == \"Continue my GLP-1\" ? \"I’m not sure which\" : \"Yes, but I’m not sure which\"",
      "resultKey": "glp1_unsure_label",
      "subFields": [
       {
        "type": "ref",
        "label": "Goal",
        "refKey": "main_goal"
       }
      ],
      "resultLabel": "Not sure label",
      "resultSendToDoctorsNetwork": false
     }
    },
    {
     "id": "field_bn_glp1_recent_use",
     "key": "glp1_recent_use",
     "type": "radio",
     "label": "Have you taken a GLP-1 in the last 2 months?",
     "required": true,
     "showLabelInUi": false,
     "typeConfig": {
      "options": [
       {
        "label": "{{glp1_none_label}}",
        "value": "None of these",
        "dnValue": "None of these"
       },
       {
        "label": "Semaglutide\nOzempic, Wegovy, Rybelsus or compounded",
        "value": "Semaglutide",
        "dnValue": "Semaglutide (Ozempic, Wegovy, Rybelsus)"
       },
       {
        "label": "Tirzepatide\nMounjaro, Zepbound or compounded",
        "value": "Tirzepatide",
        "dnValue": "Tirzepatide (Zepbound, Mounjaro)"
       },
       {
        "label": "A different GLP-1\nSuch as Saxenda or Trulicity",
        "value": "A different GLP-1"
       },
       {
        "label": "{{glp1_unsure_label}}",
        "value": "Not sure",
        "dnValue": "I'm not sure which one"
       }
      ]
     }
    },
    {
     "id": "field_bn_reported_meds",
     "key": "reported_meds",
     "type": "composite",
     "label": "Please list all your current medications including dosages",
     "required": false,
     "showLabelInUi": false,
     "typeConfig": {
      "formula": "glp1_recent_use == \"None of these\" ? \"None\" : (glp1_recent_use == \"Semaglutide\" ? \"Semaglutide, taken in the last 2 months\" : (glp1_recent_use == \"Tirzepatide\" ? \"Tirzepatide, taken in the last 2 months\" : \"GLP-1 medicine, taken in the last 2 months\"))",
      "resultKey": "reported_meds",
      "subFields": [
       {
        "type": "ref",
        "label": "GLP-1 taken",
        "refKey": "glp1_recent_use"
       }
      ],
      "resultLabel": "Please list all your current medications including dosages",
      "resultSendToDoctorsNetwork": true
     }
    },
    {
     "id": "field_bn_glp1_name",
     "key": "glp1_name",
     "type": "composite",
     "label": "Medicine name",
     "required": false,
     "showLabelInUi": false,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "formula": "glp1_recent_use == \"Semaglutide\" ? \"semaglutide\" : (glp1_recent_use == \"Tirzepatide\" ? \"tirzepatide\" : \"GLP-1\")",
      "resultKey": "glp1_name",
      "subFields": [
       {
        "type": "ref",
        "label": "Medicine",
        "refKey": "glp1_recent_use"
       }
      ],
      "resultLabel": "Medicine name",
      "resultSendToDoctorsNetwork": false
     }
    }
   ]
  },
  {
   "slug": "dose",
   "part": 2,
   "title": "Tell us about your GLP-1.",
   "nextLabel": "Continue",
   "htmlContent": "<h1 class=\"bn-h1\">Tell us about your <span class=\"bn-nb\">{{glp1_name}}</span>.</h1><p class=\"bn-intro\">This helps your clinician understand your treatment and your needs. Best guesses are fine.</p>",
   "fields": [
    {
     "id": "field_bn_glp1_other_name",
     "key": "glp1_other_name",
     "type": "text",
     "label": "Name of your medicine",
     "required": true,
     "showLabelInUi": true,
     "placeholder": "e.g. Saxenda",
     "helperHtmlBelow": "<p class=\"bn-hint\">It’s on the box, pen or vial.</p>",
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "A different GLP-1",
        "operator": "equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "pattern": null,
      "maxLength": 80,
      "minLength": 2
     }
    },
    {
     "id": "field_bn_glp1_form",
     "key": "glp1_form",
     "type": "radio",
     "label": "How do you take it?",
     "required": true,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "options": [
       {
        "label": "Shot",
        "value": "Shot"
       },
       {
        "label": "Tablet",
        "value": "Tablet"
       },
       {
        "label": "Drops",
        "value": "Drops"
       },
       {
        "label": "Not sure",
        "value": "Not sure",
        "dnValue": "I'm not sure"
       }
      ]
     }
    },
    {
     "id": "field_bn_glp1_brand_or_compounded",
     "key": "glp1_brand_or_compounded",
     "type": "radio",
     "label": "Is it a brand name or compounded?",
     "required": true,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "None of these",
        "operator": "is_none_of",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "options": [
       {
        "label": "Brand name\nSuch as Ozempic or Zepbound",
        "value": "Brand name",
        "dnValue": "I'm taking a brand name medication"
       },
       {
        "label": "Compounded\nMade by a compounding pharmacy",
        "value": "Compounded",
        "dnValue": "I'm taking a compounded product"
       },
       {
        "label": "I’m not sure",
        "value": "Not sure",
        "dnValue": "I'm not sure"
       }
      ]
     }
    },
    {
     "id": "field_bn_glp1_dose_kind",
     "key": "glp1_dose_kind",
     "type": "composite",
     "label": "Dose type",
     "required": false,
     "showLabelInUi": false,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "",
        "operator": "not_equals",
        "parentKey": "glp1_brand_or_compounded"
       },
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "formula": "(glp1_recent_use == \"Semaglutide\" or glp1_recent_use == \"Tirzepatide\") and (glp1_form == \"Shot\" or glp1_form == \"Not sure\") ? \"list\" : \"text\"",
      "resultKey": "glp1_dose_kind",
      "subFields": [
       {
        "type": "ref",
        "label": "Medicine",
        "refKey": "glp1_recent_use"
       },
       {
        "type": "ref",
        "label": "How you take it",
        "refKey": "glp1_form"
       }
      ],
      "resultLabel": "Dose type",
      "resultSendToDoctorsNetwork": false
     }
    },
    {
     "id": "field_bn_glp1_current_med",
     "key": "glp1_current_med",
     "type": "radio",
     "label": "Which is closest to your last dose?",
     "required": true,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "Semaglutide",
        "operator": "equals",
        "parentKey": "glp1_recent_use"
       },
       {
        "value": "list",
        "operator": "equals",
        "parentKey": "glp1_dose_kind"
       }
      ]
     },
     "typeConfig": {
      "options": [
       {
        "label": "0.25 mg",
        "value": "Semaglutide (Ozempic/Wegovy) 0.25mg",
        "dnValue": "Semaglutide (Ozempic/Wegovy) 0.25mg"
       },
       {
        "label": "0.5 mg",
        "value": "Semaglutide (Ozempic/Wegovy) 0.5mg",
        "dnValue": "Semaglutide (Ozempic/Wegovy) 0.5mg"
       },
       {
        "label": "1 mg",
        "value": "Semaglutide (Ozempic/Wegovy) 1mg",
        "dnValue": "Semaglutide (Ozempic/Wegovy) 1mg"
       },
       {
        "label": "1.5 or 1.7 mg",
        "value": "Semaglutide (Ozempic/Wegovy) 1.5 or 1.7mg",
        "dnValue": "Semaglutide (Ozempic/Wegovy) 1.5 or 1.7mg"
       },
       {
        "label": "2 mg",
        "value": "Semaglutide (Ozempic/Wegovy) 2.0mg",
        "dnValue": "Semaglutide (Ozempic/Wegovy) 2.0mg"
       },
       {
        "label": "2.4 mg",
        "value": "Semaglutide (Ozempic/Wegovy) 2.4mg",
        "dnValue": "Semaglutide (Ozempic/Wegovy) 2.4mg"
       },
       {
        "label": "Other",
        "value": "Other"
       },
       {
        "label": "Not sure",
        "value": "Not sure",
        "dnValue": "I'm not sure"
       }
      ]
     }
    },
    {
     "id": "field_bn_glp1_current_med_tirzepatide",
     "key": "glp1_current_med_tirzepatide",
     "type": "radio",
     "label": "Which is closest to your last dose?",
     "required": true,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "Tirzepatide",
        "operator": "equals",
        "parentKey": "glp1_recent_use"
       },
       {
        "value": "list",
        "operator": "equals",
        "parentKey": "glp1_dose_kind"
       }
      ]
     },
     "typeConfig": {
      "options": [
       {
        "label": "2.5 mg",
        "value": "Tirzepatide (Mounjaro/Zepbound) 2.5mg",
        "dnValue": "Tirzepatide (Mounjaro/Zepbound) 2.5mg"
       },
       {
        "label": "5 mg",
        "value": "Tirzepatide (Mounjaro/Zepbound) 5mg",
        "dnValue": "Tirzepatide (Mounjaro/Zepbound) 5mg"
       },
       {
        "label": "7.5 mg",
        "value": "Tirzepatide (Mounjaro/Zepbound) 7.5mg",
        "dnValue": "Tirzepatide (Mounjaro/Zepbound) 7.5mg"
       },
       {
        "label": "10 mg",
        "value": "Tirzepatide (Mounjaro/Zepbound) 10mg",
        "dnValue": "Tirzepatide (Mounjaro/Zepbound) 10mg"
       },
       {
        "label": "12.5 mg",
        "value": "Tirzepatide (Mounjaro/Zepbound) 12.5mg",
        "dnValue": "Tirzepatide (Mounjaro/Zepbound) 12.5mg"
       },
       {
        "label": "15 mg",
        "value": "Tirzepatide (Mounjaro/Zepbound) 15mg",
        "dnValue": "Tirzepatide (Mounjaro/Zepbound) 15mg"
       },
       {
        "label": "Other",
        "value": "Other"
       },
       {
        "label": "Not sure",
        "value": "Not sure",
        "dnValue": "I'm not sure"
       }
      ]
     }
    },
    {
     "id": "field_bn_glp1_dose_other",
     "key": "glp1_dose_other",
     "type": "text",
     "label": "What was your dose?",
     "required": true,
     "showLabelInUi": true,
     "placeholder": "Enter your dose in mg",
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "Semaglutide",
        "operator": "equals",
        "parentKey": "glp1_recent_use"
       },
       {
        "value": "list",
        "operator": "equals",
        "parentKey": "glp1_dose_kind"
       },
       {
        "value": "Other",
        "operator": "equals",
        "parentKey": "glp1_current_med"
       }
      ]
     },
     "typeConfig": {
      "pattern": null,
      "maxLength": 80,
      "minLength": 1
     }
    },
    {
     "id": "field_bn_glp1_dose_other_tirzepatide",
     "key": "glp1_dose_other_tirzepatide",
     "type": "text",
     "label": "What was your dose?",
     "required": true,
     "showLabelInUi": true,
     "placeholder": "Enter your dose in mg",
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "Tirzepatide",
        "operator": "equals",
        "parentKey": "glp1_recent_use"
       },
       {
        "value": "list",
        "operator": "equals",
        "parentKey": "glp1_dose_kind"
       },
       {
        "value": "Other",
        "operator": "equals",
        "parentKey": "glp1_current_med_tirzepatide"
       }
      ]
     },
     "typeConfig": {
      "pattern": null,
      "maxLength": 80,
      "minLength": 1
     }
    },
    {
     "id": "field_bn_glp1_dose_text",
     "key": "glp1_dose_text",
     "type": "text",
     "label": "What was your last dose?",
     "required": true,
     "showLabelInUi": true,
     "placeholder": "Enter your last dose",
     "helperHtmlBelow": "<p class=\"bn-hint\">For example, 7 mg once a day.</p>",
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "text",
        "operator": "equals",
        "parentKey": "glp1_dose_kind"
       },
       {
        "value": "no",
        "operator": "equals",
        "parentKey": "glp1_dose_unknown"
       },
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "pattern": null,
      "maxLength": 80,
      "minLength": 1
     }
    },
    {
     "id": "field_bn_glp1_dose_unknown",
     "key": "glp1_dose_unknown",
     "type": "radio",
     "required": false,
     "showLabelInUi": false,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "options": [
       {
        "label": "I’m not sure of my dose",
        "value": "yes"
       },
       {
        "label": "No",
        "value": "no"
       }
      ],
      "displayAs": "checkbox",
      "defaultChecked": false
     }
    },
    {
     "id": "field_bn_glp1_dose_unsure_text",
     "key": "glp1_dose_unsure_text",
     "type": "composite",
     "label": "Last dose",
     "required": false,
     "showLabelInUi": false,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "text",
        "operator": "equals",
        "parentKey": "glp1_dose_kind"
       },
       {
        "value": "yes",
        "operator": "equals",
        "parentKey": "glp1_dose_unknown"
       },
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "formula": "glp1_dose_unknown == \"yes\" ? \"I’m not sure\" : \"\"",
      "resultKey": "glp1_dose_unsure_text",
      "subFields": [
       {
        "type": "ref",
        "label": "Not sure of dose",
        "refKey": "glp1_dose_unknown"
       }
      ],
      "resultLabel": "Last dose",
      "resultSendToDoctorsNetwork": false
     }
    },
    {
     "id": "field_bn_dn_dose_unknown",
     "key": "dn_dose_unknown",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "text",
        "operator": "equals",
        "parentKey": "glp1_dose_kind"
       },
       {
        "value": "yes",
        "operator": "equals",
        "parentKey": "glp1_dose_unknown"
       },
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "html": ""
     }
    }
   ]
  },
  {
   "slug": "timing",
   "part": 2,
   "title": "When did you last take it?",
   "nextLabel": "Continue",
   "htmlContent": "<p class=\"bn-intro\">The timing helps your clinician suggest a safe next dose.</p>",
   "fields": [
    {
     "id": "field_bn_glp1_last_dose",
     "key": "glp1_last_dose",
     "type": "radio",
     "label": "Your last dose",
     "required": true,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "options": [
       {
        "label": "In the past 7 days",
        "value": "Within the past week"
       },
       {
        "label": "8 to 13 days ago",
        "value": "8 to 13 days ago"
       },
       {
        "label": "2 to 4 weeks ago",
        "value": "Within the past 2-3 weeks"
       },
       {
        "label": "More than a month ago",
        "value": "It has been over a month"
       },
       {
        "label": "I don’t remember",
        "value": "Not sure",
        "dnValue": "I don't remember"
       }
      ]
     }
    },
    {
     "id": "field_bn_glp1_break",
     "key": "glp1_break",
     "type": "composite",
     "label": "Break in treatment",
     "required": false,
     "showLabelInUi": false,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "formula": "glp1_last_dose == \"Within the past 2-3 weeks\" ? \"lower\" : (glp1_last_dose == \"It has been over a month\" ? \"restart\" : \"none\")",
      "resultKey": "glp1_break",
      "subFields": [
       {
        "type": "ref",
        "label": "Last dose",
        "refKey": "glp1_last_dose"
       }
      ],
      "resultLabel": "Break in treatment",
      "resultSendToDoctorsNetwork": false
     }
    },
    {
     "id": "field_bn_glp1_last_dose_date",
     "key": "glp1_last_dose_date",
     "type": "date",
     "label": "Exact date, if you know it (optional)",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "Not sure",
        "operator": "not_equals",
        "parentKey": "glp1_last_dose"
       },
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "validationRule": {
      "value": "{{glp1_timing_conflict}}",
      "message": "That date doesn’t match your answer above. Change the date, or change your answer.",
      "operator": "equals",
      "internalLabel": "Date must agree with the last dose answer"
     },
     "typeConfig": {
      "max": {
       "mode": "relative",
       "unit": "days",
       "offset": 0,
       "direction": "before"
      },
      "displayFormat": "us"
     }
    },
    {
     "id": "field_bn_glp1_timing_conflict",
     "key": "glp1_timing_conflict",
     "type": "composite",
     "label": "Timing check",
     "required": false,
     "showLabelInUi": false,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "Not sure",
        "operator": "not_equals",
        "parentKey": "glp1_last_dose"
       },
       {
        "value": "",
        "operator": "not_equals",
        "parentKey": "glp1_last_dose_date"
       },
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "formula": "(days_between(glp1_last_dose_date, today_date) <= 7 ? \"Within the past week\" : (days_between(glp1_last_dose_date, today_date) <= 13 ? \"8 to 13 days ago\" : (days_between(glp1_last_dose_date, today_date) <= 30 ? \"Within the past 2-3 weeks\" : \"It has been over a month\"))) == glp1_last_dose ? \"ok\" : glp1_last_dose_date",
      "resultKey": "glp1_timing_conflict",
      "subFields": [
       {
        "type": "ref",
        "label": "Last dose",
        "refKey": "glp1_last_dose"
       },
       {
        "type": "ref",
        "label": "Last dose date",
        "refKey": "glp1_last_dose_date"
       }
      ],
      "resultLabel": "Timing check",
      "resultSendToDoctorsNetwork": false
     }
    },
    {
     "id": "field_bn_note_timing_unsure",
     "key": "note_timing_unsure",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "Not sure",
        "operator": "equals",
        "parentKey": "glp1_last_dose"
       },
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "html": "<div class=\"bn-note\">That’s okay. If it’s been more than 2 weeks, your clinician may suggest a lower dose to start, for your safety.</div>"
     }
    },
    {
     "id": "field_bn_glp1_label_available",
     "key": "glp1_label_available",
     "type": "radio",
     "label": "Do you have the label or vial with you?",
     "required": true,
     "showLabelInUi": true,
     "helperText": "Compounded strengths vary, so the label helps your clinician verify your dose.",
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "Compounded",
        "operator": "equals",
        "parentKey": "glp1_brand_or_compounded"
       },
       {
        "value": "",
        "operator": "not_equals",
        "parentKey": "glp1_last_dose"
       },
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "options": [
       {
        "label": "Yes",
        "value": "Yes"
       },
       {
        "label": "Not right now",
        "value": "No"
       }
      ]
     }
    },
    {
     "id": "field_bn_glp1_compounded_details",
     "key": "glp1_compounded_details",
     "type": "text",
     "label": "Strength",
     "required": true,
     "showLabelInUi": true,
     "placeholder": "Enter the strength",
     "helperHtmlBelow": "<p class=\"bn-hint\">Looks like 5 mg/mL. If there are several numbers, enter them all.</p>",
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "Compounded",
        "operator": "equals",
        "parentKey": "glp1_brand_or_compounded"
       },
       {
        "value": "Yes",
        "operator": "equals",
        "parentKey": "glp1_label_available"
       },
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "pattern": null,
      "maxLength": 60,
      "minLength": 1
     }
    },
    {
     "id": "field_bn_glp1_compounded_amount",
     "key": "glp1_compounded_amount",
     "type": "text",
     "label": "Amount you take each time",
     "required": true,
     "showLabelInUi": true,
     "placeholder": "Enter the amount you take",
     "helperHtmlBelow": "<p class=\"bn-hint\">In units or mL, such as 20 units.</p>",
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "Compounded",
        "operator": "equals",
        "parentKey": "glp1_brand_or_compounded"
       },
       {
        "value": "Yes",
        "operator": "equals",
        "parentKey": "glp1_label_available"
       },
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "pattern": null,
      "maxLength": 60,
      "minLength": 1
     }
    },
    {
     "id": "field_bn_dn_label_missing",
     "key": "dn_label_missing",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "Compounded",
        "operator": "equals",
        "parentKey": "glp1_brand_or_compounded"
       },
       {
        "value": "No",
        "operator": "equals",
        "parentKey": "glp1_label_available"
       },
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "html": ""
     }
    },
    {
     "id": "field_bn_prescription_photo",
     "key": "prescription_photo",
     "type": "file",
     "label": "Have your prescription handy? (optional)",
     "required": false,
     "showLabelInUi": true,
     "helperText": "A photo of your label or prescription helps your clinician verify your current dose. Doses above the starting dose require a verified prescription. You can continue without one.",
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "",
        "operator": "not_equals",
        "parentKey": "glp1_last_dose"
       },
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "multiple": false,
      "maxSizeMb": 5,
      "allowedCategories": [
       "image"
      ]
     }
    }
   ]
  },
  {
   "slug": "progress",
   "part": 2,
   "title": "How is it going so far?",
   "nextLabel": "Continue",
   "htmlContent": "<p class=\"bn-intro\">This shows your clinician what’s working for you and what isn’t.</p>",
   "fields": [
    {
     "id": "field_bn_glp1_goal_response",
     "key": "glp1_goal_response",
     "type": "radio",
     "label": "Is the medicine helping?",
     "required": true,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "options": [
       {
        "label": "Yes",
        "value": "Yes"
       },
       {
        "label": "No",
        "value": "No"
       },
       {
        "label": "Not sure",
        "value": "Not sure",
        "dnValue": "I'm not sure"
       }
      ]
     }
    },
    {
     "id": "field_bn_glp1_side_effects",
     "key": "glp1_side_effects",
     "type": "multi-select",
     "label": "Any side effects?",
     "required": true,
     "showLabelInUi": true,
     "helperText": "Choose all that apply.",
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "",
        "operator": "not_equals",
        "parentKey": "glp1_goal_response"
       },
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "options": [
       {
        "label": "No side effects",
        "value": "No side effects"
       },
       {
        "label": "Nausea",
        "value": "Nausea"
       },
       {
        "label": "Vomiting",
        "value": "Vomiting"
       },
       {
        "label": "Constipation",
        "value": "Constipation"
       },
       {
        "label": "Diarrhea",
        "value": "Diarrhea"
       },
       {
        "label": "Indigestion",
        "value": "Indigestion"
       },
       {
        "label": "Something else",
        "value": "Something else"
       }
      ],
      "rendering": "checkboxes",
      "maxSelections": null,
      "minSelections": 1,
      "exclusiveValues": [
       "No side effects"
      ]
     }
    },
    {
     "id": "field_bn_glp1_side_effects_description",
     "key": "glp1_side_effects_description",
     "type": "textarea",
     "label": "Tell us a little more",
     "required": true,
     "showLabelInUi": true,
     "placeholder": "What you felt, when it started and how long it lasted",
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "No side effects",
        "operator": "not_equals",
        "parentKey": "glp1_side_effects"
       },
       {
        "value": "Something else",
        "operator": "contains",
        "parentKey": "glp1_side_effects"
       },
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "rows": 3,
      "maxLength": 300,
      "minLength": 0
     }
    },
    {
     "id": "field_bn_glp1_symptoms_ongoing",
     "key": "glp1_symptoms_ongoing",
     "type": "radio",
     "label": "Do you still have side effects?",
     "required": true,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "No side effects",
        "operator": "not_equals",
        "parentKey": "glp1_side_effects"
       },
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "options": [
       {
        "label": "Yes",
        "value": "Yes"
       },
       {
        "label": "No",
        "value": "No"
       },
       {
        "label": "Not sure",
        "value": "Not sure",
        "dnValue": "I'm not sure"
       }
      ]
     }
    },
    {
     "id": "field_bn_note_urgent",
     "key": "note_urgent",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "No side effects",
        "operator": "not_equals",
        "parentKey": "glp1_side_effects"
       },
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "html": "<div class=\"bn-note\"><strong>Severe stomach pain that won’t go away, or trouble breathing?</strong> Get medical care now, or call 911.</div>"
     }
    },
    {
     "id": "field_bn_glp1_med_response",
     "key": "glp1_med_response",
     "type": "composite",
     "label": "How are you responding to your medication?",
     "required": false,
     "showLabelInUi": false,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "No side effects",
        "operator": "equals",
        "parentKey": "glp1_side_effects"
       },
       {
        "value": "Not sure",
        "operator": "not_equals",
        "parentKey": "glp1_goal_response"
       },
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "formula": "glp1_goal_response == \"Yes\" ? \"I'm feeling the effects and have no side effects\" : \"I'm not feeling any effects and have no side effects\"",
      "resultKey": "glp1_med_response",
      "subFields": [
       {
        "type": "ref",
        "label": "Helping",
        "refKey": "glp1_goal_response"
       }
      ],
      "resultLabel": "How are you responding to your medication?",
      "resultSendToDoctorsNetwork": true
     }
    },
    {
     "id": "field_bn_glp1_med_response_side_effects",
     "key": "glp1_med_response_side_effects",
     "type": "composite",
     "label": "How are you responding to your medication?",
     "required": false,
     "showLabelInUi": false,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "No side effects",
        "operator": "not_equals",
        "parentKey": "glp1_side_effects"
       },
       {
        "value": "Not sure",
        "operator": "not_equals",
        "parentKey": "glp1_goal_response"
       },
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "formula": "glp1_goal_response == \"Yes\" ? (glp1_symptoms_ongoing == \"No\" ? \"I'm feeling the effects and have no side effects\" : \"I'm feeling the effects but have side effects\") : (glp1_symptoms_ongoing == \"No\" ? \"I'm not feeling any effects and have no side effects\" : \"I'm not feeling any effects but I'm having side effects\")",
      "resultKey": "glp1_med_response_side_effects",
      "subFields": [
       {
        "type": "ref",
        "label": "Helping",
        "refKey": "glp1_goal_response"
       },
       {
        "type": "ref",
        "label": "Side effects now",
        "refKey": "glp1_symptoms_ongoing"
       }
      ],
      "resultLabel": "How are you responding to your medication?",
      "resultSendToDoctorsNetwork": true
     }
    },
    {
     "id": "field_bn_glp1_dose_decrease_consent",
     "key": "glp1_dose_decrease_consent",
     "type": "radio",
     "label": "After 2 to 4 weeks off, a lower dose is safer",
     "required": true,
     "showLabelInUi": false,
     "helperHtml": "<h2 class=\"bn-q\">After 2 to 4 weeks off, a lower dose is safer</h2><p class=\"bn-hint\">Going back to a high dose after a break can raise the chance of side effects. We recommend about half your last dose, then going up slowly if it’s right for you.</p><details class=\"bn-more\"><summary>Read the full note</summary><div class=\"bn-more__body\"><p>I'm so sorry, but these medications gradually build up in your system. Since you've been off this medication for an extended period, it's safest to restart at a lower dose, typically about 50% of your previous dose, and titrate back up. Restarting at a high dose after a break can cause significant side effects, sometimes requiring emergency care or hospitalization. Would you like to continue with a lower starting dose?</p></div></details>",
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "lower",
        "operator": "equals",
        "parentKey": "glp1_break"
       },
       {
        "value": "",
        "operator": "not_equals",
        "parentKey": "glp1_side_effects"
       },
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "options": [
       {
        "label": "I understand and agree to continue at a lower dose",
        "value": "I understand and agree to the dose reduction"
       },
       {
        "label": "I’d like to talk with a clinician first",
        "value": "I would like to discuss this further with the provider"
       }
      ]
     }
    },
    {
     "id": "field_bn_glp1_restart_consent",
     "key": "glp1_restart_consent",
     "type": "radio",
     "label": "After a longer break, starting low is safest",
     "required": true,
     "showLabelInUi": false,
     "helperHtml": "<h2 class=\"bn-q\">After a longer break, starting low is safest</h2><p class=\"bn-hint\">Restarting at a high dose can cause serious side effects, and sometimes a hospital stay. You’d begin at the starter dose and build back up.</p><details class=\"bn-more\"><summary>Read the full note</summary><div class=\"bn-more__body\"><p>I'm so sorry, but these medications gradually build up in your system. Since you've been off this medication for an extended period, it's safest to restart at the starter dose and titrate back up. Restarting at a high dose after a break can cause significant side effects, sometimes requiring emergency care or hospitalization. Would you like to continue with a lower starting dose?</p></div></details>",
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "restart",
        "operator": "equals",
        "parentKey": "glp1_break"
       },
       {
        "value": "",
        "operator": "not_equals",
        "parentKey": "glp1_side_effects"
       },
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "disqualificationRule": {
      "value": "I do not agree and do not wish to continue",
      "message": "<p><strong>This answer may disqualify you from a prescription.</strong></p>",
      "operator": "equals",
      "displayMode": "warning",
      "internalLabel": "Declined to restart at the starter dose"
     },
     "typeConfig": {
      "options": [
       {
        "label": "I understand and agree to restart at the starter dose",
        "value": "I understand and agree to the dose reduction"
       },
       {
        "label": "I’d like to talk with a clinician first",
        "value": "I would like to discuss this further with the provider"
       },
       {
        "label": "I don’t agree, and don’t want to go on",
        "value": "I do not agree and do not wish to continue"
       }
      ]
     }
    },
    {
     "id": "field_bn_glp1_continue_treatment",
     "key": "glp1_continue_treatment",
     "type": "radio",
     "label": "What would you like next?",
     "required": true,
     "showLabelInUi": true,
     "helperText": "This is your preference. Your clinician decides what’s right for you.",
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "none",
        "operator": "equals",
        "parentKey": "glp1_break"
       },
       {
        "value": "",
        "operator": "not_equals",
        "parentKey": "glp1_side_effects"
       },
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "options": [
       {
        "label": "Stay at the same dose, or the closest match",
        "value": "Stay at the same or closest equivalent dose"
       },
       {
        "label": "Go up in dose, if I can",
        "value": "Increase the dose if possible, or continue current if already at maximum"
       },
       {
        "label": "Go down in dose",
        "value": "Decrease my dose"
       },
       {
        "label": "Let my clinician advise me",
        "value": "Let my clinician advise me"
       }
      ]
     }
    },
    {
     "id": "field_bn_glp1_continue_treatment_after_break",
     "key": "glp1_continue_treatment_after_break",
     "type": "radio",
     "label": "What would you like next?",
     "required": true,
     "showLabelInUi": true,
     "helperText": "This is your preference. Your clinician decides what’s right for you.",
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "lower",
        "operator": "equals",
        "parentKey": "glp1_break"
       },
       {
        "value": "I would like to discuss this further with the provider",
        "operator": "equals",
        "parentKey": "glp1_dose_decrease_consent"
       },
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "options": [
       {
        "label": "Stay at the same dose, or the closest match",
        "value": "Stay at the same or closest equivalent dose"
       },
       {
        "label": "Go up in dose, if I can",
        "value": "Increase the dose if possible, or continue current if already at maximum"
       },
       {
        "label": "Go down in dose",
        "value": "Decrease my dose"
       },
       {
        "label": "Let my clinician advise me",
        "value": "Let my clinician advise me"
       }
      ]
     }
    },
    {
     "id": "field_bn_glp1_continue_treatment_restart",
     "key": "glp1_continue_treatment_restart",
     "type": "radio",
     "label": "What would you like next?",
     "required": true,
     "showLabelInUi": true,
     "helperText": "This is your preference. Your clinician decides what’s right for you.",
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "restart",
        "operator": "equals",
        "parentKey": "glp1_break"
       },
       {
        "value": "I would like to discuss this further with the provider",
        "operator": "equals",
        "parentKey": "glp1_restart_consent"
       },
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "options": [
       {
        "label": "Stay at the same dose, or the closest match",
        "value": "Stay at the same or closest equivalent dose"
       },
       {
        "label": "Go up in dose, if I can",
        "value": "Increase the dose if possible, or continue current if already at maximum"
       },
       {
        "label": "Go down in dose",
        "value": "Decrease my dose"
       },
       {
        "label": "Let my clinician advise me",
        "value": "Let my clinician advise me"
       }
      ]
     }
    },
    {
     "id": "field_bn_dn_continue_lower",
     "key": "dn_continue_lower",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "lower",
        "operator": "equals",
        "parentKey": "glp1_break"
       },
       {
        "value": "I understand and agree to the dose reduction",
        "operator": "equals",
        "parentKey": "glp1_dose_decrease_consent"
       },
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "html": ""
     }
    },
    {
     "id": "field_bn_dn_continue_restart",
     "key": "dn_continue_restart",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "restart",
        "operator": "equals",
        "parentKey": "glp1_break"
       },
       {
        "value": "I understand and agree to the dose reduction",
        "operator": "equals",
        "parentKey": "glp1_restart_consent"
       },
       {
        "value": "None of these",
        "operator": "not_equals",
        "parentKey": "glp1_recent_use"
       }
      ]
     },
     "typeConfig": {
      "html": ""
     }
    }
   ]
  },
  {
   "slug": "health-history",
   "part": 2,
   "title": "Do any of these apply to you?",
   "nextLabel": "Continue",
   "htmlContent": "<h1 class=\"bn-h1\">Do any of these apply to you, {{customer_first_name}}?</h1><p class=\"bn-intro\">Now or in the past. Choose all that apply.</p>",
   "fields": [
    {
     "id": "field_bn_health_history_1",
     "key": "health_history_1",
     "type": "multi-select",
     "label": "Health history",
     "required": true,
     "showLabelInUi": false,
     "disqualificationRule": {
      "value": "Gastroparesis (Paralysis of your intestines),Triglycerides over 600 at any point,Pancreatic cancer or pancreatitis,Type 1 Diabetes/Insulin-dependent diabetes,Moderate to severe diabetic retinopathy,Hypoglycemia (low blood sugar),Personal or family history of medullary thyroid cancer,Personal or family history of Multiple Endocrine Neoplasia (MEN-2) syndrome,Anorexia or bulimia,Liver failure/liver cirrhosis,Chronic Kidney Disease Stage 3b or greater,Syndrome of Inappropriate Antidiuretic hormone,Current symptomatic gallstones,Gastric bypass in the past 6 months",
      "message": "<p><strong>For your safety, this answer may disqualify you from a prescription.</strong></p>",
      "operator": "is_one_of",
      "displayMode": "warning",
      "internalLabel": "Disqualifying medical condition"
     },
     "typeConfig": {
      "options": [
       {
        "label": "None of these",
        "value": "None of these"
       },
       {
        "label": "Type 1 diabetes, or insulin-dependent diabetes",
        "value": "Type 1 Diabetes/Insulin-dependent diabetes"
       },
       {
        "label": "Low blood sugar (hypoglycemia)",
        "value": "Hypoglycemia (low blood sugar)"
       },
       {
        "label": "Moderate to severe diabetic eye disease (retinopathy)",
        "value": "Moderate to severe diabetic retinopathy"
       },
       {
        "label": "Triglycerides over 600 at any time\nA type of fat in the blood",
        "value": "Triglycerides over 600 at any point"
       },
       {
        "label": "Thyroid problems\nOveractive, underactive or other",
        "value": "Hypothyroidism, Hyperthyroidism, or Thyroid Issues"
       },
       {
        "label": "Medullary thyroid cancer\nIn you or a family member",
        "value": "Personal or family history of medullary thyroid cancer"
       },
       {
        "label": "MEN 2 syndrome\nA rare inherited condition, in you or a family member",
        "value": "Personal or family history of Multiple Endocrine Neoplasia (MEN-2) syndrome"
       },
       {
        "label": "SIADH\nA hormone condition that causes low sodium",
        "value": "Syndrome of Inappropriate Antidiuretic hormone"
       },
       {
        "label": "I’m not sure about one of these",
        "value": "Not sure about a blood sugar, thyroid or hormone condition"
       }
      ],
      "rendering": "checkboxes",
      "maxSelections": null,
      "minSelections": 1,
      "exclusiveValues": [
       "None of these"
      ]
     }
    },
    {
     "id": "field_bn_note_history_1",
     "key": "note_history_1",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "Not sure about a blood sugar, thyroid or hormone condition",
        "operator": "contains",
        "parentKey": "health_history_1"
       }
      ]
     },
     "typeConfig": {
      "html": "<div class=\"bn-note\">That’s fine. A clinician can go over it with you.</div>"
     }
    }
   ]
  },
  {
   "slug": "health-history-2",
   "part": 2,
   "title": "And any of these?",
   "nextLabel": "Continue",
   "htmlContent": "<p class=\"bn-intro\">Now or in the past. Allergies come next.</p>",
   "fields": [
    {
     "id": "field_bn_health_history_2",
     "key": "health_history_2",
     "type": "multi-select",
     "label": "Health history",
     "required": true,
     "showLabelInUi": false,
     "disqualificationRule": {
      "value": "Gastroparesis (Paralysis of your intestines),Triglycerides over 600 at any point,Pancreatic cancer or pancreatitis,Type 1 Diabetes/Insulin-dependent diabetes,Moderate to severe diabetic retinopathy,Hypoglycemia (low blood sugar),Personal or family history of medullary thyroid cancer,Personal or family history of Multiple Endocrine Neoplasia (MEN-2) syndrome,Anorexia or bulimia,Liver failure/liver cirrhosis,Chronic Kidney Disease Stage 3b or greater,Syndrome of Inappropriate Antidiuretic hormone,Current symptomatic gallstones,Gastric bypass in the past 6 months",
      "message": "<p><strong>For your safety, this answer may disqualify you from a prescription.</strong></p>",
      "operator": "is_one_of",
      "displayMode": "warning",
      "internalLabel": "Disqualifying medical condition"
     },
     "typeConfig": {
      "options": [
       {
        "label": "None of these",
        "value": "None of these"
       },
       {
        "label": "Gastroparesis\nA stomach that empties very slowly",
        "value": "Gastroparesis (Paralysis of your intestines)"
       },
       {
        "label": "Pancreatitis or pancreatic cancer",
        "value": "Pancreatic cancer or pancreatitis"
       },
       {
        "label": "Gastric bypass in the last 6 months",
        "value": "Gastric bypass in the past 6 months"
       },
       {
        "label": "Gallstones that cause symptoms now",
        "value": "Current symptomatic gallstones"
       },
       {
        "label": "Gallstones with no symptoms",
        "value": "Current gallstones without symptoms"
       },
       {
        "label": "Gallbladder removed",
        "value": "Past removal of your gallbladder"
       },
       {
        "label": "Liver failure or cirrhosis",
        "value": "Liver failure/liver cirrhosis"
       },
       {
        "label": "Chronic kidney disease, stage 3b or higher",
        "value": "Chronic Kidney Disease Stage 3b or greater"
       },
       {
        "label": "Anorexia or bulimia, now or in the past",
        "value": "Anorexia or bulimia"
       },
       {
        "label": "I’m not sure about one of these",
        "value": "Not sure about a digestive, liver, kidney or eating condition"
       }
      ],
      "rendering": "checkboxes",
      "maxSelections": null,
      "minSelections": 1,
      "exclusiveValues": [
       "None of these"
      ]
     }
    },
    {
     "id": "field_bn_note_history_2",
     "key": "note_history_2",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "Not sure about a digestive, liver, kidney or eating condition",
        "operator": "contains",
        "parentKey": "health_history_2"
       }
      ]
     },
     "typeConfig": {
      "html": "<div class=\"bn-note\">That’s fine. A clinician can go over it with you.</div>"
     }
    },
    {
     "id": "field_bn_medical_conditions",
     "key": "medical_conditions",
     "type": "composite",
     "label": "Please check all current or past medical conditions:",
     "required": false,
     "showLabelInUi": false,
     "typeConfig": {
      "formula": "(indexOf(\"None of these\", health_history_1) >= 0 ? (indexOf(\"None of these\", health_history_2) >= 0 ? \"None of the above\" : join(\"; \", health_history_2)) : (indexOf(\"None of these\", health_history_2) >= 0 ? join(\"; \", health_history_1) : join(\"; \", health_history_1) || \"; \" || join(\"; \", health_history_2)))",
      "resultKey": "medical_conditions",
      "subFields": [
       {
        "type": "ref",
        "label": "Health history",
        "refKey": "health_history_1"
       },
       {
        "type": "ref",
        "label": "Health history",
        "refKey": "health_history_2"
       }
      ],
      "resultLabel": "Please check all current or past medical conditions:",
      "resultSendToDoctorsNetwork": true
     }
    },
    {
     "id": "field_bn_health_note_count",
     "key": "health_note_count",
     "type": "composite",
     "label": "Number of health notes",
     "required": false,
     "showLabelInUi": false,
     "typeConfig": {
      "formula": "(indexOf(\"Hypothyroidism, Hyperthyroidism, or Thyroid Issues\", health_history_1) >= 0 ? 1 : 0) + (indexOf(\"Current gallstones without symptoms\", health_history_2) >= 0 ? 1 : 0) + (indexOf(\"Past removal of your gallbladder\", health_history_2) >= 0 ? 1 : 0)",
      "resultKey": "health_note_count",
      "subFields": [
       {
        "type": "ref",
        "label": "Health history",
        "refKey": "health_history_1"
       },
       {
        "type": "ref",
        "label": "Health history",
        "refKey": "health_history_2"
       }
      ],
      "resultLabel": "Number of health notes",
      "resultSendToDoctorsNetwork": false
     }
    }
   ]
  },
  {
   "slug": "health-consent",
   "part": 2,
   "title": "Things to know",
   "nextLabel": "Continue",
   "fields": [
    {
     "id": "field_bn_head_notes_one",
     "key": "head_notes_one",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "1",
        "operator": "equals",
        "parentKey": "health_note_count"
       }
      ]
     },
     "typeConfig": {
      "html": "<div class=\"bn-head\"><h1 class=\"bn-h1\">One thing to know</h1><p class=\"bn-intro\">Based on what you just told us.</p></div>"
     }
    },
    {
     "id": "field_bn_head_notes",
     "key": "head_notes",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "1",
        "operator": "greater_than",
        "parentKey": "health_note_count"
       }
      ]
     },
     "typeConfig": {
      "html": "<div class=\"bn-head\"><h1 class=\"bn-h1\">A few things to know</h1><p class=\"bn-intro\">Based on what you just told us.</p></div>"
     }
    },
    {
     "id": "field_bn_thyroid_consent",
     "key": "thyroid_consent",
     "type": "radio",
     "label": "Thyroid Consent",
     "required": true,
     "showLabelInUi": false,
     "helperHtml": "<h3 class=\"bn-consent__title\">Your thyroid condition</h3><p class=\"bn-consent__summary\">These medicines can change how your body absorbs or responds to thyroid treatment. After you start, your clinician may need to adjust your thyroid dose or check your levels more often.</p><details class=\"bn-consent__more\"><summary>Read the full note</summary><div class=\"bn-consent__text\"><p>These medications can affect how your body absorbs or responds to thyroid therapy. If you have thyroid disease, your provider may need to adjust your dosage or monitor your thyroid levels more closely after starting treatment.</p></div></details><p class=\"bn-q\">Knowing this, do you want to go on?</p>",
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "Hypothyroidism, Hyperthyroidism, or Thyroid Issues",
        "operator": "contains",
        "parentKey": "health_history_1"
       }
      ]
     },
     "disqualificationRule": {
      "value": "I have read the above information and I do not wish to continue",
      "message": "<p><strong>This answer may disqualify you from a prescription.</strong></p>",
      "operator": "equals",
      "displayMode": "warning",
      "internalLabel": "Declined: Thyroid Consent"
     },
     "typeConfig": {
      "options": [
       {
        "label": "I understand, go on",
        "value": "I acknowledge that I have read and understood the above information"
       },
       {
        "label": "I don’t want to",
        "value": "I have read the above information and I do not wish to continue"
       }
      ]
     }
    },
    {
     "id": "field_bn_gallstones_consent",
     "key": "gallstones_consent",
     "type": "radio",
     "label": "Gallstone Consent",
     "required": true,
     "showLabelInUi": false,
     "helperHtml": "<h3 class=\"bn-consent__title\">Your gallstones</h3><p class=\"bn-consent__summary\">GLP-1 medicines can raise the chance of gallbladder problems. Stones that are quiet now could start to cause pain or swelling, and may need medical treatment or surgery. Tell your clinician if you get new upper belly pain, nausea or vomiting.</p><details class=\"bn-consent__more\"><summary>Read the full note</summary><div class=\"bn-consent__text\"><p>Use of GLP-1 medications, including semaglutide, tirzepatide, and similar products, has been associated with an increased risk of gallbladder or biliary issues, including the development or worsening of gallstones. If you have existing but asymptomatic gallstones, treatment may increase the chance that these stones become symptomatic, potentially leading to pain, inflammation, or the need for medical or surgical treatment. Please notify your provider if you have a history of gallstones or experience new upper abdominal pain, nausea, or vomiting during therapy. Knowing this risk, do you wish to continue?</p></div></details><p class=\"bn-q\">Knowing this, do you want to go on?</p>",
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "Current gallstones without symptoms",
        "operator": "contains",
        "parentKey": "health_history_2"
       }
      ]
     },
     "disqualificationRule": {
      "value": "I have read the above information and I do not wish to continue",
      "message": "<p><strong>This answer may disqualify you from a prescription.</strong></p>",
      "operator": "equals",
      "displayMode": "warning",
      "internalLabel": "Declined: Gallstone Consent"
     },
     "typeConfig": {
      "options": [
       {
        "label": "I understand, go on",
        "value": "I acknowledge that I have read and understood the above information and wish to continue."
       },
       {
        "label": "I don’t want to",
        "value": "I have read the above information and I do not wish to continue"
       }
      ]
     }
    },
    {
     "id": "field_bn_cholecystectomy_consent",
     "key": "cholecystectomy_consent",
     "type": "radio",
     "label": "Cholecystectomy Consent",
     "required": true,
     "showLabelInUi": false,
     "helperHtml": "<h3 class=\"bn-consent__title\">Your removed gallbladder</h3><p class=\"bn-consent__summary\">This medicine may still be an option. It can raise the chance of belly pain or diarrhea, and may affect how you absorb vitamins A, D, E and K. Smaller meals, less processed food and a daily multivitamin may help. Get care right away for severe belly pain, fever or vomiting.</p><details class=\"bn-consent__more\"><summary>Read the full note</summary><div class=\"bn-consent__text\"><p>You reported a history of gallbladder disease or gallbladder removal. This medication may still be appropriate, but it can affect how your body digests fats and bile. Without a gallbladder, bile flow and fat digestion are altered, which may increase the risk of side effects like stomach pain or diarrhea.</p><p>This medication may also impact absorption of certain nutrients (especially vitamins A, D, E, and K). To reduce risk, eat smaller, frequent meals, avoid processed foods, and consider a daily multivitamin unless otherwise directed by your provider.</p><p>If you have gallstones, please note that weight loss and this medication can increase the risk of gallstone formation or blockage, which can cause severe pain, infection, or pancreatitis. Seek immediate medical care for abdominal pain, fever, or vomiting.</p></div></details><p class=\"bn-q\">Knowing this, do you want to go on?</p>",
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "Past removal of your gallbladder",
        "operator": "contains",
        "parentKey": "health_history_2"
       }
      ]
     },
     "disqualificationRule": {
      "value": "I have read the above information and I do not wish to continue",
      "message": "<p><strong>This answer may disqualify you from a prescription.</strong></p>",
      "operator": "equals",
      "displayMode": "warning",
      "internalLabel": "Declined: Cholecystectomy Consent"
     },
     "typeConfig": {
      "options": [
       {
        "label": "I understand, go on",
        "value": "I acknowledge that I have read and understood the above information and wish to continue."
       },
       {
        "label": "I don’t want to",
        "value": "I have read the above information and I do not wish to continue"
       }
      ]
     }
    }
   ]
  },
  {
   "slug": "allergies",
   "part": 2,
   "title": "Are you allergic to any of these?",
   "nextLabel": "Continue",
   "htmlContent": "<p class=\"bn-intro\">For example, a rash, swelling or trouble breathing after taking one.</p>",
   "fields": [
    {
     "id": "field_bn_allergies",
     "key": "allergies",
     "type": "multi-select",
     "label": "Medication allergies",
     "required": true,
     "showLabelInUi": false,
     "disqualificationRule": {
      "value": "Semaglutide,Tirzepatide,Liraglutide,Dulaglutide",
      "message": "<p><strong>For your safety, this answer may disqualify you from a prescription.</strong></p>",
      "operator": "is_one_of",
      "displayMode": "warning",
      "internalLabel": "Allergic to a GLP-1 medication"
     },
     "typeConfig": {
      "options": [
       {
        "label": "No, none of these",
        "value": "None of these",
        "dnValue": "None of the above"
       },
       {
        "label": "Semaglutide\nOzempic, Wegovy",
        "value": "Semaglutide"
       },
       {
        "label": "Tirzepatide\nMounjaro, Zepbound",
        "value": "Tirzepatide"
       },
       {
        "label": "Liraglutide\nSaxenda",
        "value": "Liraglutide"
       },
       {
        "label": "Dulaglutide\nTrulicity",
        "value": "Dulaglutide"
       },
       {
        "label": "Another medicine or ingredient",
        "value": "Other"
       },
       {
        "label": "I’m not sure",
        "value": "Not sure",
        "dnValue": "I'm not sure"
       }
      ],
      "rendering": "checkboxes",
      "maxSelections": null,
      "minSelections": 1,
      "exclusiveValues": [
       "None of these"
      ]
     }
    },
    {
     "id": "field_bn_allergy_other_details",
     "key": "allergy_other_details",
     "type": "textarea",
     "label": "What are you allergic to, and what happened?",
     "required": true,
     "showLabelInUi": true,
     "placeholder": "What you’re allergic to and the reaction you had",
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "Other",
        "operator": "contains",
        "parentKey": "allergies"
       }
      ]
     },
     "typeConfig": {
      "rows": 3,
      "maxLength": 300,
      "minLength": 0
     }
    },
    {
     "id": "field_bn_note_allergy",
     "key": "note_allergy",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "Other",
        "operator": "contains",
        "parentKey": "allergies"
       }
      ]
     },
     "typeConfig": {
      "html": "<div class=\"bn-note\">Thank you. An allergy can affect which treatment is safe for you, so a clinician will review this closely.</div>"
     }
    }
   ]
  },
  {
   "slug": "priority",
   "part": 2,
   "title": "What matters most to you in your care?",
   "nextLabel": "Continue",
   "htmlContent": "<p class=\"bn-intro\">Choose the one you’d want your clinician to know first.</p>",
   "fields": [
    {
     "id": "field_bn_personal_goal",
     "key": "personal_goal",
     "type": "radio",
     "label": "What matters most to you in your care?",
     "required": true,
     "showLabelInUi": false,
     "typeConfig": {
      "options": [
       {
        "label": "Keeping my muscle",
        "value": "Preserving muscle while losing weight"
       },
       {
        "label": "Keeping side effects low",
        "value": "Minimizing potential side effects"
       },
       {
        "label": "Healthy aging",
        "value": "Supporting healthy aging"
       },
       {
        "label": "Focus and mental clarity",
        "value": "Improving focus and mental clarity"
       },
       {
        "label": "More daily energy",
        "value": "Boosting daily energy"
       },
       {
        "label": "Hormone balance",
        "value": "Balancing hormones"
       },
       {
        "label": "I’d like to talk it over with a clinician",
        "value": "I'd like to speak with a clinician about my options"
       }
      ]
     }
    }
   ]
  },
  {
   "slug": "final-consents",
   "part": 3,
   "title": "One last step",
   "nextLabel": "Finish",
   "htmlContent": "<p class=\"bn-intro\">Please read the key points and the full consent before you agree.</p>",
   "fields": [
    {
     "id": "field_bn_note_points_1",
     "key": "note_points_1",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "typeConfig": {
      "html": "<div class=\"bn-pointsbox\"><ul class=\"bn-points\"><li>A clinician decides whether treatment is right for you. A prescription isn’t guaranteed.</li><li>Your treatment may be a compounded medicine. <strong>Compounded medicines aren’t FDA-approved</strong> and may differ in safety, strength and how well they work.</li><li>Common side effects include nausea, vomiting, diarrhea and constipation. Serious problems are less common. They include pancreatitis, low blood sugar, gallbladder disease, kidney injury and allergic reactions, and can lead to a hospital stay or, rarely, death.</li><li>If your BMI is 25 to 29 and you have no related health condition, using these medicines is “off-label.” That means the FDA hasn’t approved them for that use.</li></ul></div>"
     }
    },
    {
     "id": "field_bn_note_points_2",
     "key": "note_points_2",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "female",
        "operator": "equals",
        "parentKey": "customer_gender"
       }
      ]
     },
     "typeConfig": {
      "html": "<div class=\"bn-pointsbox\"><ul class=\"bn-points\"><li>Don’t use these medicines if you’re pregnant or breastfeeding. They can make birth control pills work less well, so you may need a backup such as condoms.</li></ul></div>"
     }
    },
    {
     "id": "field_bn_note_points_3",
     "key": "note_points_3",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "typeConfig": {
      "html": "<div class=\"bn-pointsbox bn-pointsbox--last\"><ul class=\"bn-points\"><li>Your answers must be true and complete. Your clinician relies on them, and isn’t responsible for something you leave out.</li></ul></div>"
     }
    },
    {
     "id": "field_bn_final_consent",
     "key": "final_consent",
     "type": "multi-select",
     "label": "Consent to treatment",
     "required": true,
     "showLabelInUi": false,
     "helperHtml": "<details class=\"bn-consent__more\"><summary>Read the full consent</summary><div class=\"bn-consent__text\"><section class=\"bn-consent__part\"><h3 class=\"bn-consent__title\">GLP-1 treatment</h3><h4>Indication for Use:</h4><p>You are requesting evaluation and treatment with GLP-1 (Ozempic, Wegovy, or compounded semaglutide) or GIP/GLP-1 receptor agonist (Mounjaro, Zepbound, or compounded tirzepatide) for weight or obesity management. These medications work by mimicking incretin hormones that help regulate blood sugar, promote feelings of fullness, and reduce food intake.</p><h4>Potential Benefits:</h4><ul><li>Weight loss or weight management</li><li>Improved blood glucose control</li><li>Reduced cardiovascular risk</li><li>Potential improvement in overall metabolic health</li></ul><h4>Potential Side Effects:</h4><p>While these medications can be beneficial, they can also cause side effects, including emergency room visits, hospitalizations, or even death.</p><h4>Common Side Effects:</h4><ul><li>Nausea</li><li>Vomiting</li><li>Diarrhea</li><li>Constipation</li><li>Decreased appetite</li><li>Indigestion</li></ul><h4>Serious Side Effects:</h4><ul><li>Pancreatitis (inflammation of the pancreas)</li><li>Hypoglycemia (low blood sugar, especially with other diabetes medications)</li><li>Gallbladder disease (e.g., gallstones)</li><li>Kidney problems</li><li>Allergic reactions (e.g., rash, itching, swelling)</li><li>Gastroparesis (paralysis of the bowels)</li></ul><h4>Risks and Considerations:</h4><h4>Pancreatitis:</h4><p>There is a risk of developing pancreatitis while taking these medications. Contact your healthcare provider immediately if you experience severe abdominal pain, nausea, or vomiting.</p><h4>Thyroid Tumors:</h4><p>Animal studies have shown an increased risk of thyroid tumors with certain GLP-1 medications. This risk has not been confirmed in humans. Please inform your healthcare provider if you have a history of thyroid cancer.</p><h4>Hypoglycemia:</h4><p>These medications can cause low blood sugar, especially when taken with other diabetes medications (insulin or sulfonylureas). It is important that your provider knows about all medications you are taking.</p><h4>Kidney Function:</h4><p>These medications may affect kidney function, especially in patients with existing kidney disease. Regular monitoring may be required.</p><h4>Monitoring and Follow-up:</h4><ul><li>Regular follow-up visits to monitor your response and assess for side effects</li><li>Intermittent requests for full-body selfie images to ensure reported weight consistency</li></ul><h4>Acknowledgement and Consent:</h4><p>I acknowledge the potential benefits, risks, and side effects of GLP-1 or GIP/GLP-1 receptor agonist medications. I understand the importance of regular monitoring and follow-up appointments. I consent to the use of GLP-1 or GIP/GLP-1 receptor agonist medications as part of my treatment plan for overweight or obesity.</p></section><section class=\"bn-consent__part\"><h3 class=\"bn-consent__title\">Your individual treatment plan</h3><p>We are committed to providing individualized care that considers your unique health needs and preferences. Your treatment plan may include either FDA-approved, brand-name medications or compounded alternatives, depending on what is most appropriate for your situation.</p><h4>➤ FDA-Approved Brand Name Medications:</h4><ul><li>Zepbound</li><li>Mounjaro</li><li>Ozempic</li><li>Wegovy</li></ul><h4>➤ Compounded Medications:</h4><p>For patients who may benefit from a more specialized approach, we may recommend compounded formulations of semaglutide and tirzepatide. These customized medications can offer:</p><ul><li>Alternative dosing schedules</li><li>Alternative dosing frequencies</li><li>Different routes of administration</li></ul><p>Compounded medications are custom-prepared by licensed pharmacists to better meet an individual patient's specific needs. Unlike FDA-approved brand name products, compounded medications are not subject to the same rigorous testing and extensive clinical trials. While this customization can be an advantage, there may be differences in the consistency, efficacy, and safety profiles compared to those of the branded products.</p><h4>➤ You acknowledge and understand:</h4><ul><li>You have been informed of the available treatment options, including both FDA-approved brand name medications and compounded alternatives.</li><li>You understand that compounded medications are tailored to meet individual needs but are not subjected to the same level of testing as brand name products.</li><li>Your treatment plan will be determined based on your candidacy and specific health requirements, ensuring the most appropriate therapy for you.</li></ul><p>Please review this information carefully and ask any questions you may have. Your health and well-being are our priorities.</p></section><section class=\"bn-consent__part\"><h3 class=\"bn-consent__title\">BMI and off-label use</h3><p>Weight loss medications are traditionally prescribed for individuals with a BMI of 30 or higher, or for those who are overweight (BMI 25-29) with a related health condition. Using these medications for someone in the 25–29 BMI range without another health condition is considered “off-label” use. This means the medication is being prescribed in a way not specifically approved by the U.S. Food and Drug Administration (FDA). Please follow your prescribed regimen closely and report any side effects or concerns.</p></section><section class=\"bn-consent__part\"><h3 class=\"bn-consent__title\">Pregnancy and birth control (if this applies to you)</h3><p>These medications are not safe for use during pregnancy or while breastfeeding, as they may pose risks to a developing baby. The FDA advises the use of additional contraception because these medications may reduce the effectiveness of oral contraceptives. If you use oral birth control, you must continue it with a barrier method, such as condoms, for the first month after starting treatment and for one month after any dose increase. You may choose to switch to a non-oral contraceptive method, such as an intrauterine device or implant, prior to starting treatment. After stopping the medication, you should continue using effective contraception for at least two months to ensure the medication has fully cleared from your system before attempting to conceive.</p></section><section class=\"bn-consent__part\"><h3 class=\"bn-consent__title\">Your answers are true and complete</h3><p>Please attest to the following confirming that all information you have provided to us is true and complete.</p><p>Consent: I verify that I am the patient and that I have answered the questions asked in this intake form. I confirm that I have reviewed and understood all the questions asked of me. I attest that the answers and information I have provided in this questionnaire is true and complete to the best of my knowledge. I understand that it is critical to my health to share complete health information with my doctor. I will not hold the doctor or affiliated medical practice responsible for any oversights or omissions, whether intentional or not, in the information that I provided.</p></section></div></details>",
     "typeConfig": {
      "options": [
       {
        "label": "I’ve read and understand the information above. I consent to treatment, and I confirm that my answers are true and complete.",
        "value": "I have read and understand the above information and I wish to continue"
       }
      ],
      "rendering": "checkboxes",
      "maxSelections": null,
      "minSelections": 1,
      "exclusiveValues": []
     }
    },
    {
     "id": "field_bn_dn_consent_glp1",
     "key": "dn_consent_glp1",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "I have read and understand the above information and I wish to continue",
        "operator": "contains",
        "parentKey": "final_consent"
       }
      ]
     },
     "typeConfig": {
      "html": "",
      "options": [
       {
        "label": "I have read and understand the above information and I wish to continue",
        "value": "I have read and understand the above information and I wish to continue"
       },
       {
        "label": "I have read the above information and I do not wish to continue",
        "value": "I have read the above information and I do not wish to continue"
       }
      ]
     }
    },
    {
     "id": "field_bn_dn_consent_individualized",
     "key": "dn_consent_individualized",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "I have read and understand the above information and I wish to continue",
        "operator": "contains",
        "parentKey": "final_consent"
       }
      ]
     },
     "typeConfig": {
      "html": "",
      "options": [
       {
        "label": "I have read and understand the above information and I do consent and wish to move forward with this treatment plan",
        "value": "I have read and understand the above information and I do consent and wish to move forward with this treatment plan"
       },
       {
        "label": "I have read the above information and I do not wish to continue",
        "value": "I have read the above information and I do not wish to continue"
       }
      ]
     }
    },
    {
     "id": "field_bn_dn_consent_bmi",
     "key": "dn_consent_bmi",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "I have read and understand the above information and I wish to continue",
        "operator": "contains",
        "parentKey": "final_consent"
       }
      ]
     },
     "typeConfig": {
      "html": "",
      "options": [
       {
        "label": "I acknowledge that I have read and understood the above information",
        "value": "I acknowledge that I have read and understood the above information"
       },
       {
        "label": "I have read the above information and I do not wish to continue",
        "value": "I have read the above information and I do not wish to continue"
       }
      ]
     }
    },
    {
     "id": "field_bn_dn_consent_truthfulness",
     "key": "dn_consent_truthfulness",
     "type": "content",
     "required": false,
     "showLabelInUi": true,
     "conditionalRule": {
      "logic": "AND",
      "conditions": [
       {
        "value": "I have read and understand the above information and I wish to continue",
        "operator": "contains",
        "parentKey": "final_consent"
       }
      ]
     },
     "typeConfig": {
      "html": "",
      "options": [
       {
        "label": "I have read the above information and I do consent and wish to move forward",
        "value": "I have read the above information and I do consent and wish to move forward"
       },
       {
        "label": "I have read the above information and I do not wish to continue",
        "value": "I have read the above information and I do not wish to continue"
       }
      ]
     }
    }
   ]
  }
 ]
};
