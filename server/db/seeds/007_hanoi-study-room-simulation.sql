update case_study set
  output_image_url = null,
  output_image_alt = null,
  practice = $json${
    "start": [
      {"action": "attach", "subject": {"device": "ir-module", "instance": 1, "anchor": null}, "target": {"device": "module-panel", "instance": 1, "anchor": "slot-ir"}},
      {"action": "attach", "subject": {"device": "led-module", "instance": 1, "anchor": null}, "target": {"device": "module-panel", "instance": 1, "anchor": "slot-led"}},
      {"action": "attach", "subject": {"device": "motion-sensor", "instance": 1, "anchor": null}, "target": {"device": "module-panel", "instance": 1, "anchor": "slot-pir"}},
      {"action": "attach", "subject": {"device": "temp-humidity-sensor", "instance": 1, "anchor": null}, "target": {"device": "module-panel", "instance": 1, "anchor": "slot-temp"}},
      {"action": "attach", "subject": {"device": "gas-sensor", "instance": 1, "anchor": null}, "target": {"device": "module-panel", "instance": 1, "anchor": "slot-gas"}}
    ],
    "goal": [
      {"action": "connect", "subject": {"device": "ir-module", "instance": 1, "anchor": null}, "target": {"device": "robot-controller", "instance": 1, "anchor": "connector-front"}},
      {"action": "mount", "subject": {"device": "speaker", "instance": 1, "anchor": null}, "target": {"device": "robot-controller", "instance": 1, "anchor": "mount-back"}},
      {"action": "plug_in", "subject": {"device": "speaker", "instance": 1, "anchor": "plug"}, "target": {"device": "robot-controller", "instance": 1, "anchor": "port-1"}},
      {"action": "attach", "subject": {"device": "led-module", "instance": 1, "anchor": null}, "target": {"device": "robot-controller", "instance": 1, "anchor": "spot-top"}},
      {"action": "attach", "subject": {"device": "motion-sensor", "instance": 1, "anchor": null}, "target": {"device": "robot-controller", "instance": 1, "anchor": "spot-right"}},
      {"action": "attach", "subject": {"device": "temp-humidity-sensor", "instance": 1, "anchor": null}, "target": {"device": "robot-controller", "instance": 1, "anchor": "spot-left"}},
      {"action": "insert", "subject": {"device": "gas-sensor", "instance": 1, "anchor": null}, "target": {"device": "robot-controller", "instance": 1, "anchor": "slot-1"}},
      {"action": "tighten", "subject": {"device": "speaker", "instance": 1, "anchor": "screw-1"}},
      {"action": "push", "subject": {"device": "robot-controller", "instance": 1, "anchor": "power"}}
    ]
  }$json$::jsonb
where slug = 'hanoi-study-room';
