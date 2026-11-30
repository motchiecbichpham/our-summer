-- Case studies take their devices from the Device Hub (docs/data-model/case-study.md): `case_study.devices` names
-- IoT-shelf `hub_device` slugs, so the old `device` catalogue goes (2026-11-24). Safe to run twice.
drop table if exists device;
