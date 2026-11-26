# Project memory

## Product intent & audience

- **Patient Notes**: Arabic RTL app for recording emergency/medical interventions with victim tracking and report sharing.
- Audience: field responders/paramedics managing intervention records on mobile.

## Brand personality & voice

- Professional, emergency-response tone; all UI in Arabic, RTL throughout.

## Visual design & UX direction

- **Theme**: deep night-blue backgrounds, royal-blue important elements, sky-blue accents for highlighting info.
- Centralized color system auto-selects text color (dark on light cards, light on dark cards) per card background.
- **Card layouts**: list (current), grid (2 cards/row on mobile), and square mode; persisted via `cardLayout` in settings.
- Cards show all victim names + conditions (one per line), total victim count, expandable; "ضحية بدون اسم" when unnamed.
- Form order: victims section → location → building number (right) + door number (left) → times.
- Time fields: exit, entry, dispatch — optional, manual entry or "now" button, HH:MM 24h, report-only when filled, fixed report order.
- Scroll fix: horizontal swipe cards route vertical gestures to parent; touch-action/overflow tuned.

## Decisions, constraints & rationale

- **Preserve existing data/features**: no rebuild; archive, restore, edit, backup, search all intact; old records compatible.
- **Stats boxes removed** from home UI but underlying data/functions kept.
- **Address in reports**: full formatted address (location + building + door); empty fields omitted; searchable.
- **Sharing**: native Share Sheet (WhatsApp, Messenger, SMS, etc.) + copy-to-clipboard fallback; shared text identical to copied.
- **Search scope**: victim names, conditions, address, building, door, destination, times.
- `formatFullAddress` helper used consistently for address display.

## Open questions & assumptions

- No `.bolt/prompt` global instructions exist yet.
- Assumption: AsyncStorage persists `cardLayout` and intervention records; backup format unchanged.
- Test coverage: multi-victim with unnamed, building/door in report+search, three times order, share+copy, layout toggle persistence, mobile scroll, text contrast on all screens, archive+old data.