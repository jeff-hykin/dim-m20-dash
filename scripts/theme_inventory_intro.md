## Views and where their look comes from

M20 Ctrl styles its own components in `frontend/src/app.css` on top of the vendored dim-app classes (`dim-btn`,
`dim-badge`, `dim-modal`, ...), which read Desktop's tokens and are not listed below.

| view | component (`App.tsx` unless named) | notes |
|---|---|---|
| top bar | status chips, Record / options, STOP | record reds are fixed on purpose (c) |
| main view | camera (`camera.ts` `CameraCanvas`) or 3D (`scene3d.ts`) | 3D colors read tokens at runtime (`tokenColor`), point height colors run `--scene-*`/`--info`/`--primary` |
| corner cards | the other view, small camera (`.cam-mini`) | overlay colors over a picture: (b), candidates for the new `overlay` group |
| left panels | Robot (`RobotCard`: joints grid, batteries), Boards (`BoardRow`: CPU chart on a canvas, `--primary`), Blueprint, Speed, Streams, Settings | |
| record options | `RecordPanel.tsx` | |
| dock | motions, gait, d-pad, thumb sticks (`ThumbStick.tsx`) | |
| dialogs | confirm (motion), overheat | |
| fake world | `live.ts` `FakeWorld` test-card camera | (c) image |
