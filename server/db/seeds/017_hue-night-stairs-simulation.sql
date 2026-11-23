-- Build steps for case 2 (docs/cases/002-hue-night-stairs.md): every part starts in the tray, on the
-- Arduino Starter Kit board (client/src/three/kits/arduinoStarter.ts, anchor ids in kitSlugs.ts).
update case_study set
  output_image_url = null,
  output_image_alt = null,
  practice = $json${
    "start": [],
    "goal": [
      {"action": "mount", "subject": {"device": "arduino-uno", "instance": 1, "anchor": null}, "target": {"device": "wooden-base", "instance": 1, "anchor": "mount-uno"}},
      {"action": "connect_wire", "subject": {"device": "arduino-uno", "instance": 1, "anchor": "5v"}, "target": {"device": "breadboard", "instance": 1, "anchor": "rail-top-plus-1"}},
      {"action": "connect_wire", "subject": {"device": "arduino-uno", "instance": 1, "anchor": "gnd"}, "target": {"device": "breadboard", "instance": 1, "anchor": "rail-top-minus-1"}},
      {"action": "insert", "subject": {"device": "light-sensor", "instance": 1, "anchor": null}, "target": {"device": "breadboard", "instance": 1, "anchor": "c3-a"}},
      {"action": "insert", "subject": {"device": "resistor-10k", "instance": 1, "anchor": null}, "target": {"device": "breadboard", "instance": 1, "anchor": "c4-c"}},
      {"action": "connect_wire", "subject": {"device": "breadboard", "instance": 1, "anchor": "c3-d"}, "target": {"device": "breadboard", "instance": 1, "anchor": "rail-top-plus-2"}},
      {"action": "connect_wire", "subject": {"device": "breadboard", "instance": 1, "anchor": "c8-d"}, "target": {"device": "breadboard", "instance": 1, "anchor": "rail-top-minus-2"}},
      {"action": "connect_wire", "subject": {"device": "arduino-uno", "instance": 1, "anchor": "a0"}, "target": {"device": "breadboard", "instance": 1, "anchor": "c4-d"}},
      {"action": "insert", "subject": {"device": "potentiometer", "instance": 1, "anchor": null}, "target": {"device": "breadboard", "instance": 1, "anchor": "c11-a"}},
      {"action": "connect_wire", "subject": {"device": "breadboard", "instance": 1, "anchor": "c11-d"}, "target": {"device": "breadboard", "instance": 1, "anchor": "rail-top-plus-3"}},
      {"action": "connect_wire", "subject": {"device": "breadboard", "instance": 1, "anchor": "c15-d"}, "target": {"device": "breadboard", "instance": 1, "anchor": "rail-top-minus-3"}},
      {"action": "connect_wire", "subject": {"device": "arduino-uno", "instance": 1, "anchor": "a1"}, "target": {"device": "breadboard", "instance": 1, "anchor": "c13-d"}},
      {"action": "insert", "subject": {"device": "push-button", "instance": 1, "anchor": null}, "target": {"device": "breadboard", "instance": 1, "anchor": "c18-a"}},
      {"action": "insert", "subject": {"device": "resistor-10k", "instance": 2, "anchor": null}, "target": {"device": "breadboard", "instance": 1, "anchor": "c20-c"}},
      {"action": "connect_wire", "subject": {"device": "breadboard", "instance": 1, "anchor": "c18-d"}, "target": {"device": "breadboard", "instance": 1, "anchor": "rail-top-plus-4"}},
      {"action": "connect_wire", "subject": {"device": "breadboard", "instance": 1, "anchor": "c24-d"}, "target": {"device": "breadboard", "instance": 1, "anchor": "rail-top-minus-4"}},
      {"action": "connect_wire", "subject": {"device": "arduino-uno", "instance": 1, "anchor": "d2"}, "target": {"device": "breadboard", "instance": 1, "anchor": "c20-d"}},
      {"action": "insert", "subject": {"device": "led-white", "instance": 1, "anchor": null}, "target": {"device": "breadboard", "instance": 1, "anchor": "c5-j"}},
      {"action": "insert", "subject": {"device": "resistor-220", "instance": 1, "anchor": null}, "target": {"device": "breadboard", "instance": 1, "anchor": "c6-h"}},
      {"action": "connect_wire", "subject": {"device": "arduino-uno", "instance": 1, "anchor": "gnd-2"}, "target": {"device": "breadboard", "instance": 1, "anchor": "rail-bot-minus-1"}},
      {"action": "connect_wire", "subject": {"device": "breadboard", "instance": 1, "anchor": "c10-g"}, "target": {"device": "breadboard", "instance": 1, "anchor": "rail-bot-minus-2"}},
      {"action": "connect_wire", "subject": {"device": "arduino-uno", "instance": 1, "anchor": "d9"}, "target": {"device": "breadboard", "instance": 1, "anchor": "c5-g"}}
    ]
  }$json$::jsonb
where slug = 'hue-night-stairs';
